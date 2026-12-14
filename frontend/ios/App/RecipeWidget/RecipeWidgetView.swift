import SwiftUI
import WidgetKit

struct RecipeWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: RecipeWidgetEntry

    private let ink = Color(red: 118 / 255, green: 91 / 255, blue: 72 / 255)
    private let muted = Color(red: 132 / 255, green: 106 / 255, blue: 87 / 255)
    private let paper = Color(red: 235 / 255, green: 230 / 255, blue: 221 / 255)
    private let done = Color(red: 158 / 255, green: 131 / 255, blue: 106 / 255)
    private let danger = Color(red: 161 / 255, green: 80 / 255, blue: 61 / 255)
    private let coffee = Color(red: 180 / 255, green: 143 / 255, blue: 109 / 255)
    private var small: Bool { family == .systemSmall }
    private var layout: String { "\(small ? "small" : "medium")|\(entry.ingredients)" }

    var body: some View {
        GeometryReader { geometry in
            let height = geometry.size.height - 20
            let rowHeight: CGFloat = entry.ingredients ? 44 : 34
            let rows = max(1, Int((height - 53 + 4) / (rowHeight + 4)))
            let recipes = entry.week?.ordered ?? []
            let key = (entry.fridge?.id ?? "") + "|" + layout
            let page = WidgetPage(requested: entry.pages[key] ?? 0, total: recipes.count, rows: rows)
            VStack(spacing: 2) {
                header
                if recipes.isEmpty {
                    Link(destination: entry.openURL) {
                        Text(message).font(.system(size: 12)).foregroundStyle(entry.failure == nil ? muted : danger)
                            .multilineTextAlignment(.center).frame(maxWidth: .infinity, maxHeight: .infinity)
                    }
                } else {
                    HStack(spacing: 2) {
                        VStack(spacing: 4) {
                            ForEach(recipes[page.range]) { row($0, height: rowHeight) }
                        }
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
                        if page.count > 1 { pageRail(page) }
                    }
                }
                if entry.week != nil { progress(recipes) }
            }
            .padding(.horizontal, 10)
            .padding(.vertical, 10)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .containerBackground(for: .widget) {
            material("Panel", insets: EdgeInsets(top: 9, leading: 9, bottom: 9, trailing: 9)).background(paper)
        }
        .widgetURL(entry.openURL)
        .privacySensitive(!entry.preview)
    }

    private var message: String {
        switch entry.failure {
        case .authExpired: "登录已失效，请打开家常食橱重新登录"
        case .offline: "网络不可用，请点击刷新重试"
        case .failed: "同步失败，请点击刷新重试"
        case nil: entry.fridge == nil ? "请先选择冰箱" : "本周还没有食谱"
        }
    }

    private var header: some View {
        HStack(spacing: 4) {
            Link(destination: entry.openURL) {
                Text(small ? entry.fridge?.name ?? "今日食谱打卡" : "今日食谱打卡")
                    .font(.system(size: small ? 14 : 16, weight: .bold)).lineLimit(1).foregroundStyle(ink)
            }
            Spacer(minLength: 0)
            if small, let failure = entry.failure, entry.week != nil {
                Image(systemName: failure == .offline ? "wifi.slash" : "exclamationmark.circle")
                    .font(.system(size: 11)).foregroundStyle(danger)
                    .accessibilityLabel(failure == .offline ? "离线缓存" : "同步失败")
            }
            if !small, let fridge = entry.fridge {
                Text(entry.failure == .offline ? "离线缓存 · \(fridge.name)" : entry.failure == .failed ? "同步失败" : fridge.name)
                    .font(.system(size: 11)).lineLimit(1).foregroundStyle(entry.failure == .failed ? danger : muted)
            }
            if entry.fridge != nil {
                Button(intent: RecipeWidgetAction(entry: entry)) {
                    Image("Refresh").resizable().frame(width: 18, height: 18).frame(width: 34, height: 30)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel("刷新")
            }
        }
        .frame(height: 30)
    }

    private func row(_ recipe: WidgetRecipe, height: CGFloat) -> some View {
        HStack(spacing: 0) {
            Link(destination: entry.openURL) {
                HStack(spacing: 4) {
                    Text(recipe.label).font(.system(size: 10, weight: .bold)).foregroundStyle(ink)
                        .lineLimit(1).padding(.horizontal, 3).frame(height: 18)
                        .background { Image("Day").resizable() }
                    Text(recipeText(recipe)).font(.system(size: 12)).lineLimit(entry.ingredients ? 2 : 1)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
                .padding(.leading, 4)
                .frame(maxHeight: .infinity)
                .contentShape(Rectangle())
            }
            Button(intent: RecipeWidgetAction(entry: entry, recipe: recipe)) {
                Image(recipe.completed ? "PotDone" : "Pot").resizable().frame(width: 25, height: 25)
                    .frame(width: small ? 32 : 44, height: height).contentShape(Rectangle())
            }
            .buttonStyle(.plain)
            .accessibilityLabel(recipe.completed ? "恢复\(recipe.dishName)为未完成" : "完成\(recipe.dishName)")
        }
        .frame(height: height)
        .background { material("Row", insets: EdgeInsets(top: 9, leading: 9, bottom: 9, trailing: 9)) }
    }

    private func recipeText(_ recipe: WidgetRecipe) -> AttributedString {
        var result = AttributedString(WidgetRecipe.abbreviate(recipe.dishName, to: 8))
        result.font = .system(size: 12, weight: .bold)
        result.foregroundColor = recipe.completed ? done : ink
        if recipe.completed { result.strikethroughStyle = .single }
        guard entry.ingredients else { return result }
        for (index, ingredient) in recipe.summary.enumerated() {
            var text = AttributedString((index == 0 ? " · " : "、") + ingredient.displayText)
            text.foregroundColor = ingredient.missing ? danger : ink
            result.append(text)
        }
        return result
    }

    private func progress(_ recipes: [WidgetRecipe]) -> some View {
        let count = recipes.filter(\.completed).count
        return VStack(alignment: .leading, spacing: 2) {
            Text("本周完成 \(count)/\(recipes.count)").font(.system(size: 10)).foregroundStyle(ink)
            GeometryReader { geometry in
                material("Track", insets: EdgeInsets(top: 2, leading: 4, bottom: 2, trailing: 4))
                    .overlay(alignment: .leading) {
                        Capsule().fill(coffee)
                            .frame(width: recipes.isEmpty ? 0 : geometry.size.width * CGFloat(count) / CGFloat(recipes.count))
                    }
            }
            .frame(height: 5)
            .accessibilityHidden(true)
        }
    }

    private func pageRail(_ page: WidgetPage) -> some View {
        let visible = min(page.count, 3)
        let start = min(max(0, page.index - 1), page.count - visible)
        return VStack(spacing: 0) {
            pageButton(page.index - 1, icon: "chevron.up", label: "上一页", enabled: page.index > 0)
            ForEach(start..<(start + visible), id: \.self) { index in
                Button(intent: RecipeWidgetAction(entry: entry, layout: layout, page: index)) {
                    Circle().fill(index == page.index ? ink : coffee).frame(width: index == page.index ? 7 : 4)
                        .frame(width: 24, height: 14).contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel("第\(index + 1)页，共\(page.count)页")
                .accessibilityAddTraits(index == page.index ? .isSelected : [])
            }
            pageButton(page.index + 1, icon: "chevron.down", label: "下一页", enabled: page.index + 1 < page.count)
        }
        .frame(maxHeight: .infinity)
    }

    private func pageButton(_ target: Int, icon: String, label: String, enabled: Bool) -> some View {
        Button(intent: RecipeWidgetAction(entry: entry, layout: layout, page: target)) {
            Image(systemName: icon).font(.system(size: 10, weight: .semibold)).foregroundStyle(ink)
                .frame(width: 24, height: 18).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .opacity(enabled ? 1 : 0.35)
        .disabled(!enabled)
        .accessibilityLabel(label)
    }

    private func material(_ name: String, insets: EdgeInsets) -> some View {
        Image(name).resizable(capInsets: insets, resizingMode: .stretch)
    }
}
