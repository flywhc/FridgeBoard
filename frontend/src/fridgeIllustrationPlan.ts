import './fridgeLayoutCore.js'
import { createFridgeRenderPlan, type FridgeDoorSegment, type FridgeRenderPlan } from './fridgeLayoutPlan'
import type { Layout, LayoutZone } from './appTypes'

export type IllustrationPoint = { x: number; y: number }
export type IllustrationRect = { x: number; y: number; width: number; height: number }

export type IllustrationSlot = IllustrationRect & {
  id: string
  key: string
  zoneKey: string
  zoneLabel: string
  layoutKind: LayoutZone['geometry']['layout_kind']
  temperatureMode: LayoutZone['temperature_mode']
}

export type IllustrationCabinetSlot = IllustrationSlot & {
  regions: IllustrationPoint[][]
}
type IllustrationDoorSlot = IllustrationSlot & { polygon: IllustrationPoint[]; isSegmentBoundary?: boolean }
export type IllustrationDoorOverlaySlot = Omit<IllustrationDoorSlot, keyof IllustrationRect | 'isSegmentBoundary'>

export type IllustrationDoorRack = {
  slotId: string
  temperatureMode: LayoutZone['temperature_mode']
  material: IllustrationShelfMaterial
  polygon: IllustrationPoint[]
  topEdge: [IllustrationPoint, IllustrationPoint]
}

export type IllustrationShelfMaterial = 'glass' | 'white'

export const WHITE_SHELF_FRONT_HEIGHT = 18
export const GLASS_SHELF_FRONT_STROKE = 9
export const CABINET_DIVIDER_WIDTH = 10
const DOOR_RACK_BOTTOM_STROKE = 4
const SINGLE_CAVITY_RIGHT_INSET = 17
const LOWER_CAVITY_LEFT_INSET = 7
const LOWER_CAVITY_RIGHT_INSET = 9

export type IllustrationShelf = {
  slotId?: string
  material: IllustrationShelfMaterial
  polygon: IllustrationPoint[]
  rearEdge: [IllustrationPoint, IllustrationPoint]
  frontEdge: [IllustrationPoint, IllustrationPoint]
}

export type IllustrationCabinetDivider = {
  x: number
  y: number
  height: number
}

export type IllustrationDoor = {
  id: string
  side: 'left' | 'right'
  outer: IllustrationPoint[]
  inner: IllustrationPoint[]
  slots: IllustrationDoorOverlaySlot[]
  racks: IllustrationDoorRack[]
}

export type FridgeIllustrationPlan = {
  templateKey: Layout['template_key']
  viewBox: { width: number; height: number }
  shell: IllustrationRect
  cavity: IllustrationRect
  cavities: IllustrationRect[]
  shellAsset: 'single-cavity' | 'dual-cavity'
  lowerCavity?: IllustrationRect
  cabinetSlots: IllustrationCabinetSlot[]
  cabinetShelves: IllustrationShelf[]
  cabinetDividers: IllustrationCabinetDivider[]
  doors: IllustrationDoor[]
  hinges: IllustrationPoint[]
}

type IllustrationScene = Omit<FridgeIllustrationPlan, 'templateKey' | 'lowerCavity' | 'cabinetSlots' | 'cabinetShelves' | 'cabinetDividers' | 'doors' | 'hinges'> & {
  doorPlanes: Array<Pick<IllustrationDoor, 'id' | 'side' | 'outer' | 'inner'>>
}

const STANDARD_SCENE: IllustrationScene = {
  viewBox: { width: 1005, height: 1227 },
  shell: { x: 20, y: 20, width: 965, height: 1187 },
  cavity: { x: 66, y: 99, width: 545, height: 980 },
  cavities: [{ x: 66, y: 99, width: 545, height: 980 }],
  shellAsset: 'single-cavity',
  doorPlanes: [{
    id: 'right-door',
    side: 'right',
    outer: [{ x: 619, y: 74 }, { x: 934, y: 20 }, { x: 985, y: 1207 }, { x: 619, y: 1109 }],
    inner: [{ x: 630, y: 106 }, { x: 886, y: 82 }, { x: 886, y: 1157 }, { x: 630, y: 1067 }],
  }],
}

