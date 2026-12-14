import AppIntents
import SwiftUI
import WidgetKit

struct RecipeFridgeEntity: AppEntity {
    static let typeDisplayRepresentation: TypeDisplayRepresentation = "冰箱"
    static let defaultQuery = RecipeFridgeQuery()
    let id: String
    let name: String
    var displayRepresentation: DisplayRepresentation { DisplayRepresentation(title: "\(name)") }
}

struct RecipeFridgeQuery: EntityQuery {
    func entities(for identifiers: [String]) async throws -> [RecipeFridgeEntity] {
        try await suggestedEntities().filter { identifiers.contains($0.id) }
    }

    func suggestedEntities() async throws -> [RecipeFridgeEntity] {
        WidgetStore.read().fridges.map { RecipeFridgeEntity(id: $0.id, name: $0.name) }
    }
}

struct RecipeConfiguration: WidgetConfigurationIntent {
    static let title: LocalizedStringResource = "食谱所属冰箱"
    @Parameter(title: "食谱所属冰箱") var fridge: RecipeFridgeEntity?
    @Parameter(title: "列出食材", default: true) var ingredients: Bool
}

struct RecipeWidgetAction: AppIntent {
    static let title: LocalizedStringResource = "更新食谱小组件"
    @Parameter(title: "冰箱") var fridgeID: String
    @Parameter(title: "账户") var generation: String
    @Parameter(title: "食谱") var recipeID: String?
    @Parameter(title: "原有完成状态") var completed: Bool?
    @Parameter(title: "布局") var layout: String?
    @Parameter(title: "页码") var page: Int?

    init() {}

    init(entry: RecipeWidgetEntry, recipe: WidgetRecipe? = nil, layout: String? = nil, page: Int? = nil) {
        fridgeID = entry.fridge?.id ?? ""
        generation = entry.generation.uuidString
        recipeID = recipe?.id
        completed = recipe?.completed
        self.layout = layout
        self.page = page
    }

    func perform() async throws -> some IntentResult {
        guard let generation = UUID(uuidString: generation) else { return .result() }
        if let page, let layout, (0..<128).contains(page), ["small|true", "small|false", "medium|true", "medium|false"].contains(layout) {
            try WidgetStore.update { state in
                guard state.generation == generation, state.fridges.contains(where: { $0.id == fridgeID }) else { return false }
                state.pages[fridgeID + "|" + layout] = page
                return true
            }
        } else if let recipeID, let completed {
            try await RecipeWidgetSync.run(fridgeID: fridgeID, generation: generation, action: .init(id: recipeID, expected: completed))
        } else {
            try await RecipeWidgetSync.run(fridgeID: fridgeID, generation: generation)
        }
        return .result()
    }
}

struct RecipeWidgetEntry: TimelineEntry {
    let date: Date
    let fridge: WidgetFridge?
    let week: WidgetWeek?
    let failure: WidgetFailure?
    let ingredients: Bool
    let generation: UUID
    let pages: [String: Int]
    var preview = false

    var openURL: URL {
        var url = URLComponents()
        url.scheme = "fridgeboard"
        url.host = "recipe-widget"
        url.path = "/open"
        if let fridge { url.queryItems = [URLQueryItem(name: "refrigerator_id", value: fridge.id)] }
        return url.url!
    }
}

struct RecipeWidgetProvider: AppIntentTimelineProvider {
    func placeholder(in context: Context) -> RecipeWidgetEntry {
        let fridge = WidgetFridge(id: "preview", name: "厨房冰箱", accessRole: .owner)
        let entries = ["番茄炒蛋", "香菇鸡丁", "清蒸鲈鱼"].enumerated().map { index, dish in
            WidgetRecipe(id: String(index), weekday: index, label: ["周一", "周二", "周三"][index], dishName: dish,
                         ingredientsDisplay: [.init(displayText: ["番茄×2、鸡蛋", "香菇、鸡肉", "鲈鱼、葱"][index], missing: false)],
                         completed: index == 2, missingCount: 0)
        }
        let week = WidgetWeek(refrigerator: fridge, weekStart: WidgetWeek.currentStart(), capturedAt: 0, entries: entries)
        return .init(date: .now, fridge: fridge, week: week, failure: nil, ingredients: true, generation: UUID(), pages: [:], preview: true)
    }

    func snapshot(for configuration: RecipeConfiguration, in context: Context) async -> RecipeWidgetEntry {
        context.isPreview ? placeholder(in: context) : entry(configuration, state: WidgetStore.read())
    }

    func timeline(for configuration: RecipeConfiguration, in context: Context) async -> Timeline<RecipeWidgetEntry> {
        let state = WidgetStore.read()
        let current = entry(configuration, state: state)
        if let fridge = current.fridge, current.week == nil, current.failure == nil {
            do {
                try await RecipeWidgetSync.run(fridgeID: fridge.id, generation: current.generation)
                return timeline(entry(configuration, state: WidgetStore.read()))
            } catch {
                WidgetStore.logger.error("初始化食谱小组件失败，错误码 \((error as NSError).code)")
            }
        }
        return timeline(current)
    }

    private func timeline(_ entry: RecipeWidgetEntry) -> Timeline<RecipeWidgetEntry> {
        guard let fridge = entry.fridge, entry.week != nil else { return Timeline(entries: [entry], policy: .never) }
        let expires = RecipeWidgetEntry(date: WidgetWeek.nextStart(after: entry.date), fridge: fridge, week: nil,
                                         failure: nil, ingredients: entry.ingredients, generation: entry.generation, pages: [:])
        return Timeline(entries: [entry, expires], policy: .never)
    }

    private func entry(_ configuration: RecipeConfiguration, state: WidgetState) -> RecipeWidgetEntry {
        let fridge = state.fridges.first { $0.id == configuration.fridge?.id }
            ?? (configuration.fridge == nil && state.fridges.count == 1 ? state.fridges.first : nil)
        return .init(date: .now, fridge: fridge, week: fridge.flatMap { state.week(for: $0, starting: WidgetWeek.currentStart()) },
                     failure: fridge.flatMap { state.failures[$0.id] }, ingredients: configuration.ingredients,
                     generation: state.generation, pages: state.pages)
    }
}

@main
struct RecipeWidget: Widget {
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: WidgetStore.kind, intent: RecipeConfiguration.self, provider: RecipeWidgetProvider()) { entry in
            RecipeWidgetView(entry: entry)
        }
        .configurationDisplayName("今日食谱打卡")
        .description("按冰箱查看本周食谱、打卡和完成进度。")
        .supportedFamilies([.systemSmall, .systemMedium])
        .contentMarginsDisabled()
    }
}
