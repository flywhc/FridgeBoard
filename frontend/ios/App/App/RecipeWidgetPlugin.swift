import Capacitor
import Foundation
import WidgetKit

@objc(RecipeWidgetPlugin)
public final class RecipeWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "RecipeWidgetPlugin"
    public let jsName = "RecipeWidget"
    public let pluginMethods: [CAPPluginMethod] = ["publishFridges", "publishWeek", "refreshWidgets", "clearForFridge",
                                                  "clearAll", "advanceAccountGeneration"].compactMap {
        CAPPluginMethod(name: $0, returnType: CAPPluginReturnPromise)
    }

    @objc func publishFridges(_ call: CAPPluginCall) {
        mutate(call) { state in
            guard let payload = call.options?["fridges"] else { throw CocoaError(.validationMultipleErrors) }
            let fridges: [WidgetFridge] = try decode(payload)
            guard fridges.count <= 32 else { throw CocoaError(.validationMultipleErrors) }
            guard state.fridges != fridges else { return false }
            for previous in state.fridges where !fridges.contains(where: {
                $0.id == previous.id && $0.accessRole == previous.accessRole
            }) { state.clear(fridgeID: previous.id) }
            state.fridges = fridges
            return true
        }
    }

    @objc func publishWeek(_ call: CAPPluginCall) {
        mutate(call) { state in
            let week: WidgetWeek = try decode(call.options ?? [:])
            let id = week.refrigerator.id
            guard state.allows(week.refrigerator, generation: state.generation),
                  week.weekStart == WidgetWeek.currentStart(), week.entries.count <= 128,
                  week.capturedAt >= state.weeks[id]?.capturedAt ?? 0 else { return false }
            let hadFailure = state.failures.removeValue(forKey: id) != nil
            guard hadFailure || !week.isVisiblyEqual(to: state.weeks[id]) else { return false }
            state.weeks[id] = week
            return true
        }
    }

    @objc func refreshWidgets(_ call: CAPPluginCall) {
        WidgetCenter.shared.reloadTimelines(ofKind: WidgetStore.kind)
        call.resolve()
    }

    @objc func clearForFridge(_ call: CAPPluginCall) {
        guard let id = call.getString("refrigeratorId") else { return call.reject("refrigeratorId is required") }
        mutate(call) { state in state.clear(fridgeID: id); return true }
    }

    @objc func clearAll(_ call: CAPPluginCall) {
        mutate(call) { state in state = WidgetState(); return true }
    }

    @objc func advanceAccountGeneration(_ call: CAPPluginCall) { clearAll(call) }

    private func decode<T: Decodable>(_ value: Any) throws -> T {
        let data = try JSONSerialization.data(withJSONObject: value)
        guard data.count <= 512 * 1024 else { throw CocoaError(.validationMultipleErrors) }
        return try JSONDecoder().decode(T.self, from: data)
    }

    private func mutate(_ call: CAPPluginCall, _ body: (inout WidgetState) throws -> Bool) {
        do {
            let changed = try WidgetStore.update(body)
            if changed { WidgetCenter.shared.reloadTimelines(ofKind: WidgetStore.kind) }
            call.resolve()
        } catch {
            WidgetStore.logger.error("更新小组件快照失败，错误域 \((error as NSError).domain, privacy: .public)，错误码 \((error as NSError).code)")
            call.reject("recipe widget storage failed", "RECIPE_WIDGET_STORAGE_FAILED", error)
        }
    }
}
