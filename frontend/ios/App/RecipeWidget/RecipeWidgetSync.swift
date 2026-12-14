import Foundation

enum RecipeWidgetSync {
    struct Action {
        let id: String
        let expected: Bool
    }

    private struct WireIngredient: Decodable {
        let subcategory_name: String
        let quantity: Decimal?
        var display: String {
            guard let quantity, quantity != 1, quantity != -1 else { return subcategory_name }
            return subcategory_name + "×" + NSDecimalNumber(decimal: quantity).stringValue
        }
    }

    private struct WireRecipe: Decodable {
        let id: String
        let dish_name: String
        let completed: Bool
        let ingredients: [WireIngredient]
        let missing: [WireIngredient]
    }

    private struct WireDay: Decodable {
        let weekday: Int
        let label: String
        let entries: [WireRecipe]
    }

    private struct ActionResult: Decodable { let completed: Bool }

    static func run(fridgeID: String, generation: UUID, action: Action? = nil) async throws {
        let lock = try await WidgetStore.acquire("recipe-sync")
        defer { close(lock) }
        let state = WidgetStore.read()
        guard let fridge = state.fridges.first(where: { $0.id == fridgeID }),
              state.allows(fridge, generation: generation) else { return }
        let start = WidgetWeek.currentStart()
        if let action {
            guard let week = state.week(for: fridge, starting: start),
                  let entry = week.entries.first(where: { $0.id == action.id }),
                  entry.completed == action.expected else { return }
            do {
                let verb = action.expected ? "undo" : "complete"
                let result = try await request(ActionResult.self, fridge: fridge, generation: generation,
                                               path: "/\(try segment(action.id))/\(verb)", method: "POST")
                try WidgetStore.update { state in
                    guard state.allows(fridge, generation: generation),
                          var latest = state.week(for: fridge, starting: start),
                          let index = latest.entries.firstIndex(where: { $0.id == action.id }) else { return false }
                    latest.entries[index].completed = result.completed
                    latest = WidgetWeek(refrigerator: latest.refrigerator, weekStart: latest.weekStart,
                                        capturedAt: Date.now.timeIntervalSince1970 * 1000, entries: latest.entries)
                    state.weeks[fridge.id] = latest
                    state.failures.removeValue(forKey: fridge.id)
                    return true
                }
            } catch {
                try record(error, fridge: fridge, generation: generation)
                if state.week(for: fridge, starting: start) != nil,
                   let status = (error as? WidgetHTTPError)?.status, [404, 409].contains(status) {
                    try await refresh(fridge, generation: generation, weekStart: start)
                }
            }
        } else {
            try await refresh(fridge, generation: generation, weekStart: start)
        }
    }

    private static func refresh(_ fridge: WidgetFridge, generation: UUID, weekStart: String) async throws {
        let capturedAt = Date.now.timeIntervalSince1970 * 1000
        do {
            let days = try await request([WireDay].self, fridge: fridge, generation: generation,
                                         path: "?week_start=\(weekStart)", method: "GET")
            let entries = days.filter { (0...6).contains($0.weekday) }.flatMap { day in
                day.entries.map { recipe in
                    let missing = Set(recipe.missing.map(\.subcategory_name))
                    return WidgetRecipe(id: recipe.id, weekday: day.weekday, label: day.label, dishName: recipe.dish_name,
                                        ingredientsDisplay: recipe.ingredients.prefix(64).map {
                        WidgetIngredient(displayText: $0.display, missing: missing.contains($0.subcategory_name))
                    }, completed: recipe.completed, missingCount: recipe.missing.count)
                }
            }
            let week = WidgetWeek(refrigerator: fridge, weekStart: weekStart, capturedAt: capturedAt,
                                  entries: Array(entries.prefix(128)))
            try WidgetStore.update { state in
                guard state.allows(fridge, generation: generation), weekStart == WidgetWeek.currentStart(),
                      capturedAt >= (state.weeks[fridge.id]?.capturedAt ?? 0) else { return false }
                let hadFailure = state.failures.removeValue(forKey: fridge.id) != nil
                guard !week.isVisiblyEqual(to: state.weeks[fridge.id]) || hadFailure else { return false }
                state.weeks[fridge.id] = week
                return true
            }
        } catch {
            try record(error, fridge: fridge, generation: generation)
        }
    }

    private static func request<T: Decodable>(_ type: T.Type, fridge: WidgetFridge,
                                               generation: UUID, path: String, method: String) async throws -> T {
        let token = try fridge.accessRole == .owner ? WidgetKeychain.ownerSession()?.accessToken
            : WidgetKeychain.deviceToken(for: fridge.id)
        guard let token, !token.isEmpty else { throw WidgetHTTPError(status: 403, code: nil) }
        let role = fridge.accessRole == .owner ? "owner" : "daily"
        let endpoint = "/api/\(role)/refrigerators/\(try segment(fridge.id))/recipes\(path)"
        guard WidgetStore.read().allows(fridge, generation: generation) else { throw CancellationError() }
        do { return try await WidgetHTTP.send(type, path: endpoint, method: method, token: token) }
        catch let error as WidgetHTTPError where error.status == 401 && fridge.accessRole == .owner {
            guard WidgetStore.read().allows(fridge, generation: generation),
                  let refreshed = try await WidgetHTTP.refreshOwner(rejectedToken: token),
                  WidgetStore.read().allows(fridge, generation: generation) else { throw CancellationError() }
            return try await WidgetHTTP.send(type, path: endpoint, method: method, token: refreshed)
        }
    }

    private static func record(_ error: Error, fridge: WidgetFridge, generation: UUID) throws {
        if error is CancellationError || (error as? URLError)?.code == .cancelled { return }
        let failure: WidgetFailure
        let status = (error as? WidgetHTTPError)?.status
        if status == 401 || status == 403 { failure = .authExpired }
        else if let code = (error as? URLError)?.code,
                [.notConnectedToInternet, .networkConnectionLost, .timedOut, .cannotConnectToHost, .cannotFindHost].contains(code) {
            failure = .offline
        } else { failure = .failed }
        try WidgetStore.update { state in
            guard state.allows(fridge, generation: generation), state.failures[fridge.id] != failure else { return false }
            if failure == .authExpired { state.weeks.removeValue(forKey: fridge.id) }
            state.failures[fridge.id] = failure
            return true
        }
    }

    private static func segment(_ id: String) throws -> String {
        let safe = CharacterSet(charactersIn: "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_")
        guard !id.isEmpty, id.count <= 128, let encoded = id.addingPercentEncoding(withAllowedCharacters: safe)
        else { throw URLError(.badURL) }
        return encoded
    }
}