const WIDE_LEFT_DOOR: Pick<IllustrationDoor, 'id' | 'side' | 'outer' | 'inner'> = {
  id: 'left-door',
  side: 'left',
  outer: [{ x: 25, y: 42 }, { x: 338, y: 87 }, { x: 338, y: 1022 }, { x: 25, y: 1078 }],
  inner: [{ x: 105, y: 97 }, { x: 318, y: 126 }, { x: 318, y: 994 }, { x: 105, y: 1045 }],
}

const WIDE_RIGHT_DOOR: Pick<IllustrationDoor, 'id' | 'side' | 'outer' | 'inner'> = {
  id: 'right-door',
  side: 'right',
  outer: [{ x: 1089, y: 87 }, { x: 1402, y: 42 }, { x: 1402, y: 1078 }, { x: 1089, y: 1022 }],
  inner: [{ x: 1096, y: 126 }, { x: 1322, y: 97 }, { x: 1322, y: 1045 }, { x: 1096, y: 994 }],
}

const WIDE_SCENE: IllustrationScene = {
  viewBox: { width: 1427, height: 1102 },
  shell: { x: 0, y: 0, width: 1427, height: 1102 },
  cavity: { x: 347, y: 110, width: 731, height: 880 },
  cavities: [
    { x: 347, y: 110, width: 345, height: 880 },
    { x: 733, y: 110, width: 345, height: 880 },
  ],
  shellAsset: 'dual-cavity',
  doorPlanes: [WIDE_LEFT_DOOR, WIDE_RIGHT_DOOR],
}

// 沿贴图里的内胆阴影取点，排除圆角外侧的亮色外框。坐标与对应贴图共用同一视图框。
type CavityContour = ReadonlyArray<readonly [x: number, y: number]>
const STANDARD_SHADOW = {
  top: [[66, 146], [73, 123], [87, 109], [108, 104], [551, 104], [575, 111], [591, 129], [600, 148]],
  bottom: [[66, 1044], [78, 1065], [91, 1076], [113, 1083], [551, 1083], [574, 1076], [589, 1064], [600, 1046]],
} satisfies Record<string, CavityContour>
const WIDE_SHADOWS = [
  {
    top: [[347, 151], [355, 133], [370, 119], [389, 114], [653, 114], [670, 119], [681, 130], [690, 148]],
    bottom: [[347, 942], [357, 961], [371, 974], [389, 980], [652, 980], [672, 974], [683, 960], [690, 943]],
  },
  {
    top: [[733, 148], [742, 130], [753, 119], [771, 114], [1035, 114], [1051, 120], [1066, 134], [1078, 151]],
    bottom: [[733, 943], [743, 960], [754, 974], [772, 980], [1032, 980], [1050, 975], [1065, 961], [1078, 943]],
  },
] satisfies Array<Record<string, CavityContour>>
const LOWER_CAVITY_SHADOW_BOTTOM = [
  [354, 958], [369, 968], [391, 978], [414, 983], [1010, 983], [1033, 978], [1055, 969], [1069, 958],
] satisfies CavityContour

function sceneFor(renderPlan: FridgeRenderPlan): IllustrationScene {
  return renderPlan.wide ? WIDE_SCENE : STANDARD_SCENE
}

function slotsForRect(zone: LayoutZone, rect: IllustrationRect): IllustrationSlot[] {
  const count = Math.max(zone.slots.length, 1)
  const isRow = zone.geometry.layout_kind === 'single_row'
  return zone.slots.map((slot, index) => ({
    id: slot.id,
    key: slot.key,
    zoneKey: zone.key,
    zoneLabel: zone.label,
    layoutKind: zone.geometry.layout_kind,
    temperatureMode: zone.temperature_mode,
    x: rect.x + (isRow ? rect.width * index / count : 0),
    y: rect.y + (isRow ? 0 : rect.height * index / count),
    width: isRow ? rect.width / count : rect.width,
    height: isRow ? rect.height : rect.height / count,
  }))
}

function mapPercentRect(cavity: IllustrationRect, x: number, y: number, width: number, height: number): IllustrationRect {
  return {
    x: cavity.x + cavity.width * x / 100,
    y: cavity.y + cavity.height * y / 100,
    width: cavity.width * width / 100,
    height: cavity.height * height / 100,
  }
}

