import type { CSSProperties, ReactNode } from 'react'
import type { Layout, LayoutZone } from './appTypes'
import singleCavityShellAsset from './assets/fridge/empty-fridge-soft3d-top-freezer-single.webp'
import dualCavityShellAsset from './assets/fridge/empty-fridge-soft3d-wide-double-door-v1.webp'
import type { FridgePreviewVariant, SlotRenderContext } from './FridgeLayout'
import { CABINET_DIVIDER_WIDTH, createFridgeIllustrationPlan, GLASS_SHELF_FRONT_STROKE, polygonPoints, WHITE_SHELF_FRONT_HEIGHT, type IllustrationCabinetDivider, type IllustrationDoorRack, type IllustrationRect, type IllustrationCabinetSlot, type IllustrationDoorSlot, type IllustrationPoint } from './fridgeIllustrationPlan'

type FridgeIllustrationPreviewProps = {
  layout: Layout
  variant: FridgePreviewVariant
  activeZoneKey?: string
  activeSlotId?: string
  highlightedSlotId?: string
  onSelect?: (zoneKey: string) => void
  onSelectSlot?: (slotId: string) => void
  renderSlot?: (slot: LayoutZone['slots'][number], context: SlotRenderContext) => ReactNode
}

type SlotOverlay = {
  slot: IllustrationCabinetSlot | IllustrationDoorSlot
  style: CSSProperties
  contentRegions: CSSProperties[]
}

function DoorRack({ rack }: { rack: IllustrationDoorRack }) {
  const [, , bottomRight, bottomLeft] = rack.polygon
  return <g className={`fridge-illustration-rack fridge-illustration-rack--${rack.material}`}>
    <path
      className="fridge-illustration-rack-shadow"
      d={`M ${bottomLeft.x} ${bottomLeft.y + 4} L ${bottomRight.x} ${bottomRight.y + 4}`}
    />
    <polygon points={polygonPoints(rack.polygon)} />
    {rack.material === 'white' && <>
      <path className="fridge-illustration-rack-edge fridge-illustration-rack-edge--top" d={`M ${rack.topEdge[0].x} ${rack.topEdge[0].y} L ${rack.topEdge[1].x} ${rack.topEdge[1].y}`} />
    </>}
    <path className="fridge-illustration-rack-edge fridge-illustration-rack-edge--bottom" d={`M ${bottomLeft.x} ${bottomLeft.y} L ${bottomRight.x} ${bottomRight.y}`} />
  </g>
}

function CabinetDivider({ divider }: { divider: IllustrationCabinetDivider }) {
  return <g className="fridge-illustration-cabinet-divider">
    <rect className="fridge-illustration-cabinet-divider-shadow fridge-illustration-cabinet-divider-shadow--left" height={divider.height} width="6" x={divider.x - 8} y={divider.y} />
    <rect className="fridge-illustration-cabinet-divider-shadow fridge-illustration-cabinet-divider-shadow--right" height={divider.height} width="6" x={divider.x + 2} y={divider.y} />
    <rect className="fridge-illustration-cabinet-divider-frame" fill="#f5f1e8" height={divider.height} width={CABINET_DIVIDER_WIDTH} x={divider.x - CABINET_DIVIDER_WIDTH / 2} y={divider.y} />
  </g>
}

function overlayStyle(slot: IllustrationRect, width: number, height: number): CSSProperties {
  return {
    left: `${slot.x / width * 100}%`,
    top: `${slot.y / height * 100}%`,
    width: `${slot.width / width * 100}%`,
    height: `${slot.height / height * 100}%`,
  }
}

function clippedOverlayStyle(slot: IllustrationRect, polygon: IllustrationPoint[], width: number, height: number): CSSProperties {
  const points = polygon.map(point => `${(point.x - slot.x) / slot.width * 100}% ${(point.y - slot.y) / slot.height * 100}%`).join(', ')
  return { ...overlayStyle(slot, width, height), clipPath: `polygon(${points})` }
}

