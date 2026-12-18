import { act, createElement, StrictMode } from 'react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { findNode, findText, installDom, invoke, TestElement, type TestDocument } from './testSupport/dom'

const mocks = vi.hoisted(() => ({ prepareRecognitionPhoto: vi.fn(), request: vi.fn(), streamRequest: vi.fn() }))
vi.mock('./appApi', () => mocks)
vi.mock('./sharedUi', async importOriginal => ({
  ...await importOriginal<typeof import('./sharedUi')>(),
  // 测试 DOM 不包含共享导航栏的触摸手势 API。
  PageHeader: ({ onBack }: { onBack: () => void }) => createElement('button', { onClick: onBack, 'aria-label': '返回' }),
}))
vi.mock('./recognitionImage', async importOriginal => ({
  ...await importOriginal<typeof import('./recognitionImage')>(),
  prepareRecognitionPhoto: mocks.prepareRecognitionPhoto,
}))

let InventoryFlow: typeof import('./InventoryFlow').InventoryFlow
let createRoot: typeof import('react-dom/client').createRoot
let documentRef: TestDocument
let root: ReturnType<typeof createRoot>

beforeAll(async () => {
  documentRef = installDom()
  Object.defineProperty(TestElement.prototype, 'scrollTo', { configurable: true, value: () => undefined })
  ;({ createRoot } = await import('react-dom/client'))
  ;({ InventoryFlow } = await import('./InventoryFlow'))
})
beforeEach(() => {
  vi.resetAllMocks()
  mocks.prepareRecognitionPhoto.mockResolvedValue({ imageBase64: 'dGVzdA==', contentType: 'image/png' })
  mocks.request.mockImplementation(async (path: string) => path.endsWith('/categories/recent') ? [] : { storage_slot_id: 'slot-1' })
})
afterEach(async () => {
  await act(async () => root?.unmount())
})

async function mountImport(autoRecognize = false) {
  const container = documentRef.createElement('div')
  const onSave = vi.fn(async () => true)
  const onBack = vi.fn()
  const image = new Blob(['screenshot'], { type: 'image/png' })
  root = createRoot(container as unknown as Element)
  await act(async () => root.render(createElement(StrictMode, null, createElement(InventoryFlow, {
    layout: { refrigerator_id: 'fridge-1', template_key: 'test', revision: 1, zones: [{
      key: 'cold', label: '冷藏室', temperature_mode: 'cold', is_door: false,
      geometry: { x: 0, y: 0, width: 100, height: 100, layout_kind: 'vertical' },
      slots: [{ id: 'slot-1', key: 'slot-001' }],
    }] },
    categories: [{ id: 'milk', parent_id: 'dairy', name: '牛奶', icon_key: null, is_custom: false }],
    icons: [], inventory: [], saving: false,
    refrigerator: { id: 'fridge-1', name: '家里的冰箱', revision: 1, setup_status: 'ready', display_device_status: 'unbound', access_role: 'owner' },
    screenshotImport: { kind: 'image', image, autoRecognize },
    onBack, onSave, onSelectFridge: vi.fn(), onDelete: vi.fn(), onCreateCategory: vi.fn(), onCatalogChanged: vi.fn(),
  }))))
  return { container, onSave, onBack, image }
}