function mapCabinetRect(scene: IllustrationScene, x: number, y: number, width: number, height: number): IllustrationRect {
  if (scene.shellAsset === 'single-cavity') return mapPercentRect(scene.cavity, x, y, width, height)

  const [left, right] = scene.cavities
  const start = x < 50
    ? left.x + left.width * x / 50
    : right.x + right.width * (x - 50) / 50
  const endPercent = x + width
  const end = endPercent <= 50
    ? left.x + left.width * endPercent / 50
    : right.x + right.width * (endPercent - 50) / 50
  return {
    x: start,
    y: scene.cavity.y + scene.cavity.height * y / 100,
    width: end - start,
    height: scene.cavity.height * height / 100,
  }
}

function cabinetSlots(renderPlan: FridgeRenderPlan, scene: IllustrationScene): IllustrationSlot[] {
  const regions = renderPlan.wide
    ? renderPlan.cabinetZones.map(zone => ({ zone: zone.zone, rect: mapCabinetRect(scene, zone.x, zone.y, zone.width, zone.height) }))
    : renderPlan.cabinetBands.flatMap(band => band.zones.map(zone => ({
      zone: zone.zone,
      rect: mapCabinetRect(scene, zone.x, band.top, zone.width, band.height),
    })))
  return regions.flatMap(({ zone, rect }) => slotsForRect(zone, rect))
}

function cabinetShelves(
  slots: IllustrationSlot[], cavities: IllustrationRect[], whiteBoundaryYs: number[], lowerCavity?: IllustrationRect,
): IllustrationShelf[] {
  const cavityTop = Math.min(...cavities.map(cavity => cavity.y))
  const cavityBottom = Math.max(...cavities.map(cavity => cavity.y + cavity.height))
  const boundaryGroups = new Map<number, IllustrationSlot[]>()
  for (const slot of slots) {
    const y = Math.round((slot.y + slot.height) * 10) / 10
    if (y >= cavityBottom - 1) continue
    const group = boundaryGroups.get(y) ?? []
    group.push(slot)
    boundaryGroups.set(y, group)
  }
  const lowerBoundaryY = lowerCavity && Math.round(lowerCavity.y * 10) / 10
  // 冷藏和冷冻之间是柜体结构，即使双方都没有可用格位也要绘制。
  if (lowerBoundaryY !== undefined) boundaryGroups.set(lowerBoundaryY, [])
  const levels = [...boundaryGroups.keys()].sort((left, right) => left - right)
  const middleLevel = levels[Math.floor(levels.length / 2)]

  return levels.flatMap(y => {
    if (lowerCavity && y === lowerBoundaryY) {
      // 前沿从贴图接缝开始，台面向上延伸到中柱后方。
      const { x, width } = lowerCavity
      const rearEdge: IllustrationShelf['rearEdge'] = [{ x: x + 37, y: y - 26 }, { x: x + width - 43, y: y - 26 }]
      const frontEdge: IllustrationShelf['frontEdge'] = [{ x: x + 3, y }, { x: x + width - LOWER_CAVITY_RIGHT_INSET, y }]
      return { material: 'white', rearEdge, frontEdge, polygon: [rearEdge[0], rearEdge[1], frontEdge[1], frontEdge[0]] }
    }
    const group = boundaryGroups.get(y)!
    const left = Math.min(...group.map(slot => slot.x))
    const right = Math.max(...group.map(slot => slot.x + slot.width))
    const useLowerCavity = lowerCavity && y > lowerCavity.y
    return (useLowerCavity ? [lowerCavity] : cavities).flatMap((cavity, cavityIndex) => {
      const level = Math.max(0, Math.min(1, (y - cavityTop) / (cavityBottom - cavityTop)))
      const isWhiteBoundary = whiteBoundaryYs.some(value => Math.abs(value - y) < .1)
      const material = isWhiteBoundary || (!lowerCavity && !whiteBoundaryYs.length && y === middleLevel) ? 'white' : 'glass'
      const splitSide = !useLowerCavity && cavities.length === 2 ? cavityIndex : undefined
      const rightInset = useLowerCavity ? LOWER_CAVITY_RIGHT_INSET : SINGLE_CAVITY_RIGHT_INSET
      const leftInset = useLowerCavity ? LOWER_CAVITY_LEFT_INSET : -2
      return shelfInCavity(cavity, left, right, y, level, material, leftInset, rightInset, group[0].id, splitSide)
    })
  })
}

