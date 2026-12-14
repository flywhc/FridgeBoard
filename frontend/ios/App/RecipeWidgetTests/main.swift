import Foundation

let fridge = WidgetFridge(id: "fridge", name: "厨房冰箱", accessRole: .owner)
let completed = WidgetRecipe(id: "done", weekday: 0, label: "周一", dishName: "清蒸鲈鱼",
                             ingredientsDisplay: [], completed: true, missingCount: 0)
let pending = WidgetRecipe(id: "pending", weekday: 4, label: "周五", dishName: "番茄炒蛋",
                           ingredientsDisplay: [.init(displayText: "鸡蛋", missing: false),
                                                .init(displayText: "番茄×2", missing: true)],
                           completed: false, missingCount: 1)
let week = WidgetWeek(refrigerator: fridge, weekStart: "2026-12-14", capturedAt: 1, entries: [completed, pending])
precondition(week.ordered.map(\.id) == ["pending", "done"])
precondition(pending.summary.map(\.displayText) == ["番茄×2", "鸡蛋"])
precondition(WidgetRecipe.abbreviate("123456789", to: 8) == "1234567…")
let page = WidgetPage(requested: 5, total: 5, rows: 2)
precondition(page.index == 2 && page.count == 3 && page.range == 4..<5)
precondition(WidgetPage(requested: -1, total: 0, rows: 0).range.isEmpty)
var state = WidgetState(fridges: [fridge], weeks: [fridge.id: week], pages: [fridge.id + "|small|true": 2])
precondition(state.week(for: fridge, starting: week.weekStart) == week)
precondition(state.week(for: fridge, starting: "2026-12-21") == nil)
precondition(!state.allows(fridge, generation: UUID()))
precondition(state.allows(fridge, generation: state.generation))
let otherRole = WidgetFridge(id: fridge.id, name: fridge.name, accessRole: .dailyAccess)
precondition(state.week(for: otherRole, starting: week.weekStart) == nil)
state.clear(fridgeID: fridge.id)
precondition(state.fridges.isEmpty && state.weeks.isEmpty && state.pages.isEmpty)
print("iOS 小组件规则检查通过")
