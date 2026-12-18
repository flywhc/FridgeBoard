import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

const getPlatform = vi.hoisted(() => vi.fn())

vi.mock('@capacitor/core', async (importOriginal) => ({
  ...await importOriginal<typeof import('@capacitor/core')>(),
  Capacitor: { isNativePlatform: () => getPlatform() !== 'web', getPlatform },
}))

describe('原生快捷指令向导', () => {
  it.each(['ios', 'android', null] as const)('按运行平台 %s 显示入口和对应向导', async (platform) => {
    vi.resetModules()
    getPlatform.mockReturnValue(platform ?? 'web')
    const [{ getOrderShortcutPlatform }, { ThemePreferencesPage }, { OrderShortcutGuide }] = await Promise.all([
      import('./runtime'),
      import('./themeSettings'),
      import('./OrderShortcutGuide'),
    ])
    const onAction = () => undefined
    const preferences = renderToStaticMarkup(<ThemePreferencesPage
      theme="ink"
      onBack={onAction}
      onOpenThemeSettings={onAction}
      onNotificationSettings={onAction}
      onOpenShortcutGuide={onAction}
    />)

    const guidePlatform = getOrderShortcutPlatform()
    expect(guidePlatform).toBe(platform)
    if (!guidePlatform) {
      expect(preferences).not.toContain('快捷指令')
      return
    }

    expect(preferences).toContain('快捷指令')
    const guide = renderToStaticMarkup(<OrderShortcutGuide platform={guidePlatform} onBack={onAction} />)
    if (platform === 'ios') {
      expect(guide).toContain('自动上传截图识别商品')
      expect(guide).not.toContain('识别截图')
      expect(guide).toContain('轻点背面')
      expect(guide).not.toContain('从系统截图分享')
    } else {
      expect(guide).toContain('识别截图')
      expect(guide).toContain('添加桌面快捷方式')
      expect(guide).toContain('从系统截图分享')
      expect(guide).not.toContain('轻点背面')
    }
  })
})
