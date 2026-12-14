# FridgeBoard 最终 UI 设计图注册表

状态：已确认、冻结  
更新日期：2026-08-17
Superdesign 团队：`1c67a13c-ee05-44c2-be6f-de4272cfa757`

本表保存设计阶段返回的草稿 ID、远端预览 URL 与本地导出资产。相同场景如有历史或探索版本，仅使用本表版本。

## 获取规则

1. **本地资产优先**：按场景在 [导出清单](ui-assets/manifest.json) 中用草稿 ID 查找 `pngPath` 与 `htmlPath`。PNG 是冻结稿的视觉核验基线，HTML 用于读取尺寸、层级和文案；两者均在仓库内，不依赖浏览器、网络或 Superdesign 登录。
2. 实现前同时阅读 [功能设计与可行性分析](functional-design-and-feasibility.md) 的对应规则；不要仅根据截图推断交互。
3. `Preview URL` 仅作为远端对照和重新导出时的备用来源。需要再次读取远端 HTML 时，先按 Superdesign skill 检查 CLI/登录；若沙盒网络或本机代理阻断访问，应按最小范围申请 `require_escalated` 权限，再执行 `npx --yes @superdesign/cli@latest get-design --draft-id <ID> --json`。
4. 仅在本地资产缺失且远端访问也失败时，记录为外部设计资产访问阻塞，向用户报告 ID、URL 和错误；不得自行重画或替换界面。
5. 实现完成后，以对应本地 PNG 截图进行视觉核验，并在任务交接中记下草稿 ID、视口及结果。

## 冰箱端显示设备

本端页面面向各种竖屏显示设备；Kindle 仅是一个典型兼容设备示例，不代表页面或产品名称。

| 场景 | 草稿 ID | Preview URL |
| --- | --- | --- |
| 拟物冰箱首页 | `620a23a7-f6f1-446f-b877-f05317a2c0a2` | https://p.superdesign.dev/draft/620a23a7-f6f1-446f-b877-f05317a2c0a2 |
| 分区详情与拿走操作 | `11377443-ce1a-49d7-8c87-9860db491c17` | https://p.superdesign.dev/draft/11377443-ce1a-49d7-8c87-9860db491c17 |
| 已配置冰箱的配对二维码 | `8b177d38-c76d-47d6-b015-cb04fe1ee984` | https://p.superdesign.dev/draft/8b177d38-c76d-47d6-b015-cb04fe1ee984 |
| 首次开机、未配置状态 | `74a1eaf3-b877-4a4f-baf9-c9960febfbd7` | https://p.superdesign.dev/draft/74a1eaf3-b877-4a4f-baf9-c9960febfbd7 |

## 手机端：安装、建冰箱与录入