function shelfInCavity(
  cavity: IllustrationRect, left: number, right: number, y: number, level: number,
  material: IllustrationShelfMaterial, leftInset: number, rightInset: number, slotId: string, splitSide?: number,
): IllustrationShelf | [] {
  const segmentLeft = Math.max(left, cavity.x)
  const segmentRight = Math.min(right, cavity.x + cavity.width)
  if (segmentRight - segmentLeft < 1) return []
  const depth = 18 + 16 * level
  const rearEdge: [IllustrationPoint, IllustrationPoint] = [
    { x: Math.max(cavity.x + 16, segmentLeft + 28 + 7 * level), y: y - depth * .42 },
    { x: Math.min(cavity.x + cavity.width - 20, segmentRight - 53 - 4 * level), y: y - depth * .42 },
  ]
  const frontEdge: [IllustrationPoint, IllustrationPoint] = [
    { x: segmentLeft + leftInset, y: y + depth * .58 },
    { x: segmentRight - rightInset, y: y + depth * .58 },
  ]
  if (splitSide !== undefined) {
    const dividerEdgeX = splitSide === 0 ? cavity.x + cavity.width - 7 : cavity.x + 9
    if (splitSide === 0) {
      rearEdge[0].x += 6
      frontEdge[0].x += 6
      rearEdge[1].x = dividerEdgeX
      frontEdge[1].x = dividerEdgeX
      if (material === 'glass') {
        rearEdge[1].x -= 2
        frontEdge[1].x -= 2
      } else {
        rearEdge[1].x += 2
        frontEdge[1].x += 2
      }
    } else {
      rearEdge[0].x = dividerEdgeX
      frontEdge[0].x = dividerEdgeX
      if (material === 'white') {
        rearEdge[0].x -= 2
        frontEdge[0].x -= 2
      }
      rearEdge[1].x = 1031
    }
  } else if (material === 'white') {
    rearEdge[0].x -= 2
    frontEdge[0].x -= 2
  }
  return {
    slotId,
    material,
    polygon: [rearEdge[0], rearEdge[1], frontEdge[1], frontEdge[0]],
    rearEdge,
    frontEdge,
  }
}

function shelfBoundaryY(shelf: IllustrationShelf): number {
  return shelf.rearEdge[0].y + (shelf.frontEdge[0].y - shelf.rearEdge[0].y) * .42
}

function slotEdgePoints(x: number, right: number, y: number, contour?: CavityContour): IllustrationPoint[] {
  if (!contour) return [{ x, y }, { x: right, y }]
  const edgeY = (at: number) => {
    const index = contour.findIndex(([end]) => end > at)
    if (index <= 0) return contour[index === 0 ? 0 : contour.length - 1][1]
    const [start, startY] = contour[index - 1]
    const [end, endY] = contour[index]
    return startY + (endY - startY) * (at - start) / (end - start)
  }
  return [
    { x, y: edgeY(x) },
    ...contour.filter(([at]) => at > x && at < right).map(([at, edge]) => ({ x: at, y: edge })),
    { x: right, y: edgeY(right) },
  ]
}

function visibleSlotPolygon(upper: IllustrationPoint[], lower: IllustrationPoint[]): IllustrationPoint[] {
  if (upper[0].y < lower[0].y && upper.at(-1)!.y < lower.at(-1)!.y) {
    return [...upper, ...lower.reverse()]
  }
  // 密集分格时，底部圆角可能伸进上一层。只保留底部阴影与本格相交的部分。
  if (upper.length !== 2 || upper[0].y !== upper[1].y) return []
  const top = upper[0].y
  const visible = lower.flatMap((point, index) => {
    const previous = lower[index - 1]
    const crossing = previous && (previous.y > top) !== (point.y > top)
    const intersection = crossing
      ? [{ x: previous.x + (point.x - previous.x) * (top - previous.y) / (point.y - previous.y), y: top }]
      : []
    return point.y > top ? [...intersection, point] : intersection
  })
  if (visible.length < 2) return []
  return [{ x: visible[0].x, y: top }, { x: visible.at(-1)!.x, y: top }, ...visible.reverse()]
}

