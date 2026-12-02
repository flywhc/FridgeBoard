import type { RecipeEntry, RecipeIngredient } from './appTypes'

const RECIPE_CLIPBOARD_PATTERN = /^菜名\s*[:：]\s*(?<dish>[^\n]+)\n食材\s*[:：]\s*(?<ingredients>[^\n]*)\n做法\s*[:：]\s*```\n(?<method>[\s\S]*?)\n```\n备注\s*[:：]\s*```\n(?<note>[\s\S]*?)\n```\s*$/

/** 将一条食谱转换为可跨设备传递的纯文本格式。 */
export function formatRecipeClipboardText(entry: Pick<RecipeEntry, 'dish_name' | 'ingredients' | 'method' | 'note'>): string {
  const ingredients = entry.ingredients.map(ingredient => {
    const category = ingredient.matched_category_name?.trim() || ingredient.subcategory_name.trim()
    return `${ingredient.subcategory_name.trim()}. ${ingredient.quantity}, ${category};`
  }).join('')
  return [
    `菜名: ${entry.dish_name.trim()}`,
    `食材：${ingredients}`,
    '做法：```',
    entry.method?.trim() ?? '',
    '```',
    '备注：```',
    entry.note?.trim() ?? '',
    '```',
  ].join('\n')
}

/** 解析剪切板中的单条食谱，格式不完整或含非法食材时返回 null。 */
export function parseRecipeClipboardText(value: string): Pick<RecipeEntry, 'dish_name' | 'ingredients' | 'method' | 'note'> | null {
  const match = RECIPE_CLIPBOARD_PATTERN.exec(value.trim())
  if (!match?.groups?.dish?.trim()) return null
  const ingredients = parseIngredients(match.groups.ingredients)
  if (ingredients === null) return null
  return {
    dish_name: match.groups.dish.trim(),
    ingredients,
    method: match.groups.method.trim() || null,
    note: match.groups.note.trim() || null,
  }
}

function parseIngredients(value: string): RecipeIngredient[] | null {
  if (!value.trim()) return []
  const ingredients: RecipeIngredient[] = []
  for (const rawItem of value.split(';')) {
    const item = rawItem.trim()
    if (!item) continue
    const match = /^(?<name>[^.]+)\.\s*(?<quantity>\d+(?:\.\d+)?),\s*(?<category>[^,]+)$/.exec(item)
    if (!match?.groups) return null
    const quantity = Number(match.groups.quantity)
    const name = match.groups.name.trim()
    const category = match.groups.category.trim()
    if (!name || !category || !Number.isFinite(quantity) || quantity <= 0) return null
    ingredients.push({ subcategory_name: name, quantity, subcategory_id: null, matched_category_name: category })
  }
  return ingredients
}