| 场景 | 草稿 ID | Preview URL |
| --- | --- | --- |
| iOS 浏览器安装引导 | `f616c336-1e64-4721-800d-6fc75c4cb776` | https://p.superdesign.dev/draft/f616c336-1e64-4721-800d-6fc75c4cb776 |
| Android 浏览器安装引导 | `0a461204-851c-4b9c-aeed-da6e2cdded37` | https://p.superdesign.dev/draft/0a461204-851c-4b9c-aeed-da6e2cdded37 |
| PWA 自动配对成功 | `e6f22671-6891-4b4f-8d3d-26d7cfcc9d67` | https://p.superdesign.dev/draft/e6f22671-6891-4b4f-8d3d-26d7cfcc9d67 |
| 创建冰箱：名称与模板 | `7c1a3a02-a6bf-4c1d-b476-0e4c1bd4e31d` | https://p.superdesign.dev/draft/7c1a3a02-a6bf-4c1d-b476-0e4c1bd4e31d |
| 冰箱布局预览 | `e5c35dea-610f-42f9-878b-1f716c2e7d4f` | https://p.superdesign.dev/draft/e5c35dea-610f-42f9-878b-1f716c2e7d4f |
| 创建冰箱：布局方案（第 2 步） | `145b32f6-007a-4698-9ea7-3963dfc04a38`（版本 4） | https://p.superdesign.dev/draft/145b32f6-007a-4698-9ea7-3963dfc04a38 |
| 添加物品：识别与基础信息 | `e4a227ed-0c1c-4f72-8ed0-0af7ab18d668` | https://p.superdesign.dev/draft/e4a227ed-0c1c-4f72-8ed0-0af7ab18d668（视觉基线保留；分类交互以 2026-08-01 通用物品需求为准） |
| 确认位置 | `0b3efe77-bdf1-49e7-a8b2-08bb17c9f7a8` | 原设计稿标题为“确认位置与数量”；当前产品文案改为“确认位置”。https://p.superdesign.dev/draft/0b3efe77-bdf1-49e7-a8b2-08bb17c9f7a8 |
| 小类图库 | `284a5039-9042-484e-b683-b8504875a7e4` | https://p.superdesign.dev/draft/284a5039-9042-484e-b683-b8504875a7e4 |
| 自定义小类与 AI 图标确认 | `eabace7d-43c5-4326-901f-eaf29b04fda7` | https://p.superdesign.dev/draft/eabace7d-43c5-4326-901f-eaf29b04fda7 |
| AI 识别结果与冲突确认 | `36284a96-d2ad-4fce-96b8-c59af859dc8d` | https://p.superdesign.dev/draft/36284a96-d2ad-4fce-96b8-c59af859dc8d |
| 编辑既有食材 | `7224e71b-8055-40ec-a9a9-db68b6744764` | https://p.superdesign.dev/draft/7224e71b-8055-40ec-a9a9-db68b6744764 |

## 手机端：日常使用、食谱与管理

| 场景 | 草稿 ID | Preview URL |
| --- | --- | --- |
| 当前冰箱首页 | `23329191-d0fa-48ca-a517-fee9ff3eab9b` | https://p.superdesign.dev/draft/23329191-d0fa-48ca-a517-fee9ff3eab9b |
| 本周/下周食谱 | `b2e77ba8-52dd-4722-8e89-accdf9f3569f` | https://p.superdesign.dev/draft/b2e77ba8-52dd-4722-8e89-accdf9f3569f |
| 粘贴食谱导入 | `ef62678e-0a73-431a-93c6-794f646f5c74` | https://p.superdesign.dev/draft/ef62678e-0a73-431a-93c6-794f646f5c74 |
| 单日食谱编辑 | `bbeda1ae-e99c-40d6-87b3-90cdedd7adfa` | https://p.superdesign.dev/draft/bbeda1ae-e99c-40d6-87b3-90cdedd7adfa |
| 动态补货清单 | `903728d2-d6b9-4918-82b5-9d3ab6b3aafb` | https://p.superdesign.dev/draft/903728d2-d6b9-4918-82b5-9d3ab6b3aafb |
| 冰箱管理与设备访问 | `1bfa869c-6942-4c89-b275-83e9a02c04e1` | https://p.superdesign.dev/draft/1bfa869c-6942-4c89-b275-83e9a02c04e1 |
| 我的冰箱切换 | `6e7893ee-74d5-4aa4-9db4-45be02e7f9b5` | https://p.superdesign.dev/draft/6e7893ee-74d5-4aa4-9db4-45be02e7f9b5 |
| 提醒设置 | `4a046922-ecdb-4d7b-8836-2c022283f6b5` | https://p.superdesign.dev/draft/4a046922-ecdb-4d7b-8836-2c022283f6b5 |
| 临期规则设置 | `c24f9644-0bd1-493a-979e-2d0218e3a6cc` | https://p.superdesign.dev/draft/c24f9644-0bd1-493a-979e-2d0218e3a6cc |

## 已确认的 P7.1 设计增补

2026-07-24 经产品确认：以下本地资产作为 P7.1 的冻结实施与视觉核验基线。它们没有
Superdesign 草稿 ID，故不虚构远端 ID 或 Preview URL。