/** 每格包含下方托板，上下两格在托板前沿底部交界。 */
function cabinetSlotRegions(scene: IllustrationScene, slot: IllustrationSlot, shelves: IllustrationShelf[], dividers: IllustrationCabinetDivider[], lowerCavity?: IllustrationRect): IllustrationCabinetSlot['regions'] {
  const boundary = slot.y + slot.height
  const useLowerCavity = lowerCavity && slot.y >= lowerCavity.y - .1
  return (useLowerCavity ? [lowerCavity] : scene.cavities).flatMap((cavity, index) => {
    const rightInset = useLowerCavity ? LOWER_CAVITY_RIGHT_INSET : scene.shellAsset === 'single-cavity' ? SINGLE_CAVITY_RIGHT_INSET : index === 0 ? 5 : 14
    const divider = dividers.find(frame => frame.y < boundary && frame.y + frame.height > slot.y)
    const halfDivider = CABINET_DIVIDER_WIDTH / 2
    const startsAtDivider = divider && Math.abs(divider.x - slot.x) < .1
    const endsAtDivider = divider && Math.abs(divider.x - (slot.x + slot.width)) < .1
    const x = Math.max(slot.x + (startsAtDivider ? halfDivider : 0), cavity.x + (useLowerCavity ? LOWER_CAVITY_LEFT_INSET : 0))
    const right = Math.min(slot.x + slot.width - (endsAtDivider ? halfDivider : 0), cavity.x + cavity.width - rightInset)
    if (right <= x) return []

    const shelfAt = (y: number) => shelves.find(shelf =>
      Math.abs((shelf.slotId === undefined ? shelf.frontEdge[0].y : shelfBoundaryY(shelf)) - y) < .1
      && shelf.frontEdge[0].x < right && shelf.frontEdge[1].x > x,
    )
    const upperShelf = shelfAt(slot.y)
    const lowerShelf = shelfAt(boundary)
    const slotEdge = (shelf: IllustrationShelf | undefined, y: number) => shelf
      ? shelf.frontEdge[0].y + (useLowerCavity && shelf.material === 'white' ? WHITE_SHELF_FRONT_HEIGHT : 0)
      : y
    const bottom = slotEdge(lowerShelf, boundary)
    const top = upperShelf
      ? upperShelf.frontEdge[0].y + (upperShelf.material === 'white' ? WHITE_SHELF_FRONT_HEIGHT : GLASS_SHELF_FRONT_STROKE / 2)
      : slot.y
    const shadow = scene.shellAsset === 'single-cavity' ? STANDARD_SHADOW : WIDE_SHADOWS[index]
    const topContour = !upperShelf && Math.abs(slot.y - scene.cavity.y) < .1 ? shadow.top : undefined
    const bottomContour = !lowerShelf && Math.abs(boundary - (scene.cavity.y + scene.cavity.height)) < .1
      ? useLowerCavity ? LOWER_CAVITY_SHADOW_BOTTOM : shadow.bottom
      : undefined
    const polygon = visibleSlotPolygon(slotEdgePoints(x, right, top, topContour), slotEdgePoints(x, right, bottom, bottomContour))
    return polygon.length ? [polygon] : []
  })
}

