import { Capacitor, registerPlugin } from '@capacitor/core'

import { appRuntime } from './runtime'

export type NativeSharePayload = { title?: string; text?: string; url?: string }
export type NativeAppInfo = { platform: 'android' | 'ios' | 'web'; versionName: string; versionCode: number }
export type ApkUpdateEvent = { state: 'download-failed' | 'installing' | 'install-failed' | 'installed'; message?: string; code?: string }
export type NativeSystemBarOptions = { color: string; style: 'LIGHT' | 'DARK' }

type NativeOrderScreenshot = { kind: 'picker' | 'error' } | { kind: 'image'; data: string; mediaType: string; autoRecognize?: boolean }
export type OrderScreenshotImport = { kind: 'picker' | 'error' } | { kind: 'image'; image: Blob; autoRecognize?: boolean }

type NativeCapabilitiesPlugin = {
  takeOrderScreenshot: () => Promise<NativeOrderScreenshot | Record<string, never> | undefined>
  pickImage: (options: { source: 'photo' | 'file' }) => Promise<{ data: string; mediaType: string; name?: string }>
  share: (payload: NativeSharePayload) => Promise<void>
  writeClipboard: (options: { text: string }) => Promise<void>
  readClipboard: () => Promise<{ text: string | null }>
  openExternalUrl: (options: { url: string }) => Promise<void>
  getAppInfo: () => Promise<NativeAppInfo>
  canInstallUnknownApps: () => Promise<{ allowed: boolean }>
  downloadAndInstallApk: (options: { url: string; sha256: string; filename: string; fileSize: number }) => Promise<void>
  openInstallSettings: () => Promise<void>
  getNetworkStatus: () => Promise<{ connected: boolean }>
  setSystemBars: (options: NativeSystemBarOptions) => Promise<void>
  addListener: (eventName: 'networkChange' | 'backButton' | 'apkUpdate' | 'appResume' | 'orderScreenshotReady', listener: (event: { connected?: boolean } & ApkUpdateEvent) => void) => Promise<{ remove: () => Promise<void> }>
}

const NativeCapabilities = registerPlugin<NativeCapabilitiesPlugin>('NativeCapabilities', {
  web: () => ({
    takeOrderScreenshot: async () => ({}),
    pickImage: async () => { throw new Error('当前浏览器请使用页面文件选择器') },
    share: async () => undefined,
    writeClipboard: async ({ text }: { text: string }) => { await navigator.clipboard?.writeText(text) },
    readClipboard: async () => ({ text: navigator.clipboard?.readText ? await navigator.clipboard.readText() : null }),
    openExternalUrl: async ({ url }: { url: string }) => { window.open(url, '_blank', 'noopener,noreferrer') },
    getAppInfo: async () => ({ platform: 'web', versionName: 'dev', versionCode: 0 }),
    canInstallUnknownApps: async () => ({ allowed: true }),
    downloadAndInstallApk: async () => undefined,
    openInstallSettings: async () => undefined,
    getNetworkStatus: async () => ({ connected: navigator.onLine }),
    setSystemBars: async () => undefined,
    addListener: async () => ({ remove: async () => undefined }),
  }),
})

/** Open the native photo or document picker and return a data URL payload. */
export async function pickNativeImage(source: 'photo' | 'file'): Promise<{ data: string; mediaType: string; name?: string }> {
  if (appRuntime.kind !== 'capacitor') throw new Error('当前浏览器请使用页面文件选择器')
  return NativeCapabilities.pickImage({ source })
}

