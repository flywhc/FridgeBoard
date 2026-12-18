import { beforeEach, describe, expect, it, vi } from 'vitest'

const nativePlugin = vi.hoisted(() => ({
  addListener: vi.fn(),
  takeOrderScreenshot: vi.fn(),
  downloadAndInstallApk: vi.fn(),
  getAppInfo: vi.fn(),
  getNetworkStatus: vi.fn(),
  openInstallSettings: vi.fn(),
  openExternalUrl: vi.fn(),
  setSystemBars: vi.fn(),
  share: vi.fn(),
}))

vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: vi.fn(() => true), getPlatform: vi.fn(() => 'android') },
  registerPlugin: () => nativePlugin,
}))

import { shareContent, subscribeNativeBack, subscribeNetworkStatus } from './nativeBridge'

describe('nativeBridge 监听生命周期', () => {
  beforeEach(() => {
    nativePlugin.addListener.mockReset()
    nativePlugin.takeOrderScreenshot.mockReset()
    nativePlugin.downloadAndInstallApk.mockReset()
    nativePlugin.getAppInfo.mockReset()
    nativePlugin.openExternalUrl.mockReset()
    nativePlugin.setSystemBars.mockReset()
    nativePlugin.share.mockReset()
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn(async () => undefined) },
    })
  })

  it('空启动没有导入错误，随后可接收截图和桌面快捷方式', async () => {
    const { subscribeOrderScreenshot } = await import('./nativeBridge')
    let emit: (() => void) | undefined
    const remove = vi.fn(async () => undefined)
    nativePlugin.addListener.mockImplementation((event: string, callback: () => void) => {
      if (event === 'orderScreenshotReady') emit = callback
      return Promise.resolve({ remove })
    })
    nativePlugin.takeOrderScreenshot.mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce({ kind: 'image', data: 'data:image/png;base64,dGVzdA==', mediaType: 'image/png' })
      .mockResolvedValueOnce({ kind: 'picker' }).mockResolvedValue({})
    const received = vi.fn()
    const cleanup = subscribeOrderScreenshot(received)
    await vi.waitFor(() => expect(nativePlugin.takeOrderScreenshot).toHaveBeenCalledOnce())
    expect(received).not.toHaveBeenCalled()
    emit?.()
    await vi.waitFor(() => expect(received).toHaveBeenCalledOnce())
    expect(received.mock.calls[0][0].image.type).toBe('image/png')
    expect(await received.mock.calls[0][0].image.text()).toBe('test')
    expect(received.mock.calls[0][0].autoRecognize).toBeUndefined()
    emit?.()
    await vi.waitFor(() => expect(received).toHaveBeenLastCalledWith({ kind: 'picker' }))
    cleanup()
    expect(remove).toHaveBeenCalledOnce()
  })

  it('监听注册完成即读取冷启动暂存的入口', async () => {
    const { subscribeOrderScreenshot } = await import('./nativeBridge')
    nativePlugin.addListener.mockResolvedValue({ remove: vi.fn(async () => undefined) })
    nativePlugin.takeOrderScreenshot.mockResolvedValueOnce({ kind: 'picker' })
    const received = vi.fn()
    const cleanup = subscribeOrderScreenshot(received)
    await vi.waitFor(() => expect(received).toHaveBeenCalledExactlyOnceWith({ kind: 'picker' }))
    cleanup()
  })

  it('保留冷启动 App Intent 截图的自动识别标记', async () => {
    const { subscribeOrderScreenshot } = await import('./nativeBridge')
    nativePlugin.addListener.mockResolvedValue({ remove: vi.fn(async () => undefined) })
    nativePlugin.takeOrderScreenshot.mockResolvedValueOnce({
      kind: 'image', data: 'data:image/png;base64,dGVzdA==', mediaType: 'image/png', autoRecognize: true,
    })
    const received = vi.fn()
    const cleanup = subscribeOrderScreenshot(received)
    await vi.waitFor(() => expect(received).toHaveBeenCalledExactlyOnceWith({
      kind: 'image', image: expect.any(Blob), autoRecognize: true,
    }))
    cleanup()
  })

  it('Android 主题切换同步系统栏颜色和图标样式', async () => {
    nativePlugin.setSystemBars.mockResolvedValue(undefined)

    const { setNativeSystemBars } = await import('./nativeBridge')
    await setNativeSystemBars({ color: '#EAF5F1', style: 'LIGHT' })

    expect(nativePlugin.setSystemBars).toHaveBeenCalledWith({ color: '#EAF5F1', style: 'LIGHT' })
  })

  it('原生更新事件在订阅完成前取消时仍移除监听', async () => {
    const { subscribeApkUpdate } = await import('./nativeBridge')
    let resolveRegistration: (handle: { remove: () => Promise<void> }) => void = () => undefined
    nativePlugin.addListener.mockImplementation(() => new Promise(resolve => { resolveRegistration = resolve }))

    const cleanup = subscribeApkUpdate(() => undefined)
    cleanup()
    const remove = vi.fn(async () => undefined)
    resolveRegistration({ remove })
    await Promise.resolve()
    await Promise.resolve()

    expect(remove).toHaveBeenCalledOnce()
  })

  it('原生恢复事件在订阅完成前取消时仍移除监听并转发事件', async () => {
    const { subscribeAppResume } = await import('./nativeBridge')
    let emit: (() => void) | undefined
    const remove = vi.fn(async () => undefined)
    nativePlugin.addListener.mockImplementation((eventName: string, listener: () => void) => {
      if (eventName === 'appResume') emit = listener
      return Promise.resolve({ remove })
    })
    const onResume = vi.fn()

    const cleanup = subscribeAppResume(onResume)
    await Promise.resolve()
    emit?.()
    expect(onResume).toHaveBeenCalledOnce()
    cleanup()
    expect(remove).toHaveBeenCalledOnce()
  })

  it('原生分享成功时保留完整 payload', async () => {
    nativePlugin.share.mockResolvedValue(undefined)

    await expect(shareContent({ title: '购物清单', text: '鸡蛋 × 2', url: 'https://example.test/list' })).resolves.toBe('shared')
    expect(nativePlugin.share).toHaveBeenCalledWith({ title: '购物清单', text: '鸡蛋 × 2', url: 'https://example.test/list' })
  })

  it('原生登录页交给明确的系统浏览器打开', async () => {
    const { openExternalUrl } = await import('./nativeBridge')
    nativePlugin.openExternalUrl.mockResolvedValue(undefined)

    await expect(openExternalUrl('https://fridge.flycn.fyi/api/auth/login')).resolves.toBeUndefined()
    expect(nativePlugin.openExternalUrl).toHaveBeenCalledWith({ url: 'https://fridge.flycn.fyi/api/auth/login' })
  })

  it('原生分享失败时复制文本和 URL，而不是丢失其中一项', async () => {
    nativePlugin.share.mockRejectedValue(new Error('no share target'))
    const writeText = navigator.clipboard.writeText as ReturnType<typeof vi.fn>

    await expect(shareContent({ text: '鸡蛋 × 2', url: 'https://example.test/list' })).resolves.toBe('copied')
    expect(writeText).toHaveBeenCalledWith('鸡蛋 × 2\nhttps://example.test/list')
  })

  it('原生分享取消时不复制内容并返回取消状态', async () => {
    nativePlugin.share.mockRejectedValue({ code: 'SHARE_CANCELLED' })
    const writeText = navigator.clipboard.writeText as ReturnType<typeof vi.fn>

    await expect(shareContent({ text: '鸡蛋 × 2' })).resolves.toBe('cancelled')
    expect(writeText).not.toHaveBeenCalled()
  })

  it('返回监听在注册完成前取消时仍移除原生监听', async () => {
    let resolveRegistration: (handle: { remove: () => Promise<void> }) => void = () => undefined
    nativePlugin.addListener.mockImplementation(() => new Promise(resolve => { resolveRegistration = resolve }))

    const cleanup = subscribeNativeBack(() => undefined)
    cleanup()
    const remove = vi.fn(async () => undefined)
    resolveRegistration({ remove })
    await Promise.resolve()
    await Promise.resolve()

    expect(remove).toHaveBeenCalledOnce()
  })

  it('网络监听在注册完成前取消时仍移除原生监听', async () => {
    let resolveRegistration: (handle: { remove: () => Promise<void> }) => void = () => undefined
    nativePlugin.addListener.mockImplementation(() => new Promise(resolve => { resolveRegistration = resolve }))

    const cleanup = subscribeNetworkStatus(() => undefined)
    cleanup()
    const remove = vi.fn(async () => undefined)
    resolveRegistration({ remove })
    await Promise.resolve()
    await Promise.resolve()

    expect(remove).toHaveBeenCalledOnce()
  })
})