describe('系统截图识别订单', () => {
  it('iOS 快捷指令自动上传并仅识别一次，结果仍需确认入库', async () => {
    mocks.streamRequest.mockResolvedValue({ kind: 'order', fields: {}, order_items: [
      { item_name: '鲜牛奶', quantity: 2, subcategory_id: 'milk', specification: '' },
    ] })
    const { container, onSave, image } = await mountImport(true)
    expect(mocks.prepareRecognitionPhoto).toHaveBeenCalledExactlyOnceWith(image)
    expect(mocks.streamRequest).toHaveBeenCalledTimes(1)
    expect(container.textContent).toContain('鲜牛奶')
    expect(onSave).not.toHaveBeenCalled()
  })

  it('自动识别失败后由用户重试', async () => {
    mocks.streamRequest.mockRejectedValueOnce(new Error('网络连接失败'))
    mocks.streamRequest.mockResolvedValueOnce({ kind: 'order', fields: {}, order_items: [
      { item_name: '鲜牛奶', quantity: 2, subcategory_id: 'milk', specification: '' },
    ] })
    const { container } = await mountImport(true)
    expect(container.textContent).toContain('网络连接失败')
    expect(mocks.streamRequest).toHaveBeenCalledTimes(1)
    await act(async () => invoke(findText(container, '知道了'), 'onClick'))
    await act(async () => invoke(findText(container, '识别截图'), 'onClick'))
    expect(mocks.streamRequest).toHaveBeenCalledTimes(2)
    expect(container.textContent).toContain('鲜牛奶')
  })

  it('确认截图后才请求识别，逐项确认后才加入冰箱', async () => {
    mocks.streamRequest.mockResolvedValue({ kind: 'order', fields: {}, order_items: [{ item_name: '鲜牛奶', quantity: 2, subcategory_id: 'milk', specification: '1L' }] })
    const { container, onSave, image } = await mountImport()
    expect(mocks.prepareRecognitionPhoto).not.toHaveBeenCalled()
    expect(mocks.streamRequest).not.toHaveBeenCalled()
    await act(async () => invoke(findText(container, '识别截图'), 'onClick'))
    expect(mocks.prepareRecognitionPhoto).toHaveBeenCalledWith(image)
    const [path, options] = mocks.streamRequest.mock.calls[0]
    expect(path).toBe('/api/recognition/stream')
    expect(JSON.parse(options.body)).toMatchObject({ mode: 'photo', refrigerator_id: 'fridge-1' })
    expect(container.textContent).toContain('鲜牛奶')
    expect(onSave).not.toHaveBeenCalled()
    await act(async () => invoke(findText(container, '添加（1）'), 'onClick'))
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ itemName: '鲜牛奶', quantity: 2, slotId: 'slot-1', mergeSameName: true }))
  })

  it('部分商品添加失败后只重试未添加的商品', async () => {
    mocks.streamRequest.mockResolvedValue({ kind: 'order', fields: {}, order_items: [
      { item_name: '鲜牛奶', quantity: 2, subcategory_id: 'milk', specification: '' },
      { item_name: '酸奶', quantity: 1, subcategory_id: 'milk', specification: '' },
    ] })
    const { container, onSave } = await mountImport()
    onSave.mockResolvedValueOnce(true).mockResolvedValueOnce(false).mockResolvedValueOnce(true)
    await act(async () => invoke(findText(container, '识别截图'), 'onClick'))
    await act(async () => invoke(findText(container, '添加（2）'), 'onClick'))
    expect(container.textContent).not.toContain('鲜牛奶')
    expect(container.textContent).toContain('酸奶')
    await act(async () => invoke(findText(container, '知道了'), 'onClick'))
    await act(async () => invoke(findText(container, '添加（1）'), 'onClick'))
    expect(onSave.mock.calls).toEqual([
      [expect.objectContaining({ itemName: '鲜牛奶' })],
      [expect.objectContaining({ itemName: '酸奶' })],
      [expect.objectContaining({ itemName: '酸奶' })],
    ])
  })

  it('返回时取消正在进行的识别', async () => {
    mocks.streamRequest.mockImplementation(() => new Promise(() => undefined))
    const { container, onBack, onSave } = await mountImport()
    await act(async () => invoke(findText(container, '识别截图'), 'onClick'))
    const [, options] = mocks.streamRequest.mock.calls[0]
    expect(options.signal.aborted).toBe(false)
    await act(async () => invoke(findNode(container, node => node.getAttribute('aria-label') === '返回'), 'onClick'))
    expect(options.signal.aborted).toBe(true)
    expect(onBack).toHaveBeenCalledOnce()
    expect(onSave).not.toHaveBeenCalled()
  })
})