/** 消费系统交来的最近一张截图，监听注册后再读取以覆盖冷启动。 */
export function subscribeOrderScreenshot(listener: (item: OrderScreenshotImport) => void): () => void {
  if (appRuntime.kind !== 'capacitor') return () => undefined
  let active = true
  let remove: (() => Promise<void>) | undefined
  let reading = false
  let pending = false
  const read = async () => {
    pending = true
    if (reading) return
    reading = true
    try {
      while (active && pending) {
        pending = false
        try {
          const payload = await NativeCapabilities.takeOrderScreenshot()
          if (!active || !payload?.kind) continue
          if (payload.kind === 'image') {
            const image = nativeOrderImage(payload.data, payload.mediaType)
            listener({ kind: 'image', image, ...(payload.autoRecognize === true && { autoRecognize: true }) })
          } else {
            listener({ kind: payload.kind })
          }
        } catch {
          if (active) listener({ kind: 'error' })
        }
      }
    } finally {
      reading = false
    }
  }
  void NativeCapabilities.addListener('orderScreenshotReady', () => void read()).then(handle => {
    if (!active) return handle.remove()
    remove = handle.remove
    return read()
  }).catch(() => undefined)
  return () => {
    active = false
    void remove?.()
  }
}

function nativeOrderImage(data: string, mediaType: string): Blob {
  const prefix = `data:${mediaType};base64,`
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(mediaType) || !data.startsWith(prefix)) {
    throw new Error('截图格式无效')
  }
  const decoded = atob(data.slice(prefix.length))
  return new Blob([Uint8Array.from(decoded, character => character.charCodeAt(0))], { type: mediaType })
}

export type NetworkStatus = { connected: boolean }
export type ShareResult = 'shared' | 'cancelled' | 'copied' | 'unavailable'

/** Synchronize Android system-area colors with the active application theme. */
export async function setNativeSystemBars(options: NativeSystemBarOptions): Promise<void> {
  if (appRuntime.kind !== 'capacitor' || Capacitor.getPlatform?.() !== 'android') return
  await NativeCapabilities.setSystemBars(options).catch(() => undefined)
}

function isShareCancelled(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const candidate = error as { code?: unknown; name?: unknown }
  return candidate.code === 'SHARE_CANCELLED' || candidate.name === 'AbortError'
}

/** Read the native package version used for Android upgrade comparison. */
/** 直接写入系统剪切板，不打开系统分享面板。 */
export async function writeClipboardText(text: string): Promise<void> {
  if (appRuntime.kind === 'capacitor' && ['ios', 'android'].includes(Capacitor.getPlatform?.() ?? '')) {
    await NativeCapabilities.writeClipboard({ text })
    return
  }
  if (!navigator.clipboard?.writeText) throw new Error('当前浏览器不支持剪切板')
  await navigator.clipboard.writeText(text)
}

/** 读取系统剪切板文本。iOS 原生实现可在 WebView 无 navigator.clipboard 权限时使用。 */
export async function readClipboardText(): Promise<string | null> {
  if (appRuntime.kind === 'capacitor' && Capacitor.getPlatform?.() === 'ios') {
    return (await NativeCapabilities.readClipboard()).text
  }
  if (!navigator.clipboard?.readText) return null
  return navigator.clipboard.readText()
}

export async function getNativeAppInfo(): Promise<NativeAppInfo> {
  return NativeCapabilities.getAppInfo()
}

/** Read whether Android currently allows this app to install APK files. */
export async function canInstallUnknownApps(): Promise<boolean> {
  return (await NativeCapabilities.canInstallUnknownApps()).allowed
}

/** Start a native APK download and system installation flow. */
export async function downloadAndInstallApk(options: { url: string; sha256: string; filename: string; fileSize: number }): Promise<void> {
  await NativeCapabilities.downloadAndInstallApk(options)
}

/** Open the Android system page used to allow this app to install APK files. */
export async function openInstallSettings(): Promise<void> {
  await NativeCapabilities.openInstallSettings()
}

/** Subscribe to native activity resume events, such as returning from Android settings. */
export function subscribeAppResume(listener: () => void): () => void {
  if (appRuntime.kind !== 'capacitor') return () => undefined
  let active = true
  let remove: (() => Promise<void>) | undefined
  void NativeCapabilities.addListener('appResume', () => {
    if (active) listener()
  }).then(handle => {
    if (!active) return handle.remove()
    remove = handle.remove
    return undefined
  }).catch(() => undefined)
  return () => {
    active = false
    const cleanup = remove
    remove = undefined
    void cleanup?.()
  }
}

