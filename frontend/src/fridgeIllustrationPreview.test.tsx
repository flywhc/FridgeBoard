import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import type { Layout, LayoutZone } from './appTypes'
import { FridgePreviewFrame } from './FridgeLayout'
import { FridgeIllustrationPreview } from './fridgeIllustrationPreview'
import { createFridgeIllustrationPlan, WHITE_SHELF_FRONT_HEIGHT } from './fridgeIllustrationPlan'
import { setTheme } from './theme'

function zone(key: string, temperatureMode: 'cold' | 'frozen', options: { door?: boolean; slots?: number; geometry?: LayoutZone['geometry'] } = {}): LayoutZone {
  return {
    key,
    label: key,
    temperature_mode: temperatureMode,
    geometry: options.geometry ?? { x: 0, y: 0, width: 100, height: 50, layout_kind: 'vertical' },
    is_door: options.door ?? false,
    slots: Array.from({ length: options.slots ?? 2 }, (_, index) => ({ id: `${key}-${index + 1}`, key: `${key}-${index + 1}` })),
  }
}

function layout(): Layout {
  const vertical = (y: number, height: number): LayoutZone['geometry'] => ({ x: 0, y, width: 100, height, layout_kind: 'vertical' })
  return {
    refrigerator_id: 'fridge-1',
    template_key: 'top_freezer_single',
    revision: 1,
    zones: [
      zone('freezer', 'frozen', { geometry: vertical(0, 40) }),
      zone('refrigerator', 'cold', { slots: 3, geometry: vertical(40, 60) }),
      zone('door_freezer', 'frozen', { door: true, slots: 1, geometry: vertical(0, 40) }),
      zone('door', 'cold', { door: true, slots: 4, geometry: vertical(40, 60) }),
    ],
  }
}

function frenchDoorLayout(freezerSlots: number, upperSlots = 2): Layout {
  return {
    ...layout(),
    template_key: 'french_door',
    zones: [
      zone('left', 'cold', { slots: upperSlots, geometry: { x: 0, y: 0, width: 50, height: 65, layout_kind: 'vertical' } }),
      zone('right', 'cold', { slots: upperSlots, geometry: { x: 50, y: 0, width: 50, height: 65, layout_kind: 'vertical' } }),
      zone('freezer', 'frozen', { slots: freezerSlots, geometry: { x: 0, y: 65, width: 100, height: 35, layout_kind: 'vertical' } }),
    ],
  }
}

function threeDoorLayout(): Layout {
  return {
    refrigerator_id: 'three-door',
    template_key: 'three_door',
    revision: 1,
    zones: [
      zone('top', 'cold', { geometry: { x: 0, y: 0, width: 100, height: 45, layout_kind: 'vertical' } }),
      zone('middle', 'cold', { geometry: { x: 0, y: 45, width: 100, height: 15, layout_kind: 'single_row' } }),
      zone('bottom', 'frozen', { geometry: { x: 0, y: 60, width: 100, height: 40, layout_kind: 'vertical' } }),
      zone('door-top', 'cold', { door: true, geometry: { x: 0, y: 0, width: 100, height: 45, layout_kind: 'vertical' } }),
      zone('door-middle', 'cold', { door: true, slots: 1, geometry: { x: 0, y: 45, width: 100, height: 15, layout_kind: 'vertical' } }),
      zone('door-bottom', 'frozen', { door: true, geometry: { x: 0, y: 60, width: 100, height: 40, layout_kind: 'vertical' } }),
    ],
  }
}

