import { describe, expect, it } from 'vitest'
import { formatRecipeClipboardText, parseRecipeClipboardText } from './recipeClipboard'

describe('recipe clipboard format', () => {
  it('formats and parses a recipe with multiline method and note', () => {
    const text = formatRecipeClipboardText({
      dish_name: '番茄炒蛋',
      ingredients: [{ subcategory_name: '鸡蛋', quantity: 2, matched_category_name: '蛋类' }, { subcategory_name: '番茄', quantity: 1, matched_category_name: '蔬菜' }],
      method: '先炒蛋\n再加番茄',
      note: '少放盐',
    })
    expect(text).toBe('菜名: 番茄炒蛋\n食材：鸡蛋. 2, 蛋类;番茄. 1, 蔬菜;\n做法：```\n先炒蛋\n再加番茄\n```\n备注：```\n少放盐\n```')
    expect(parseRecipeClipboardText(text)).toEqual({
      dish_name: '番茄炒蛋',
      ingredients: [{ subcategory_name: '鸡蛋', quantity: 2, subcategory_id: null, matched_category_name: '蛋类' }, { subcategory_name: '番茄', quantity: 1, subcategory_id: null, matched_category_name: '蔬菜' }],
      method: '先炒蛋\n再加番茄',
      note: '少放盐',
    })
  })

  it('rejects text outside the clipboard contract', () => {
    expect(parseRecipeClipboardText('菜名: 炒蛋\n食材：鸡蛋×2')).toBeNull()
    expect(parseRecipeClipboardText('菜名: 炒蛋\n食材：鸡蛋. 0, 蛋类;\n做法：```\n\n```\n备注：```\n\n```')).toBeNull()
  })
})