/** Subscribe to native APK download/install failures and installer launch events. */
export function subscribeApkUpdate(listener: (event: ApkUpdateEvent) => void): () => void {
  if (appRuntime.kind !== 'capacitor') return () => undefined
  let active = true
  let remove: (() => Promise<void>) | undefined
  void NativeCapabilities.addListener('apkUpdate', event => {
    if (active && event.state !== 'installed') {
      listener({ state: event.state, message: event.message, code: event.code })
    }
  }).then(handle => {
    if (!active) return handle.remove()
    remove = handle.remove
    return undefined
  }).catch(() => undefined)
  return () => {
    active = false
    const cleanup = remove
    remove = undefined
    void cleanup?.()
  }
}

function getCopyValue(payload: NativeSharePayload): string {
  return [payload.text, payload.url].filter((value): value is string => Boolean(value)).join('\n')
}

async function copyShareContent(payload: NativeSharePayload): Promise<'copied' | 'unavailable'> {
  const copyValue = getCopyValue(payload)
  if (!copyValue || !navigator.clipboard?.writeText) return 'unavailable'
  await navigator.clipboard.writeText(copyValue)
  return 'copied'
}

/** 通过原生桥或浏览器 API 分享内容；分享能力失败时复制完整内容。 */
export async function shareContent(payload: NativeSharePayload): Promise<ShareResult> {
  if (appRuntime.kind === 'capacitor') {
    try {
      await NativeCapabilities.share(payload)
      return 'shared'
    } catch (error) {
      if (isShareCancelled(error)) return 'cancelled'
      return copyShareContent(payload)
    }
  }
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(payload)
      return 'shared'
    } catch (error) {
      if (isShareCancelled(error)) return 'cancelled'
      return copyShareContent(payload)
    }
  }
  return copyShareContent(payload)
}

/** 在原生壳中把登录地址交给明确的系统浏览器，避免 HTTPS App Link 弹出应用选择器。 */
export async function openExternalUrl(url: string): Promise<void> {
  if (appRuntime.kind === 'capacitor') {
    await NativeCapabilities.openExternalUrl({ url })
    return
  }
  window.open(url, '_blank', 'noopener,noreferrer')
}

/** 读取当前网络状态；原生壳和浏览器均只用于提示，不改变业务离线语义。 */
export async function getNetworkStatus(): Promise<NetworkStatus> {
  return NativeCapabilities.getNetworkStatus()
}

/** 监听网络变化，调用方负责在组件卸载时移除监听。 */
export function subscribeNetworkStatus(listener: (status: NetworkStatus) => void): () => void {
  if (appRuntime.kind !== 'capacitor') {
    const update = () => listener({ connected: navigator.onLine })
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }
  let active = true
  let remove: (() => Promise<void>) | undefined
  void NativeCapabilities.addListener('networkChange', event => {
    if (active && typeof event.connected === 'boolean') listener({ connected: event.connected })
  }).then(handle => {
    if (!active) return handle.remove()
    remove = handle.remove
    return undefined
  }).catch(() => undefined)
  return () => {
    active = false
    const cleanup = remove
    remove = undefined
    void cleanup?.()
  }
}

/** 订阅原生系统返回；只有页面注册处理器时才消费事件。 */
export function subscribeNativeBack(listener: () => void): () => void {
  if (appRuntime.kind !== 'capacitor') return () => undefined
  let active = true
  let remove: (() => Promise<void>) | undefined
  void NativeCapabilities.addListener('backButton', () => {
    if (active) listener()
  }).then(handle => {
    if (!active) return handle.remove()
    remove = handle.remove
    return undefined
  }).catch(() => undefined)
  return () => {
    active = false
    const cleanup = remove
    remove = undefined
    void cleanup?.()
  }
}