function cabinetOverlay(regions: IllustrationRect[], width: number, height: number) {
  const [left, right] = regions
  if (!right) return { style: overlayStyle(left, width, height), contentRegions: [] }

  const y = Math.min(left.y, right.y)
  const bounds = {
    x: left.x, y, width: right.x + right.width - left.x,
    height: Math.max(left.y + left.height, right.y + right.height) - y,
  }
  // 沿同一路径往返连接两侧轮廓，保留一个可聚焦按钮，同时排除中框的点击范围。
  const polygon = regions.flatMap(rect => [
    { x: rect.x, y: rect.y },
    { x: rect.x + rect.width, y: rect.y },
    { x: rect.x + rect.width, y: rect.y + rect.height },
    { x: rect.x, y: rect.y + rect.height },
    { x: rect.x, y: rect.y },
  ])
  return {
    style: clippedOverlayStyle(bounds, polygon, width, height),
    contentRegions: regions.map(rect => overlayStyle({ ...rect, x: rect.x - bounds.x, y: rect.y - bounds.y }, bounds.width, bounds.height)),
  }
}

/** 渲染共享布局计划映射出的 Soft-3D 皮肤，格位内容和交互仍由 DOM 承载。 */
export function FridgeIllustrationPreview({ layout, variant, activeZoneKey, activeSlotId, highlightedSlotId, onSelect, onSelectSlot, renderSlot }: FridgeIllustrationPreviewProps) {
  const plan = createFridgeIllustrationPlan(layout)
  const shellAsset = plan.shellAsset === 'dual-cavity' ? dualCavityShellAsset : singleCavityShellAsset
  const allSlots = [...plan.cabinetSlots, ...plan.doors.flatMap(door => door.slots)]
  const { width, height } = plan.viewBox
  const layoutSlot = new Map(layout.zones.flatMap(zone => zone.slots.map(slot => [slot.id, slot] as const)))
  const overlays = allSlots.flatMap<SlotOverlay>(slot => {
    if ('polygon' in slot) return [{ slot, style: clippedOverlayStyle(slot, slot.polygon, width, height), contentRegions: [] }]
    return slot.regions.length ? [{ slot, ...cabinetOverlay(slot.regions, width, height) }] : []
  })
  const highlighted = variant === 'home' ? overlays.find(({ slot }) => slot.id === highlightedSlotId) : undefined
  const renderOverlaySlot = ({ slot, style, contentRegions }: SlotOverlay) => {
    const source = layoutSlot.get(slot.id)
    if (!source) return null
    const zoneSlots = allSlots.filter(item => item.zoneKey === slot.zoneKey)
    const context = {
      layoutKind: slot.layoutKind,
      slotIndex: zoneSlots.findIndex(item => item.id === slot.id),
      slotCount: zoneSlots.length,
    }
    const content = contentRegions.length
      ? contentRegions.map((region, regionIndex) => <span className="fridge-illustration-slot-region" key={regionIndex} style={region}>
        {renderSlot?.(source, { ...context, regionIndex, regionCount: contentRegions.length })}
      </span>)
      : renderSlot?.(source, context)
    const className = `fridge-illustration-slot${slot.id === activeSlotId || slot.zoneKey === activeZoneKey ? ' is-active' : ''}${'polygon' in slot ? ' is-door-slot' : ''}`
    if (onSelectSlot) {
      return <button aria-label={`选择${slot.zoneLabel} ${slot.key}`} className={className} key={slot.id} onClick={() => onSelectSlot(slot.id)} style={style} type="button">{content}</button>
    }
    if (onSelect) {
      return <button aria-label={`选择${slot.zoneLabel}`} className={className} key={slot.id} onClick={() => onSelect(slot.zoneKey)} style={style} type="button">{content}</button>
    }
    return <span className={className} key={slot.id} style={style}>{content}</span>
  }

  return <div
    className="fridge-illustration-preview fridge-illustration-preview--skeuomorphic"
    data-illustration-template={layout.template_key}
    style={{
      '--fridge-illustration-aspect': `${plan.viewBox.width} / ${plan.viewBox.height}`,
      '--fridge-illustration-ratio': plan.viewBox.width / plan.viewBox.height,
    } as CSSProperties}
  >
    <svg aria-hidden="true" className="fridge-illustration-art" viewBox={`0 0 ${plan.viewBox.width} ${plan.viewBox.height}`}>
      <defs>
        <linearGradient id="soft-glass" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity=".18" /><stop offset=".52" stopColor="#fbffff" stopOpacity=".28" /><stop offset="1" stopColor="#edf8f5" stopOpacity=".42" /></linearGradient>
        <linearGradient id="soft-white-shelf-top" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c7c0b4" stopOpacity=".62" /><stop offset=".2" stopColor="#d8d1c6" stopOpacity=".68" /><stop offset=".62" stopColor="#e1dbd1" stopOpacity=".86" /><stop offset="1" stopColor="#e8e2d8" /></linearGradient>
        <linearGradient id="cabinet-divider-shadow-left" x1="1" x2="0" y1="0" y2="0"><stop offset="0" stopColor="#4d4b43" stopOpacity=".42" /><stop offset="1" stopColor="#4d4b43" stopOpacity="0" /></linearGradient>
        <linearGradient id="cabinet-divider-shadow-right" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#4d4b43" stopOpacity=".42" /><stop offset="1" stopColor="#4d4b43" stopOpacity="0" /></linearGradient>
        <filter id="shelf-shadow" height="220%" width="120%" x="-10%" y="-60%"><feDropShadow dx="0" dy="5" floodColor="#4d4b43" floodOpacity=".22" stdDeviation="4" /></filter>
        <filter id="rack-bottom-shadow" height="500%" width="120%" x="-10%" y="-200%"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <image href={shellAsset} height={plan.viewBox.height} width={plan.viewBox.width} />
      {plan.cabinetShelves.map((shelf, shelfIndex) => shelf.material === 'white'
        ? <g className="fridge-illustration-shelf fridge-illustration-shelf--white" key={`shelf-${shelf.slotId}-${shelfIndex}`}>
          <polygon fill="url(#soft-white-shelf-top)" points={polygonPoints(shelf.polygon)} stroke="none" />
          <polygon
            fill="#f5f1e8"
            points={polygonPoints([
              shelf.frontEdge[0],
              shelf.frontEdge[1],
              { x: shelf.frontEdge[1].x, y: shelf.frontEdge[1].y + WHITE_SHELF_FRONT_HEIGHT },
              { x: shelf.frontEdge[0].x, y: shelf.frontEdge[0].y + WHITE_SHELF_FRONT_HEIGHT },
            ])}
            stroke="none"
          />
        </g>
        : <g className="fridge-illustration-shelf fridge-illustration-shelf--glass" filter="url(#shelf-shadow)" key={`shelf-${shelf.slotId}-${shelfIndex}`}>
          <polygon fill="url(#soft-glass)" points={polygonPoints(shelf.polygon)} stroke="#d4e2dd" strokeOpacity=".82" strokeWidth="3" />
          <path d={`M ${shelf.frontEdge[0].x} ${shelf.frontEdge[0].y} L ${shelf.frontEdge[1].x} ${shelf.frontEdge[1].y}`} stroke="#dce9e4" strokeOpacity=".78" strokeWidth={GLASS_SHELF_FRONT_STROKE} />
          <path d={`M ${shelf.frontEdge[0].x} ${shelf.frontEdge[0].y - 3} L ${shelf.frontEdge[1].x} ${shelf.frontEdge[1].y - 3}`} stroke="#f9ffff" strokeOpacity=".9" strokeWidth="3" />
        </g>)}
      {plan.cabinetDividers.map((divider, index) => <CabinetDivider divider={divider} key={`cabinet-divider-${index}`} />)}
      {plan.doors.flatMap(door => door.racks).map(rack => <DoorRack key={`rack-${rack.slotId}`} rack={rack} />)}
    </svg>
    <div className="fridge-illustration-overlay" aria-label="冰箱布局交互">
      {overlays.map(renderOverlaySlot)}
    </div>
    {highlighted && <span aria-hidden="true" className="fridge-illustration-highlight" style={highlighted.style} />}
  </div>
}