function cabinetDividers(renderPlan: FridgeRenderPlan, scene: IllustrationScene, templateKey: Layout['template_key'], shelves: IllustrationShelf[]): IllustrationCabinetDivider[] {
  if (templateKey !== 'three_door') return []
  return renderPlan.cabinetBands.flatMap(band => band.zones
    .filter(zone => zone.layoutKind === 'single_row')
    .map(zone => {
      const rect = mapCabinetRect(scene, zone.x, band.top, zone.width, band.height)
      const slotCount = Math.max(zone.slots.length, 1)
      const upperBoundary = scene.cavity.y + scene.cavity.height * band.top / 100
      const lowerBoundary = upperBoundary + scene.cavity.height * band.height / 100
      const upperShelf = shelves.find(shelf => Math.abs(shelfBoundaryY(shelf) - upperBoundary) < .1)
      const lowerShelf = shelves.find(shelf => Math.abs(shelfBoundaryY(shelf) - lowerBoundary) < .1)
      const y = upperShelf ? upperShelf.frontEdge[0].y + WHITE_SHELF_FRONT_HEIGHT : rect.y
      const bottom = lowerShelf?.frontEdge[0].y ?? rect.y + rect.height
      return { x: rect.x + rect.width / slotCount, y, height: Math.max(1, bottom - y) }
    }))
}

function mapDoorPoint(inner: IllustrationPoint[], u: number, v: number): IllustrationPoint {
  const [topLeft, topRight, bottomRight, bottomLeft] = inner
  const left = {
    x: topLeft.x + (bottomLeft.x - topLeft.x) * v,
    y: topLeft.y + (bottomLeft.y - topLeft.y) * v,
  }
  const right = {
    x: topRight.x + (bottomRight.x - topRight.x) * v,
    y: topRight.y + (bottomRight.y - topRight.y) * v,
  }
  return { x: left.x + (right.x - left.x) * u, y: left.y + (right.y - left.y) * u }
}

function doorSlots(segments: FridgeDoorSegment[], inner: IllustrationPoint[]): IllustrationDoorSlot[] {
  return segments.flatMap(segment => {
    const count = Math.max(segment.slots.length, 1)
    return segment.slots.map((slot, index) => {
      const top = (segment.top + segment.height * index / count) / 100
      const bottom = (segment.top + segment.height * (index + 1) / count) / 100
      const leftTop = mapDoorPoint(inner, 0, top)
      const rightTop = mapDoorPoint(inner, 1, top)
      const rightBottom = mapDoorPoint(inner, 1, bottom)
      const leftBottom = mapDoorPoint(inner, 0, bottom)
      const polygon = [leftTop, rightTop, rightBottom, leftBottom]
      const xs = polygon.map(point => point.x)
      const ys = polygon.map(point => point.y)
      return {
        id: slot.id,
        key: slot.key,
        zoneKey: segment.zone.key,
        zoneLabel: segment.zone.label,
        layoutKind: segment.zone.geometry.layout_kind,
        temperatureMode: segment.zone.temperature_mode,
        x: Math.min(...xs),
        y: Math.min(...ys),
        width: Math.max(...xs) - Math.min(...xs),
        height: Math.max(...ys) - Math.min(...ys),
        polygon,
        isSegmentBoundary: index === count - 1,
      }
    })
  })
}

function doorSlotPolygon(
  slot: IllustrationDoorSlot, rack: IllustrationDoorRack,
  previousSlot: IllustrationDoorSlot | undefined, previousRack: IllustrationDoorRack | undefined,
): IllustrationPoint[] {
  const [leftTop, rightTop] = slot.polygon
  const [, , rightBottom, leftBottom] = rack.polygon
  // 不可用门区会留下空白，只有相邻格位才共用同一条门架边线。
  const adjacent = previousSlot && Math.abs(previousSlot.polygon[3].y - leftTop.y) < .1
  const upperEdge = adjacent && previousRack
    ? [previousRack.polygon[3], previousRack.polygon[2]].map(point => ({ ...point, y: point.y + DOOR_RACK_BOTTOM_STROKE / 2 }))
    : [leftTop, rightTop]
  return [...upperEdge, rightBottom, leftBottom]
}

