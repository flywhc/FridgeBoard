import Foundation
import OSLog

struct WidgetFridge: Codable, Equatable, Hashable {
    enum Role: String, Codable { case owner, dailyAccess = "daily_access" }
    let id: String
    let name: String
    let accessRole: Role
}

struct WidgetIngredient: Codable, Equatable {
    let displayText: String
    let missing: Bool
}

struct WidgetRecipe: Codable, Equatable, Identifiable {
    let id: String
    let weekday: Int
    let label: String
    let dishName: String
    let ingredientsDisplay: [WidgetIngredient]
    var completed: Bool
    let missingCount: Int

    var summary: [WidgetIngredient] {
        let ordered = ingredientsDisplay.filter(\.missing) + ingredientsDisplay.filter { !$0.missing }
        var remaining = 40
        var result: [WidgetIngredient] = []
        for ingredient in ordered {
            if !result.isEmpty { remaining -= 1 }
            guard remaining > 0 else { break }
            let text = Self.abbreviate(ingredient.displayText, to: remaining)
            result.append(WidgetIngredient(displayText: text, missing: ingredient.missing))
            if text != ingredient.displayText { break }
            remaining -= text.count
        }
        return result
    }

    static func abbreviate(_ value: String, to limit: Int) -> String {
        value.count > limit ? String(value.prefix(limit - 1)) + "…" : value
    }
}

struct WidgetWeek: Codable, Equatable {
    let refrigerator: WidgetFridge
    let weekStart: String
    let capturedAt: Double
    var entries: [WidgetRecipe]

    var ordered: [WidgetRecipe] {
        entries.sorted {
            if $0.completed != $1.completed { return !$0.completed }
            return $0.weekday < $1.weekday
        }
    }

    static func currentStart(at date: Date = .now) -> String {
        let calendar = localCalendar
        let monday = calendar.dateInterval(of: .weekOfYear, for: date)?.start ?? date
        let parts = calendar.dateComponents([.year, .month, .day], from: monday)
        return String(format: "%04d-%02d-%02d", parts.year ?? 0, parts.month ?? 0, parts.day ?? 0)
    }

    static func nextStart(after date: Date = .now) -> Date {
        localCalendar.dateInterval(of: .weekOfYear, for: date)?.end ?? date.addingTimeInterval(604_800)
    }

    private static var localCalendar: Calendar {
        var calendar = Calendar(identifier: .iso8601)
        calendar.timeZone = .current
        return calendar
    }

    func isVisiblyEqual(to previous: Self?) -> Bool {
        refrigerator == previous?.refrigerator && weekStart == previous?.weekStart && entries == previous?.entries
    }
}

struct WidgetPage {
    let index: Int
    let count: Int
    let range: Range<Int>

    init(requested: Int, total: Int, rows: Int) {
        let capacity = max(1, rows)
        count = max(1, (total + capacity - 1) / capacity)
        index = min(max(requested, 0), count - 1)
        let start = index * capacity
        range = start..<min(start + capacity, total)
    }
}

enum WidgetFailure: String, Codable { case offline, failed, authExpired }

struct WidgetState: Codable {
    var generation = UUID()
    var fridges: [WidgetFridge] = []
    var weeks: [String: WidgetWeek] = [:]
    var failures: [String: WidgetFailure] = [:]
    var pages: [String: Int] = [:]

    mutating func clear(fridgeID: String) {
        fridges.removeAll { $0.id == fridgeID }
        weeks.removeValue(forKey: fridgeID)
        failures.removeValue(forKey: fridgeID)
        pages = pages.filter { !$0.key.hasPrefix(fridgeID + "|") }
    }

    func allows(_ fridge: WidgetFridge, generation: UUID) -> Bool {
        self.generation == generation && fridges.contains { $0.id == fridge.id && $0.accessRole == fridge.accessRole }
    }

    func week(for fridge: WidgetFridge, starting weekStart: String) -> WidgetWeek? {
        guard let cached = weeks[fridge.id], cached.weekStart == weekStart,
              cached.refrigerator.accessRole == fridge.accessRole else { return nil }
        return cached
    }
}

enum WidgetStore {
    static let kind = "RecipeWidget"
    static let group = "group.fyi.flycn.fridgeboard.ios"
    static let logger = Logger(subsystem: "fyi.flycn.fridgeboard.ios", category: "RecipeWidget")

    static func directory() throws -> URL {
        guard let container = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: group) else {
            throw CocoaError(.fileNoSuchFile)
        }
        var folder = container.appendingPathComponent("RecipeWidget", isDirectory: true)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true, attributes: [
            .posixPermissions: 0o700,
            .protectionKey: FileProtectionType.completeUntilFirstUserAuthentication
        ])
        var options = URLResourceValues()
        options.isExcludedFromBackup = true
        try folder.setResourceValues(options)
        return folder
    }

    static func read() -> WidgetState {
        do { return try load(from: directory().appendingPathComponent("snapshot.json")) }
        catch {
            logger.error("读取小组件快照失败，错误域 \((error as NSError).domain, privacy: .public)，错误码 \((error as NSError).code)")
            return WidgetState()
        }
    }

    static func acquireNow(_ name: String, nonblocking: Bool = false) throws -> Int32 {
        let folder = try directory()
        let descriptor = open(folder.appendingPathComponent(name + ".lock").path, O_CREAT | O_RDWR, 0o600)
        guard descriptor >= 0 else { throw POSIXError(POSIXErrorCode(rawValue: errno) ?? .EIO) }
        guard flock(descriptor, LOCK_EX | (nonblocking ? LOCK_NB : 0)) == 0 else {
            let error = POSIXError(POSIXErrorCode(rawValue: errno) ?? .EIO)
            close(descriptor)
            throw error
        }
        return descriptor
    }

    static func acquire(_ name: String) async throws -> Int32 {
        for _ in 0..<100 {
            try Task.checkCancellation()
            do { return try acquireNow(name, nonblocking: true) }
            catch let error as POSIXError where error.code == .EWOULDBLOCK {
                try await Task.sleep(nanoseconds: 100_000_000)
            }
        }
        throw URLError(.timedOut)
    }

    @discardableResult
    static func update(_ change: (inout WidgetState) throws -> Bool) throws -> Bool {
        let file = try directory().appendingPathComponent("snapshot.json")
        let descriptor = try acquireNow("snapshot")
        defer { close(descriptor) }
        var state = (try? load(from: file)) ?? WidgetState()
        guard try change(&state) else { return false }
        try JSONEncoder().encode(state).write(to: file, options: [.atomic, .completeFileProtectionUntilFirstUserAuthentication])
        return true
    }

    private static func load(from file: URL) throws -> WidgetState {
        do { return try JSONDecoder().decode(WidgetState.self, from: Data(contentsOf: file)) }
        catch let error as CocoaError where error.code == .fileReadNoSuchFile { return WidgetState() }
    }
}