describe('单门拟物门架边沿渲染契约', () => {
  it('白色最上层门架保留上下沿，玻璃门架只保留下沿', () => {
    const markup = renderToStaticMarkup(createElement(FridgeIllustrationPreview, { layout: layout(), variant: 'location' }))

    expect(markup.match(/fridge-illustration-rack-edge--top/g)).toHaveLength(1)
    expect(markup.match(/fridge-illustration-rack-edge--bottom/g)).toHaveLength(5)
    expect(markup).not.toContain('fridge-illustration-rack-edge--left')
    expect(markup).not.toContain('fridge-illustration-rack-edge--right')
  })

  it('白色柜体隔板不使用会在两端形成暗线的全边缘投影', () => {
    const markup = renderToStaticMarkup(createElement(FridgeIllustrationPreview, { layout: layout(), variant: 'location' }))

    expect(markup).toContain('fridge-illustration-shelf fridge-illustration-shelf--white')
    expect(markup).not.toMatch(/fridge-illustration-shelf fridge-illustration-shelf--white" filter=/)
    expect(markup).toMatch(/fridge-illustration-shelf fridge-illustration-shelf--glass" filter="url\(#shelf-shadow\)"/)
  })

  it('侧门玻璃和白色隔板只在底边绘制定向投影', () => {
    const markup = renderToStaticMarkup(createElement(FridgeIllustrationPreview, { layout: layout(), variant: 'location' }))

    expect(markup.match(/fridge-illustration-rack-shadow/g)).toHaveLength(5)
    expect(markup).not.toMatch(/fridge-illustration-rack" filter=/)
  })

  it('三门中层竖框在下方白色隔板前沿的前层渲染', () => {
    const markup = renderToStaticMarkup(createElement(FridgeIllustrationPreview, { layout: threeDoorLayout(), variant: 'location' }))

    expect(markup.indexOf('fridge-illustration-cabinet-divider')).toBeGreaterThan(markup.lastIndexOf('fridge-illustration-shelf'))
  })

  it('宽体直接使用双腔母版，不再切片、镜像或后叠加中框', () => {
    const wide: Layout = {
      refrigerator_id: 'wide-fridge', template_key: 'side_by_side', revision: 1,
      zones: [
        zone('left-cabinet', 'cold', { geometry: { x: 0, y: 0, width: 50, height: 100, layout_kind: 'vertical' } }),
        zone('right-cabinet', 'frozen', { geometry: { x: 50, y: 0, width: 50, height: 100, layout_kind: 'vertical' } }),
        zone('left-door', 'cold', { door: true, geometry: { x: 0, y: 0, width: 50, height: 100, layout_kind: 'vertical' } }),
        zone('door', 'cold', { door: true, geometry: { x: 50, y: 0, width: 50, height: 100, layout_kind: 'vertical' } }),
      ],
    }
    const markup = renderToStaticMarkup(createElement(FridgeIllustrationPreview, { layout: wide, variant: 'home' }))

    expect(markup).toContain('empty-fridge-soft3d-wide-double-door-v1.webp')
    expect(markup.match(/<image/g)).toHaveLength(1)
    expect(markup).not.toContain('fridge-illustration-sliced-shell')
    expect(markup).not.toContain('fridge-illustration-center-divider')
    expect(markup).not.toContain('scale(-1 1)')
  })
})

describe('拟物主题正式预览场景', () => {
  it.each(['freezer-1', 'door-1'])('在物品层上方显示 %s 的高亮，清除目标后移除遮罩', highlightedSlotId => {
    const props = {
      layout: layout(),
      variant: 'home' as const,
      onSelectSlot: () => undefined,
      renderSlot: () => createElement('span', null, '物品图标'),
    }
    const highlighted = renderToStaticMarkup(createElement(FridgeIllustrationPreview, { ...props, highlightedSlotId }))
    const cleared = renderToStaticMarkup(createElement(FridgeIllustrationPreview, props))

    expect(highlighted.match(/class="fridge-illustration-highlight"/g)).toHaveLength(1)
    const buttonStyle = highlighted.match(new RegExp(`<button aria-label="[^"]* ${highlightedSlotId}"[^>]* style="([^"]+)"`))?.[1]
    expect(buttonStyle).toBeDefined()
    expect(highlighted).toContain(`class="fridge-illustration-highlight" style="${buttonStyle}"`)
    expect(highlighted).toMatch(/class="fridge-illustration-highlight" style="[^"]*clip-path:polygon\(/)
    expect(highlighted.indexOf('class="fridge-illustration-highlight"')).toBeGreaterThan(highlighted.lastIndexOf('物品图标'))
    expect(cleared).not.toContain('fridge-illustration-highlight')
  })

  it('两侧门的搜索高亮沿各层门架倾斜，并尊重未分配格位的门区', () => {
    const french = frenchDoorLayout(2)
    french.zones.push(
      zone('door', 'cold', { door: true, slots: 4, geometry: { x: 0, y: 0, width: 100, height: 45, layout_kind: 'vertical' } }),
      zone('door_middle', 'cold', { door: true, slots: 0, geometry: { x: 0, y: 45, width: 100, height: 20, layout_kind: 'vertical' } }),
      zone('door_freezer', 'frozen', { door: true, slots: 2, geometry: { x: 0, y: 65, width: 100, height: 35, layout_kind: 'vertical' } }),
    )
    const { doors, viewBox } = createFridgeIllustrationPlan(french)
    for (const door of doors) {
      expect(door.slots).toHaveLength(3)
      for (const [index, slot] of door.slots.entries()) {
        const markup = renderToStaticMarkup(createElement(FridgeIllustrationPreview, {
          layout: french, variant: 'home', highlightedSlotId: slot.id, onSelectSlot: () => undefined,
          renderSlot: item => `食材 ${item.id}`,
        }))
        const style = markup.match(/class="fridge-illustration-highlight" style="([^"]+)"/)![1]
        const button = markup.match(new RegExp(`<button aria-label="[^"]* ${slot.id}"[^>]*>.*?</button>`))![0]
        expect(button).toContain(`style="${style}"`)
        expect(button).toContain(`食材 ${slot.id}`)
        const [left, top, width, height] = Array.from(style.matchAll(/(?:left|top|width|height):([^;]+)%/g), match => Number(match[1]) / 100)
        const points = Array.from(style.matchAll(/([-\d.e]+)% ([-\d.e]+)%/g), match => ({
          x: (left + width * Number(match[1]) / 100) * viewBox.width,
          y: (top + height * Number(match[2]) / 100) * viewBox.height,
        }))
        const [, , right, leftBottom] = door.racks[index].polygon
        expect(points[2].y).toBeCloseTo(right.y)
        expect(points[3].y).toBeCloseTo(leftBottom.y)
        if (index === 1) {
          expect(points[0].y).toBeCloseTo(door.racks[0].polygon[3].y + 2)
          expect(points[1].y).toBeCloseTo(door.racks[0].polygon[2].y + 2)
        }
        if (index === 2) {
          expect(points[0].y).toBeGreaterThan(door.racks[1].polygon[3].y)
          expect(points[1].y).toBeGreaterThan(door.racks[1].polygon[2].y)
        }
      }
    }
  })

  it.each([
    ['单门玻璃隔板', layout(), 'freezer-2'],
    ['单门白色隔板', layout(), 'refrigerator-2'],
    ['法式多门通宽隔板', frenchDoorLayout(3), 'freezer-2'],
  ] as const)('%s的食材与高亮共用同一轮廓', (_name, testLayout, highlightedSlotId) => {
    const markup = renderToStaticMarkup(createElement(FridgeIllustrationPreview, {
      layout: testLayout,
      variant: 'home',
      highlightedSlotId,
      onSelectSlot: () => undefined,
      renderSlot: item => `食材 ${item.id}`,
    }))
    const button = markup.match(new RegExp(`<button aria-label="[^"]* ${highlightedSlotId}"[^>]*>.*?</button>`))![0]
    const style = markup.match(/class="fridge-illustration-highlight" style="([^"]+)"/)![1]
    expect(button).toContain(`style="${style}"`)
    expect(button).toContain(`食材 ${highlightedSlotId}`)
  })

  it.each([
    ['单门顶部', layout(), 'freezer-1', true],
    ['单门底部', layout(), 'refrigerator-3', false],
    ['法式多门左上', frenchDoorLayout(2), 'left-1', true],
    ['法式多门右上', frenchDoorLayout(2), 'right-1', true],
    ['法式多门通宽底部', frenchDoorLayout(2), 'freezer-2', false],
  ] as const)('%s高亮裁掉内胆外侧的两个角', (_name, testLayout, slotId, isTop) => {
    const plan = createFridgeIllustrationPlan(testLayout)
    const slot = plan.cabinetSlots.find(slot => slot.id === slotId)!
    const [region] = slot.regions
    const edge = isTop ? Math.min : Math.max
    const ys = region.map(point => point.y)
    const xs = region.map(point => point.x)
    const atLeft = region.filter(point => point.x === Math.min(...xs)).map(point => point.y)
    const atRight = region.filter(point => point.x === Math.max(...xs)).map(point => point.y)
    expect(region.length).toBeGreaterThan(4)
    expect(edge(...ys)).not.toBe(edge(...atLeft))
    expect(edge(...ys)).not.toBe(edge(...atRight))
    if (isTop) expect(Math.min(...ys)).toBeGreaterThan(plan.cavity.y)
    if (slotId === 'refrigerator-3') expect(Math.max(...ys)).toBeGreaterThan(plan.cavity.y + plan.cavity.height)
    const markup = renderToStaticMarkup(createElement(FridgeIllustrationPreview, {
      layout: testLayout, variant: 'home', highlightedSlotId: slotId,
    }))
    expect(markup).toMatch(/class="fridge-illustration-highlight" style="[^"]*clip-path:polygon\(/)
  })

  it('法式多门冷冻格用同一个通宽区域摆放物品、点击和高亮', () => {
    const markup = renderToStaticMarkup(createElement(FridgeIllustrationPreview, {
      layout: frenchDoorLayout(2),
      variant: 'home',
      highlightedSlotId: 'freezer-1',
      onSelectSlot: () => undefined,
      renderSlot: slot => `食材 ${slot.id}`,
    }))
    const buttons = markup.match(/<button aria-label="选择freezer freezer-1"[^>]*>.*?<\/button>/g)
    expect(buttons).toHaveLength(1)
    const [button] = buttons!
    expect(button.match(/食材 freezer-1/g)).toHaveLength(1)
    const style = button.match(/ style="([^"]+)"/)?.[1]
    expect(markup).toContain(`class="fridge-illustration-highlight" style="${style}"`)
  })

  it('跨双腔的格位保留两个食材区域，并和高亮共用排除中框的轮廓', () => {
    const wide: Layout = {
      ...layout(),
      template_key: 'side_by_side',
      zones: [zone('freezer', 'frozen', { geometry: { x: 0, y: 0, width: 100, height: 100, layout_kind: 'vertical' } })],
    }
    const markup = renderToStaticMarkup(createElement(FridgeIllustrationPreview, {
      layout: wide,
      variant: 'home',
      highlightedSlotId: 'freezer-1',
      onSelectSlot: () => undefined,
      renderSlot: (slot, context) => `${slot.id} 腔体 ${context.regionIndex}`,
    }))
    const button = markup.match(/<button aria-label="选择freezer freezer-1"[^>]*>.*?<\/button>/)![0]
    const style = markup.match(/class="fridge-illustration-highlight" style="([^"]+)"/)![1]
    expect(button).toContain(`style="${style}"`)
    expect(button).toContain('freezer-1 腔体 0')
    expect(button).toContain('freezer-1 腔体 1')
  })

  it.each([0, 1, 2, 3, 4, 5, 6, 7, 8])('法式多门冷冻室配置 %i 格时使用通宽隔板且保留白色分界', count => {
    const plan = createFridgeIllustrationPlan(frenchDoorLayout(count, count === 0 ? 0 : 3))
    const cavity = plan.lowerCavity!
    const center = cavity.x + cavity.width / 2
    const spansCenter = (shelf: typeof plan.cabinetShelves[number]) => shelf.frontEdge[0].x < center && shelf.frontEdge[1].x > center
    const [boundary, ...lowerShelves] = plan.cabinetShelves.filter(spansCenter)
    expect(boundary.material).toBe('white')
    expect(lowerShelves).toHaveLength(Math.max(0, count - 1))
    expect(lowerShelves.every(shelf => shelf.material === 'glass')).toBe(true)
    const freezerSlots = plan.cabinetSlots.filter(slot => slot.zoneKey === 'freezer')
    expect(freezerSlots).toHaveLength(count)
    expect(freezerSlots.every(({ regions }) =>
      regions.length === 1 && regions[0].some(point => point.x < center) && regions[0].some(point => point.x > center),
    )).toBe(true)
    if (!count) return
    expect(freezerSlots[0].regions[0][0].y).toBeCloseTo(boundary.frontEdge[0].y + WHITE_SHELF_FRONT_HEIGHT)
    const upperShelves = plan.cabinetShelves.filter(shelf => !spansCenter(shelf))
    expect(upperShelves).toHaveLength(4)
    for (const shelf of upperShelves) {
      const inner = shelf.frontEdge[1].x < center ? 1 : 0
      expect(shelf.rearEdge[inner].x).toBe(shelf.frontEdge[inner].x)
    }
  })

  it('启用首页、创建、编辑和位置选择大预览，缩略图保留 DOM', () => {
    const meta = { setAttribute: () => undefined }
    const documentRef = {
      documentElement: { dataset: {}, style: {} },
      head: { appendChild: () => meta },
      querySelector: () => meta,
    } as unknown as Document

    setTheme('skeuomorphic', undefined, documentRef)
    try {
      for (const variant of ['home', 'setup', 'editor', 'location'] as const) {
        const markup = renderToStaticMarkup(createElement(FridgePreviewFrame, {
          layout: layout(),
          variant,
          activeZoneKey: variant === 'editor' ? 'door' : undefined,
          activeSlotId: variant === 'location' ? 'door-1' : undefined,
          onSelect: () => undefined,
          onSelectSlot: () => undefined,
        }))
        expect(markup).toContain('data-fridge-renderer="illustration"')
        expect(markup).toContain('fridge-illustration-preview')
      }

      const thumbnail = renderToStaticMarkup(createElement(FridgePreviewFrame, { layout: layout(), variant: 'thumbnail' }))
      expect(thumbnail).toContain('data-fridge-renderer="dom"')
      expect(thumbnail).toContain('open-fridge top_freezer_single')

      const otherTemplate = { ...layout(), template_key: 'mini' }
      const illustration = renderToStaticMarkup(createElement(FridgePreviewFrame, { layout: otherTemplate, variant: 'home' }))
      expect(illustration).toContain('data-fridge-renderer="illustration"')
      expect(illustration).toContain('data-illustration-template="mini"')
    } finally {
      setTheme('ink', undefined, documentRef)
    }
  })
})