function doorRacks(slots: IllustrationDoorSlot[], side: IllustrationDoor['side'], bottomWhite: boolean, segmentWhite: boolean): IllustrationDoorRack[] {
  return slots.map((slot, index) => {
    const [, , sourceBottomRight, sourceBottomLeft] = slot.polygon
    const baseDepth = Math.min(slot.height * .15, 30)
    const level = slots.length === 1 ? 1 : index / (slots.length - 1)
    const nearLift = 10 + 8 * level ** 5
    const bottomLeft = side === 'left'
      ? { x: sourceBottomLeft.x, y: sourceBottomLeft.y - nearLift }
      : sourceBottomLeft
    const bottomRight = side === 'right'
      ? { x: sourceBottomRight.x, y: sourceBottomRight.y - nearLift }
      : sourceBottomRight
    const leftDepth = side === 'left' ? baseDepth * 1.08 : baseDepth
    const rightDepth = side === 'right' ? baseDepth * 1.08 : baseDepth
    const topEdge: [IllustrationPoint, IllustrationPoint] = [
      { x: bottomLeft.x, y: bottomLeft.y - leftDepth },
      { x: bottomRight.x, y: bottomRight.y - rightDepth },
    ]
    return {
      slotId: slot.id,
      temperatureMode: slot.temperatureMode,
      material: segmentWhite
        ? (slot.isSegmentBoundary ? 'white' : 'glass')
        : bottomWhite
          ? (index === slots.length - 1 ? 'white' : 'glass')
          : (slot.temperatureMode === 'frozen' ? 'white' : 'glass'),
      polygon: [topEdge[0], topEdge[1], bottomRight, bottomLeft],
      topEdge,
    }
  })
}

function hinges(scene: IllustrationScene, renderPlan: FridgeRenderPlan): IllustrationPoint[] {
  if (renderPlan.wide) {
    return scene.doorPlanes.map(door => ({
      x: door.side === 'left' ? door.inner[1].x : door.inner[0].x,
      y: scene.shell.y + scene.shell.height * .25,
    }))
  }
  return renderPlan.hingeTracks[0].positions.map(position => ({ x: 622, y: scene.shell.y + scene.shell.height * position / 100 }))
}

/** 由共享布局计划生成主题无关的 Soft-3D 场景，模板和分格数量不写死在皮肤层。 */
export function createFridgeIllustrationPlan(layout: Layout): FridgeIllustrationPlan {
  const renderPlan = createFridgeRenderPlan(layout)
  const scene = sceneFor(renderPlan)
  const cabinetSlotsList = cabinetSlots(renderPlan, scene)
  const lowerZone = renderPlan.cabinetZones.find(zone => zone.x === 0 && zone.width === 100 && zone.y > 0 && zone.y + zone.height === 100)
  const lowerCavity = lowerZone && mapPercentRect(scene.cavity, lowerZone.x, lowerZone.y, lowerZone.width, lowerZone.height)
  const whiteBoundaryYs = layout.template_key === 'three_door'
    ? renderPlan.cabinetBands.slice(0, -1).map(band => scene.cavity.y + scene.cavity.height * (band.top + band.height) / 100)
    : []
  const shelves = cabinetShelves(cabinetSlotsList, scene.cavities, whiteBoundaryYs, lowerCavity)
  const dividers = cabinetDividers(renderPlan, scene, layout.template_key, shelves)
  const cabinetSlotsWithRegions = cabinetSlotsList.map(slot => ({
    ...slot,
    regions: cabinetSlotRegions(scene, slot, shelves, dividers, lowerCavity),
  }))
  const doors = scene.doorPlanes.map(plane => {
    const segments = plane.side === 'left' ? renderPlan.doorPanels.left : renderPlan.doorPanels.right
    const slots = doorSlots(segments, plane.inner)
    const racks = doorRacks(slots, plane.side, scene.shellAsset === 'dual-cavity', layout.template_key === 'three_door')
    return {
      ...plane,
      slots: slots.map((slot, index) => ({
        ...slot,
        polygon: doorSlotPolygon(slot, racks[index], slots[index - 1], racks[index - 1]),
      })),
      racks,
    }
  })
  return {
    templateKey: layout.template_key,
    viewBox: scene.viewBox,
    shell: scene.shell,
    cavity: scene.cavity,
    cavities: scene.cavities,
    shellAsset: scene.shellAsset,
    lowerCavity,
    cabinetSlots: cabinetSlotsWithRegions,
    cabinetShelves: shelves,
    cabinetDividers: dividers,
    doors,
    hinges: hinges(scene, renderPlan),
  }
}

export function polygonPoints(points: IllustrationPoint[]): string {
  return points.map(point => `${point.x},${point.y}`).join(' ')
}