| 场景 | 评审材料 | 状态 |
| --- | --- | --- |
| 我的冰箱：打开与直达冰箱设置 | [需求与 UI 设计增补](fridge-management-requirements-and-ui.md) | 已确认 |
| 冰箱设置：编辑名称、编辑布局、危险操作 | [本地 HTML](ui-assets/proposals/fridge-management-enhancement.html) | 已确认 |
| 已有布局减少分格时自动归位食品 | [本地 PNG](ui-assets/proposals/fridge-management-enhancement.png) | 已确认 |
| 删除确认与最近删除恢复 | [需求与 UI 设计增补](fridge-management-requirements-and-ui.md) | 已确认 |

核验视口为 390×844px，并按 UI 规范同时检查 320px 与 430px 宽度。

## 已确认：首次使用、扫码绑定与换绑流程

2026-08-07 已完成[手机首次使用、冰箱端绑定与换绑流程设计](pairing-and-onboarding-redesign.md)，
并生成覆盖完整主流程和异常状态的本地实施基线：

| 设计资产 | 覆盖范围 | 状态 |
| --- | --- | --- |
| [HTML 设计板](ui-assets/proposals/pairing-onboarding-redesign.html) | 13 个手机页面/状态、3 个 Kindle 页面/状态 | 已确认 |
| [PNG 视觉基线](ui-assets/proposals/pairing-onboarding-redesign.png) | 390×844px 手机页面、540×720px Kindle 页面总览 | 已确认 |

本地设计板替换旧安装、配对成功、未配置冰箱端和设备访问稿中与新流程冲突的文案与状态语义；
旧稿中不冲突的黑白视觉语言仍可作为组件细节参考。实现以流程设计、UI 规范和本地设计板为准。

## 已确认：PWA 与手机端三主题视觉方向

2026-08-17 产品确认 PWA 与 Capacitor 手机端使用“水墨屏、拟物、卡通”三套主题；原本用于主题入口、应用壳和首页同构关系的本地设计板现仅保留历史布局参考，控件视觉以当前应用贴图资产为准：

2026-08-24 产品补充确认：主题设置列表将“拟物”置于第一项，并作为无本机保存值时的默认主题；已保存的主题选择仍优先。旧设计板中的绿色拟物主按钮已废弃，不得作为当前按钮样式依据。

| 设计资产 | 覆盖范围 | 状态 |
| --- | --- | --- |
| [HTML 设计板](ui-assets/proposals/theme-system-design.html) | “我的”“应用偏好”“主题设置”与三主题首页，共 8 个 390×844 页面 | 已废弃；仅历史布局参考，绿色拟物按钮不得沿用 |
| [PNG 视觉基线](ui-assets/proposals/theme-system-design.png) | 水墨屏兼容、拟物层次、卡通配色及三主题同构布局 | 已废弃；仅历史视觉参考 |
| [拟真冰箱概念图](ui-assets/proposals/theme-concepts/fridge-skeuomorphic-concept.png) | 2.5D 拟物皮肤、柔和光影、三分之四视角和斜向右门参考 | 已确认，look-development |
| [卡通冰箱概念图](ui-assets/proposals/theme-concepts/fridge-cartoon-concept.png) | 2.5D 卡通皮肤、淡彩描边、门姿态和隔板可读性参考 | 已确认，look-development |
| [主题需求与技术设计](theme-system-requirements-and-design.md) | 本机偏好、图标变体、2.5D 冰箱拼接、缓存、迁移和验收 | 已确认，已实现并验证 |

水墨屏主题继续复用现有 DOM/CSS 冰箱。拟物和卡通冰箱不得把本设计板中的整张示意直接当可点击背景；斜向开门、柜体、合页、隔板和遮挡关系必须由共享布局计划驱动的 2.5D 拼接器实现，主题只替换视觉皮肤。

2026-12-14 产品确认法式多门拟物预览第三版原型。下柜内胆由单门柜体素材制作。中柱遮住白色隔板的台面，白色前沿和下柜玻璃隔板横向贯通。上柜玻璃隔板沿用 App 的内侧直边与外侧透视斜角。此补充适用于共享拟物预览。
