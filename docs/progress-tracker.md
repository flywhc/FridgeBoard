# FridgeBoard 0.2.18 阿里云正式发布

- 状态：进行中。
- 目标与范围：从 GitHub main 升级产品版本为 0.2.18，让流水线自动发布前后端、Android APK 和 iOS Ad Hoc IPA。
- 发布基线与验证：核对正式发布标签由 GitHub Actions 推送，阿里云自动备份、替换镜像并通过公网健康检查，中文门户两种安装包的版本、构建号、签名及摘要均一致。RackNerd 手工渠道不参与本次发布。

# 阿里云全平台统一发布

- 状态：配置已合入 main，真实构建通过，首次正式全平台发布待执行。
- 需求基线：GitHub main 推送触发前后端、Android 和 iOS 构建。升版本自动发布，同版本通过一个正式 Git 标签重发。保留 RackNerd 手工发布流程。
- 范围：阿里云独立部署、正式下载门户的 Android APK 和 iOS Ad Hoc，以及 RackNerd 手工入口。当前版本保持 0.2.17。
- 验证：版本和标签规则，发布权限边界、镜像启动、Android 新站源站及签名、正式门户回执、GitHub 主分支真实运行。本轮配置推送不重发安装包或切换线上镜像。

- 本地验证：发布规则和门户回执 5 项、前端 523 项、后端发布与认证 17 项、Android 本机签名构建及新域名 Manifest 均通过。阿里云专用 SSH 密钥验证生产健康、拒绝任意命令及较旧 release；GitHub 正式环境已配置专用部署与 Android 门户密钥。标签原子推送演练未写入远端。

- GitHub 首轮已生成签名 APK，但 SDK 37 的 apksigner 将签名行从 Signer #1 改为 V2 Signer，旧检查按行匹配误判。改为提取并核对所有签名证书摘要，已用 SDK 35、36 和 37 复验；旧渠道正式 APK 与本机构建的签名指纹一致。
- 真实构建：提交 `b35d003` 触发 Apple `1798310157` 成功归档。GitHub `52087470756` 的镜像和 CI 成功，Android 签名验收错误已按 SDK 输出修复于 `c9aa967`，实跑 `52088039582`。线上仍是 `0.2.17`，未触发正式发布。
- RackNerd 手工编排已保留，原服务器未改动。GitHub 的 RackNerd Web 部署需要独立旧站凭据，原本地脚本和旧渠道移动手工工作流可继续使用。

- 最终提交 `c9aa967` 的 Apple 自动归档 `1798310158` 通过。GitHub 构建的签名 Android `0.2.17 (1798363711)` 已下载复验，App Links 指向阿里云，SHA-256 为 `062455f374fe65addc0b1dd96276f32df25ff9da0d416827a9a9994a71a16de8`。镜像 release `261227092831`、OCI 摘要 `sha256:22ae75be472a875821e117d3aa6ca9add0e3133db15c17143fb3abe07e4706dd` 已完成构建、启动检查和推送。GitHub `52088039582` 的规划、镜像、Android 与 CI 均成功，阿里云部署和门户上架按同版本规则跳过。

# 正式下载门户清理（2026-12-27）

- 状态：门户清理与自动发布配置已完成。
- 运行配置：验收条目和安装包已下架，验收令牌已撤销，验收实例及独立反代已停止。实测登录后只有正式应用，遗留入口返回 404，正式 OTA 和新站健康检查正常。Apple 工作流已改名为 FridgeBoard iOS Ad Hoc，移除验收分支、验收密钥和手工启动条件，保留 main 和 ios-v 正式标签触发。
- 新增目标：版本号随代码合入 main 后，GitHub 完成 CI 和镜像检查，再自动创建正式 iOS 标签触发 Xcode Cloud。当前版本保持 0.2.17。
- 范围：正式门户只保留家常食橱。停用验收条目、安装包、发布令牌及阿里云运行的隔离验收实例，收敛 Xcode Cloud 为正式构建与发布。
- 代码验证：6 项发布标签与门户回执测试通过。现有版本 `0.2.17` 跳过发布，模拟更高版本生成与镜像 release 一致的标签。已通过 YAML、Bash 语法和 Git diff 检查。GitHub 自动发布配置已合入 `018c43e`。真实代码推送触发 Apple 主分支归档 `1798310156` 并成功。模拟新版本的标准 Git 标签推送预演通过，未写入远端。GitHub 运行 `52081922674` 的镜像、完整 CI 和发布判断作业均成功。当前版本未变，未新增发布标签，门户仍为 `0.2.17 (1798310154)`。自动标签到正式门户的整条链路留待下一次实际升级版本验证。

# GitHub 推送触发 iOS CI/CD（2026-12-27）

- 状态：已完成正式上线和自动发布（P13），已验证真机启动。
- 目标与范围：GitHub 推送验收分支后自动触发 Xcode Cloud，使用云端递增编号进行 Ad Hoc 归档、验签及隔离门户分发。保留显式 release tag 的正式发布入口，验收不触发正式门户发布或后端切换。
- 需求基线与验证：用户要求自动触发 CI/CD，授权提交、推送、合入 `main` 和正式切换。预期核对 GitHub 提交、Xcode Cloud 自动启动原因、签名产物与门户回执摘要。新站独立上线，旧站持续服务。切换使用已核对的在线快照，保留两位旧所有者的原归属及独立回退路径。

- 自动验收：GitHub 推送验收分支提交 `3df970f` 后，Xcode Cloud Build `1798310151` 显示「代码推送」、iOS 归档成功。正式发布标签限定 `ios-v` 前缀，独立环境密钥已保存。

- 主分支首轮镜像构建已完成，容器启动阶段的连接重置触发了 smoke 失败。已补齐重试和超时，失败时输出容器日志。验收门户已核实自动归档产物构建号 `1798310151` 与 SHA-256。

- 正式新站已上线。合并提交 `203a1fa`，生产提交 `cce45b2`，release `261226194911`。GitHub Actions 自动通过 CI `51999557835`（后端 294 通过、2 跳过，前端 522 通过）和镜像 `51999557781`，发布 OCI 摘要 `sha256:62502e7a64f81718acad9f6a9fe8ddc907df2a4a8b6b12e2b5bd770e7b0c92be`。因 ECS 直接拉取超时，用 SSH 导入同一镜像，核对镜像 config ID `sha256:9eb8ebfc46940b3e86faba288b9e5bb50fff247d378fd02f2deb6108ccb7bdcb` 并在新站运行。
- 云端备份：`/opt/fridgeboard-myfridge/backups/snapshot.KHWWH6YF` 含已核对的上线快照，`pre-image-261226194911` 含镜像更新前在线数据库备份和部署配置。新数据卷含 32 张表、两位所有者及 144 个图标，完整性通过，外键违规为 0。初始和最终镜像均完成公网健康检查。旧站未作变更，健康检查返回 HTTP 200。
- 新站公网验收：PWA 与静态资产返回 200，生产资源包含 release `261226194911`。生产 Casdoor 实际授权码登录通过，Web 会话 Cookie 带 Secure，已绑定账号读取到名下旧冰箱。生产移动端回跳、PKCE 授权码交换和冰箱读取也通过，Agnes 二维码解析返回预期的 URL 类型。另一位所有者保留原归属，可继续使用旧站，尚未绑定新站 Casdoor。旧密码未导入，数据采用上线快照。
- 正式标签 `ios-v0.2.17-261226194911` 指向 `cce45b2`，Apple Build `1798310154` 显示「代码推送」且 iOS 归档成功。已验证正式门户访问码、OTA manifest 和完整 IPA 下载。IPA 为 10,829,684 字节，SHA-256 为 `1ca3d11e029e83bba1184def6689fa6259b0bb560c059dc727ea6effcbdc7eeb`。本地复验签名、主 App 和小组件构建号、API 地址与两台设备的描述文件。使用门户下载包在 iPhone 15 Pro Max 上覆盖安装，设备回报 `0.2.17 (1798310154)`。初次远程启动受锁屏阻止，解锁后成功启动。Safari 的系统安装确认和应用内自动更新仍待验收。
- 镜像构建和推送由 GitHub Actions 自动执行，这次 ECS 上线由人工受控执行。iOS 的验收分支和正式标签由 GitHub 推送自动触发，门户通过各自最小权限令牌接收已签产物。

# 阿里云迁移与 Xcode Cloud 首发（2026-12-27）

- 状态：已上线（部署 / P13）。
- 目标与范围：迁移旧站 SQLite 和持久资产，保留原账号归属。新站使用 Casdoor、Agnes 中国站和 ACR 镜像，iOS 使用 Xcode Cloud 构建并通过现有中文门户做 Ad Hoc 分发。
- 需求基线：用户确认全量迁移、保留现有账号数据、验收后再批准正式切换。复用北京 ECS、门户、DirectMail、现有移动端登录回跳和安装链路。
- 预期验证：数据库和资产副本核对、旧账号绑定正反用例、浏览器和 App 登录、Agnes 中国站业务样例、镜像启动、Xcode Cloud 归档和已登记 iPhone 的门户覆盖安装。验收前保留旧站写入服务和正式域名路由。
- 验收证据：北京 ECS 完成隔离快照恢复，32 张表、2 位所有者、144 个图标文件，SQLite 完整性通过且外键违规为 0。旧 flycn 两位所有者均存在有效账号，其中 1 位已有同邮箱的 Casdoor 已验证账号。独立 Casdoor 应用 `fridgeboard-rehearsal` 的真实授权码、PKCE、UserInfo 和本地 Web 会话已实测通过。后端 300 项、前端 523 项及 lint、前端生产构建通过。
- 验收分支 `jason/myfridge-rehearsal`，提交 `13b95be97b284879c1b9413f31b4df85bc83c455`，独立 release `261226180233`，amd64 镜像 ID `sha256:541ba5dbb32d4eba593af8f0c2ae3ada77a17dbad421608e35f1796cee729564`。验收镜像用 SSH 导入北京 ECS，原始快照和校验清单位于 ECS 私密目录 `/opt/fridgeboard-rehearsal.kaj9dE9r`。容器和回环 HTTPS 健康检查通过，采样内存约 74 MiB。
- 实测验收：接入真实 Casdoor 后，通过浏览器会话和移动端授权码交换读取同一旧账号的冰箱，库存与食谱 HTTP 200，越权访问另一所有者的库存被阻止。Agnes 中国站的分类、二维码、合成订单两项提取、关键词、水墨 SVG 和下载 PNG 均通过。中国站图片下载地址加入验收环境的精确域名允许列表。本地 iOS 运行 Xcode Cloud 前置脚本并通过无签名模拟器构建。
- 云构建：已用原 Bundle ID `fyi.flycn.fridgeboard.ios` 创建家常食橱，Apple App ID `6852508328`。GitHub 只授权 `flywhc/FridgeBoard`。`Ad Hoc Rehearsal` 为手动 iOS 归档工作流，未启用自动分发。Build 1 导出后发现 Apple 将包内 `CFBundleVersion` 设置为云端编号，与预期不同。对齐产品级下一构建号后，提交 `13b95be` 的 Build `1798310150` 归档和云端验签通过。下载的 Ad Hoc IPA 本地复验通过，主 App 和小组件同为 `0.2.17`/`1798310150`，保留原 App Group，描述文件覆盖 iPhone 15 Pro Max 和 iPhone 18 Pro，包内 API 为 `https://f.myfridge.cn`，release 为 `261226180233`。
- 门户验收：单独的 [安装验收条目](https://app.myfridge.cn/apps/fridgeboard-rehearsal) 已通过下载访问码、OTA manifest 和完整 IPA 下载。IPA 为 `10,829,665` 字节，下载与云签名包 SHA-256 一致，摘要 `ec9d26acb352c709f3c0522274a08a992c10c2448f2ef43121f1eee8317807f9`。初次下载被 Nginx 截断，查明隔离实例临时目录与正式门户共用、属主被改成 `nobody`。恢复正式门户临时目录为 `www-data`，为隔离实例配置独立目录并核对健康。
- 中文门户发布完成：用户授权后，已将 Xcode Cloud 同一份 `0.2.17` Ad Hoc IPA 上架至正式 [家常食橱条目](https://app.myfridge.cn/apps/fridgeboard)。对应提交 `13b95be97b284879c1b9413f31b4df85bc83c455`，release `261226180233`，构建号 `1798310150`。已复验正式条目访问码、OTA 安装清单和 `10,829,665` 字节完整下载，SHA-256 与验签包一致。发布范围仅含门户 IPA，数据库和容器继续使用已有部署及验收记录。旧站健康检查正常，新站业务服务尚待切换，真机安装及应用内自动更新待验收。
- 手动首发时的待验收项（最新状态见上方正式发布记录）：当时尚无 Safari OTA 覆盖安装和启动证据。第二位所有者需完成 Casdoor 邮箱验证与身份绑定，旧站密码未同步。中国门户的公开自动更新元数据路由返回 404，手动下载沿用门户登录或访问码控制，应用内自动更新尚未联调。北京 ACR 尚未创建个人实例，控制台建实例前要求接受协议并确认个人版使用限制。正式切换仅更新北京 ECS 的新站路由。
- 现场发现：两个已软删除且超过恢复期的旧冰箱仍引用自身旧储位。旧站和隔离环境的后台清理先删储位时触发 SQLite 外键约束并回滚。两侧健康检查正常，快照完整性及外键检查通过，历史数据已保留，清理问题尚未修复。

# FridgeBoard 0.2.17 发布与 iOS 网页小组件排查（2026-12-19）

- 状态：发布完成，待真机网页覆盖安装与组件库验收。
- 目标与范围：更新补丁版本，提交并推送当前项目改动，发布生产 API/PWA、Android 签名 APK 和 iOS Ad Hoc IPA。纳入工作区的双端截图导入向导、iOS 自动识别和已提交的在线图标修复。
- 需求基线：用户反馈网页安装后在 iPhone 小组件库找不到入口。上一版公开的 `0.2.16 build 18` IPA 与 Flycn 下载摘要一致，包含 WidgetKit 扩展，主 App 和扩展深度验签、App Group 和描述文件一致；仅登记同一台 iPhone。IPA 声明主 App 最低 iOS 15、扩展最低 iOS 17。核对反馈设备的系统和已装构建。
- 预期验证：核查旧 IPA，给正式 IPA 加入扩展与签名门禁；运行发布 smoke、相关全量检查及 CI，再核验生产备份、镜像、健康检查、双端实际下载和更新接口。
- 已确认：本地归档 `0.2.14 build 12/13` 不含扩展，`0.2.15 build 14/15/16` 和 `0.2.16 build 17/18` 均含扩展。`0.2.16 build 18` 的内嵌描述文件在 2027-10-24 到期；该包仅包含用户自己的 iPhone，反馈设备不在该包的两个描述文件中。
- 本地门禁：后端全量 289 项、前端全量 522 项、smoke（后端 6 项和前端 38 项）、Ruff、锁文件、前端 lint/构建、移动权限和差异检查通过。新 IPA 校验脚本通过旧公开 IPA 的正向验证，并拒绝缺失或使用错误扩展点的两个测试包。
- 发布提交与 tag：`10a6a6b2d13cfdc3d9db709605aa229633bde72d` 已推送到 `main`，`v0.2.17` 指向该提交，CI `50357696151` 通过。首次生产构建受旧部署目录中的已删除源码影响，因遗留 `themeSettings.test.ts` 的 `TS2769` 停在镜像构建，原容器仍健康。将 8 个已从 Git 删除的前端源文件移至 `/opt/fridgeboard-stale-0.2.17.IQKSd4` 后使用同一提交重试。初次生成的 `261218181618` 未上线。
- 生产：正式 release `261218182054`，镜像 `sha256:d3718b932bd26600903586dd239780f35edb0778420bd5cbe88ed51402260e49`；数据库备份 `/data/fridgeboard.db.backup-20261218-182112`，权限 600，1,871,872 字节，SQLite `quick_check` 为 `ok`。容器健康检查、公网 `/healthz` 和实际 PWA JS 包中的 release 均验证通过。
- 设备排查：用户确认反馈设备就是已配对的 iPhone 18 Pro（iOS 27.2.1）。设备查询显示已安装 `0.2.15 build 14`，用户的 iPhone 15 Pro Max 已安装 `0.2.16 build 18`。按用户授权恢复反馈设备的 Ad Hoc 安装资格。Apple Developer 确认两台设备均已启用，主 App 与 Widget 两份新描述文件有效至 2027-10-24，包含相同两台设备、沿用既有分发证书并含正确 App Group，两个 GitHub Secrets 均已更新。
- Android：工作流 `50359589879` 成功。更新接口实际下载的 APK 为 `com.fridgeboard.app`、`0.2.17 build 1797618115`、7,700,201 字节，包内 release、上一版签名证书及 GitHub 附件摘要均通过核对。Android 元数据在发布后短暂仍为上一版，重新清除缓存后返回本次发布。SHA-256 为 `f209e9534516442535ecea3f7748c80c685fa36c64ffc13bb1f072a0c1ab05cf`。
- iOS：工作流 `50359592520` 成功。通过 Flycn `itms-services` 清单实际下载 `0.2.17 build 19`，大小 10,835,819 字节，SHA-256 `93daa9955d1a0c2e414146e34fda026b91688acfa283106b0d6e6147eb07d59c`，与 GitHub 附件、Flycn 元数据及 FridgeBoard 更新接口一致。最终 IPA 深度验签通过，扩展点为 WidgetKit、最低 iOS 17，主 App 和扩展均带正确 App Group 和相同的两台授权设备，包内 release 与生产一致。旧 iOS 更新接口返回 204。
- 未验证与下一步：iPhone 18 Pro 需在 Safari 手动覆盖安装 build 19 并启动 App，随后到系统小组件库验收「今日食谱打卡」；尚不能确认旧构建的组件库现象是否可复现。Android 真机覆盖安装及双端截图识别流程待验收。

# iOS 快捷指令自动识别与双端向导预览（2026-12-19）

- 状态：待评审（P6 / P13.10）。
- 目标与范围：展示两端完整向导。iOS 快捷指令截取购物 App 后打开家常食橱并自动启动订单识别，保留订单结果的入库确认。
- 基线及验证：沿用现有快捷指令动作、识别订单进度与结果页面及共享向导。验证 iOS 截图自动识别一次、Android 继续由用户确认、失败可手动重试，生成完整页面预览。
- 已完成：iOS App Intent 交接的有效截图带自动识别标记，登录与目标冰箱就绪后进入识别进度。识别失败可预览截图并重试，识别结果继续由用户核对入库。
- 验证：前端 52 个文件、522 项测试通过，lint、生产构建、iOS 模拟器构建和差异检查通过。用实际向导组件生成两端全页长图，320、390、430px 均可纵向滚动、无横向溢出，标题居中偏差为 0px。
- 未验证与下一步：待用 iPhone 真机从购物 App 触发，验收首次系统授权、截图内容与前后台切换顺序，以及真实订单识别结果。已随 `0.2.17` 发布。

# 双端快捷指令向导（2026-12-18）

- 状态：待评审（P6 / P13.10）。
- 目标与范围：在原生 App 的应用偏好中提供分平台的截图识别向导，讲清 iOS 指令配置及 Android 桌面与分享入口，并截取系统界面重点区域。
- 需求与设计基线：本次反馈、功能设计 §6.4、移动端部署设计 P13.10、UI 规范 §5–§7。最终设计注册表及资产清单无独立向导稿，采用共享二级页面壳。
- 预期验证：覆盖两端入口及 PWA 隐藏，核对系统按钮、截图和对应步骤，执行前端测试、lint、构建及差异检查。
- 已完成：在原生应用偏好加入「快捷指令」。iOS 说明如何新建指令、传入上一动作的截图和绑定轻点背面。Android 说明如何添加桌面快捷方式及如何分享截图。随包提供 4 张实际系统截图裁片，来自 iOS 26.5 与 Pixel 模拟器。
- 验证：前端 52 个文件、519 项测试通过，lint、生产构建和差异检查通过。Android 调试包和 iOS 模拟器构建均成功，截图已随包。Android 模拟器验证从应用偏好进入、上下滚动查看说明及返回。
- 未验证与下一步：待在 iPhone 真机验收动作输入与轻点背面，待在不同 Android 桌面与分享面板复核入口。未执行独立视口矩阵和订单识别端到端验收。已随 `0.2.17` 发布。

# 新建小类在线图标预览修复（2026-12-18）

- 状态：已随 `0.2.17` 部署，待手机验收。
- 目标与范围：修复新建小类中 Thiings 图标搜索有结果但预览加载失败的问题，范围为后端目录缓存和图片地址解析。
- 需求基线：生产日志中 `icon-search` 返回 200，`icon-preview` 因 Thiings 旧图片地址返回 404 而返回 503。Thiings 公开图标详情页已指向新图片域名。
- 预期验证：覆盖新目录、包含旧地址的持久缓存、旧版误删条目的恢复和真实图标下载，执行后端检查与测试。
- 已完成：后端沿用同源预览和导入接口，改用 Thiings 当前的 PNG 地址。旧目录缓存升级后刷新一次，恢复因旧地址失效而误删的在线条目，并兼容仍在缓存里的旧地址。
- 验证：Ruff、后端全量 287 项和差异检查通过。修复后的适配器使用公开目录实测 `squid` 和 `chili-pepper`，均能搜索、下载并转换为 PNG；生产容器只读探测 `squid` 新地址返回 `200 image/png`。全量测试仍有依赖弃用和食谱测试 SQLite 线程收尾警告。
- 未验证与下一步：手机端在线图标预览和选中确认待验收。此改动由后端生效。

# iOS 更新与实际安装包一致性（2026-12-17）

- 状态：待评审（P13.9），本地验证已通过，待部署和真机验收。
- 目标与范围：修复 iOS 升级检查与 Flycn 下载产物不一致；覆盖 FridgeBoard 更新 API、iOS 客户端及 Flycn 安装页，无界面布局改动。
- 需求基线：诊断 `auth-9a80d90d-9104-449d-a291-ace68ec1d320`、P13.9 应用内更新规则及既有关于页。更新接口曾显示 `0.2.16 build 17`，同一入口实际下载 `0.2.15 build 14`。
- 预期验证：双渠道产物一致才显示更新，点击打开该安装包专用页面，包撤下或被替换时拒绝旧链接，测试低构建号、发布失败及元数据不一致。
- 实现：后端每次比对 Flycn 最新可安装 IPA 与 GitHub 登记的版本、构建号、大小、SHA-256；点击前客户端复查并打开包专用页面。Flycn 校验 IPA 包内身份及 Ad Hoc 描述文件，并在 manifest 和下载时校验短时安装链接绑定的摘要。iOS workflow 在 GitHub 登记前核对门户公开元数据和专用安装页。
- 验证证据：FridgeBoard 后端全量 283 项通过，随后更新与发布相关 36 项通过（含 3 项新增发布门禁场景）；前端 516 项、lint 和生产构建通过；Flycn 39 项、Ruff 和 Python 编译通过；FridgeBoard Ruff、iOS workflow YAML 与 shell 语法、两仓库差异检查通过。
- 未验证与下一步：未部署 Flycn / FridgeBoard，未发布 IPA，未进行 iPhone 覆盖安装或视觉验收。部署按 Flycn、FridgeBoard 后端、iOS App 顺序进行。旧客户端升级检查会返回 204，等修正版 IPA 上架后从门户手动覆盖安装一次，再验收应用内升级。

## 0.2.16 同版本重发与 Flycn 部署

- 状态：发布完成，待真机覆盖安装验收。
- 目标与范围：发布两仓库的 iOS 更新一致性修复，重发 FridgeBoard 0.2.16 服务端、Android 和 iOS 构建。每一步成功后再继续，失败时修正并重跑原发布流程。
- 基线与验收：保留既有 `v0.2.16` 标签，使用新 release 和递增构建号。先验证 Flycn 公开安装接口，再验证 FridgeBoard 数据库备份、镜像、健康检查及双渠道签名包和公开更新元数据。
- 发布准备：用户授权推送两仓库并更新签名 Secrets；FridgeBoard `881c569` 与 Flycn `615bd7b` 已推送。FridgeBoard 后端 286 项、前端 516 项、smoke、lint、构建、锁文件检查及 CI `50078116453` 通过；Flycn 全量 39 项、部署 workflow YAML 和 shell 语法通过，生产数据库 `quick_check` 为 `ok`。
- Flycn：修正 SSH 主机密钥探测失败后，正式部署 `50077817566` 成功；容器和公网健康检查通过，镜像 `sha256:684558944c32d8d15b9c84e4c2c937d2df5456f9436f7bfa0676dfe453ac5b36`；公开安装 API 初始返回 `0.2.15 build 14`。
- FridgeBoard：`deploy-image.sh` 生成 `261217143918`，生产镜像 `sha256:b46eca2e401e5ef2331eff78955a95af6c4aebbe6e955ad33afa7a51d5d1124c`；数据库备份 `/data/fridgeboard.db.backup-20261217-143957`，权限 600，1,871,872 字节。容器和公网健康检查通过；旧 iOS 调用返回 204，新客户端接口只返回 Flycn 当时实际可安装的 `0.2.15 build 14`。
- 移动端：已更新含 App Group 的主 App 和小组件 Ad Hoc Profile Secrets。iOS `0.2.16 build 18` 正式工作流 `50079102455` 因 GitHub 托管 macOS ARM runner 15 分钟内未接单而取消，签名未开始。改用 GitHub 托管 `macos-26-intel`，使用原工作流重跑全部签名、上传及 OTA 门禁。
- 重试证据：`50082739160` 首次使用 Intel runner 并成功导入描述文件，归档报 Xcode 65。两份描述文件绑定本机 `Apple Distribution` 身份，当时的 GitHub Secret 和本机原 `.p12` 则使用不同的 `iPhone Distribution` 证书。首次尝试在上传前停止。
- 签名修复：已获钥匙串授权，通过证书公钥核对私钥并确认两份 Ad Hoc Profile 都包含同一证书。更新 GitHub iOS 证书及密码 Secrets，重跑 `50082739160`（第 2 次尝试）。
- iOS：第 2 次尝试通过正式签名、Flycn 上传、公开安装页和 GitHub 发布门禁。`0.2.16 build 18` 的公开 OTA 实际下载为 10,630,104 字节，SHA-256 `fb39d2642d73d9f0578a685778edbb44c49b6c902d6a1f37a68e100c383ff018`，与 Flycn 元数据和 GitHub 附件一致；包内 release、深度签名和 `get-task-allow=false` 均核对通过。新版 iOS 更新接口返回该包专用安装页，旧版调用返回 204。
- Android：正式工作流 `50089552828` 发布成功。实际下载 APK 核验签名证书、包名 `com.fridgeboard.app`、版本 `0.2.16`、构建 `1797521536` 和包内 release `261217143918`。APK 7,493,772 字节，SHA-256 `2bfc31697b59a5b6fad1965073c70ea9a6c6e420d7fff053bab60211d506b6c6`，与 GitHub 和缓存清理后的生产更新接口一致。
- 发布来源与未验证项：两个移动端使用 `b956255`（在生产应用提交 `881c569` 上追加 iOS runner 修复和发布记录），保留 `v0.2.16` 原标签。iOS 无需卸载，可从 Flycn 手动覆盖安装 build 18，旧登录会话是否恢复、首次覆盖安装和后续 App 内升级仍待真机验证；Android 真机覆盖安装待验收。iOS 描述文件设备范围与上一版 build 17 一致，仅一台设备。

# FridgeBoard 0.2.16 前后端及移动端发布（2026-12-15）

- 状态：完成（服务器公网接口、Android APK、iOS Ad Hoc IPA 和 GitHub Release 已发布；真机回归待验收）。
- 目标与范围：将当前 `main` 分支自 `v0.2.15` 以来的改动发布为 `0.2.16`，覆盖服务器/PWA、Android 正式签名 APK 和 iOS Ad Hoc IPA；使用同一 release 标识并完成产物、健康检查和发布元数据校验。
- 需求基线：本次用户明确要求发布新版本并包含 iOS、Android；当前 `frontend/package.json` 版本为 `0.2.15`，按项目约定递增补丁版本至 `0.2.16`；沿用 `scripts/publish-release.sh`、`scripts/deploy-image.sh`、Android/iOS release workflow 和移动端发布设计。
- 预期验证：更新版本与发布说明，运行发布 smoke 和受影响质量门禁；生成统一 release，完成服务器备份/镜像/健康检查、Android APK 与 iOS IPA 构建校验、GitHub Release/门户元数据核对。
- 已完成：版本提交 `33a48f7fd5ec9e0ba5cd1f14f2a281152e300a67`、标签 `v0.2.16` 与统一 release `261214175720` 已创建并推送；后端 277 项、前端 513 项、smoke 38 项、lint、生产构建、移动权限审查和差异检查通过。Android workflow `49354927075` 成功，签名 APK `FridgeBoard-0.2.16-android-1797271040.apk`，7,493,732 字节，SHA-256 `61360ed33c4bda6903209cbffe439821e2399046222975a32993cef4e2196df7`；iOS 本机构建并上传 `FridgeBoard-0.2.16-ios.ipa`（build `17`，10,621,343 字节，SHA-256 `1373c6cf91492dfd36eb44dde17f4623b2c021b75351668cba105c0c97b9ea97`），深度签名校验通过且 `get-task-allow=false`。GitHub Release `v0.2.16` 同时包含 Android APK 与 iOS IPA；公网 `/healthz` 返回 200，`/api/mobile/android/releases/latest` 与 `/api/mobile/ios/releases/latest` 均返回版本 `0.2.16`、release `261214175720` 及对应摘要。
- 未验证与说明：iOS workflow `49354927014` 因缺少 Widget profile secret 失败，补充 Secret 后的 `49356600642` 被取消；已由本机正确双 profile 构建并完成 GitHub Release 上传。SSH `107.174.152.245:22` 在 banner 前关闭，因此服务器归档/镜像及数据库备份细节未独立核对，但公网接口已返回本次版本。真机覆盖安装、iOS 小组件/Android 安装及人工业务回归仍待验收。

## 拟物食材摆放与高亮共用边界（2026-12-15）

- 状态：待评审（P4 / P7）。
- 基线与范围：本次反馈、已确认的拟物柜体内胆及门架高亮轮廓、当前冰箱首页稿 `23329191-d0fa-48ca-a517-fee9ff3eab9b`。统一食材摆放、格位命中和搜索高亮的轮廓。
- 已完成：柜格与门格各自只生成一份轮廓，食材容器和点击区域随格位裁切，高亮直接复用同一格位样式。密集分格的末格使用隔板下方与内胆阴影的交集。
- 验证：51 个前端文件、513 项测试通过，lint、生产构建及差异检查通过。覆盖普通柜格、首末格、跨双腔格位、左右门及法式多门下柜 0–8 格。
- 未验证与下一步：待在真机复核食材图标、边角裁切和闪烁效果。

## 拟物柜体首末格高亮边界（2026-12-15）

- 状态：待评审（P4 / P7）。
- 需求与设计基线：本次反馈、当前冰箱首页冻结稿及现用单门、宽体和法式多门柜体贴图。
- 根因与修复：首末格的矩形高亮沿用布局坐标。现用贴图坐标描出单门、宽体和法式多门通宽下柜内胆的阴影边缘，仅在柜体顶底使用对应裁切轮廓。
- 验证：核对底图像素和阴影边缘；前端全量 51 文件、512 项通过，lint、生产构建和差异检查通过。回归覆盖首末格圆角、单门上下边线和普通格边界。
- 未验证与下一步：待真机复核闪烁时的阴影过渡。

## 拟物侧门搜索格位高亮（2026-12-15）

- 状态：待评审（P4 / P7）。
- 需求与设计基线：本次反馈、当前冰箱首页冻结稿、本地 PNG/HTML、法式多门第三版及现有门架透视。
- 已完成：搜索跳转后的侧门高亮按实际门架的斜边裁切，相邻格位从上方门架下缘开始，保留不可用门区的间隔。
- 验证：51 个前端测试文件共 507 项通过，lint、生产构建和差异检查通过。回归覆盖左右门、层间边缘和门区间空白。
- 未验证与下一步：待在真机搜索跳转时复核闪烁的视觉效果。

## 拟物门架透视与搜索格位上缘修正（2026-12-14）

- 状态：待评审（P4 / P7）。
- 需求与设计基线：本次回归反馈、搜索格位高亮原会话、UI 规范 §9.1、功能设计 §3.6、当前冰箱首页稿 `23329191-d0fa-48ca-a517-fee9ff3eab9b` 和本地 PNG/HTML。
- 根因与修复：`6364c55` 水平化门格位四边形后，门架也使用了同一坐标。门架现恢复原始门体透视和逐层补偿。柜体高亮的上边移至上方隔板前沿下缘，左右与底部边界沿用当前点击范围。
- 验证：前端全量 51 个文件、506 项通过，lint、生产构建和 `git diff --check` 通过。覆盖两侧门架逐层角度、最下层倾斜方向、玻璃与白色隔板的边界以及法式多门通宽格。
- 未验证与下一步：待在实际页面和 Android/iOS 真机复核门架角度和搜索跳转后的闪烁效果。

## 法式多门拟物预览下柜贯通（2026-12-14）

- 状态：待评审（P4 / P7）。
- 目标与范围：手机端共享拟物预览的法式多门下柜使用单门内胆贴图，按格位生成通宽隔板，并同步物品摆放、点击和高亮区域。
- 需求与设计基线：本次确认的第三版原型、UI 规范 §9.1、功能设计 §4.2 和 §17.1、当前冰箱首页稿 `23329191-d0fa-48ca-a517-fee9ff3eab9b` 及本地 PNG/HTML。中柱遮住白色隔板台面，白色前沿贯通，上柜玻璃隔板沿用 App 现有透视。
- 已完成：从单门原图制作下柜内胆贴图，复用双门外框和门体，按共享布局几何定位。白色实体隔板覆盖接缝，并在台面和前沿之间绘制中柱。下柜每个格位的摆放、点击和高亮贯通。对开门仍使用双腔结构。
- 验证：前端全量 51 个文件、503 项通过，lint、生产构建和差异检查通过。覆盖冷冻室 0–8 格、上柜内侧直边、下柜交互宽度和对开门回归。使用本机 Chrome 渲染正式拟物组件，复核贴图接缝和中柱遮挡。
- 未验证与下一步：待在 320/390/430px 的实际页面和 Android/iOS 真机核对触摸、高亮及离线加载。

| 任务包 | 状态 | 本次验收 |
| --- | --- | --- |
| P4 冰箱模板、布局配置与位置选择 | 待评审 | 法式多门下柜 0–8 格、两侧门架逐层透视及对开门回归通过 |
| P7 手机端日常首页与冰箱管理 | 待评审 | 柜体首末格、普通格及侧门闪烁边界回归通过，待真机复核 |

## 移动 App 截图识别订单（2026-12-14）

- 状态：待评审（P6 / P13.10）。
- 目标与范围：iOS 快捷指令传入当前截图，Android 从系统截图分享导入或通过桌面快捷方式选择截图。App 打开识别订单页面，用户确认后复用照片识别与批量入库流程。
- 需求与设计基线：本次用户确认方案、功能设计 §6、AI 识别结果稿 `36284a96-d2ad-4fce-96b8-c59af859dc8d`。截图确认沿用共享页面壳、识别进度和订单结果，新增系统入口没有独立设计稿。
- 已完成：注册 iOS App Intent、Android 单图分享入口和桌面快捷方式。截图在原生桥一次性交接，沿用当前冰箱上下文进入确认页。支持取消识别，订单部分添加失败后只重试未添加的商品。
- 验证：前端全量 51 个文件、492 项通过，lint、生产构建、移动端权限检查和 `git diff --check` 通过。同步前端构建产物后，Android `testDebugUnitTest assembleDebug` 和 iOS `iphoneos` 无签名构建通过。已检查 APK 包含快捷方式资源及新版识别页面，iOS 构建生成 App Intents 元数据。
- 未验证与下一步：当前没有可用的连接真机，待验证 iOS 快捷指令动作发现及跨 App 截屏输入、Android 系统分享授权及桌面行为、双端实际订单识别与取消。未执行指定视口核验或正式发布。

## iOS「今日食谱打卡」主屏幕小组件（2026-12-14）

- 状态：待评审（P9）。
- 目标与范围：将 Android 今日食谱打卡移植到 iOS 主屏幕，覆盖实例绑定与食材开关、食谱快照、刷新、完成与撤销、周进度、失权清理及食谱深链。
- 需求与设计基线：本次用户请求、功能设计 §9.6、当前 Android `recipe_widget.xml`、行布局及拟物资源。最终设计注册表未登记独立小组件稿，进入 App 后的食谱页沿用冻结稿 `b2e77ba8-52dd-4722-8e89-accdf9f3569f`。
- 已完成：iOS 17+ 小号、中号 WidgetKit 扩展，复用 Android 拟物素材。按确认方案提供可点击的咖啡色页点和上下箭头。App 与扩展共用生产会话刷新；iOS 15 仍可运行主 App。发布脚本支持分别签名 App 和扩展。
- 验证：Swift 规则检查、前端全量测试 50 文件共 489 项、lint、生产构建及 Capacitor sync 通过。iOS 模拟器及未签名设备 Release 构建通过，模拟器安装并注册扩展；发布工作流既有 6 项测试、YAML 与 shell 语法、双描述文件 dry-run 和差异检查通过。
- 未验证：系统小组件添加、换绑、两种尺寸视觉、分页及真实账号在线打卡链路待验收。Ad Hoc 真机安装需要启用 App Group 的主 App 和扩展描述文件。

### 杂粮与杂粮饭分类匹配修复（2026-12-05）

- 状态：完成，待评审。
- 目标与范围：修复存在“杂粮”分类时的自动分类优先级；“五谷杂粮”“杂粮混装”命中“杂粮”，“杂粮饭”“中粮杂粮饭”“杂粮饭大份”命中“杂粮饭”。范围限于后端确定性分类匹配、目录别名与回归测试，不改变库存数据。
- 需求基线：本次用户反馈；现有 `backend/fridgeboard/category_matching.py`、`category_match_routes.py` 与分类目录别名清单。
- 已完成：精确分类名称优先于历史别名和旧确认映射；规范分类名称支持复合名称首尾匹配，并按最长名称优先；补充直接匹配和分类匹配 API 回归覆盖五种示例。
- 验证：分类相关测试 18 项通过；后端全量 `uv run pytest -q` 277 项通过；Ruff、`git diff --check` 通过。测试过程保留 76 条既有弃用警告，未发现新增失败。
- 未验证：未执行真实 PWA、移动端或生产环境人工分类验收；未发布。

## 搜索目标格位持续闪烁（2026-12-08）

- 状态：待评审。
- 本次会话：沿用当前冰箱首页冻结稿与三主题高亮层。搜索或过期物品跳转后的目标格位以 1 秒亮起、1 秒淡出的节奏持续循环，点击任意格位进入列表时清除。开启系统“减少动态效果”时显示静态高亮。
- 验证：前端全量测试 50 个文件、487 项通过，lint、生产构建和 `git diff --check` 通过。
- 未验证：尚未在 iPhone 真机验证循环效果，也未生成新的 Ad Hoc IPA。

## 拟物冰箱摆放区与门格位边界修正（2026-12-07）

- 状态：待评审。
- 本次会话：柜体摆放区域去除隔板前边沿高度，门格位右侧上下边界与对应隔板水平线对齐。沿用当前冰箱首页冻结稿和共享拟物几何计划。前端全量测试 50 个文件、487 项通过，lint、生产构建和 `git diff --check` 通过。

# iOS 每周食谱完成状态图标闪现修复（2026-12-05）

- 状态：完成，待评审。
- 目标与范围：修复 iOS 每周食谱页面中每日食谱右侧完成/未完成 SVG 图标在首次加载、点击完成/撤销以及切换本周/下周时短暂出现后隐藏的问题；两种状态始终可见且按钮继续可点击。范围限于前端 P9 食谱列表图标渲染与必要回归测试，不改变完成状态接口、排序或库存扣减规则。
- 需求基线：本次用户反馈；`frontend/src/RecipeWorkspace.tsx`、`frontend/src/sharedUi.tsx` 的 P9 完成按钮；`docs/ui-design-specification.md`、`docs/functional-design-and-feasibility.md`、`docs/final-ui-designs.md` 中每周食谱页面规则与冻结设计稿 `b2e77ba8-52dd-4722-8e89-accdf9f3569f`。
- 根因证据：拟物主题的 `.p9-entry-action` 使用 `filter: url(#skeuomorphic-emboss)`；iOS Safari 在内联 SVG 滤镜首次解析或页面重绘后可能隐藏被滤镜处理的按钮子树，因此首次加载、完成/撤销重绘和本周/下周切换都会出现图标闪现后消失，而按钮仍保留点击区域。
- 已完成：移除每周食谱完成/未完成按钮上的 SVG URL 滤镜，保留两种锅形 SVG、完成状态切换、请求处理中状态和 48px 点击热区；新增回归断言确认拟物主题不再给完成按钮应用该滤镜，且两种状态均渲染图标。
- 验证：受影响 `App.test.ts` 167 项通过；前端全量 50 个文件/482 项通过；`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 通过。
- 未验证：尚未在真实 iOS 设备上确认首次加载、点击完成/撤销和本周/下周切换的视觉结果；未发布。

### iOS 食谱剪切板直接复制与读取修复（2026-12-03）

- 状态：已发布；服务器/PWA、Android APK 和 iOS Ad Hoc IPA 均已完成，真机覆盖安装待验收。
- 目标与范围：iOS 和 Android 食谱复制直接写入系统剪切板，不打开系统分享面板；编辑页通过原生剪切板读取已由系统 Paste 菜单确认的文本，符合协议时显示“粘贴食谱”。
- 根因证据：`RecipeWorkspace.copyRecipe` 在 Capacitor 分支调用 `shareContent`，`NativeCapabilitiesPlugin.share` 使用 `UIActivityViewController`；编辑页只调用 `navigator.clipboard.readText()`，移动 WebView 无用户手势时读取失败。
- 已完成：iOS/Android 原生桥接均新增读写剪切板方法，前端按平台调用原生桥接；验证原生桥接契约和剪切板格式测试 7 项通过，前端全量测试 51 个文件/516 项通过，lint、生产构建和 iOS `xcodebuild -project App.xcodeproj -scheme App -sdk iphoneos CODE_SIGNING_ALLOWED=NO build` 通过。
- Android Gradle 单元测试最初受默认 JDK 17 影响，切换到本机已安装的 Temurin JDK 25 后 `./gradlew testDebugUnitTest` 成功。新增 P9 页面禁用文本选择与 touch callout，编辑输入框保留文本选择。尚未在真实 iOS/Android 设备确认系统剪切板写入、Paste 权限提示和粘贴按钮显示时机。

### 清理低价值测试用例（2026-12-05）

- 状态：完成，待评审。
- 目标与范围：依据 `docs/testing-strategy.md` 删除仅检查源码片段、CSS 类名/像素或重复实现细节的低价值测试，缩短日常 smoke test 和发布门禁时间；保留业务不变量、状态转换、API/权限、安全、缓存一致性和跨平台协议覆盖。范围限于测试文件、smoke 入口及本任务验证记录，不修改应用运行代码。
- 调研证据：发布 smoke 原包含后端 6 项、前端 44 项；前端全量为 51 个文件/516 项。`frontend/src/App.test.ts` 含 193 个混合用例，不能整文件删除；`docs/testing-strategy.md` 已明确源码片段、CSS 像素/类名和重构接线检查属于应删除测试。
- 已完成：删除 `App.test.ts` 中 24 个仅检查源码/CSS 的用例，删除只做静态 class/占位断言的 `optionPicker.test.tsx` 2 项；smoke 移除重复承担日期边界的 `recipeCalendar.test.ts`，日期测试保留在全量回归。共移除 35 项低价值或重复门禁测试。
- 验证：受影响前端 9 个文件共 238 项通过；前端全量 50 个文件/481 项通过；`npm run test:smoke` 后端 6 项、前端 37 项通过；前端 lint、`git diff --check` 通过。smoke 前端由 5 个文件/44 项降至 4 个文件/37 项，当前执行 0.235 秒；后端保留 6 项关键链路。全量测试仍输出既有 React `act(...)` 警告，未出现失败。
- 未验证：未运行生产构建；未发布。

# FridgeBoard 开发进度

## iOS Ad Hoc 构建并安装到 iPhone 15 Pro Max（2026-12-14）

- 状态：待评审。
- 目标与范围：为当前 `0.2.15` 工作区构建可安装到已登记 iPhone 15 Pro Max 的 iOS Ad Hoc IPA；仅本地构建与签名校验，不上传门户/GitHub、不提交代码。
- 需求基线：本次用户要求；沿用 `scripts/mobile-release.sh`、`docs/mobile-deployment-design.md` §9 和现有 FridgeBoard App/RecipeWidget 双描述文件签名配置。
- 调研与预期验证：当前工作区有用户未提交改动，保持不动；本机 FridgeBoard 双设备 Ad Hoc Profile 有效期至 2027-10-23，包含 iPhone 15 Pro Max UDID `00008130-00162CDC2152001C`。使用递增 build `14` 与独立产物目录，预期核对 IPA Bundle ID/版本/构建号、深度签名、主 App 和扩展描述文件及 UDID 授权。
- 阻塞证据：本机仅有主 App Ad Hoc profile `671627a4-d5b4-42ab-a71f-f6c68bf3dc11`，其设备名单包含目标 UDID；尚无扩展 Ad Hoc profile。使用本机 API Key 对扩展 Bundle ID 发起只读查询时，Apple API 返回 HTTP 403 `FORBIDDEN.REQUIRED_AGREEMENTS_MISSING_OR_EXPIRED`，因此无法继续验证扩展 App ID/App Group 关联，也未创建或修改任何 Apple Developer 资源。项目签名流程要求主 App 与扩展分别使用 Team ID 和设备范围一致的描述文件，不能用主 App profile 代签扩展。
- 已核实：工程中的主 App 与 Widget 均声明 App Group `group.fyi.flycn.fridgeboard.ios`；本机 Apple Distribution 身份有效期至 2027-10-24；Xcode 为 27.2。以上不代表 Apple 门户中的扩展 App ID 能力已核实。
- 授权：用户于 2026-12-14 明确授权通过本机 Apple Developer API 创建小组件扩展 Ad Hoc profile；本次只创建扩展 profile，不新增/修改 App ID、证书、设备或主 App profile。
- 复核（2026-12-14）：用户已反馈接受协议；随后再次调用 Apple API 查询主 App Bundle ID，仍返回 HTTP 403 `FORBIDDEN.REQUIRED_AGREEMENTS_MISSING_OR_EXPIRED`，因此 Apple 侧协议状态尚未对该 API Key/Team 生效，或接受的不是该 Team 的待处理协议。未创建或修改任何 Apple Developer 资源。
- 诊断更正（2026-12-14）：上述 403 来自错误的 API 主机 `api.developer.apple.com`，其响应为 `text/html` 的 `not found`，不能作为协议状态证据。改用 `https://api.appstoreconnect.apple.com/v1/bundleIds` 只读查询后，主 App ID `fyi.flycn.fridgeboard.ios`（资源 ID `M32ZF5MP45`）及现有主 App Ad Hoc profile 均可读取，说明 API Key 和协议状态可用；Widget ID `fyi.flycn.fridgeboard.ios.RecipeWidget` 返回空列表，即目前尚未创建。当前授权只涵盖创建 Widget Ad Hoc profile，不涵盖创建 App ID，因此未创建或修改任何 Apple Developer 资源。
- 执行（2026-12-14）：用户已授权创建 Widget App ID 与 App Group。已创建 `fyi.flycn.fridgeboard.ios.RecipeWidget`（资源 ID `GDV7K3S4PV`）和 `group.fyi.flycn.fridgeboard.ios`，并在 Apple Developer 门户将该 Group 关联到主 App 与 Widget。能力变更使旧主 App profile 失效，已依照 Apple 提示重建主 App 与 Widget 两份 Ad Hoc profile；二者均包含同一 Group、目标 UDID，且 `get-task-allow=false`。
- 构建与验证（2026-12-14）：使用 `scripts/mobile-release.sh build --platform ios --version 0.2.15 --build-number 14 --out-dir output/mobile-release-ios/build-14` 成功 archive/export。IPA 为 `output/mobile-release-ios/build-14/FridgeBoard-0.2.15-ios.ipa`，大小 `10,620,693` 字节，SHA-256 `56ba5bd12e4bc8c3ba961b7e9af9b2572d81ca22b90a85dc06deaff19e716e74`。`codesign --verify --deep --strict` 通过；主 App 为 `fyi.flycn.fridgeboard.ios`、版本 `0.2.15`、build `14`，Widget 为 `fyi.flycn.fridgeboard.ios.RecipeWidget`；二者嵌入的 profile UUID 分别为 `792d9b61-4358-4890-ae85-91c54cfaec7d` 与 `0b037763-d40c-42ea-a2a8-114a414c43e4`，均含 App Group、目标 UDID 且 `get-task-allow=false`。签名 entitlements 同样确认两端均含该 Group。
- 真机安装（build 14）：在用户连接、解锁并信任设备后，`Jason iPhone15pm`（UDID `00008130-00162CDC2152001C`）恢复为 `available (paired)`；已用 `xcrun devicectl device install app` 成功安装，设备查询确认 `家常食橱 / fyi.flycn.fridgeboard.ios / 0.2.15 / 14`。
- 修复后覆盖安装（build 15）：基于用户当前未提交修复，使用相同 Ad Hoc 双 profile 成功构建 `output/mobile-release-ios/build-15/FridgeBoard-0.2.15-ios.ipa`，release `261214104204`；产物校验确认 Bundle ID `fyi.flycn.fridgeboard.ios`、版本 `0.2.15`、build `15`，大小 `10,620,859` 字节，SHA-256 `c9a8c447f9051d30dd392a887e6927138841bafcc657bfc79496a4db6ca6e5af`。已覆盖安装到同一真机，`xcrun devicectl device info apps` 确认 `家常食橱 / fyi.flycn.fridgeboard.ios / 0.2.15 / 15`。
- 再次修复后覆盖安装（build 16，2026-12-15）：保留用户未提交改动，使用 2026-12-14 创建的主 App/RecipeWidget App Group Ad Hoc profiles 重新构建；首次构建因 `.env` 仍指定旧主 App profile 而失败，改用 `FridgeBoard Ad Hoc - App Group 20261214` 与 `FridgeBoard RecipeWidget Ad Hoc - App Group 20261214` 后归档/导出成功。产物为 `output/mobile-release-ios/build-16/FridgeBoard-0.2.15-ios.ipa`，release `261214172042`，大小 `10,621,557` 字节，SHA-256 `a9af5d48c28982baff345973ac4c2f9dada589e67a3215986fb548e70b1339b3`；IPA 深度签名校验通过，Bundle ID/版本/build 为 `fyi.flycn.fridgeboard.ios / 0.2.15 / 16`。已覆盖安装到 `Jason iPhone15pm`（UDID `00008130-00162CDC2152001C`），`xcrun devicectl device info apps` 确认 `家常食橱 / fyi.flycn.fridgeboard.ios / 0.2.15 / 16`。
- 未验证：尚未由用户在真机完成启动、修复场景和小组件刷新验收；未上传、未提交、未推送。

## FridgeBoard 0.2.15 前后端及移动端发布（2026-12-07）

- 状态：进行中。
- 目标与范围：将当前工作区冰箱格位高亮与对应文档、测试改动发布为 `0.2.15`；发布服务器/PWA、Android 签名 APK 和 iOS Ad Hoc IPA，并提交推送代码。
- 需求基线：本次用户明确要求发布新版本并提交到 remote，明确版本为当前 `0.2.14` 的补丁升级 `0.2.15`；沿用 `scripts/publish-release.sh`、`scripts/deploy-image.sh`、Android/iOS release workflow 和移动端发布设计。
- 已完成：发布 smoke test 后端 6 项、前端 37 项通过；确认部署配置、本机 Android 签名配置及 GitHub Android/iOS 发布凭据存在；将上一版 `0.2.14` 状态修正为已发布。
- 预期验证：前端 lint、全量测试和生产构建；统一 release 下服务器备份、镜像与健康检查；Android/iOS workflow 产物、更新元数据和 GitHub Release 资产摘要校验。
- 未验证：质量门禁及发布尚未完成；真机覆盖安装待发布后验收。

## 搜索与过期物品跳转后的冰箱格位高亮（2026-12-07）

- 状态：待评审。
- 动画会话：手机端三个主题共用一次 3 秒的动画，以 1 秒亮起、1 秒淡出、1 秒再次亮起，之后保持高亮。开启系统“减少动态效果”时直接显示最终高亮。沿用当前冰箱首页冻结稿、现有格位范围和各主题皮肤。前端全量测试 50 个文件、487 项通过，lint、生产构建和 `git diff --check` 通过。
- 格位范围修正：按用户确认的边界统一拟物柜体的物品摆放、点击和高亮区域，排除边框并包含托板。沿用当前冰箱首页冻结稿和拟物插图。相邻格位在托板前沿底部交界。法式多门的跨柜腔格位保留一个按钮，左右分别摆放物品并避开中框。前端全量测试 50 个文件、487 项通过，lint、生产构建和 `git diff --check` 通过。
- 前轮修正：根据 build 13 的真机反馈，拟物柜体高亮右边缘收进柜腔内，底边延至本格托板前沿下边，双腔中框截断高亮。提亮层置于物品图标上方，亮度系数从 `1.1` 调到 `1.25`。定向测试 184 项、前端 lint、生产构建及 `git diff --check` 通过。
- 本次修正：原拟物高亮使用半透明黄色底色、白色内阴影和黄色外阴影。现使用 `backdrop-filter: brightness(1.1)` 提亮目标格位背后的原有插图，沿用柜体格位和门架的裁切轮廓。相关测试 174 项、前端 lint、生产构建及 `git diff --check` 通过。
- 目标与范围：从跨冰箱搜索结果或过期物品列表点击冰箱位置后进入目标冰箱首页时，突出显示包含该物品的格位；拟物与卡通主题使用较亮背景模拟灯光照射，水墨主题使用浅灰背景。用户点击任意冰箱格位进入物品列表后清除高亮，不持久化格位记忆。
- 需求基线：本次用户反馈；`frontend/src/App.tsx`、`frontend/src/InventorySearch.tsx`、`frontend/src/InventoryFlow.tsx`、`frontend/src/inventoryList.tsx`、`frontend/src/FridgeLayout.tsx`、`frontend/src/fridgeIllustrationPreview.tsx`；`docs/ui-design-specification.md`、`docs/functional-design-and-feasibility.md` §3.6、`docs/final-ui-designs.md` 中当前冰箱首页设计稿 `23329191-d0fa-48ca-a517-fe9ff3eab9b`。
- 已完成：库存列表入口把冰箱 ID 与 `storage_slot_id` 一起传入首页导航；首页工作区保存一次性目标格位状态，首页任意格位点击进入物品列表时清除；共享冰箱预览为 DOM 和拟物插图分别增加目标格位高亮层，水墨使用浅灰背景，卡通和拟物使用亮色背景与光晕；补充首页预览高亮回归断言，并同步 §3.6 功能规则。
- 验证：前端全量测试 50 个文件/483 项通过；`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 通过。生产构建生成 `frontend/dist` 产物，未发布。
- 本地 Ad Hoc 构建：`0.2.14` build `13`，release `261207043455`。已验证 IPA 的深度签名、目标 iPhone 的描述文件授权和包内提亮样式，产物位于 `output/mobile-release-ios/build-13/`。
- 未验证与下一步：本次修正尚未打包为 Ad Hoc IPA。待在 iPhone WebView 上复核三段动画、边框和托板交界的点击、物品摆放及前景提亮效果。

### iOS Ad Hoc 更新免登录安装（2026-12-02）

- 状态：Flycn 已部署，iPhone 覆盖安装待验收。
- 需求基线：用户确认通过现有 Flycn FridgeBoard 地址提供免登录的短时 OTA 安装链接，使已装版本可继续使用原来的更新按钮。
- 范围与设计：保留 App 内更新入口和 HTTPS 原生桥，在 Flycn 门户沿用现有页面样式提供单独的 iOS 安装页，复用短时令牌、manifest 和 IPA 下载。
- 实施与验证：Flycn 复用匿名令牌限流和 OTA 链路，验证 IPA 内的描述文件，并在清单和下载时再次核对。Flycn 全量 39 项测试、Ruff、Python 编译和 `git diff --check` 通过。本地两份真实 Ad Hoc IPA 均通过筛选。
- Flycn 发布：基于 `871b2f8` 与本次工作区改动，通过 SSH 部署 `ota-261202142651`。镜像 `flycn-app:ota-261202142651`，ID `sha256:efcc780804863ffe5a972b09f783622f861d2cc54a9ea87b444c4500979b9ca1`。数据库备份 `/opt/flycn/backups/ota-261202142651/app.sqlite3` 通过 SQLite `quick_check`，保留回滚镜像 `flycn-app:rollback-ota-261202142651`。
- 生产验证：新容器 `healthy`，Nginx 内网与公网健康检查通过。公网无会话取得安装页、manifest 和完整 0.2.13/build 10 IPA（10,306,201 字节，SHA-256 `4b45836f5dc2185d18b89f1fef121c2e8bc4f271266fbe15d6e16c0a70b964d3`）。其他应用无会话访问仍跳转到门户首页。
- 未验证与下一步：已登记 iPhone 的系统确认与覆盖安装待验收。Flycn 改动尚未提交或推送，GitHub Actions 从旧代码重新部署会覆盖此修复。

### 食谱历史复制与编辑页粘贴（2026-12-02）

- 状态：待评审。
- 目标与范围：在食谱历史每日菜谱卡片提供复制图标，将单日菜谱按文本协议复制到系统剪切板并显示短时通知；在编辑食谱页仅当剪切板内容符合协议时显示“粘贴食谱”，粘贴时覆盖当前表单内容。
- 需求基线：本次用户请求；现有 P9 食谱历史、编辑食谱、复制通知和分类匹配流程；`docs/ui-design-specification.md` 共享页面壳与底部操作区规范。
- 设计与验证：复用现有 P9 卡片动作区、底部操作栏和复制通知样式；新增格式化/解析单元测试。前端全量测试 51 个文件/516 项通过，`npm run lint`、`npm run build` 和 `git diff --check` 通过。
- 本次修复范围：复制入口缩小为 32×32 并保留 24×24 SVG；复制通知复用现有中性色行内通知样式；编辑页返回每周食谱时重置食谱页面栈，避免返回转场锁阻止导入和历史菜单项执行。
- 验证：前端全量测试 51 个文件/516 项通过，`npm run lint`、`npm run build` 和 `git diff --check` 通过。
- 未验证与下一步：真实浏览器或移动端剪切板权限、复制通知视觉效果和返回后菜单点击仍待人工回归。

### GitHub 发布账号切换（2026-12-02）

- 状态：已完成。
- 目标与范围：固定本项目 GitHub CLI 发布操作使用 `flywhc` 账号，继续完成 0.2.13 Android 和 iOS workflow 发布。
- 根因证据：`gh auth status` 显示 `jasonai4x` 为 active，使用该账号 dispatch workflow 返回 HTTP 403；`flywhc` 已登录且具备 `repo`、`workflow` scope。
- 已完成：`AGENTS.md` 记录项目 GitHub 操作切换至 `flywhc`；执行 `gh auth switch --user flywhc` 后确认该账号 active。
- 发布恢复：标签 `v0.2.13` 更新至包含发布说明的提交 `618b43e2741f0e409bc8be2d8c24e932836e6e63`；首次 Android workflow 因标签缺发布说明失败，修正后重跑成功。服务器 release `261202112133` 已健康。
- Android：workflow [46804016995](https://github.com/flywhc/FridgeBoard/actions/runs/46804016995) 成功；构建号 `1796182479`，APK `FridgeBoard-0.2.13-android-1796182479.apk`，7,449,647 字节，SHA-256 `6779867bad2184dd93de65a0fedf9641cc30fee0242530b44322d4e2ac0b83aa`。同域更新接口返回版本、release、构建号、文件名、大小和摘要一致。
- iOS：workflow [46804011730](https://github.com/flywhc/FridgeBoard/actions/runs/46804011730) 成功；Ad Hoc build `10`，IPA `FridgeBoard-0.2.13-ios.ipa`，10,306,201 字节；Release 标签为 `AdHoc build=10 release=261202112133`。
- 未验证：未执行真机安装和更新验收。
- 人工验收：用户已完成剪切板复制通知、复制按钮、编辑页粘贴和返回后食谱菜单点击回归，确认进入发布。
- 发布计划：产品版本 0.2.13；服务器、Android 和 iOS 共用发布脚本生成的 12 位 release。发布后补充提交、镜像、数据库备份、健康检查、双端构建和未验证项。

### 手机认证故障弹窗按钮无响应修复（2026-11-11）

- 状态：已发布；代码、签名 IPA、Flycn 门户和 GitHub Release 均已完成，真机解锁后的按钮回归待执行。
- 目标与范围：修复用户反馈的“手机登录信息已丢失”弹窗中“提交错误信息”和“重新登录”点击后无可见反馈/无法继续的问题；覆盖诊断提交、清理本地会话和启动强制登录的失败反馈，不改变自动认证故障保留 token 的规则。
- 需求基线：本次用户反馈；`MobileAuthIssueDialog`、`mobileAuth.ts` 现有认证诊断与重新登录流程；已连接 iPhone 设备用于回归验证。
- 根因证据：iOS `SecureSessionPlugin` 原先未注册/实现前端调用的 `reset()`，所以“重新登录”无法清理会话并继续打开登录；此前 service 从 `com.fridgeboard.app.secure-session` 改为 `fyi.flycn.fridgeboard.ios.secure-session`，旧安装的 Keychain 项无法被新版本读取，导致升级后误报“登录信息已丢失”。
- 已完成：补齐 iOS `reset()`，同时清理当前和旧 service；读取旧 service 时自动迁移到新 service；新增原生契约测试。
- 验证：前端测试 50 个文件/514 项通过，`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 通过；iOS 真机 Debug 编译成功并已安装到 `00008130-00162CDC2152001C`。启动命令因设备锁定被系统拒绝（`FBSOpenApplicationServiceErrorDomain: Locked`），尚未完成设备内点击回归。
- 本次发布会话（2026-11-11）：目标为提交当前 iOS 安全存储修复并发布 `0.2.12` Ad Hoc IPA；范围包含版本补丁号更新、前端与 iOS 质量门禁、签名构建、Flycn 上传和发布证据同步。前端 50 个测试文件/514 项测试、lint、生产构建、移动权限审查、发布脚本语法、`git diff --check` 和 iOS Release 模拟器未签名构建均通过。
- 提交与发布：功能及版本提交 `24cbf7594d1fdf0e1c12989840129c0f54e4c365`；发布说明提交 `90ce3d5db13f48d9324e914613357bdc06a06802`；两者均已推送 `main`。GitHub Actions iOS Release run [`43040303024`](https://github.com/flywhc/FridgeBoard/actions/runs/43040303024) 完成签名构建和 Flycn 上传；因首次缺少发布说明文件导致 workflow 最后一步失败，补齐 `docs/releases/v0.2.12.md` 后手工完成 GitHub Release 资产发布。
- iOS：Ad Hoc build `6`，IPA 10,305,621 字节，SHA-256 `a533932120b075566b054b047fc0ce17e6bc617587ebdbaf435b3bc10fed8f25`；Flycn release id `13`、状态 `active`、release `261111223618`；GitHub Release [`v0.2.12`](https://github.com/flywhc/FridgeBoard/releases/tag/v0.2.12) 资产标签为 `AdHoc build=6 release=261111223618`。
- 未验证与下一步：解锁 iPhone 后启动已安装 Debug 包，验证旧 service 迁移、提交诊断和强制重新登录；尚未完成真实设备覆盖安装、App 内更新和按钮人工回归。多次请求同域 `/api/mobile/ios/releases/latest` 仍返回旧 `0.2.11/build 5`，尚未确认 iOS 更新代理已刷新为 `0.2.12/build 6`，需后续继续排查缓存或代理读取状态。

### 食谱历史扩展至最近 60 个有数据周（2026-11-08）

- 状态：已发布；代码、服务器/PWA 和双端包已完成，真机验收待执行。
- 目标与范围：食谱历史最多展示最近 60 个实际含食谱的历史周；空周不显示；移除历史页“最近 8 周”说明；核查本地数据库、Git 历史和发布归档是否能恢复当前库缺失的更早食谱数据。保持本周/下周菜单、历史详情和复制入口语义不变。
- 需求基线：本次用户请求；现有 `recipe_service.list_history`、历史接口和 P9 食谱历史页面；设计规范与功能基线中的食谱历史行为。
- 验证：后端 `uv run pytest`（276 passed，76 条既有弃用警告）、`uv run ruff check backend`、前端 `npm run --prefix frontend test -- --run`（50 个文件、513 项通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build` 和 `git diff --check` 均通过；新增接口回归覆盖空周过滤、最多 60 个有数据周、历史复制范围及前端说明移除。
- 服务器数据核查：只读检查生产机 `root@107.174.152.245` 的 `/data/fridgeboard.db` 与 129 个 `fridgeboard.db.backup-*`；当前库含 17 个有数据周（2026-07-20 至 2026-09-28），最早有食谱表的备份为 `fridgeboard.db.backup-20260727-031655`，其后备份最早周为 2026-07-20。Git、工作区和发布归档未发现更早数据库副本；生产数据无需恢复写入，也未向服务器复制本地测试数据库。
- 未验证与下一步：未进行真实 PWA、Android 或 iOS 设备安装/覆盖安装和历史页面人工验收；需用户在目标设备确认历史周显示、APK 安装/更新及 iOS Ad Hoc 安装。

### 0.2.11 食谱历史扩展发布（2026-11-08）

- 状态：已发布；服务器/PWA、Android APK 与 iOS Ad Hoc IPA 均已核验。
- 目标与范围：将食谱历史最近 60 个有数据周、空周过滤和历史说明移除发布到服务器/PWA，并发布 Android 正式签名 APK 与 iOS Ad Hoc IPA；不复制本地测试数据库，不改变生产食谱数据。
- 需求基线：本次用户明确要求提交代码并发布新版本及各手机版；已完成的食谱历史实现、服务器数据核查和项目发布规则。
- 提交与发布：应用提交 `56f3f5e637f88e23a92cec727c2324247bba9d35`，标签 `v0.2.11`；统一 release `261108062847`。首次脚本调用因未加载 `.env.prod` 缺少缓存清理密钥而未产生副作用，随后按既有配置重试成功；未复制本地数据库或生产数据。
- 服务器：备份 `/data/fridgeboard.db.backup-20261108-062916`，大小 1662976 字节；镜像 `sha256:3b69b215a3be9cd2e5799c0739a2a16bfe69efad9d5df72e512db2999197925b`；容器 `fridgeboard-app` healthy，数据库 `integrity_check=ok`，公网 `/healthz` 返回 `{"status":"ok"}`。
- Android：workflow [42455144014](https://github.com/flywhc/FridgeBoard/actions/runs/42455144014) 成功；build `1794119327`，APK 7449063 字节，SHA-256 `804e783a400a4b07de72eae7373d9da5d23211a9f24c1194aed64dc588839353`；同域 Android 元数据版本/release/build/摘要一致。
- iOS：workflow [42455323557](https://github.com/flywhc/FridgeBoard/actions/runs/42455323557) 成功；Ad Hoc build `5`，IPA 10304813 字节，SHA-256 `b25b6f76b9419c87b56bb17f135622961b0f680ee21f7db9fd37f0d904c7cb39`；门户 iOS 元数据版本/release/build/摘要与 GitHub Release 一致。
- 未验证与下一步：未进行真实设备安装、覆盖安装、App 内更新、iOS Safari/系统安装确认或 PWA 历史页面人工验收；GitHub Actions 的 Node 20/setup-java 弃用提示不影响本次成功。

### 0.2.10 同版本替换发布：iOS 应用内更新（2026-11-04）

- 状态：已发布；服务器和双端渠道替换完成，CI 与线上检查通过，真机覆盖安装待验收。
- 目标与范围：沿用产品版本 0.2.10，提交本会话 iOS Ad Hoc 更新功能；重部署服务器/PWA，替换 GitHub 同版本 APK/IPA 及门户 IPA。Android 使用递增构建号，iOS 从 build 3 升至 4；保留既有版本标签及设备 Profile。
- 需求基线：用户本次替换发布要求、已完成的 P13.9/PR-081/RG-024、现有双端发布工作流；不改变图片或产品布局。
- 计划与验证：复用刚完成的前端 513 项/后端 275 项全量门禁及 lint/build，追加 smoke、移动权限及 workflow shell 检查；提交并同步现有分支，部署脚本生成新 release，向两端 workflow 传入同一 release；核验备份、镜像、健康检查、签名、构建号及双渠道摘要，并记录真机未验证项。
- 发布前证据：smoke 后端 6 项/前端 44 项通过；移动权限检查、iOS workflow YAML 与所有 run shell 语法、部署 dry-run 和差异检查通过。发布说明已增补 iOS 更新及旧版首次手动安装指引；全量门禁证据见下方实现记录。
- 提交与来源：功能提交 `8351b4d`，发布提交 `545251a387cc823396e66578baf56408cba0b08f`；现有 main 已同步远端。保留下午发布的 v0.2.10 标签，不移动既有标签；两端通过 main 的 workflow_dispatch 构建发布提交，替换同版本附件。
- 服务器：部署脚本自动生成 release `261104192256`；数据库备份 `/data/fridgeboard.db.backup-20261104-112347`，权限 600、大小 1654784 字节；镜像 `sha256:6e0f5bd13c7224a96acda615f05d9b934c64aa7c60ed4ae279e9aa4cb7170fd0`，保留 `fridgeboard-fridgeboard:261104192256`。shared-builder 真实构建成功；容器 running/healthy、restart=0，公网 healthz 为 ok，包内 JS 确认同一 release，公开 OpenAPI 已包含 iOS 更新接口。
- 自动发布证据：[CI 41820718069](https://github.com/flywhc/FridgeBoard/actions/runs/41820718069)、[Android 41820841899](https://github.com/flywhc/FridgeBoard/actions/runs/41820841899)、[iOS 41820848173](https://github.com/flywhc/FridgeBoard/actions/runs/41820848173) 均成功，提交均为 `545251a`；CI 全量后端/前端门禁及 Docker 镜像构建通过。
- 渠道替换：GitHub v0.2.10 现仅保留新 APK 和新 IPA 两个附件。Android build `1793791569`，7449071 字节、SHA-256 `224ad9baadb3c727dd704ca24e6b84603e652936e2e5ebfa481a58ef023b636f`；已用现有服务间密钥清缓存，同域元数据版本/release/build/大小/摘要完全一致。iOS build `4`，10304820 字节、SHA-256 `050be431c514375311ae311fa43b5c77724c67a58c7afc3ad90ffe908b7d268a`；门户原 release id `11` 已替换为 active/build 4，GitHub label 为 `AdHoc build=4 release=261104192256`，线上 iOS 接口同样返回 build 4 和该摘要。五分钟缓存到期后已确认更新说明包含本轮 Safari 更新指引。
- 下载及签名复核：两端新包保存在 `output/mobile-release/v0.2.10-261104192256/`，本机大小/SHA-256 与 GitHub 和线上元数据一致；包名、版本和构建号校验通过，包内 JS 均确认 release `261104192256`。Android `apksigner verify` 通过，签名证书 SHA-256 仍为 `bcc72627d143176475454f1dd83bb536ab316624a006c9f913932382640e9d0a`。iOS `codesign --verify --deep --strict` 通过，包内确认包含 iOS 更新接口代码；内嵌 Profile UUID `671627a4-d5b4-42ab-a71f-f6c68bf3dc11`、两台设备、有效期至 2027-10-23，application identifier 正确，get-task-allow=false 且非 enterprise。
- 故障上下文：首次直连 Git 推送无进展后停止，改用已有代理；客户端返回 curl 18/断连，但通过 GitHub ref、精确 headSha 的 CI/发布任务确认远端已收到提交，未重复发布。移动端状态读取及本机下载也出现 EOF/curl 18，任务状态通过 GitHub API 重查成功；下载按摘要验证，未将截断文件作为成功产物。构建归档缺少 Git 元信息和 Actions Node/runner 迁移提示为非阻塞既有警告。
- 下载恢复：APK 断点续传成功；IPA 经服务器下载先核对摘要，但 SFTP/SSH 回传缓慢，最终改用本机已有 SOCKS 代理和新查询参数重新下载成功，摘要一致后停止旧回传并替换本轮截断文件；未安装软件或修改代理配置。
- 未验证与下一步：用户仍需在已登记 iPhone 从门户手动安装本次 build 4，再验收未来版本检查、Safari 登录/系统确认/取消和覆盖安装；未执行真机或 Playwright 视觉验收。未新增 Apple 设备、证书、Profile 或修改门户配置；保留现有两台设备授权。

### iOS Ad Hoc 应用内更新（2026-11-04）

- 状态：已随 0.2.10 同版本重发上线，真机待评审（P13.9 / PR-081 / RG-024）。目标为“我的 → 关于与帮助”检查 iOS 新版本，并交接系统浏览器下载、安装 Ad Hoc 更新。
- 调研：当前更新仅 Android 可用；门户公开更新 API 将 iOS arm64 映射为 arm64，但本项目 IPA 为 universal，线上探测返回 204；且未允许 Capacitor Origin。采用 FridgeBoard 同域代理 GitHub IPA 元数据，安装交接现有门户 HTTPS 页面，无需修改门户或放宽原生 URL Scheme。
- 基线：本次用户需求、UI 规范、功能设计 §17.1、最终设计注册表及现有关于页；没有独立 iOS 更新设计稿，沿用 Android 更新区域的共享样式和页面壳，不修改图片。
- 计划：发布 workflow 为 Ad Hoc IPA 写入构建号/release 标签 → 同域元数据接口 → iOS 版本比较与更新区域 → 行为测试及前后端质量检查 → 同步发布/验收说明。
- 预期验证：只选择已完成门户上传的 Ad Hoc IPA、同版本构建升级、禁止降级、URL 校验、错误/取消/超时、缓存、iOS/PWA/Android 分流及 workflow shell；真机 Safari 登录/OTA/覆盖安装列为待验收。本次不发布。
- 实施结果：新增同域 iOS 元数据接口，五分钟缓存最近 100 个公开 Release 中带 AdHoc label 的最高版本 IPA；只接受有效文件名/URL/大小/摘要。workflow 改为门户成功后上传 GitHub，并记录构建号/release 标签，development/enterprise 不登记为 Ad Hoc。iOS 页面增加自动/手动检查、说明、安装前复查与 Safari 门户交接，六小时冷却、超时、取消、执行中去重、返回复查及错误通知完整覆盖；PWA 和 Android 分流保留。提取已有测试 DOM 供两组真实 React 挂载测试复用，发布说明格式化函数改为跨平台共用。
- 验证证据：前端全量 50 文件/513 项测试、lint、TypeScript/生产构建通过；后端全量 275 项测试及 Ruff、`uv lock --check` 通过（76 条既有弃用告警）。包含六组真实发布 shell 测试（Ad Hoc/development/enterprise 与正确/错误摘要），workflow YAML 解析与 `git diff --check` 通过；日志测试验证上游 HTTP/超时/取消/非 JSON/截断/错误契约的堆栈和安全上下文，既有日志轮换测试通过。
- 文档同步：新增 PR-081/RG-024；移动端部署设计 P13.9 说明数据源、发布标签、缓存、首次安装与 Safari 确认边界，并修正旧 workflow 文件名。
- 未验证与下一步：实现阶段未发布；用户随后授权的提交、服务器部署和双端签名发布详见上方同版本重发记录。用户未要求视觉核验，未运行 Playwright/指定视口截图；UI 沿用现有关于页布局，不宣称视觉/真机验收完成。旧 App 用户先在门户手动安装一次，之后检查未来已登记版本。真机需验收 Safari 登录、系统确认/取消、主屏幕下载、覆盖安装与版本核对，以及设备名单/Profile 限制。

### 0.2.10 前后端与双端 App 发布（2026-11-04）

- 状态：已发布；前后端、Android APK 与 iOS IPA 渠道验证通过，用户真机更新验收待执行。
- 目标与范围：将长期登录修复纳入 0.2.10，提交后部署服务器/PWA，发布 Android 签名 APK 与 iOS Ad Hoc IPA 到现有渠道；复用现有设备 Profile。
- 基线：当前版本 0.2.9；现有部署、Android/iOS workflow 与移动端发布设计。iOS workflow 增加可选 release 输入以接收部署脚本生成的标识，不手改工作区 release.ts。
- 计划与预期验证：认证范围全量前端检查、后端全量检查与 smoke；工作流 YAML/脚本检查；提交、服务器自动 release/数据库备份/健康检查；移动端签名产物、渠道摘要与线上更新元数据。真机安装另行验收。
- 发布前检查：后端 248 项、Ruff、锁文件检查通过；前端 488 项、lint、生产构建通过；smoke 后端 6 项/前端 44 项通过；移动权限检查、工作流 YAML 与 shell 语法、差异检查通过。服务器缺少 shared-builder，部署脚本已改为检查/创建该共享 builder 并使用 buildx load，同时保留不可变 release 镜像标签；真实服务器构建已通过。沿用既有依赖，未安装本机软件。
- 服务器结果：应用提交 `f6c6ece6eb34971dd7f8dfea548c623cb29eb632`；部署脚本自动 release `261104173345`；数据库备份 `/data/fridgeboard.db.backup-20261104-093443`（权限 600）；镜像 `sha256:aa85ae49fa9e08fc8f86fc884ffad3b2b0195ff1b182eaacf398b023bfdc4d38`，保留 `fridgeboard-fridgeboard:261104173345`；容器 running/healthy、restart=0，公网 `/healthz` 返回 ok，产物中确认包含同一 release。shared-builder 真实构建通过，未清理共享缓存。
- 移动发布：`v0.2.10` 标签已推送并指向应用提交；[Android run 41808974597](https://github.com/flywhc/FridgeBoard/actions/runs/41808974597)、[iOS run 41809127293](https://github.com/flywhc/FridgeBoard/actions/runs/41809127293) 均成功。标签推送曾发生 HTTP/2 和 commit_refs 错误，禁用 Git 代理并使用 HTTP/1.1 后成功；Android dispatch 曾返回 EOF，但已通过 run 列表确认创建成功，未重复触发。
- 渠道验证：Android build `1793785048`，APK `7447695` 字节，SHA-256 `27e2b0d3021b9a6874c7b858ed610846e1dbc3f65c18a1d913806148a9256b51`；清理缓存后，同域更新接口版本/release/build/文件大小/摘要均一致。iOS build `3`，IPA `10303446` 字节，SHA-256 `03896bbb72d15d138cb05c1497c806bc2f2240acfe87a3d0768ef900d8ba6543`；门户返回 release id `11`、状态 active，摘要与 GitHub asset digest 相同，workflow 的签名构建与包元数据校验通过。
- 下载复核：两端发布包已下载至 `output/mobile-release/v0.2.10/`，本机 SHA-256 与 GitHub/线上元数据一致；包名、版本、构建号校验通过，包内 JS 确认 release `261104173345`。APK `apksigner verify` 通过，签名证书 SHA-256 `bcc72627d143176475454f1dd83bb536ab316624a006c9f913932382640e9d0a`；IPA `codesign --verify --deep --strict` 通过，内嵌 Profile UUID `671627a4-d5b4-42ab-a71f-f6c68bf3dc11`，包含两台设备，有效期至 2027-10-23，application identifier 正确。
- 未验证与下一步：未在真实 Android/iOS 设备安装或覆盖安装；需用户更新至 0.2.10 后验收旧误判自动恢复、后台超过 15 分钟后恢复，以及网络失败重试。应用提交与 v0.2.10 发布标签已同步远端，未推送 main 分支；发布后记录以独立文档提交保存。构建/发布期间未安装本机软件或修改生产业务数据。既有 Python 弃用告警与构建归档缺少 Git 元信息告警不影响成功结果。

### App 长期登录恢复修复（2026-11-04）

- 状态：已随 0.2.10 发布；属于 P13 移动会话认证修复，真机验收待执行。
- 目标与范围：处理并发请求携带旧访问令牌引起的重复刷新，避免普通业务 401 锁死长期登录，恢复已持久化的误判状态；保留明确撤销与凭证丢失的登录要求。
- 需求基线：本次截图反馈与修复要求；现有长期刷新令牌设计、`appApi.ts`、`mobileAuth.ts`。
- 调研证据：生产 2026-11-03 21:16:07（北京时间）同一刷新凭证两次刷新均为 200，其后业务请求 401；服务端每次刷新覆盖访问令牌摘要。截图编号为客户端 UUID，未获得客户端现场元数据，具体设备触发路径仍需回归核实。前端业务 401 会持久化 requiresLogin 并阻断后续刷新是已确认缺陷。
- 实施计划：按失败请求令牌复用最新会话 → 对刷新后的 401 限次恢复 → 仅明确长期凭证拒绝要求登录 → 回归测试、前端全量检查和文档同步。
- 预期验证：并发/延迟 401、连续拒绝、历史误判恢复、真实撤销和网络失败自动化覆盖；真机与发布另列未验证。
- 实施结果：请求记录实际使用的访问令牌，迟到的旧令牌 401 复用最新会话；最多两轮恢复处理刷新后的再次 401；业务持续 401 只记录可恢复故障。仅 refresh 明确拒绝长期凭证才要求登录，历史误判允许恢复；单飞 Promise 在凭证读取、已有故障等提前退出路径也会释放，避免重新登录后继续复用旧失败。
- 验证证据：前端全量测试 48 文件/488 项通过（新增 9 项行为回归）；`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 通过；同步移动端部署设计中的恢复契约。
- 未验证与下一步：已提交并随 0.2.10 签名构建发布，后端全量检查也已在发布阶段通过，详见上方发布会话；未在截图设备复现/验收，仍需真机验证后台恢复与历史误判自动恢复。本修复未修改后端、数据库或日志配置。日志竞态为高度匹配的原因，未取得截图诊断的客户端 stage/server_code，未把具体设备根因标为已直接证实。

### iOS Ad Hoc 新增设备并重发（2026-10-25）

- 状态：完成；双渠道已重发，新设备真机安装待验收。
- 目标与范围：登记用户提供的 UDID `00008160-001A051C2403400A`，保留原设备并创建双设备 Profile，更新 GitHub 签名 Secret，以递增构建号重发 0.2.9 至门户和 GitHub Release。
- 需求基线：本次用户明确要求；沿用现有 Bundle ID、分发证书和 UI，不改服务器/PWA。
- 预期验证：Apple 设备状态与 Profile 设备列表、Actions 签名构建、IPA 内嵌 Profile 与签名、双渠道相同 SHA-256；新设备真机安装待验收。
- Apple 配置：新设备资源 `J5VT632B5Y` 已由 PROCESSING 转为 ENABLED；创建双设备 Profile `HX68L7XPNV`，UUID `671627a4-d5b4-42ab-a71f-f6c68bf3dc11`，本机文件 `FridgeBoard-AdHoc-20261025.mobileprovision`；原 Profile 和分发证书保留，GitHub Profile Secret 已更新。
- 发布前检查：`npm run test:smoke` 通过，workflow YAML/shell 语法与 `git diff --check` 通过。GitHub run [`40181739062`](https://github.com/flywhc/FridgeBoard/actions/runs/40181739062) 签名构建和门户上传成功。
- 发布证据：应用源提交 `9745bfe05933930285ee380477201c80d235f929`，版本 `0.2.9`、build `2`、workflow 沿用该提交的 release `261024233431`。IPA 大小 `10303307` 字节，SHA-256 `9845f1d6de215199c355aa90cf5667dab9fefd232c9bd7f43a4ee2bbd0ec6ac1`。门户 release `9` 为 active/build 2；同一个 IPA 已替换 GitHub `v0.2.9` 附件，Android 附件保留。
- 发布后验证：下载 Actions IPA 并执行 `codesign --verify --deep --strict` 通过；实际内嵌 Profile UUID 为 `671627a4-d5b4-42ab-a71f-f6c68bf3dc11`，包含两台设备；GitHub API digest 与生产门户 SHA-256 相同，生产清单 Bundle ID 与 IPA 均为 `fyi.flycn.fridgeboard.ios`。
- 边界与未验证：仅更新 Apple Profile、签名 Secret 和移动产物；无服务器镜像/数据库迁移，未部署服务器，因此无新增服务器备份或镜像 ID。未在新设备实际下载安装。远端 workflow 尚未含本地双渠道改动，本次使用已有远端 workflow 上传门户后手动同步 GitHub，未推送代码；发布标识沿用现有 workflow 行为，未宣称生成新的服务器 release。



### iOS 双渠道发布与 OTA 安装排障（2026-10-25）

- 状态：待评审；当前 IPA 已双渠道提供，门户元数据已修正，真机重试待验收。
- 目标与范围：iOS workflow 同步发布 GitHub Release 与 app.flycn.fyi；检查现有 IPA 和门户 OTA 清单，修复 iPhone 安装失败。
- 需求基线：用户确认双渠道；无 UI 或图片变更。
- 调研证据：现有 IPA 的 codesign 深度严格校验通过，Profile 包含目标 UDID；门户 app.bundle_id 仍为 com.jason.fridgeboard，release.signed_bundle_id 为空，清单因此与 IPA 不一致。
- 预期验证：workflow 脚本校验、现有 IPA 元数据与 Profile、生产 OTA 清单一致性、GitHub asset digest；实际安装需要真机验收。

- 实施结果：iOS workflow 的 publish 开关现包含 GitHub Release 上传、同名 IPA 替换与 SHA-256 核验；现有 Android 附件保留。当前 IPA 已补传 GitHub `v0.2.9`，asset ID `672988257`，大小 `10303259`，SHA-256 `9eeeae706c251ca72d73d2a0808aafaf45ee1949935bce41f240135533ebe96d`，与门户 release 9 相同。
- 生产修复：用户明确授权后，将 flycn 的 FridgeBoard app.bundle_id 从 `com.jason.fridgeboard` 修正为 `fyi.flycn.fridgeboard.ios`；数据库备份为 `/data/app.sqlite3.backup-ios-bundle-20261024182820`，通过生产清单生成函数核对 Bundle ID 一致；未改镜像或部署代码。
- 验证结果：IPA codesign 深度严格验证通过；Profile 有效期至 2027-10-23 并包含目标 iPhone；workflow YAML 与所有 run shell 语法通过；以模拟 GitHub API 执行真实发布 shell，覆盖已有 Release、新 Release、错误摘要拒绝三条路径通过；`git diff --check` 通过。
- 未验证与下一步：USB/无线设备连接被重置，devicectl 安装返回 CoreDeviceError 4000，未完成真机安装；需门户重新点击安装取得新清单后验收。workflow 修改仅在本地，未提交或推送，远端后续自动发布尚未启用新步骤；当前 IPA 补传和门户修正已生效。未运行前后端全量检查（仅 workflow 与文档变更）。

更新时间：2026-10-21
当前会话：统一 Flycn SSO canonical 域名并发布登录回跳修复（已发布，待真机验收）。
目标与实施计划：梳理 PWA 与 Capacitor 两条 SSO 回调链 → 核对公网/反向代理回调地址与 Cookie 约束 → 修复可复现的回跳断点 → 覆盖浏览器、Android、iOS 自动化验证。
状态：代码、Flycn 门户与 FridgeBoard 生产服务已发布；真实设备端到端回归仍待执行。
预期验证：后端认证测试、前端认证/深链测试、lint、生产构建、Android/iOS 构建及 `git diff --check`；真实设备回归受当前设备/账号条件限制时单独记录。

### Flycn SSO canonical 域名与登录回跳桥接页发布（2026-10-21）

- 状态：已发布，待真机验收。
- 目标与范围：修复历史上 `app.flycn.fyi` 与 `flycn.fyi` 混用导致的 pending SSO 状态丢失；统一生产授权入口为 `flycn.fyi`，为登录成功、回跳失败和无 pending 状态增加可诊断的桥接页；发布 FridgeBoard PWA/API 与 Flycn 门户更新，不改变账号、授权码、PKCE 或数据库模型。
- 需求与设计基线：本次用户确认；`backend/fridgeboard/main.py`、`flycn/app/routes/fridgeboard_sso.py`、`flycn/app/routes/web.py`；历史提交 `b1529fd`、`1e26d9d` 的 canonical host 与共享 Cookie 修复。
- 发布证据：Flycn 提交 `871b2f8` 已推送并通过 SSH 等价工作流部署到 `/opt/flycn`；FridgeBoard 提交 `95dbc95` 以标签 `v0.2.9` 发布，统一 release `261021105847`，Android workflow `39589112857` 成功并发布签名 APK。FridgeBoard 部署前数据库备份为容器内 `/data/fridgeboard.db.backup-20261021-105911`；生产镜像为 `sha256:f1da0dde3696f5fe5dc01b0f99e3673f8665a3f54834059d895c7a46773f147d`。
- 发布后验证：`https://fridge.flycn.fyi/healthz` 与 Flycn 容器健康检查均通过；`GET https://flycn.fyi/login` 返回 200；FridgeBoard `GET /api/auth/login` 的实际 Location host 为 `flycn.fyi`、path 为 `/integrations/fridgeboard/authorize`，未暴露跨域 app 下载页；生产容器变量已统一为 canonical `flycn.fyi` 授权入口；Android 元数据已校验为版本 `0.2.9`、release `261021105847`、build `1792580327`。
- 未验证：尚未在真实 iPhone PWA、Android/iOS 真机与真实 flycn 账号上完成首次登录/切换账号的端到端回归；iOS 仍只完成 Simulator 构建，未发布签名 iOS 包。iOS workflow `39606827923` 在导入分发签名材料步骤停止，仓库未配置 `FRIDGEBOARD_IOS_CERTIFICATE_BASE64` 等签名 secrets；Flycn 已通过 SSH 等价部署流程完成，Android workflow 使用仓库账号重试后成功。

### iOS PWA/Android/iOS App 首次 SSO 登录回跳（2026-10-20）

- 状态：待评审；实现与自动化验证完成，真实设备端到端回归待执行。
- 目标与范围：修复 iOS Safari/PWA 首次输入 flycn 用户名密码后未自动返回 PWA 的问题，并确保 Android/iOS Capacitor App 登录回调可冷启动、后台恢复和自动进入已登录状态；不改变账号源和权限模型。
- 需求与设计基线：本次用户反馈；`docs/mobile-deployment-design.md` §6、§13；`docs/architecture/adr/0002-flycn-sso-and-device-access.md`；现有 `frontend/src/mobileAuth.ts`、`frontend/src/deepLink.ts`、`backend/fridgeboard/main.py`。
- 初步调研证据：PWA 使用 `GET /api/auth/login` → flycn → `/api/auth/callback` → HttpOnly Cookie + 303 `/`；Capacitor 使用 `client=mobile`、PKCE、`fridgeboard://mobile/auth/callback`，由原生 URL 插件转交 WebView。线上只读检查（2026-10-20）确认登录入口返回 `307`，授权 host 为 `flycn.fyi`，回调为 `https://fridge.flycn.fyi/api/auth/callback`，响应带 `SameSite=Lax` 临时 Cookie；服务端与 flycn 源码/测试均包含登录后恢复授权请求逻辑。现象与“iOS 外部浏览器完成回调但 PWA 窗口未回到前台”一致，未发现部署代理改写回调地址的证据。
- 已完成：PWA 登录改为外部浏览器新窗口，原 PWA 保留等待页并每秒轮询 `/api/auth/status`，监听 `focus`/`visibilitychange`，认证完成后自动重新加载所有者工作区；五分钟超时给出可重试提示，弹窗被拦截时保留原导航兜底。服务端允许浏览器 `prompt=login` 并补充回归测试，保证 PWA 与原生切换账号都能显式重新认证。未改变 flycn 账号源、PKCE、`fridgeboard://` 回调或部署拓扑。
- 验证证据：前端全量 `npm run --prefix frontend test -- --run`（48 个文件、479 项通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`；后端 `uv run pytest`（248 项通过，76 条既有警告）、`uv run ruff check backend`、`git diff --check`；Android `npm run --prefix frontend build:android`（Debug APK 构建成功）和 `frontend/scripts/build-android.sh testDebugUnitTest`（成功）；iOS `npx cap sync ios` 与 `xcodebuild -project frontend/ios/App/App.xcodeproj -scheme App -configuration Debug -destination 'generic/platform=iOS Simulator' -disableAutomaticPackageResolution CODE_SIGNING_ALLOWED=NO build` 成功。线上远端只读容器日志未发现近期真实登录回调样本，未使用生产账号进行登录。
- 未验证：尚未在真实 iPhone PWA、Android/iOS 真机与真实 flycn 账号上完成首次登录/切换账号的端到端回归；iOS PWA 的 Safari 与主屏幕 Web App Cookie/前台切换行为仍需真机确认。未发布、未修改 flycn 仓库或线上配置；因此结论为“FridgeBoard 已修复可控的 PWA 交接与重新认证问题，flycn/部署暂无故障证据”，不宣称外部平台问题已完全排除。

### iOS Release 安装命令修复（2026-10-16）

- 状态：进行中。
- 目标与范围：解决用户执行 `pnpm install:ios:release` 的错误；检查根目录/frontend 脚本和现有 Capacitor/Xcode Release 链路。
- 需求基线：本次用户反馈、README 日常安装说明及移动端部署设计；不涉及 UI 设计或资源变更。
- 调研证据：根目录执行原命令退出 254，提示 `Command "install:ios:release" not found`；两级 package.json 均未定义该脚本。已安装 Capacitor CLI 支持 `run ios --configuration Release`，现有 Xcode 配置包含 Release 和自动签名。
- 计划与预期验证：确认本机安装/分发 IPA 的目标，复用对应流程；验证命令参数转发、前端构建和 iOS Release 编译，记录真机验证结果或限制。
- 已验证：`npm run --prefix frontend build`、iOS Release 通用真机目标未签名编译（`CODE_SIGNING_ALLOWED=NO`）及 `git diff --check` 通过；日志为 `/tmp/fridgeboard-ios-release-web-build.log`、`/tmp/fridgeboard-ios-release-build.log`。
- 下一步：等待用户确认命令应为本机 Release 安装还是分发 IPA，再修改入口并验证；尚未修改应用/脚本配置，未签名安装、导出 IPA 或发布。

### iOS 首次启动联网授权恢复（2026-10-16）

- 状态：待评审；实现与自动化验证完成，系统首次联网确认真机验收待执行。
- 目标与范围：iOS 启动时先用只读探测触发系统联网确认，连接可用后再请求认证和模板；无连接时说明系统网络权限设置路径，恢复后自动继续，避免必须杀进程。
- 需求与设计基线：本次用户反馈；UI 规范 §8.2 共享通知弹窗；功能设计 §17.1、最终设计注册表及本地首次使用设计板 PNG/HTML。没有独立网络授权设计稿，沿用首次使用页面和共享通知，不新增页面布局。
- 根因证据：`App.tsx` 启动 effect 并行请求模板和认证，模板失败直接写入原始 message；现有网络订阅只显示离线提示，未恢复启动请求；iOS 原生未发送 appResume。
- 预期验证：自动化覆盖联网探测失败、恢复事件/定时重试、并发去重、卸载清理及 HTTP 错误不误判权限；真机系统授权弹窗需手动验收。
- 已完成：iOS 启动先进行无凭据只读联网探测，任意 HTTP 响应后再放行首页认证和模板；探测失败显示共享通知，等待期间登录/扫码再次提示。每次探测 10 秒超时、失败后 3 秒重试，网络恢复/前台/页面可见触发立即检查；串行去重、后台暂停、成功或卸载清理。iOS 原生补齐 appResume 事件。保留已有缓存与工作区改动。
- 验证证据：前端全量 48 个文件/477 项测试通过（新增 8 项覆盖失败恢复、HTTP 错误、无路径变化授权、恢复事件、并发去重、超时、后台及卸载）；`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 通过。`cap copy ios` 已复制最新资源；`xcodebuild -project frontend/ios/App/App.xcodeproj -scheme App -configuration Debug -destination 'generic/platform=iOS Simulator' -disableAutomaticPackageResolution CODE_SIGNING_ALLOWED=NO build` 成功。诊断测试验证保留原异常/堆栈和请求阶段上下文且不含凭据。
- 验证日志：`/tmp/fridgeboard-ios-network-tests.log`、`/tmp/fridgeboard-ios-network-lint.log`、`/tmp/fridgeboard-ios-network-web-build.log`、`/tmp/fridgeboard-ios-network-xcode-build.log`。
- 未验证：iOS 真机首次允许/拒绝联网、在设置修改权限后返回、不同地区/系统版本权限入口；未签名打包、安装设备或发布。未执行后端检查（未改后端），未执行 Playwright/指定视口视觉核验（用户未要求）。未改动服务端错误日志或持久化/轮换配置。连接探测失败仅说明连接未就绪，不冒充精确的系统授权状态。
- 下一步：真机全新安装覆盖允许/拒绝；拒绝后不杀进程，从系统设置开启网络并返回，确认页面自动继续。

### iOS 免费账号配对深链调整（2026-10-16）

- 状态：待评审；实现与自动化验证完成，真机验收待执行。
- 目标与范围：移除 iOS Associated Domains，网页通过自定义 Scheme 交接配对；保持 HTTPS 二维码、Android App Links、登录和服务端授权接口。
- 需求与设计基线：本次用户确认方案；UI 规范；功能设计 §17.1；最终设计注册表；本地 `ui-assets/proposals/pairing-onboarding-redesign.html`/`.png` 的浏览器安装引导。新增 iOS 打开入口沿用共享页面壳和主按钮，不重新设计页面。
- 计划：登记进度 → 实现 iOS 配对 URL 校验及网页入口 → 移除 entitlement → 更新部署/流程文档 → 自动化验证。
- 预期验证：配对 Scheme 双向转换、服务器白名单/参数拒绝、iOS/Android 网页入口差异、前端全量测试/lint/build、plist 校验及 diff 检查。
- 已完成：iOS entitlement 清空 Associated Domains；Scheme 只在 iOS 接收，携带并验证原 HTTPS 配对地址；iPhone/iPadOS 浏览器配对页增加用户点击唤起按钮，保留 PWA 安装指引；Android 原生配置和服务端接口未改。需求、ADR、流程及部署文档已同步。
- 自动化证据：前端全量测试 47 个文件/469 项通过；lint、TypeScript/生产构建、移动权限检查、plist/project 格式检查及 `git diff --check` 通过。新增测试覆盖两类令牌往返、平台隔离、域名别名、异站/错误路径/重复及附加参数拒绝，以及网页入口和用户点击交接。
- 工作区基线：保留用户已有 Xcode project、Info.plist 和 workspace 改动；最新构建已通过 `cap copy ios` 复制进 iOS 包内资源；未创建分支、提交或发布。
- 未验证：免费 Personal Team 真机签名、iOS 冷启动/后台恢复、系统相机扫码交接和 Android 真机回归；未运行后端测试（后端未修改）、未构建签名 IPA/APK。遵循项目约定，未执行 Playwright/指定视口视觉核验。
- 下一步：网页变更发布后，在 iPhone 安装新包，分别用 App 内扫码与系统相机扫码两类二维码；覆盖未安装 App、过期/重复令牌和跨服务器拒绝。

### `0.2.8` 生产与 Android APK 发布会话（2026-09-11）

- 状态：完成；服务器、正式签名 Android APK、线上更新元数据和发布文档均已核验。
- 目标与范围：将当前 `main`（相对 `v0.2.7` 的 PWA 升级兼容和 Android 小组件数目显示修复）纳入补丁版本 `0.2.8`；部署生产服务器/PWA 并发布正式签名 Android APK；不发布 iOS，不提交密钥、数据库或生产数据。
- 设计与发布基线：项目发布约定；`scripts/publish-release.sh`、`scripts/deploy-image.sh`、`scripts/mobile-release.sh`、`.github/workflows/android-release.yml`、`docs/mobile-deployment-design.md`；当前产品版本 `0.2.7`，下一补丁版本为 `0.2.8`。
- 预期发布参数：产品版本 `0.2.8`；Android `versionCode` 采用递增的发布参数；服务器与 APK 使用同一自动生成的 12 位 release。
- 预期验证：发布前 smoke、版本/脚本检查和 `git diff --check`；发布后生产备份、容器健康、公网健康、同域 Android 更新元数据、Android workflow、APK 包元数据及 SHA-256/digest。
- 已完成：发布提交 `94c7373d71317c3ec4ceb879918b64ef3f8ae572`，标签 `v0.2.8`，统一 release `260910163124`，Android `versionCode=1789057884`。服务器数据库备份为 `/data/fridgeboard.db.backup-20260910-163145`（容器持久数据卷内），容器 `running/healthy`、重启次数 `0`，镜像 ID 为 `sha256:e04cb47c2327c576fa17bb057fd09ec82064ad18d3350c4083d364177f9bdda6`；公网 `/healthz` 返回 `{"status":"ok"}`。
- Android Release workflow run [`34502773608`](https://github.com/flywhc/FridgeBoard/actions/runs/34502773608) 成功；GitHub Release [`v0.2.8`](https://github.com/flywhc/FridgeBoard/releases/tag/v0.2.8) 已发布 APK `FridgeBoard-0.2.8-android-1789057884.apk`，大小 `7446259` 字节，SHA-256/digest 为 `4ef4adecdfcaf4b0003d304b0884a756386c6b95bcca57d4ece5175262760ecc`；包名 `com.fridgeboard.app`、`versionName=0.2.8`、`versionCode=1789057884`。
- 线上元数据校验：清理 Android release 缓存后，同域 `/api/mobile/android/releases/latest` 返回版本 `0.2.8`、release `260910163124`、build `1789057884`、相同 APK 文件名、文件大小、SHA-256 和下载地址。
- 未验证：未在真实 Android 设备上安装本次 APK 或执行覆盖安装/应用内更新流程；GitHub Actions 存在既有 Node.js 20/setup-java 弃用提示，不影响本次成功。

### iPhone PWA 升级启动死锁修复会话（2026-09-11）

- 状态：待评审；实现与自动化验证已完成，未提交、未发布。
- 目标与范围：在线导航优先取得新版入口；Service Worker 安装时连同 `index.html` 引用的 hashed JS/CSS 缓存完整应用壳；新版 Worker 激活后恢复已卡住的现有窗口；缺失 `/assets/*` 返回真实 404。保持离线回退、登录状态、业务数据和原生 App 行为不变，不执行发布。
- 需求与实现基线：用户在 iPhone PWA 的真实故障反馈；现有 `frontend/public/sw.js`、`frontend/src/pwaCache.ts`、FastAPI PWA fallback；`docs/mobile-deployment-design.md` 的 PWA 启动与 release 同步约定。
- 调研结论：iPhone 上旧 release `260904024108` 的 HTML 引用 `/assets/index-hxt8wymd.js`，线上 release 已为 `260910134950`；旧 hashed 路径被 PWA fallback 错误返回 `200 text/html`，模块入口未执行，页面停在静态 splash，`synchronizePwaRelease()` 无法启动。现有 Worker 仅预缓存 HTML/图片，并对导航 cache-first，形成自举死锁。
- 已完成：导航改为联网优先、离线回退缓存 HTML；Worker 安装时解析当前 HTML 并预缓存其入口 JS、runtime 和 CSS，所有壳资源准备完成后才替换缓存入口；Worker 激活时认领并重新导航已打开窗口，导航失败不阻塞激活；删除不再使用的页面消息刷新链。FastAPI PWA fallback 对 `/assets/*` 保留静态服务真实 404，避免缺失模块被伪装为 `200 text/html`；部署设计文档已同步。
- 测试覆盖：新增实际执行 `sw.js` 的安装、联网/离线导航和激活恢复测试；后端覆盖有效 JS 媒体类型及已删除 hashed 文件的 404/非 HTML 契约；构建后从真实 `dist/index.html` 提取并核验 3 个入口依赖均存在。
- 验证：`npm run --prefix frontend test -- --run`（46 个文件、449 项通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`uv run ruff check backend`、`uv run pytest`（247 项通过，76 条既有弃用警告）、构建产物入口依赖核验和 `git diff --check` 均通过。
- 未验证：尚未发布生产，因此未执行真实 iPhone 从旧 release 到修复 release 的恢复回归；未提交或推送。

### `0.2.7` 生产与 Android APK 发布会话（2026-09-10）

- 状态：完成；服务器、正式签名 Android APK、线上更新元数据和发布文档均已核验。
- 目标与范围：将当前 `main`（提交 `739e39347927d4eaa60c7bf076842b89eedafa33`）及其相对 `v0.2.6` 的 Android 小组件缺货食材排序、缺货数量文案清理修复纳入补丁版本 `0.2.7`；部署生产服务器并发布正式签名 Android APK；不发布 iOS，不提交密钥、数据库或生产数据。
- 设计与发布基线：项目发布约定；`scripts/publish-release.sh`、`scripts/deploy-image.sh`、`.github/workflows/android-release.yml`、`docs/mobile-deployment-design.md`；当前产品版本 `0.2.6`，下一补丁版本为 `0.2.7`。
- 预期发布参数：产品版本 `0.2.7`；Android `versionCode` 使用发布脚本默认递增策略并在发布前确认；服务器与 APK 使用同一自动生成的 12 位 release。
- 预期验证：发布前 smoke、版本/脚本检查和 `git diff --check`；发布后生产备份、容器健康、公网健康、同域 Android 更新元数据、Android workflow、APK 包元数据及 SHA-256/digest。
- 当前结果：应用提交 `2bffa2cadfbd4d397bb893d0d3fb03644ca351e5` 已部署，统一 release 为 `260910134950`，Android `versionCode=1789048190`。服务器数据库备份为 `/data/fridgeboard.db.backup-20260910-135023`（容器持久数据卷内），容器 `running/healthy`、重启次数 `0`，镜像 digest 为 `sha256:1bafa62260a78b19a0504a0911317f9c60075fddfa2d9ef85c6b43d9dc40865e`，公网 `/healthz` 返回 `{"status":"ok"}`。
- Android Release workflow run [`34485282427`](https://github.com/flywhc/FridgeBoard/actions/runs/34485282427) 成功；Release [`v0.2.7`](https://github.com/flywhc/FridgeBoard/releases/tag/v0.2.7) 已发布 APK `FridgeBoard-0.2.7-android-1789048190.apk`，大小 `7445835` 字节，SHA-256 为 `b693a9304c0b5932ad603a95782f0fdd0aeaa91997ad259589d05e234a3bb29f`。下载后的 APK 已通过包名、版本名和构建号校验；同域 `/api/mobile/android/releases/latest` 返回版本 `0.2.7`、release `260910134950`、build `1789048190`、相同下载地址和 SHA-256。
- 未验证：未在真实 Android 设备上安装本次 APK 或执行覆盖安装/应用内更新流程；GitHub Actions 存在既有 Node 20/setup-java 弃用提示，不影响本次成功。

本轮记录：2026-09-10，进行中。需求基线为用户“发布小版本到服务器，包括apk”；范围为服务器/PWA 与正式签名 Android APK，不发布 iOS。

### iOS Ad Hoc 内部发布配置（2026-10-22）

- 状态：完成；Ad Hoc 签名发布已完成，真机安装待验收。
- 目标与范围：统一 iOS Bundle ID 与 Capacitor/发布工作流，补齐 Ad Hoc 内部分发所需的配置说明与检查；不提交 Apple 证书、provisioning profile、设备 UDID 或其他 secrets，不自动创建 Apple Developer 资产。
- 需求基线：本次用户请求“配置 Ad Hoc，发布给内部用户”，以及对 `flycn.fyi` 多应用 Bundle ID 命名的确认。
- 调研证据：iOS Bundle ID 已统一为 `fyi.flycn.fridgeboard.ios`；Android 保持已发布身份 `com.fridgeboard.app`。Ad Hoc workflow/profile 校验、ExportOptions、IPA 校验均已改为 iOS 新 ID；Keychain service 与网络队列标签同步更新。Apple 官方要求 Ad Hoc profile 绑定显式 App ID、单个分发证书和已登记设备。
- 验证证据：`npm run --prefix frontend check:mobile-permissions`、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`cd frontend && npx cap sync ios`、iOS Simulator `xcodebuild ... CODE_SIGNING_ALLOWED=NO build`、`bash -n scripts/mobile-release.sh`、发布脚本 iOS dry-run 与 `git diff --check` 均通过。仓库根目录直接运行 `npx cap sync ios` 不适用（根目录没有 Capacitor CLI），已使用项目约定的 `cd frontend && npx cap sync ios` 完成验证。
- 受控可用性诊断（2026-10-23）：使用临时标识符 `fyi.flycn.fridgeboard.x20261023` 创建 Bundle ID 返回 `201`，随后删除返回 `204`；证明 API Key、团队权限和 Apple API 创建链路正常。`com.flycn.fridgeboard` 与 `fyi.flycn.fridgeboard` 的 `409` 是特定标识符不可用，不是 API 权限或请求格式问题。
- 本轮执行结果（2026-10-23）：已确认 `Jason iPhone15pm` 在线，UDID 为 `00008130-00162CDC2152001C`，Apple API 状态为 `ENABLED`。`com.flycn.fridgeboard` 与 `fyi.flycn.fridgeboard` 返回 `409`；按用户备用方案成功创建 Bundle ID `fyi.flycn.fridgeboard.ios`（资源 ID `M32ZF5MP45`）。API Key 所属 Team ID 为 `UW6W7QQJVA`，已修正 Xcode 原配置 `9M7SS7ZRG8` 的团队漂移。已创建 Apple Distribution certificate `JXRHNVCQ99`、Ad Hoc profile `9WNKBY8Z88`，profile UUID 为 `42d940a7-3db3-470e-bf3b-f33679371d12`，application identifier 为 `UW6W7QQJVA.fyi.flycn.fridgeboard.ios`，Profile 仅包含该 iPhone。证书私钥、`.p12`、profile 和密码已写入 `/Users/jason/projects/iOS-certificate/flywhc/` 并设为仅本人可读；`.env` 已补齐本机签名路径。
- GitHub 配置结果（2026-10-24）：已切换并核对 GitHub CLI 账号 `flywhc`，仓库为 `flywhc/FridgeBoard`；已配置 `FRIDGEBOARD_IOS_TEAM_ID`、`FRIDGEBOARD_IOS_CERTIFICATE_BASE64`、`FRIDGEBOARD_IOS_CERTIFICATE_PASSWORD`、`FRIDGEBOARD_IOS_PROVISIONING_PROFILE_BASE64`、`FRIDGEBOARD_IOS_KEYCHAIN_PASSWORD`，并确认已有 `FLYCN_PUBLISH_TOKEN`。未使用 `jasonai4x` 账号，Secret 内容未输出。
- 发布证据（2026-10-24）：GitHub Actions `iOS Release` run [`40108573808`](https://github.com/flywhc/FridgeBoard/actions/runs/40108573808) 使用 `flywhc` 账号成功；版本 `0.2.9`、release `261024233431`、build `1`，IPA `FridgeBoard-0.2.9-ios.ipa`，包名 `fyi.flycn.fridgeboard.ios`，大小 `10,303,259` 字节，SHA-256 `9eeeae706c251ca72d73d2a0808aafaf45ee1949935bce41f240135533ebe96d`。Actions artifact [`fridgeboard-0.2.9-ios`](https://github.com/flywhc/FridgeBoard/actions/runs/40108573808/artifacts/12564918778) 已上传；flycn 返回 release id `9`、状态 `active`，上传到 `app.flycn.fyi` 成功。

历史记录：[archive/progress-tracker-history.md](archive/progress-tracker-history.md)

### `0.2.6` 生产与 Android APK 发布会话（2026-09-10）

- 状态：进行中；发布前登记已完成，尚未修改版本、提交或发布。
- 目标与范围：将当前 `main`（提交 `a34849c`）及其已完成的小组件刷新图标尺寸、闪烁、点击和数量格式化修复纳入产品补丁版本 `0.2.6`；部署生产服务器并发布正式签名 Android APK；不发布 iOS，不提交密钥、数据库或生产数据。
- 设计与发布基线：项目发布约定；`scripts/publish-release.sh`、`scripts/deploy-image.sh`、`scripts/mobile-release.sh`、`.github/workflows/android-release.yml`、`docs/mobile-deployment-design.md`；当前产品版本 `0.2.5`，下一补丁版本为 `0.2.6`。
- 预期发布参数：产品版本 `0.2.6`；Android `versionCode` 使用发布脚本默认递增策略并在发布前确认；服务器与 APK 使用同一自动生成的 12 位 release。
- 预期验证：发布前 smoke、版本/脚本检查和 `git diff --check`；发布后生产备份、容器与公网健康、同域 Android 更新元数据、Android workflow、APK 包元数据及 SHA-256/digest。
- 当前结果：发布前 smoke（后端 6 项、前端 35 项）和 `git diff --check` 通过；应用提交 `3bcef47240bd2a7d8fdffab6cc46165f95bf1a28` 已部署，补充发布说明及 workflow 修复提交 `faca056` 已推送 `origin/main`。标签 `v0.2.6` 已推送，统一 release 为 `260910033530`，Android `versionCode=1789011330`。服务器数据库备份为 `/data/fridgeboard.db.backup-20260910-045706`，容器 `running/healthy`、重启次数 `0`，镜像 ID 为 `sha256:45f711ab3f0d4e6d31cc539d9d9d7c18caaa003464aaa7d3b4d7bedeb5caeeac`，公网 `/healthz` 返回 `{"status":"ok"}`。
- Android Release workflow run [`34439825263`](https://github.com/flywhc/FridgeBoard/actions/runs/34439825263) 成功；Release [v0.2.6](releases/v0.2.6.md) 已发布 APK `FridgeBoard-0.2.6-android-1789011330.apk`，大小 `7445767` 字节，SHA-256 为 `f27324d9723505fe68d619991efb3c8d12a0decbc66a8d3e9b479d0cebb9eda9`。清理服务缓存后，同域 `/api/mobile/android/releases/latest` 返回版本 `0.2.6`、release `260910033530`、build `1789011330`、相同文件大小和 SHA-256。
- 未验证：未在真实 Android 设备上安装本次 APK 或执行覆盖安装/应用内更新流程；GitHub Actions 存在既有 Node 20/setup-java 弃用提示，不影响本次成功。

### Android 小组件缺货食材排序与数量文案修复会话（2026-09-10）

- 状态：待评审；实现与自动化验证已通过，未提交、未发布。
- 目标与范围：Android 桌面小组件中，将缺货食材置于同一食谱的食材摘要最前，库存充足食材置后；保留缺货食材红色显示；移除食材摘要中的“缺1/缺 1”等缺少数量文案。保持食谱排序、菜名、完成状态、数量显示、布局和交互不变，并兼容已保存的旧快照。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md` §4.1、§8；`docs/functional-design-and-feasibility.md` §9.6；现有 `recipeWidgetBridge`、`RecipeWidgetRules`、`RecipeWidgetRenderer` 及 Android 原生渲染测试。
- 调研结论：Web bridge 的 `formatIngredient()` 将缺货量拼成 `-缺2`，原生 `appendIngredients()` 按原顺序绘制并额外追加 `· 缺 1`；因此需要同时清理新 bridge 文本、兼容旧快照文本，并在原生渲染前稳定分组缺货/充足食材。
- 已完成：桥接层在长度截断前将缺货食材稳定置前并移除缺少数量；Android 渲染层按缺货标记置前、保留红色，并移除末尾缺少统计；旧快照中的 `-缺2`、`-缺货`、`-缺1` 等文本在读取时清理。补充桥接、规则、旧快照和原生渲染回归断言；同步功能设计 §9.6。
- 验证：`npm run --prefix frontend test -- --run`（45 个测试文件、446 项通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`cd frontend/android && ./gradlew :app:testDebugUnitTest :app:assembleDebug`、`git diff --check` 均通过；`./gradlew :app:connectedDebugAndroidTest` 未执行成功，因当前无连接设备（`No connected devices!`）。
- 未验证：未在真实 Android 设备或已配置小组件的 Launcher 桌面上进行视觉/旧快照人工验收；未执行提交、发布。

本轮记录：2026-09-10，进行中。需求基线为用户反馈；实现范围为 Android 小组件食材摘要显示，不涉及后端、数据库、发布版本或用户图片资源。

### Android 小组件刷新图标尺寸微调会话（2026-09-10）

- 状态：待评审；实现与自动化验证已通过，尚未提交、发布。
- 目标与范围：将安卓小组件右上角刷新图标的视觉尺寸缩小为当前的 `3/4`；保留现有 `48dp` 触摸热区、位置、刷新行为及其他小组件布局不变。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §9.6；现有 `recipe_widget.xml`、`recipe_widget_narrow.xml`、`recipe_widget_preview.xml` 和 `widget_dimens.xml`。
- 调研结论：预览使用 `recipe_widget_preview.xml`，桌面实例由 `RecipeWidgetRenderer` 生成 `RemoteViews`；原刷新 VectorDrawable 的 intrinsic size 为 `24dp`，仅调整 `ImageButton` padding 不能可靠改变 Launcher 中的图标本体尺寸。首次改为 `18dp` 后错误使用 `fitCenter`，导致 drawable 被向上放大至 `48dp` 按钮区域；最终改为 `centerInside`，保持 `18dp` 图标本体、`0dp` padding 和 `48dp` 热区。
- 验证：XML 资源解析、Android `testDebugUnitTest`、`assembleDebug`、Pixel 10 Pro API 37 的 12 项连接测试及 `git diff --check` 均通过；真实设备视觉验收未执行。

本轮记录：2026-09-10，进行中。需求基线为用户反馈仍闪烁；实例 19 的日志显示点击局部更新后两次 `force=true full=true dataChanged=false`，Worker 自身 `redraw=false`。范围为 Provider 回调去重与来源日志，预期验证为定向单测、构建和保留现存小组件的覆盖安装；视觉闪烁尚未确认消除。
本轮实测：10:25:04.152 点击，10:25:04.199 提交乐观更新；随后两次来源确认为 onUpdate。试验跳过相同签名 onUpdate 后，桌面 ListView 出现无行内容，因此撤回该去重试验，保留来源日志。最终恢复版本单测、构建及覆盖安装通过，UI 树确认列表恢复。测试点击完成了“牛肉炒河粉”，未成功撤销。下一步需要定位宿主重建/集合数据恢复，首次添加和零闪烁尚未通过验收。
需求基线：[product-requirements.md](product-requirements.md)

### Android 小组件食材数量格式化修复会话（2026-09-10）

- 状态：待评审；实现与自动化验证已通过，尚未提交、发布。
- 目标与范围：修复桌面小组件实际原生同步链路中的食材数量显示：数量恰为 `1` 或 `-1` 时省略 `×` 和数字；其他数量（包括 `0`、`0.5`、`-0.5`、`1.5`、`2`、`-3`）均显示 `×` 和规范化数字；整数不显示无意义的 `.0`，并兼容已保存的旧快照。保持小组件其他数据、颜色、布局和交互不变。
- 设计与需求基线：本次用户反馈；`frontend/src/sharedUi.tsx` 的 `RecipeIngredientList`；`frontend/src/quantity.ts`；`docs/functional-design-and-feasibility.md` §9.6；现有 `RecipeWidgetWorker`、`RecipeWidgetModels`、`RecipeWidgetRules` 及持久化快照格式。
- 调研结论：前端 bridge 与原生 `RecipeWidgetRules.showsIngredientQuantity()` 都按 `quantity > 1` 判断，导致小于 `1`、负数和 `1.x` 显示规则错误；原生旧快照数量正则也不接受带负号的数量。前端当前食谱类型通常是非负数量，负数主要由原生结构化/历史快照兼容路径覆盖，因此需要两端和旧快照解析一起修正。
- 已完成：前端 bridge 和原生规则均改为仅在数量绝对值恰为 `1` 时省略 `×` 与数字；原生旧快照数量解析支持负数；整数通过 `BigDecimal` 去除 `.0`；补充正负、小数、零和旧快照显示回归测试。未改后端数量约束、颜色、布局或交互。
- 验证：`npm run --prefix frontend test -- --run src/recipeWidgetBridge.test.ts`（1 个文件、8 项通过）、`npm run --prefix frontend lint`、`cd frontend/android && ./gradlew :app:testDebugUnitTest :app:assembleDebug`（58 项通过）、`git diff --check` 均通过。
- 未验证：当前无连接 Android 设备（`adb devices` 无设备），未执行 `connectedDebugAndroidTest`、真实 Launcher/设备截图验收；未执行提交、发布。

### Android 小组件列表点击打开每日食谱会话（2026-09-09）

- 状态：待评审；实现与自动化验证已通过，未提交、未发布。
- 目标与范围：小组件食谱行除最右侧完成/未完成按钮外，其余区域点击打开主程序，并在主程序中自动进入“每日食谱”页面；完成/撤销按钮、现有小组件同步和页面其他入口行为保持不变。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §9.6；现有 `RecipeWidgetProvider`、`RecipeWidgetRenderer`、`DeepLinkPlugin`、`frontend/src/deepLink.ts` 和 `frontend/src/App.tsx`。
- 调研结论：外层 `widget_root` 已绑定主程序，但 `ListView` 集合行会截获列表区域点击；行渲染目前只给锅形按钮设置填充 Intent。主程序启动默认恢复首页，因此增加受白名单校验的组件打开深链，并在当前冰箱工作区就绪后切换到“每日食谱”。
- 已完成：为行根节点增加独立的 `ACTION_OPEN_RECIPES` 填充点击，锅形按钮仍保留 `ACTION_TOGGLE`；Provider 将外层和行点击统一启动 `MainActivity` 并携带绑定冰箱 ID；前端解析 `fridgeboard://recipe-widget/open`，等待认证/工作区就绪后切换到 `recipes`，多冰箱目标不存在时回退当前可用冰箱；补充深链、App 路由和 Android wiring 回归测试；同步 §9.6 功能规则。
- 验证：`npm run --prefix frontend test -- --run`（45 个文件、445 项通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`cd frontend/android && ./gradlew :app:testDebugUnitTest :app:assembleDebug`（55 项通过）、`./gradlew :app:connectedDebugAndroidTest`（Pixel 10 Pro API 37，11 项通过）和 `git diff --check` 均通过。
- 未验证：未在真实 Android 手机、其他 Launcher 或带真实登录/多冰箱数据的小组件上做手工点击验收；未执行提交、发布。

### Android 小组件静默同步与闪烁排查会话（2026-09-10）

- 状态：待评审；点击乐观更新、后台静默同步与首次添加稳定空态已实现，尚未提交、未发布。
- 目标与范围：正常初始化、刷新及完成/撤销操作均在后台同步，不在顶部显示“正在加载/更新/处理中”；仅同步失败、离线或认证失效时显示错误。保留实际数据变化、完成进度和按钮结果，避免无数据变化的可见刷新。
- 设计与需求基线：本次用户反馈；上一轮点击后多阶段刷新日志；`RecipeWidgetProvider`、`RecipeWidgetAndroidWorker`、`RecipeWidgetRenderer`；Android 官方 `AppWidgetManager` 与 `RemoteViews` 文档。
- 调研结论：Android 官方未规定 RemoteViews 内容变化必然闪烁；当前 API 35 模拟器链路同时存在状态更新、集合数据通知和初始化/宿主回调全量更新，可能触发宿主重绘。`notifyAppWidgetViewDataChanged()` 及基于 Intent 的 `setRemoteAdapter()` 已在 API 35 弃用，官方建议 API 31+ 使用 `RemoteViews.RemoteCollectionItems`。
- 已完成：点击时先把本地快照切换为目标完成状态并立即渲染一次，`pending` 仅作为后台请求的内部标记；Worker 识别乐观快照后继续发送完成/撤销请求，成功后不再刷新，失败才回滚并显示错误；可见签名忽略 `pending`，避免成功快照回写造成第二次刷新；正常刷新/开机同步不显示 `loading`/`processing`；API 31+ 使用一次 `RemoteCollectionItems` 更新列表，API 24–30 保留兼容的单次集合通知；首次配置有缓存时才预渲染，无缓存时复用稳定的 `initialLayout` 空态，避免重复空态更新。
- 验证：`cd frontend/android && ./gradlew :app:testDebugUnitTest :app:assembleDebug`（58 项）、`./gradlew :app:connectedDebugAndroidTest`（Pixel 10 Pro API 37，12 项）、`git diff --check` 均通过；最新 Debug APK 已重新安装到 `emulator-5554`。
- 未验证：该模拟器重新安装后没有 FridgeBoard 小组件实例，因此本轮无法取得修改后真实点击的 Logcat 时间线；真实 Android 手机、其他 Launcher/API 版本及在线失败回滚仍待手工验收。此前旧链路日志已确认两次应用侧更新分别来自点击 `processing` 和 Worker 终态刷新。官方资料：[Android advanced widgets](https://developer.android.com/develop/ui/views/appwidgets/advanced)、[AppWidgetManager API](https://developer.android.com/reference/android/appwidget/AppWidgetManager.html)、[RemoteViews API](https://developer.android.com/reference/android/widget/RemoteViews)。

### Android 小组件食谱行点击根因修复会话（2026-09-10）

- 状态：待评审；已完成真实 Pixel Launcher 点击复现、Android Framework 源码核对、代码修复和自动化验证，尚未提交、未发布。
- 目标与范围：修复小组件食谱行除最右完成/未完成按钮外的点击，使其打开主程序并进入“每日食谱”；保持完成/撤销按钮、标题点击、列表滚动和现有深链路由不变。
- 设计与需求基线：本次用户反馈；`docs/functional-design-and-feasibility.md` §9.6；现有 `RecipeWidgetProvider`、`RecipeWidgetRenderer`、`RecipeWidgetRemoteViewsService` 及 Pixel Launcher 验收环境。
- 调研结论：已安装 APK 中标题点击可正常打开主程序并进入“每日食谱”，证明发布包和前端深链路不是根因；Pixel Launcher 的 UI 树显示食谱项由 `AppWidgetHostView` 包装，当前 `setOnClickFillInIntent` 只绑定到 `widget_row` 根节点，点击食谱文字坐标未触发 Provider；Android Framework 的 `setPendingIntentTemplate` 根节点方案依赖 `ListView.onItemClick` 对包装项的兜底处理，实际 Launcher 链路未触发。修复将把打开动作绑定到覆盖星期和菜名的明确内容容器，锅形按钮继续使用独立完成动作。
- 已完成：将打开动作从不可靠的 `widget_row` 根节点移到覆盖星期标签与菜名/食材文本的 `widget_row_open` 子容器；锅形按钮仍单独绑定 `ACTION_TOGGLE`。
- 验证：XML 资源检查、Android `testDebugUnitTest`（55 项）、Debug APK 构建、`connectedDebugAndroidTest`（Pixel 10 Pro API 37，11 项）和 `git diff --check` 均通过。
- 未验证：当前模拟器已能在 Widget Picker 看到并展开“家常食橱”，但尚未完成重新拖放配置小组件后的人工点击验收；真实 Android 手机和其他 Launcher 未验证。未执行提交、发布。

### Android 小组件完成/撤销后的重复刷新修复会话（2026-09-09）

- 状态：待评审；实现与自动化验证已通过，未提交、未发布。
- 目标与范围：修复点击小组件完成/未完成按钮后先变更状态、数秒后再次闪烁的问题；仅在可见快照、布局或交互状态实际变化时更新 `RemoteViews`，避免同一份数据的外壳重绑与集合重复通知。不改变完成/撤销接口、权限校验、缓存隔离和用户图片资源。
- 设计与需求基线：本次用户反馈；`docs/functional-design-and-feasibility.md` §9.6；现有 `RecipeWidgetProvider`、`RecipeWidgetAndroidWorker`、`RecipeWidgetRemoteViewsService` 及小组件无变化刷新契约测试。
- 已完成：状态/尺寸等局部更新不再重装 `ListView` adapter；有数据变化时使用一次局部外壳更新和一次集合数据通知，完整更新只保留给首次渲染或宿主重建；快照写入忽略 `capturedAt` 的纯时间变化，Worker 条件写入相同可见数据时不再制造数据变化。
- 验证：`./gradlew :app:testDebugUnitTest`（49 项通过）、`./gradlew :app:assembleDebug`、`./gradlew :app:connectedDebugAndroidTest`（Pixel 10 Pro API 37，11 项通过）和 `git diff --check` 均通过；设备端回归覆盖相同可见数据与完成状态变化的快照比较。
- 未验证：未在真实 Android 手机、第二个 Launcher 或在线 owner/daily_access 完成/撤销链路上做手工闪烁验收；未执行提交、发布。

### Android 小组件点击后多阶段刷新日志排查会话（2026-09-10）

- 状态：待评审；定向日志已确认根因，刷新行为已调整并完成自动化验证，未提交、未发布。
- 目标与范围：确认点击完成/撤销后“立即闪烁、顶部显示处理中、同步结束再次闪烁”对应的实际刷新次数和刷新类型；记录点击入口、Worker 终态、签名去重结果、完整/局部 `RemoteViews` 更新及集合通知。不记录令牌、食谱正文或用户输入。
- 设计与需求基线：本次用户反馈；前一轮重复刷新修复；当前 `RecipeWidgetProvider`、`RecipeWidgetAndroidWorker`、`RecipeWidgetPlugin` 和 Logcat 诊断链路。
- 预期验证：构建 Debug APK，在已配置小组件的 Android 模拟器上执行一次完成/撤销点击并采集 `RecipeWidget`/`RecipeWidgetWorker` 日志；根据日志决定后续行为修复。真实手机和其他 Launcher 仍待验证。
- 已完成：加入不含食谱正文、令牌和用户输入的定向日志，覆盖点击入口、Worker 结果、Worker 结束重绘、签名跳过、完整/局部更新、集合通知及 Capacitor bridge 刷新。
- 验证：`./gradlew :app:testDebugUnitTest :app:assembleDebug`、`./gradlew :app:connectedDebugAndroidTest`（Pixel 10 Pro API 37，11 项）和 `git diff --check` 通过；Debug APK 已安装到 `emulator-5554`。该模拟器当前没有配置 FridgeBoard 桌面小组件实例，因此尚未获得真实点击时间线。
- 日志结论：`02:11:43.667` 点击后先执行一次 `processing` 局部更新，`02:11:46.039` Worker 完成后再次执行 `ready` 局部更新并通知集合；期间另有部署触发的 `PACKAGE_CHANGED` 完整更新。两次点击链路更新与用户看到的两次闪烁一致。
- 已完成：点击时保留持久化 `processing` 防重复提交，但不立即向 Launcher 提交 RemoteViews；Worker 结束时只提交一次最终状态/数据更新；保留定向日志用于后续设备复核。
- 验证：Debug APK 已重新安装到 `emulator-5554`；`./gradlew :app:testDebugUnitTest :app:assembleDebug`、`./gradlew :app:connectedDebugAndroidTest`（Pixel 10 Pro API 37，11 项）和 `git diff --check` 通过。日志实证显示修改前点击链路在 `02:11:43.667` 和 `02:11:46.039` 各渲染一次。
- 未验证与下一步：尚未在真实 Android 手机、第二个 Launcher 或在线 owner/daily_access 完成/撤销链路上手工确认修改后仅一次应用侧渲染；需在目标设备上点击一次并按日志核对。

### Android 小组件食材数量与紧凑标题栏微调会话（2026-09-09）

- 状态：待评审；实现与自动化验证已通过，尚未提交、未发布。
- 目标与范围：使 Android 小组件的单个食材数量为 1 时省略 `×1`，与每日食谱页面一致；略微压缩“今日食谱打卡”标题栏上下留白以增加列表高度；缩小右上刷新图标并增加其右侧视觉留白。保持刷新按钮 48dp 触摸热区、食谱列表、完成/撤销和同步行为不变。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §9.6；冻结稿 `b2e77ba8-52dd-4722-8e89-accdf9f3569f` 及本地 `docs/ui-assets/html/pwa-weekly-recipes.html`、`docs/ui-assets/png/pwa-weekly-recipes.png`；现有 `RecipeWidgetRenderer`、`recipeWidgetBridge` 和小组件布局资源。
- 已完成：bridge、原生 Worker 和模型统一按每日食谱规则格式化数量；`1.0` 不显示数量，`2.0` 显示为 `×2`，并补充旧快照结构化数量的渲染覆盖；宽版标题栏高度由 `40dp` 调整为 `36dp`；刷新按钮保留 `48dp` 热区，图标内边距调整为 `16dp`，水平偏移调整为 `4dp`，使视觉图标缩小并在右侧保留约 `12dp` 留白；预览布局同步使用新刷新尺寸。
- 验证：`npm run --prefix frontend test -- --run src/recipeWidgetBridge.test.ts`（1 个文件、7 项通过）、`npm run --prefix frontend lint`、`xmllint --noout`（3 个布局和 dimens 文件）、`cd frontend/android && ./gradlew :app:testDebugUnitTest :app:assembleDebug`、`./gradlew :app:connectedDebugAndroidTest`（Pixel 10 Pro API 37，11 项）和 `git diff --check` 均通过。
- 未验证：未在真实 Android 手机或已配置小组件的 Pixel Launcher 桌面上做截图验收；未执行提交、发布。


### `0.2.5` 同版本生产与 Android APK 发布会话（2026-09-09）

- 状态：完成；生产服务器与同版本 Android APK 已更新，真实 Android 设备安装更新仍待验收。
- 目标与范围：在不修改产品版本 `0.2.5` 的前提下，将当前 `main` 的 Android 小组件食材缺货颜色修复部署到生产服务器，并重发正式签名 Android APK；服务器与 APK 使用本次新生成的 release，Android 使用递增 `versionCode`。不发布 iOS，不提交密钥、数据库或生产数据。
- 设计与发布基线：用户本次“发布更新到服务器，包括安卓apk。不需要改版本”要求；当前提交 `cc2ae99`；既有 `v0.2.5` Release、`scripts/publish-release.sh`、`scripts/deploy-image.sh`、`.github/workflows/android-release.yml`、`docs/mobile-deployment-design.md` 和 `docs/releases/v0.2.5.md`。
- 调研结论：`v0.2.5` 标签仍指向上一版提交，而当前 `main` 已包含待发布修复；workflow 已支持同版本 `workflow_dispatch`，但发布编排脚本原先要求同版本标签必须指向本次提交，需要让手动 workflow 使用当前提交 ref，同时保留既有版本标签和旧 APK asset 替换约束。
- 预期验证：发布前 `npm run test:smoke`、受影响范围检查、脚本语法/dry-run 和 `git diff --check`；发布后生产数据库备份、容器健康、公网 `/healthz`、同域 Android 更新元数据、GitHub Actions 成功、APK 包元数据与 SHA-256/digest 校验。
- 发布参数：应用提交 `5e1393a573617b5db0dd50c91488630efd57e6f7`，产品版本保持 `0.2.5`，服务器与 APK 共用 release `260909081029`，Android `versionCode=1788941429`；发布接线修复提交为 `b073239e5fcb19582aa764bd9936d3b0c42712d4`。
- 已完成：服务器部署到 `root@107.174.152.245:/opt/fridgeboard`；数据库备份为 `/data/fridgeboard.db.backup-20260909-081058`，容器 `running/healthy`、重启 `0`，镜像 digest 为 `sha256:687b63ab5ccb257330967ff613fb81ac9364d7528f3d374dfd8eb1e646b34d8a`，远端 Alembic 为 `20260831_33 (head)`；公网 `/healthz` 返回 `{"status":"ok"}`。缓存清除接口返回 `{"status":"cleared","had_cache":false}`。
- Android 发布：首次 workflow run `34327845505` 因 GitHub dispatch 不接受提交 SHA 作为 ref 而在元数据校验阶段失败，未生成 APK；修正 workflow 后 run [`34328013460`](https://github.com/flywhc/FridgeBoard/actions/runs/34328013460) 成功并完成同版本旧 asset 替换。`v0.2.5` Release 当前 APK 为 `FridgeBoard-0.2.5-android-1788941429.apk`，大小 `7441603` 字节，SHA-256/digest 为 `61647ce168f2935cd3230a6c7c3fb167ec026209c237a6888031f7abf6fb8fe5`；包名 `com.fridgeboard.app`、`versionName=0.2.5`、`versionCode=1788941429`。
- 线上元数据校验：同域 `/api/mobile/android/releases/latest` 返回版本 `0.2.5`、release `260909081029`、build `1788941429`、上述 APK 文件名/大小/摘要及 GitHub 下载地址。
- 未验证：未在真实 Android 设备上安装本次 APK 或执行覆盖安装/应用内更新流程；workflow 仍有 actions/checkout、setup-java、setup-node、github-script、upload-artifact 和 softprops action 的 Node.js 20 弃用提示，不影响本次构建与 digest 门禁。

### Android 小组件食材缺货颜色修复会话（2026-09-09）

- 状态：完成；实现和自动化验证已通过，未提交、未发布。
- 目标与范围：修复 Android 桌面小组件食谱行的食材颜色，使缺货食材沿用危险色、库存充足食材使用主文字色；保持菜名、完成状态、食材开关、行高和数据同步行为不变。范围包括 Web→Android 小组件数据桥接、原生快照模型与行渲染测试，不涉及发布。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md` §4.1、§8；`docs/functional-design-and-feasibility.md` §9.6；主项目 `frontend/src/sharedUi.tsx:527` 与 `frontend/src/styles.css:583` 的按食材缺货样式；当前 `RecipeWidgetRenderer`、`recipeWidgetBridge` 和 Android 小组件验收测试。
- 调研结论：当前 bridge 将食材压成一个 `ingredientsDisplay` 字符串，原生插件再将其恢复为单个食材，并按整道食谱 `missingCount` 给整段食材统一上色，因此一项缺货会使同一行所有食材变红。
- 已完成：bridge 改为传递每项食材的 `displayText` 与 `missing` 标记；原生插件保留结构化快照；小组件行渲染器逐项设置 `widget_danger` 或 `widget_ink`，缺货统计提示继续使用危险色；补充混合缺货/充足食材的设备渲染断言，并同步功能设计文档。
- 验证：前端 `src/recipeWidgetBridge.test.ts`（6 项）、`npm run lint`、`npm run build`、Android `:app:testDebugUnitTest`、`:app:assembleDebug`、`:app:connectedDebugAndroidTest`（Pixel 10 Pro API 37，9 项）和 `git diff --check` 均通过。
- 未验证：未在真实 Android 手机上安装，未提交、未发布。

### 发布流程单次构建与 Android Release 缓存失效会话（2026-09-09）

- 状态：完成；workflow、发布脚本、Android 元数据服务、测试和部署文档均已更新，尚未执行生产发布。
- 目标与范围：统一服务器与 APK 的 12 位 release；发布过程只触发一次 Android Release workflow；复用现有 Flycn 服务间密钥保护 Android Release 元数据缓存清除接口，并在发布后自动调用和校验，不新增 token。
- 调研结论：`scripts/deploy-image.sh` 默认按本地当前时间生成 release，而 `.github/workflows/android-release.yml` 的 tag push 分支按提交时间生成 release；workflow 同时支持 tag push 与手动触发，导致本次发布为统一 release 而重复构建。`AndroidUpdateService` 使用进程内 5 分钟 TTL，当前没有失效入口。
- 已完成：新增 `scripts/publish-release.sh`，统一生成 release 并显式传给服务器部署和唯一一次 `workflow_dispatch`；Android workflow 移除 `push` tag 触发；新增复用 `FRIDGEBOARD_FLYCN_CLIENT_SECRET` 保护的 `POST /api/internal/android/releases/cache/clear`，成功后清除进程内缓存并记录审计日志；发布脚本校验线上版本、release 和构建号。
- 验证：Android 元数据服务测试 5 项通过；`uv run ruff check backend`、`npm run test:smoke`（后端 6 项、前端 35 项）、`uv lock --check`、脚本 `bash -n`、发布脚本 dry-run、`git diff --check` 均通过。
- 未验证：尚未重新发布 APK；缓存接口会复用现有 `FRIDGEBOARD_FLYCN_CLIENT_SECRET`，线上调用需在已有生产密钥配置生效后验证。

### `0.2.5` 生产与 Android APK 发布会话（2026-09-09）

- 状态：完成；已提交、部署生产服务器并完成 Android Release workflow；真实 Android 设备安装仍未验收。
- 目标与范围：将当前工作区改动纳入 `0.2.5` 补丁版本，递增 Android `versionCode`，完成默认发布 smoke、提交 Git、部署生产服务器/PWA，并以同一提交推送 `v0.2.5` 触发正式签名 APK 发布。
- 设计与发布基线：当前 `main`（`0.2.4` 标签之后的工作区提交）、`scripts/deploy-image.sh`、`scripts/mobile-release.sh`、`.github/workflows/android-release.yml`、`docs/mobile-deployment-design.md`；服务器 release 由部署脚本自动生成，APK 版本为 `0.2.5`、预期 `versionCode=1700000023`。
- 预期验证：`npm run test:smoke`、版本/发布脚本检查、Git 提交与标签、服务器数据库备份/容器健康/公网健康检查、GitHub Actions 签名 APK、包元数据和 SHA-256 digest、同域更新元数据。
- 已完成：提交 `5d6ddc9e9ad0fe15244955ceb0a029be59379d08` 已推送 `main` 与 `v0.2.5`；服务器 release 为 `260909114802`，数据库备份为 `/data/fridgeboard.db.backup-20260909-034816`，容器 `running/healthy`、重启 `0`，镜像 ID 为 `sha256:03965d8393cbd4712c83b779fadce396d472d30cbe479448c7fea9577a3bd803`；公网 `/healthz` 返回 `{"status":"ok"}`。
- Android Release workflow run [`34308983659`](https://github.com/flywhc/FridgeBoard/actions/runs/34308983659) 成功，GitHub Release [v0.2.5](https://github.com/flywhc/FridgeBoard/releases/tag/v0.2.5) 使用服务器 release `260909114802`，APK `FridgeBoard-0.2.5-android-1700000023.apk`，大小 `7441755` 字节，SHA-256/digest 为 `d1e79aa80ee6291891601f04256bbec89522c8eb732f55df510539d198b337b9`；包名 `com.fridgeboard.app`、`versionName=0.2.5`、`versionCode=1700000023`。清理服务缓存后，同域更新接口已返回相同版本、release、构建号、文件大小和 SHA-256。
- 未验证：未在真实 Android 设备上安装本次 APK；workflow 仅有 GitHub Actions 的 Node.js 20/setup-java 弃用提示，不影响构建和 digest 门禁。

### 测试分层与发布 smoke 流程优化会话（2026-09-09）

- 状态：待评审；发布 smoke、测试精简、SSE 尾延迟修复和文档同步均已完成并通过回归，未提交、未发布。
- 目标与范围：将正式发布前的默认验证从后端/前端/Android 全量回归改为关键运行链路 smoke test；全量回归继续由 CI 和高风险变更承担；删除只锁定源码拼写、静态视觉细节或普通文案、不验证外部行为的测试。此次不改变应用功能、API、数据库和生产部署拓扑。
- 调研结论：后端全量 `uv run pytest` 实测 247 项约 72 秒，两条包含模型等待/重试的分类匹配测试各约 8.3 秒；前端全量 459 项约 6 秒。`backend/tests/test_health.py`、`frontend/src/App.test.ts` 及若干 contract 测试混入大量源码字符串、CSS 像素和中文文案断言，维护成本与回归价值不匹配。现行项目规则还要求每次正式发布重复执行全量测试、lint、构建和 Android 检查，未区分改动风险与 CI 已有覆盖。
- 已完成：新增 `npm run test:smoke`，以后正常发布默认只运行 6 条后端关键集成链路和 5 个前端关键边界文件；全量回归保留给 CI，并补上 CI 原先遗漏的前端 Vitest。删除 4 个纯源码/发布接线/普通主题文案测试文件及 Kindle 两组只锁定文案、类名、SVG 路径和 CSS 像素的静态断言，共精简后端 2 项、前端 17 项。新增测试取舍规则，禁止为普通文案、CSS 精确拼写、源码片段和私有调用顺序新增测试。分类 SSE 和通用模型 SSE 改为在异步任务完成时显式唤醒事件队列，消除 provider 完成后的 8 秒/0.8 秒尾等待；相关三项测试由原先约 19 秒降至约 3.5 秒。
- 验证：`npm run test:smoke` 通过（后端 6 项、前端 5 文件/35 项，约 4 秒）；`uv run pytest -q` 通过（245 项，约 57 秒，相比基线约 73 秒缩短 22%）；`npm run --prefix frontend test` 通过（45 文件/442 项，约 6 秒）；`uv lock --check`、`uv run ruff check backend`、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`sh -n scripts/release-smoke.sh` 和 `git diff --check` 均通过。
- 未验证：未触发 GitHub Actions，未构建 Docker/移动端产物，未执行生产发布；本次不改变这些产物及发布目标。后端全量测试仍有 78 条既有依赖弃用/aiosqlite 线程清理警告，不影响本次通过，但应在独立依赖治理任务处理。

### Android 系统小组件添加页预览演示数据会话（2026-09-09）

- 状态：待评审；已移除静态预览文案单元测试并完成回归，未提交、未发布。
- 目标与范围：修复系统“添加小组件”页面中今日食谱小组件预览仅显示空标题的问题；新增静态演示食谱列表和完成进度，让用户在未绑定冰箱、未同步真实数据时也能看到小组件视觉效果。不改变桌面运行时布局、真实快照、配置和交互逻辑。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §9.6；`frontend/android/app/src/main/res/xml/recipe_widget_info.xml`；现有小组件材质资源及原生验收测试。最终 UI 注册表与本地设计资产未登记独立的小组件预览稿，沿用已验收的小组件材质与布局规则。
- 调研结论：`previewLayout` 当前指向 `recipe_widget.xml`，其中列表内容区和底部进度区默认 `gone`，真实食谱仅由已绑定实例的数据同步后注入；因此系统添加页预览天然为空。
- 已完成：新增独立的 `recipe_widget_preview.xml` 静态 RemoteViews 预览布局，复用现有小组件材质、星期标签、锅形图标和进度条，展示“番茄炒蛋”“香菇鸡丁”“清蒸鲈鱼”及“本周完成 1/3”；`recipe_widget_info.xml` 的 `previewLayout` 改指向该资源。按反馈不为简单静态预览文案新增单元测试。为兼容 Launcher 预览渲染，预览列表使用固定 120dp 内容高度，不依赖 `0dp + layout_weight`。
- 验证：`xmllint --noout frontend/android/app/src/main/res/layout/recipe_widget_preview.xml frontend/android/app/src/main/res/xml/recipe_widget_info.xml`、`cd frontend/android && ./gradlew :app:testDebugUnitTest :app:assembleDebug`、`git diff --check` 通过；Debug APK 安装到 `emulator-5554` 后，在 Pixel Launcher 的“Widgets → Browse → 家常食橱”预览卡片中确认显示三条演示食谱、完成态和“本周完成 1/3”，证据截图为 `/tmp/fridgeboard-launcher-widget-preview-final.png`。
- 未验证：真实 Android 设备、其他厂商 Launcher/API 版本和正式签名 APK 尚未验证。

### Android 登录回跳失败提示清理等待状态会话（2026-09-09）

- 状态：待评审；实现和受控模拟器验证已完成，未提交、未发布。
- 目标与范围：修复浏览器登录回跳失败时同时显示“正在等待登录结果……”和“登录暂时未完成……”的问题；失败状态应解除登录处理中锁定，只保留可重试的错误提示，不改变成功回跳和重新登录流程。
- 设计与需求基线：用户本次反馈；`frontend/src/mobileAuth.ts` 的回跳进度事件；`frontend/src/App.tsx` 的 `mobileLoginPending` 状态；`docs/pairing-and-onboarding-redesign.md` 的移动端登录回跳流程；模拟器 `emulator-5554` 的当前 APK 和 Android 日志。
- 根因：回跳失败时 `mobileAuth.ts` 发送 `failed` 事件，但 `App.tsx` 只更新错误消息，没有清除 `mobileLoginPending`，所以等待提示仍被渲染。
- 已完成：失败事件处理先调用 `setMobileLoginPending(false)`，再显示“登录暂时未完成，请检查网络后重新登录。”；新增静态回归断言覆盖该状态清理顺序。
- 验证：`npm run --prefix frontend test -- --run`（全量 49 个测试文件、459 项通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 通过；Debug APK 已重新构建并安装到 `emulator-5554`，通过受控无效深链触发失败回跳，页面只显示失败提示，不再显示“正在等待登录结果……”。
- 未验证：有效公网 SSO 成功回跳仍未验证，当前模拟器认证请求曾超时；未在真实 Android 设备、生产 APK、其他网络条件和其他 Android WebView 版本验证；未提交、未发布。

### Android 首次启动认证状态异常时显示登录/注册页会话（2026-09-09）

- 状态：待评审；实现和模拟器验证已完成，未提交、未发布。
- 目标与范围：修复 Android APK 首次启动在认证状态请求未完成/失败时误进入“我的冰箱 / 还没有冰箱”的问题；首装无缓存时显示“登录或注册”，保留已有本地工作区缓存及已确认登录后的离线兜底行为；补充前端回归测试和本记录。
- 设计与需求基线：用户本次反馈；`frontend/src/App.tsx` 的所有者认证启动状态机；`frontend/src/appApi.ts` 的 Capacitor 请求链路；`docs/pairing-and-onboarding-redesign.md` 与 `docs/ui-design-specification.md` 的首次使用入口；模拟器 `emulator-5554` 首装画面、CDP 网络事件和 Android 日志。
- 根因：Capacitor WebView 首次启动时公网 `/api/auth/status` 请求在模拟器网络条件下未及时完成；`loadOwner()` 原先对认证状态未知的异常统一设置 `ownerState='signed-in'`，首装空缓存因此进入空冰箱切换页。
- 已完成：新增 `getOwnerLoadFailureState()`；认证状态尚未确认且本地无冰箱缓存时进入未登录首页，已有缓存或认证已确认时继续保留工作区并显示重试错误；补充首装和缓存兜底测试。
- 验证：前端 `App.test.ts` 194 项、全量 49 个测试文件/458 项通过；`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 通过；`npm run --prefix frontend build:android` 成功，Debug APK 安装到 `emulator-5554` 后执行 `pm clear` 首次启动，CDP 读取到“开始使用家常食橱 / 扫描冰箱二维码 / 登录或注册”，截图 `/tmp/fridgeboard-first-run-fixed-final.png` 与页面一致；Android 进程日志无崩溃或 JavaScript 异常。
- 未验证：当前模拟器仍无法在 30 秒内完成公网认证请求，登录按钮点击后的完整 SSO/回跳流程未验证；未在真实 Android 设备、生产 APK、其他网络条件和其他 Android WebView 版本验证；未提交、未发布。

### 小组件标准连续列表与咖啡色滚动条会话（2026-09-09）

- 状态：待评审；实现及原生自动化验证通过，真实 Launcher 视觉待验收。
- 目标与范围：每条食谱作为一个原生 ListView item，移除页点和分页控制；右侧滚动条复用“本周完成”填充色 `widget_progress_fill`（`#B48F6D`）；保留两种尺寸的食材开关、行内食材、完成/撤销、刷新与缓存。
- 基线：用户最新确认取代此前每次手势最多一页的要求；UI 规范、功能设计 §9.6、既有 `artifacts/android-widget-screenshot-acceptance/` 材质基线；注册表无独立 Widget 设计稿。
- 已完成：一条食谱一个 ListView item；删除旧整页布局、页点控件/样式、分页算法、页码持久化与强制滚动定位。滚动条为右侧 3dp 咖啡色、内容可滚动时不淡出，锅按钮不再使用负边距。带食材行高从 64dp 收紧至 56dp，纯菜名单行沿用 40dp。完成/撤销由食谱 ID 和绘制时完成状态校验，避免旧点击在排序变化后作用于另一条食谱。
- 验证：Android 工程目录下 `./gradlew :app:testDebugUnitTest :app:assembleDebug` 通过（52 项单测）；`./gradlew :app:connectedDebugAndroidTest` 通过（Pixel 10 Pro API 37，7 项）。真实 ListView 控件使用生产 Factory/RemoteViews 数据，覆盖 180/360dp 宽、220dp 高、两种食材开关、7 条列表数据、首屏完整容纳 2/3 条、滚动到末项、固定 footer 和滚动条像素颜色。相关 XML `xmllint --noout`、脚本 `bash -n` 与 `git diff --check` 通过。
- 排障记录：首轮单测发现旧分页接线断言，已更新为 ID/状态校验；首轮仪器测试的 AppCompat Activity inflater 将 ImageButton 替换成不支持 RemoteViews 反射的 AppCompatImageButton，改用应用 Context 按系统宿主方式加载后通过。此项属于测试宿主问题，不以绕过 RemoteViews 异常作为应用实现。
- 未验证与下一步：上述是原生列表宿主测试，不等同完整 Launcher RemoteViewsService 端到端验收；真实手机、小米 Launcher、API 24/30、系统字体放大、真实网络完成/撤销尚未重测。已更新 `scripts/verify-android-widget-launcher.sh` 为连续列表验收，未运行（需已配置的 7 道验收食谱 Widget）。下一步在实际桌面核对两种尺寸、开关、滚动条和完成/撤销；未运行无关 Web/后端检查，未提交、未发布。

### 小组件食谱所属冰箱与食材显示开关会话（2026-09-08—09-09）

- 状态：待评审；实现与自动化验证已完成，未提交、未发布。
- 目标与范围：将小组件设置页标题改为“食谱所属冰箱”，在底部增加椭圆开关“列出食材”并按实例保存；开启时 4×2/2×2 均显示食材，食材紧跟食谱名称并最多换为第二行，关闭时两种尺寸均只显示食谱名称；4×2 改为单列纵向列表，保留 2×2 三行列表及完成、分页、刷新链路。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §9.6；既有小组件本地验收材料 `artifacts/android-widget-screenshot-acceptance/`。`docs/final-ui-designs.md` 与 `docs/ui-assets/manifest.json` 未登记独立的小组件配置页草稿。
- 已完成：配置页标题改为“食谱所属冰箱”，底部增加按小组件实例持久化的椭圆“列出食材”开关；旧配置缺少字段时默认开启以保持原有显示。开启时 4×2/2×2 均为单列、每页最多 2 条，每条食谱名称后显示最多两行食材；关闭时均为单列三行且只显示食谱名称；4×2 已移除左右双列结构。分页、完成/撤销、刷新、缓存和 RemoteViews 绑定链路均按开关同步。
- 验证：`./gradlew :app:testDebugUnitTest :app:assembleDebug` 通过；`./gradlew :app:connectedDebugAndroidTest` 通过（Pixel 10 Pro API 37，8 项）；相关资源 XML `xmllint --noout` 和 `git diff --check` 通过。
- 未验证：真实 Android 设备、第二个 Launcher、API 24/30 及其他高度档位的视觉表现；未提交、未发布。

### 小组件开关视觉、行内食材与整页翻页会话（2026-09-09）

- 状态：已被新方案替代；开关与行内食材保留，整页手势与页点需求由本日标准连续列表方案取代，未提交、未发布。
- 目标与范围：保持小组件配置页为 Android 原生 Activity/XML；将“列出食材”开关改为页面底色奶白圆钮、输入框咖啡色凹陷轨道；将食材与食谱名称合并为同一行内文本，首行放不下时最多换至第二行；将小组件上下手势改为每次最多翻越一页，保留页点精确翻页和完成/撤销操作。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md` §4.4、§7；`docs/functional-design-and-feasibility.md` §9.6；现有 `widget_input`/`widget_paper` 颜色令牌及小组件本地验收材料 `artifacts/android-widget-screenshot-acceptance/`。
- 已完成：配置页继续使用 Android 原生 `Activity`/XML；开关轨道改用输入框咖啡色 `widget_input` 并加入内凹高光/阴影，滑块改用页面奶白色 `widget_paper`；菜名与食材合并到同一 `TextView` 文本流并限制为最多两行。尝试使用 `StackView` 实现离散上下滑动后确认其原生堆叠行为会造成多个页面同时可见，已暂停该方案，避免继续扩大视觉回归。
- 验证：开关/行内食材实现阶段的 `./gradlew :app:testDebugUnitTest :app:assembleDebug`、`./gradlew :app:connectedDebugAndroidTest`、相关资源 XML `xmllint --noout` 和 `git diff --check` 均通过；StackView 方案安装到 `emulator-5554` 返回 `Success`，但已确认出现叠页回归。
- 后续结论：用户已取消手势分页，按本日“标准连续列表与咖啡色滚动条”会话完成替代实现；真实设备和其他 Launcher 的未验证项见新会话。

### 小米 Launcher 小组件尺寸兼容修复会话（2026-09-08）

- 状态：待评审；兼容元数据修复、本地模拟器添加验收和 4×2/2×2 缩放回归已完成，未提交、未发布。
- 目标与范围：保持 Android 12+ 使用 `targetCellWidth=4`、`targetCellHeight=2` 的默认 4×2，并让忽略 `targetCell*` 的设备/Launcher 通过兼容 dp 元数据仍解析为 2 行；保留横向缩放到 2×2，不改变 RemoteViews 内容、绑定和交互。
- 设计与需求基线：本次用户反馈；`docs/functional-design-and-feasibility.md` §9.6；`frontend/android/app/src/main/res/xml/recipe_widget_info.xml`；Android 官方 `AppWidgetProviderInfo` 尺寸规则与“Provide flexible widget layouts”文档。
- 已完成：`minHeight`、`minResizeHeight`、`maxResizeHeight` 由 `180dp` 调整为 `110dp`，保留 `targetCellWidth=4`、`targetCellHeight=2` 和横向缩放；同步更新 wiring 测试与 §9.6 兼容性说明。
- 验证：`./gradlew :app:testDebugUnitTest :app:assembleDebug`、`git diff --check` 通过；Debug APK 已安装到 `emulator-5554`（Pixel 10 Pro API 37，1280×2856、480dpi）。Pixel Launcher 的 Widgets 列表显示“家常食橱 / 1 widget”，预览显示 `4 × 2`；新增实例绑定“测试”冰箱后桌面显示为 4×2，临时缩放到 2×2 后显示窄版布局，再恢复为 4×2。`dumpsys appwidget` 显示两个实例，provider 兼容最小尺寸为 `110dp × 110dp` 对应值 `28161×28161`。
- 未验证：真实小米 17、其他厂商 Launcher、API 24/30 和其他高度档位；未执行提交、发布。

## 2026-09-08 — Android 小组件 4×2 / 2×2 紧凑布局

### `0.2.4` Git 提交、生产发布与 Android APK 发布会话（2026-09-08）

- 状态：完成；当前已完成的 Android 小组件布局修正及相关文档改动已纳入 `0.2.4` 补丁版本，质量门禁、Git 提交、生产服务器发布和正式签名 APK 发布均成功。
- 设计与发布基线：当前工作区改动；`scripts/deploy-image.sh`、`scripts/mobile-release.sh`、`.github/workflows/android-release.yml`、`docs/mobile-deployment-design.md`；服务器 release 由部署脚本自动生成，APK release 使用同一提交触发的 GitHub Actions。
- 提交与发布：应用提交 `8cdd3c7192e9e44ff224da257980dec102c68970`，合并远端发布记录后 `main` 为 `10ce9e2`；`v0.2.4` 标签已推送。生产 release 为 `260908175958`，数据库备份为 `/data/fridgeboard.db.backup-20260908-100013`，容器为 `healthy`，公网 `/healthz` 返回 `{"status":"ok"}`。
- 验证：`uv lock --check`、`uv run ruff check backend`、`uv run pytest`（247 passed，78 条既有警告）、`npm run --prefix frontend lint`、`npm run --prefix frontend test`（49 个文件、456 项通过）、`npm run --prefix frontend build`、Android `testDebugUnitTest`、`assembleDebug`、`connectedDebugAndroidTest`（Pixel 10 Pro API 37，7 项）、`git diff --check` 均通过。GitHub Actions run [`34213222831`](https://github.com/flywhc/FridgeBoard/actions/runs/34213222831) 成功，Release [v0.2.4](https://github.com/flywhc/FridgeBoard/releases/tag/v0.2.4) 已发布 APK `FridgeBoard-0.2.4-android-1700000022.apk`，文件大小 `7445104` 字节，SHA-256/digest 为 `e7fe471ca5d67031c46149dd1f579ec9054f5417b31c1ae4bc677036283c4bc2`；包名为 `com.fridgeboard.app`，`versionName=0.2.4`，`versionCode=1700000022`；同域更新接口返回相同版本、release、构建号、文件大小和摘要。
- 未验证：未在真实 Android 设备上安装本次 APK；未验证第二个 Launcher、API 24/30 和其他高度档位；Docker 构建日志含 Node.js engine、npm audit 和 GitHub Actions Node.js 20/setup-java 弃用提示，不影响本次发布成功。

### 4×2 垂直空间与食材第二行调整会话（2026-09-08）

- 状态：待评审；实现、自动化验证和 Pixel Launcher 截图验收已完成，尚未提交、未发布。
- 目标与范围：在上一版页点和完成图标横向留白调整的基础上，继续压缩 4×2 标题与列表、列表与“本周完成”之间的垂直空白，提高宽版列表单元高度，让每条食谱可稳定显示菜名和第二行食材；保持 2×2 的三行食谱、隐藏标题和食材摘要规则不变。
- 设计与需求基线：本次用户反馈；上一版 Pixel Launcher 验收截图及 UI 树 `artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/final-4x2.png`、`final-4x2-ui.xml`；当前 `recipe_widget_page.xml`、行布局和 `RecipeWidgetRules`。
- 预期验证：更新宽版行高与垂直间距规则，运行 Android 单元测试、连接测试、Debug APK 构建和 `git diff --check`；重新安装到 `emulator-5554`，注入包含食材摘要的确定性验收快照，截图确认 4×2 显示两行内容且上下间距收紧，并回归 2×2 三行布局。
- 已完成：宽版 `widget_row_height` 调整为 `56dp`，宽版行顶部 padding 在当前 4×2 高度档位降为 `0dp`，使四个单元填满列表可用高度；2×2 继续使用 `40dp` 行高、三行容量和隐藏食材摘要。补充宽版食材 TextView 可见性/非空渲染断言，并为验收单独使用带食材摘要的快照 fixture，不改变真实业务数据。
- 验证：`./gradlew :app:testDebugUnitTest :app:assembleDebug` 通过；`./gradlew :app:connectedDebugAndroidTest` 通过（Pixel 10 Pro API 37，7 项）；`git diff --check` 通过。Pixel Launcher 实测 4×2 bounds `[59,526][1221,1164]`，四行均显示菜名和食材摘要，列表内容区到第一行约 `4dp`、最后一行贴近 footer；2×2 bounds `[59,526][617,1164]`，仅显示冰箱名、三行食谱且食材摘要隐藏。最终截图及 UI 树：[`4x2-vertical-tight-final.png`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/4x2-vertical-tight-final.png)、[`4x2-vertical-tight-final-ui.xml`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/4x2-vertical-tight-final-ui.xml)、[`2x2-vertical-tight-final.png`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/2x2-vertical-tight-final.png)、[`2x2-vertical-tight-final-ui.xml`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/2x2-vertical-tight-final-ui.xml)。
- 未验证：真实物理设备、第二个 Launcher、API 24/30 和其他高度档位；未执行提交、发布。最终模拟器当前停留在 2×2 截图验收后的系统界面，4×2 最终画面已保存为上述 artifact。

### 页点与完成图标右侧留白再平衡会话（2026-09-08）

- 状态：待评审；尚未提交、未发布。
- 目标与范围：在上一轮页点左侧收紧的基础上恢复页点右侧留白宽度，并通过缩减页点轨道和完成图标占位把空间让给食谱文字。保持 4×2/2×2 的页数、行数、标题栏和交互行为不变。
- 设计与需求基线：本次用户反馈；已验收截图 `artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/4x2-latest.png`、`2x2-latest.png` 及对应 UI 树；当前 `recipe_widget_page*.xml` 与 `recipe_widget_row_*.xml`。
- 预期验证：重新构建并安装 Debug APK，在 Pixel Launcher 中复核 4×2 与 2×2 的页点左右留白、完成图标右侧间距和食谱文本可见宽度；同步运行 Android 单元测试、连接测试及 `git diff --check`。
- 已完成：页点轨道缩至 `12dp`，页点按钮保留 `20dp` 绘制/点击尺寸并允许溢出，使列表多获得 `8dp` 同时恢复上一版页点右侧留白；完成按钮使用 `-8dp` 右端补偿并将图标内边距改为 `start=10dp/end=2dp`，使菜名区域增宽、图标视觉位置靠右。
- 验证：模拟器 `emulator-5554`（Pixel 10 Pro API 37，1280×2856、480dpi）真实 Launcher 中，4×2 `widget_page_rows` 为 `[95,682][1149,1032]`、页点为 `[1149,682][1185,1032]`，完成按钮右端至卡片边界约 `1dp`；2×2 `widget_page_rows` 为 `[95,658][545,1056]`、页点为 `[545,658][581,1056]`，三行食谱正常显示。最终截图及 UI 树：[`rebalance-4x2.png`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/rebalance-4x2.png)、[`rebalance-2x2.png`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/rebalance-2x2.png)、[`rebalance-4x2-ui.xml`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/rebalance-4x2-ui.xml)、[`rebalance-2x2-ui.xml`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/rebalance-2x2-ui.xml)。
- 自动化验证：`./gradlew :app:testDebugUnitTest :app:assembleDebug` 通过；`./gradlew :app:connectedDebugAndroidTest` 通过（Pixel 10 Pro API 37，7 项）；`git diff --check` 通过。
- 未验证：真实物理设备、第二个 Launcher、API 24/30 和其他高度档位；未执行提交、发布。`ListView` 上下手势仍为连续滚动，精确分页由右侧页点负责。
- 最终复核：在最后一次 APK 安装后重新添加并缩放小组件，确认完成图标 `end=2dp` 内边距实际生效；最终截图及 UI 树为 [`final-4x2.png`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/final-4x2.png)、[`final-2x2.png`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/final-2x2.png)、[`final-4x2-ui.xml`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/final-4x2-ui.xml)、[`final-2x2-ui.xml`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/final-2x2-ui.xml)。

### 页点留白与 4×2 冰箱名称调整会话（2026-09-08）

- 状态：待评审；尚未提交、未发布。
- 目标与范围：继续收紧列表与右侧纵向页点之间的重复留白，使页点左右留白尽量对称；扩大 4×2 顶部冰箱名称的可用宽度，避免在仍有空间时以省略号截断。保持 2×2 隐藏状态位、紧凑食谱行、刷新按钮位置和小组件交互链路不变。
- 设计与需求基线：本次用户反馈；上一轮 Pixel Launcher UI 树 `artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/4x2-ui.xml`、`2x2-ui.xml`；当前布局 `recipe_widget.xml`、`recipe_widget_page.xml`、`recipe_widget_page_narrow.xml`。
- 预期验证：重新构建并安装 Debug APK，在已启动的 Pixel Launcher 模拟器中分别截图验收 4×2 与 2×2，确认页点两侧留白、4×2 冰箱名称完整显示及上一轮 4/3 条食谱容量；同步运行 Android 单元测试、连接测试和 `git diff --check`。
- 已完成：移除 4×2/2×2 页点容器的额外 `8dp` 右移，使列表与页点容器无重复间隔，页点图形在剩余轨道中左右对称；4×2 `widget_status` 扩至 `120dp` 并移除状态文本省略号，保留 2×2 状态位隐藏及刷新按钮右上偏移。
- 验证：模拟器 `emulator-5554`（Pixel 10 Pro API 37，1280×2856、480dpi）真实 Launcher 截图中，4×2 bounds `[59,526][1221,1164]`，`widget_status` 为完整“确定性验收冰箱”，`widget_page_rows` `[95,682][1125,1032]`、`widget_page_dots` `[1125,682][1185,1032]`，显示 4 条食谱；2×2 bounds `[59,526][617,1164]`，`widget_status` 不存在于可见树，显示 3 条食谱，`widget_page_rows` `[95,658][521,1056]`、`widget_page_dots` `[521,658][581,1056]`。截图及 UI 树：[`4x2-latest.png`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/4x2-latest.png)、[`2x2-latest.png`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/2x2-latest.png)、[`4x2-latest-ui.xml`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/4x2-latest-ui.xml)、[`2x2-latest-ui.xml`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/2x2-latest-ui.xml)。
- 自动化验证：`./gradlew :app:testDebugUnitTest :app:assembleDebug` 通过（55 项单测）；`./gradlew :app:connectedDebugAndroidTest` 通过（Pixel 10 Pro API 37，7 项）；`git diff --check` 通过。
- 未验证：真实物理设备、第二个 Launcher、API 24/30 和其他高度档位；未执行提交、发布。`ListView` 上下手势仍为连续滚动，精确分页由右侧页点负责。

### 紧凑度与控件位置调整会话（2026-09-08）

- 状态：待评审；未提交、未发布。
- 目标与范围：将刷新按钮向右上收紧，减少右侧纵向页点与内外边框的重复留白；压缩 4×2 列表上下留白以保持 4 条食谱可见；将 2×2 改为三行食谱容量并隐藏“今日食谱打卡”，仅保留使用原标题字号/字重的冰箱名称。保持绑定、分页、完成/撤销和刷新链路不变。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §9.6；上一轮 Pixel Launcher 截图和 UI 树证据 `artifacts/android-widget-screenshot-acceptance/`。
- 实现结果：4×2 每页最多 4 条，使用 2×2 网格与 48dp 行高；2×2 每页最多 3 条，使用单列三行；统一外层 RemoteViews，按宽度动态压缩标题栏/底栏并在 2×2 隐藏状态位，避免 Launcher resize 后保留旧外壳；菜名/食材摘要按紧凑宽度截断；刷新按钮向右上移动，页点区域改窄并向右收紧。绑定、完成/撤销、分页、离线缓存和事件驱动刷新链路保持不变。
- 已验证：模拟器 `emulator-5554`（1280×2856、480dpi、API 37）实测 4×2 bounds `[59,1198][1221,1836]`，UI 树确认“今日食谱打卡”+冰箱状态、2×2 网格 4 条；2×2 bounds `[59,1198][617,1836]`，UI 树确认完整冰箱名、隐藏 `widget_status`、三行“番茄炒蛋/香菇鸡丁/清蒸鲈鱼”。两种状态均取消 resize 选中框后保存截图：[`4x2-regression.png`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/4x2-regression.png)、[`2x2-check.png`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/2x2-check.png)，UI 树：[`4x2-ui.xml`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/4x2-ui.xml)、[`2x2-ui.xml`](../artifacts/android-widget-screenshot-acceptance/final-compact-adjustment/2x2-ui.xml)。
- 自动化验证：`./gradlew :app:testDebugUnitTest :app:assembleDebug` 通过；`./gradlew :app:connectedDebugAndroidTest` 在 Pixel 10 Pro API 37 上 7 项通过；`git diff --check` 通过。
- 未验证：真实物理设备、第二个 Launcher、API 24/30 和其他高度档位；未执行提交、发布。`ListView` 上下手势仍为连续滚动，精确分页由右侧页点负责。

## 2026-09-08 — FridgeBoard 0.2.3 补丁版本提交与生产发布

- 状态：完成；自动化质量门禁、Git 提交、生产服务器发布和 Android GitHub Release 均成功。
- 目标与范围：将当前工作区已完成但未发布的日期选择器年份直选、Android 小组件视觉/刷新修正及对应文档改动纳入 `0.2.3` 补丁版本；通过后端、前端和 Android 正式包质量门禁后提交 Git，并发布生产镜像及签名 APK。
- 设计与需求基线：当前 `main` 工作区及其既有进度记录；`README.md` 发布说明；`scripts/deploy-image.sh`、`scripts/mobile-release.sh`、`.github/workflows/android-release.yml`；版本文件 `frontend/package.json` 与 `frontend/package-lock.json`。
- 已完成：版本与锁文件均更新为 `0.2.3`；修正了一个因测试固定使用已成为历史周的日期导致的后端回归测试，生产逻辑未改动；本地正式签名 APK 和 CI 正式签名 APK 均通过包内版本与签名校验。
- 验证：`uv lock --check`、`uv run ruff check backend`、`uv run pytest`（247 passed，78 条既有警告）、`npm run --prefix frontend lint`、`npm run --prefix frontend test`（49 个文件、456 项通过）、`npm run --prefix frontend build`、移动权限检查、Android `testDebugUnitTest`、正式 APK 构建/校验和 `git diff --check` 均通过。APK 当前本地产物为 `output/mobile-release/FridgeBoard-0.2.3-android-1788797400.apk`，`versionName=0.2.3`、`versionCode=1788797400`、SHA-256 为 `3b3e36a9941aaefcfb00d001a748d8d6df78e0f4b5b4b75c03aec474aef38e8f`。
- 发布结果：本地提交为 `fa92ff819208291d99fa4b9869f7c37c397f2361`，通过 GitHub API 写入的等价远端发布提交为 `872c26f7710a879b7afbf0e315179f4458be82c0`，`v0.2.3` tag 指向该提交；发布结果文档随后以远端提交 `2e459fd026b8bf28b84597911cb9b76359ea4f25` 追加到 `main`。生产 release 为 `260908001841`，镜像 digest 为 `sha256:38e3c956db99b1803050d8c77111cbabc36857ddc561c0fb0494357e69c9a891`；容器 `running/healthy`、重启 `0`；数据库备份为 `/data/fridgeboard.db.backup-20260907-161858`，大小 `1560576` 字节、权限 `600`、属主 `appuser:appuser`，当前库与备份 `integrity_check=ok`、外键违规为 0；公网 `/healthz` 返回 `{"status":"ok"}`。
- Android 发布：GitHub Actions run [`34143677235`](https://github.com/flywhc/FridgeBoard/actions/runs/34143677235) 成功，[v0.2.3 Release](https://github.com/flywhc/FridgeBoard/releases/tag/v0.2.3) 已发布 APK `FridgeBoard-0.2.3-android-1700000021.apk`；文件大小 `7439932` 字节，SHA-256/digest 为 `3cf125d5a89015d4b236ceb51e99eb9bf43aac8330cfcab38042b18a1295bcde`，包名 `com.fridgeboard.app`、`versionName=0.2.3`、`versionCode=1700000021`；同域更新元数据返回相同版本、release `260908003122`、构建号和摘要。
- 未验证：未在真实 Android 设备上安装本次 APK 做手工验收；本地 Docker 构建因 Docker Hub 首次 `EOF`、本机无 `shared-builder` 且 legacy builder 无进展未完成，但生产服务器已成功完成 Docker 构建、重建和健康检查；GitHub Actions 有 Node.js 20/setup-java 弃用提示，不影响本次成功发布。

## 2026-09-07 — Android 小组件刷新图标统一与旧图标禁用规则

- 状态：待评审；实现、资源编译和小组件单测已通过，未提交、未发布。
- 目标与范围：将 Android 小组件右上角刷新图标替换为用户确认的前端“双向实心循环箭头”；在项目级 UI 规范中明确禁止继续使用当前版和 Git 历史版两个单向回转箭头，避免不同页面重新引入旧图标。仅修改图标资源、共享设计规则和本进度记录，不改变刷新业务逻辑或用户图片资源。
- 设计与需求基线：本次用户确认的刷新图标预览；`docs/ui-design-specification.md` §6.3、§8；`docs/functional-design-and-feasibility.md` §9.6；`frontend/src/SubcategoryIconEditor.tsx:890` 的现有双向实心刷新路径；`frontend/android/app/src/main/res/drawable/widget_refresh.xml`。
- 已完成：小组件刷新资源改为 20×20 viewBox 的双向实心循环箭头；更新 Android 视觉契约测试；在 UI 规范和小组件功能规则中冻结该路径并明确废弃两个单向旧变体。
- 验证：`xmllint --noout frontend/android/app/src/main/res/drawable/widget_refresh.xml`、`./gradlew :app:assembleDebug`、`./gradlew :app:testDebugUnitTest` 和 `git diff --check` 均通过。
- 未验证：未在真实 Android 设备或 Pixel Launcher 上安装新 APK 做视觉截图验收；未运行全量前端 lint/build；未进行正式发布或 Git 提交。
回归矩阵：[requirements-traceability.md](requirements-traceability.md)

## 2026-09-07 — Android APK 日期选择器年份直选

- 状态：待评审；实现、自动化验证和 Debug APK 构建已完成，未提交、未发布。
- 现象：Android APK 中生产日期、保质期至共用的应用内日期选择器只能通过月份前后按钮逐月切换，顶部年份文字不可点击，跨年选择不便。
- 目标与范围：点击日期选择器顶部年份后显示可滚动/可点击的年份选择网格；选择年份后返回该年份的月份日历，保留现有月份、日期、清除和今天操作，不改动日期数据格式及添加/编辑流程。
- 设计与需求基线：`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §3、§17.1；最终设计稿 `pwa-add-food`（`e4a227ed-0c1c-4f72-8ed0-0af7ab18d668`）和 `pwa-edit-food`（`7224e71b-8055-40ec-a9a9-db68b6744764`）；本地资产 `docs/ui-assets/png/`、`docs/ui-assets/html/`；现有 `frontend/src/datePicker.tsx` 与 `frontend/src/datePickerUtils.ts`。
- 已完成：顶部月份标题改为可点击按钮；点击后显示 12 个年份按钮，左右箭头按十年范围切换；选择年份保留原月份并返回日历；生产日期和保质期至共用该能力。补充年份范围、换年及年份网格标记测试。
- 验证：`npm run --prefix frontend test -- --run src/datePicker.test.tsx`（5 passed）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`npm run --prefix frontend test`（49 个文件、456 项通过）、`npm run --prefix frontend build:android`（Capacitor sync、Gradle `assembleDebug` 成功，生成 `frontend/android/app/build/outputs/apk/debug/FridgeBoard-debug.apk`）和 `git diff --check` 均通过。
- 未验证：未在真实 Android 设备或模拟器中手工点按年份并截图验收；未执行正式发布、数据库备份、签名 APK 构建或 Git 提交。

## 2026-09-07 — Android 小组件专用贴图外框与视觉一致性修正

- 状态：待评审；实现、自动化验证及 Pixel Launcher 定向验收已完成，未提交、未发布。
- 现象：现有 Widget 仍使用与主工程不同的刷新图标和控件表面，XML/位图混合模拟的高光与阴影出现硬边、白线外溢和不一致的立体效果；此前多次局部调整未达到用户参考图及主工程拟物主题的视觉基线。
- 目标与范围：以主项目底部导航 `bottom-left.webp`、`bottom-center.webp`、`bottom-right.webp` 为材质母版，生成圆角外完全透明、移除底部及偏右外投影但保留面内柔和倒角的 Widget 专用外框；食谱行、星期标签、进度槽和页点统一使用同源贴图语言；刷新及锅形图标复用主工程精确 SVG 几何。同步复核单页列表、每页一个页点、点按/纵向滑动翻页、明确加载态和事件驱动刷新，避免视觉修正掩盖既有行为回归。
- 设计与需求基线：本次用户确认的混合贴图方案与最初参考图；`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §9.6、§17.1；`docs/final-ui-designs.md` 与 `docs/ui-assets/manifest.json`；主工程 `frontend/src/styles.css`、`frontend/src/sharedUi.tsx` 及导航主题原始贴图。用户临时参考图片只用于对照，不修改或提交。
- 预期验证：先补或收紧资源 Alpha、图标路径、分页/页点、RemoteViews 可见性和无变化不重绘的失败用例，再运行 Android `testDebugUnitTest`、`assembleDebug`、可用模拟器上的 `connectedDebugAndroidTest`；安装调试包后在真实 Launcher 验证加载、三页内容、点按页点、上下滑动和静置不闪烁，并保存不同页面及透明外框截图。最后运行前端 test/lint/build 与 `git diff --check`，真实设备、第二 Launcher 和未覆盖 API 等级按实际结果记录。
- 根本原因与方案：XML `shape`/`layer-list` 无法复现主工程 CSS 的柔和扩散阴影，且此前页面高度没有扣除外框上下各 `12dp` 的透明圆角区，造成整页 item 超出 `ListView` 视口，点击下一页后产生行叠压和多组页点。现在由 `bottom-left.webp`、`bottom-center.webp`、`bottom-right.webp` 的固定 SHA-256、裁切区和设计参数确定性生成五套 density 的面板、行、星期标签、进度槽及页点位图/NinePatch；外框重新做透明圆角遮罩，裁掉底部和偏右外投影。刷新及完成/未完成锅形图标直接复用主工程 SVG 路径生成 Android vector，不再使用相似图标或圆形按钮底。
- 分页与刷新结果：集合保持单一 `ListView`，每个 item 是完整一页；页面内容高度统一扣除 `24dp` 外框透明区，7 条数据、每页 3 条得到 3 页和每页一组 3 个页点。圆点点击通过 fill-in intent 精确定位页面，上下滑动使用 `ListView` 原生连续滚动；Android RemoteViews 不提供页吸附，精确离散定位由圆点承担。移除了配置完成后的 `750ms` 延时全量重绘；metadata 的周期更新为 0，后台只使用一次性 WorkManager，普通刷新在数据签名不变时只做局部状态更新，不重绑列表或通知集合。
- 数据与状态修正：无快照时显示固定高度“正在读取数据”，而不是空白列表；同一冰箱的多个实例在 Worker 成功、失败、认证失效或旧代次恢复后统一收敛到终态；损坏快照不会使 RemoteViews 服务崩溃；过期页点、行按钮和实例 intent 均在执行前复核页面、食谱和冰箱绑定。
- 自动化验证：`uv run python scripts/verify-android-widget-assets.py`、两份资源脚本 Ruff、Android `testDebugUnitTest`/`assembleDebug`、Pixel 10 Pro AVD 上 `connectedDebugAndroidTest`（5 项）、前端测试（49 个文件、454 项）、前端 lint/build 和 `git diff --check` 均通过。资源测试覆盖五套 density 的 PNG/NinePatch、圆角外 Alpha、主工程源贴图哈希和图标路径；instrumentation 覆盖真实编译资源解码、加载/空态、7 条三页及页点数量。
- Launcher 验证：向 Pixel Launcher 的 `4×3` 实例注入确定性 7 条私有测试快照后，第一页显示周一至周三，点击第二个圆点后显示周四至周六；两页第一行纵坐标仅相差 2px，没有叠压。第一页和第二页截图保存为 `artifacts/widget-final-page0.png`、`artifacts/widget-final-page1.png`。静置 0/4/8 秒的三张全屏截图 SHA-256 均为 `ea5874d219d53c6e9f2c27b9e53163a43766c9adea768cbb598419a3fe6598d4`，同期筛选日志没有 Widget、WorkManager 或 HTTP 活动，未复现周期闪烁。
- 未验证：真实物理 Android 设备、第二个 Launcher、API 24/30、不同 Launcher 高度档位，以及使用真实 owner/daily_access 凭证的在线完成/撤销、401/403 和网络超时链路；未提交、未发布。上下滑动在 `ListView` 中是连续滚动而非吸附分页，这是 RemoteViews 控件能力边界，圆点点击已作为精确页面导航。

## 2026-09-06 — 重做 Android 小组件分页与视觉验收

- 状态：待评审；未提交、未发布。
- 现象：先前两张“第一页/第二页”截图未形成肉眼可辨的页面切换证据；Pixel Launcher 的 `4×3` 实例仍只显示一行并产生 7 个页点；活动页点使用实体偏移色块模拟阴影，锅形完成/未完成图标、刷新图标和其他控件也没有严格复用主工程最终拟物主题。
- 已确认根因：当前实现直接把 Launcher 上报的 `OPTION_APPWIDGET_MIN_HEIGHT=163dp` 套入 `<220dp` 的一行规则，因此 7 条食谱被计算为 7 页；活动页点的 XML `layer-list` 不具备主工程 CSS 柔和模糊阴影的视觉能力；先前仅凭 UIAutomator 文本变化宣称截图验证，证据方法不充分。
- 目标与范围：以真实 Launcher 可用空间校准默认 `4×3` 的三行分页；页点数量严格等于页面数量且点击后显示对应切片；复用主工程最终拟物颜色、图标路径和柔和阴影视觉；确保无操作时不重绑 RemoteViews、不排队网络工作；加载前必须显示明确文案。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §9.6；`docs/final-ui-designs.md` 与 `docs/ui-assets/manifest.json`；`frontend/src/styles.css` 最终拟物主题令牌及实际食谱控件。
- 预期验证：先补失败规则/契约测试，再运行 Android 单元测试与构建；在 Pixel Launcher 注入确定性 7 条测试快照，分别截图并核对第一页/第二页菜名、可见页点数量和活动点；点击所有页点验证目标切片；对无操作 15 秒的 Widget 区域截图做裁剪哈希，并核对期间无新增 Worker/网络请求；保留真实设备和第二 Launcher 为未验证项。
- 最终根因：Launcher 的 `4×3` 实例实际高度约 `324.7dp`，旧代码却只采用 `OPTION_APPWIDGET_MIN_HEIGHT=163dp`，把 7 条食谱错误分成 7 页；`StackView` 控件自身会以透视堆叠同时露出多个 item，不能满足单页视觉；配置 Activity 提交期间系统把 RemoteViews 标记为 deferred，而 `forceFullUpdate` 又被进程内签名去重提前返回，导致已有缓存也永久停留在“加载中”。
- 已完成：按 Launcher 高度上下界确定 1/2/3 行容量；集合改为单一 `ListView`，每个 item 是完整页面且按内容区高度占满视口；7 条、每页 3 条固定得到 3 页和一组 3 个页点；圆点 fill-in intent 使用显式、可变 PendingIntent template，点击后 `setScrollPosition` 定位，上下平扫由集合原生处理。强制更新不再被签名去重拦截，配置完成后追加一次 750ms 的纯本地重绘跨过 Launcher deferred 窗口；该重绘不访问服务器。快照写入按 `capturedAt` 拒绝旧结果，数据未变化时不通知集合，周期更新仍为 0。
- 视觉结果：颜色取自主工程最终拟物令牌，星期标签使用浅咖啡色微凸位图；锅和刷新图标复用主工程路径语义且无圆形外框；面板、行、页点和凹陷进度轨道使用分 density 位图/九宫格柔和阴影，不再用 XML 实体偏移块模拟阴影。末页空槽隐藏，不显示空星期或锅图标。
- 验证证据：Pixel 10 Pro API 37、Pixel Launcher、`4×3` 实例通过 `scripts/verify-android-widget-launcher.sh artifacts/android-widget-launcher-final`。页面 1 为“番茄炒蛋/香菇鸡丁/清蒸鲈鱼”，点击第 2 点后页面 2 为“扬州炒饭/土豆炖牛腩/西红柿面”，上滑及单独点击第 3 点后页面 3 均仅“紫菜蛋花汤”；每页均严格 3 个页点且活动点与页面一致。15 秒静置的 4 张 Widget 裁图 SHA-256 均为 `b66ae9dd421e98a8d1a1b4621bf2a1a40b24bf7cb9cc3fc700ab7899b2acf439`，期间无新增 Widget/WorkManager 日志、WorkSpec 或诊断日志文件变化。该模拟器的 netstats 未记录应用 UID 行，故未把字节级网络统计计为通过证据。Android `testDebugUnitTest`、`assembleDebug`、`connectedDebugAndroidTest`（3 项）、前端 test（49 文件、454 项）、lint、build 和 `git diff --check` 均通过。
- 未验证：真实物理 Android 设备、第二个 Launcher、API 24/30 模拟器、不同高度档位的 Launcher 视觉、在线 owner/daily_access 完成/撤销全链路；未提交、未发布。模拟器仅安装 Debug APK 用于本次明确授权的调试。

## 2026-09-06 — 修复 Android 小组件刷新自循环

- 状态：待评审；未提交、未发布。
- 现象：无用户操作且食谱未变化时，设备上的 `RecipeWidgetAndroidWorker` 仍约每秒执行一次，小组件持续闪烁。
- 根因：`STALE_GENERATION` 结果无上限地重新排入同一刷新链；每个 Worker 结束时又无条件重绘并通知 RemoteViews 数据变化。
- 目标与范围：限制代次收敛为单次事件内的一次尝试，取消遗留刷新链，阻止无变化的 RemoteViews 重绑；不改变食谱排序、分页和用户图片资源。
- 已完成：`STALE_GENERATION` 每个事件最多触发一次恢复刷新，恢复任务再次过期时进入终态；系统初始化先取消旧刷新链并使用 `REPLACE` 重建；相同快照/状态/页码只跳过重绘或使用局部 RemoteViews 更新，数据真正变化时才通知集合刷新。
- 验证：Android `testDebugUnitTest`（31 项）、`assembleDebug`、前端 test（49 个文件、454 项）、lint、build、资源 XML 校验和 `git diff --check` 均通过；设备此前观测到的刷新循环根因为 WorkManager 一次性链自重排队，代码已覆盖该路径。
- 未验证：真实 Android 设备和第二个 Launcher；在线接口在模拟器存在 DNS/401 失败，已验证离线快照路径，未宣称在线同步通过。

## 2026-09-06 — 修复 Android 小组件空白页面、加载态与分页

- 状态：待评审；未提交、未发布。
- 现象证据：Pixel 10 Pro API 37 模拟器原有小组件只显示标题和空进度轨道；应用私有偏好中存在当前账号代次、本周快照及 7 条食谱。部署 Debug APK 后，`RemoteViewsService` 实测读取到 `snapshot=true`、`entries=7` 并生成页面 0–6，说明空白不是 API 数据为空；旧实例在 APK 更新后还出现 Launcher 未安装 `RemoteViews` 的残留状态。
- 已完成（后续方案已替代部分实现）：当时移除可见 `StackView` 并改为静态 RemoteViews，先消除了多行/多组圆点叠层；本页上方 2026-09-06 最终方案已改为“单一 `ListView` + 整页 item”，在保持单页视觉的同时恢复纵向滑动。其余高度计算、状态文案和事件驱动修复继续保留。
- 验证：Debug APK 已安装并在 Pixel 10 Pro API 37 Launcher 完成“添加→选择冰箱→桌面”流程；截图确认单一行卡片、左侧星期凸起标签、无圆圈锅图标、右侧每页一个圆点、当前圆点放大加深、`本周完成 4/7` 和凹陷进度条；UIAutomator 确认点击第 2 个圆点后 `pageIndex=1` 且显示“周六/炒麻食”；WorkManager 旧链清理后单次成功且 15 秒无新增工作；Android 单测、assemble、connected 测试及前端 454 项测试/lint/build 均通过。
- 未验证（由上方最终会话更新）：静态方案当时未保留上下平扫；现已在 Pixel Launcher 用整页 `ListView` 实机验证纵向滑动，真实 Android 设备/第二 Launcher、在线 DNS 恢复后的同步、各高度档位和锅按钮完整业务回滚仍待验收；未提交、未发布。

## 2026-09-05 — Android 小组件配置页安全区与拟物控件

- 状态：待评审；未发布、未提交；已根据后续产品反馈完成样式修正。
- 目标：修复配置页标题被钻孔屏/系统状态区遮盖的问题，将标题改为“选择显示哪个冰箱”，并把冰箱选择项、取消和完成按钮替换为应用拟物主题风格，同时保留原有单选、取消和完成逻辑。
- 范围：配置 Activity 的 WindowInsets 处理、配置布局、拟物选择项/按钮 drawable 与资源契约测试；不改变小组件绑定数据、同步逻辑、用户图片资源或桌面小组件布局。
- 设计与需求基线：`docs/ui-design-specification.md` §5–§7；`docs/functional-design-and-feasibility.md` §9.6；`docs/final-ui-designs.md`（无单独 Android 配置页草稿）；`docs/fridge-management-requirements-and-ui.md` §4.1；现有 `primary-master.webp`、`secondary-master.webp` 贴图按钮和单一冰箱图标语义。旧 `theme-system-design.html/png` 已标记废弃，不再作为控件颜色基线。
- 已完成：配置 Activity 切换为无 ActionBar 主题，使用 `WindowCompat`/`WindowInsetsCompat` 为上下系统安全区叠加页面内边距；标题改为“选择显示哪个冰箱”；配置列表按“我的冰箱”简化为单一冰箱图标和名称，移除详情、设置、拖动手柄及系统圆形单选按钮；取消/完成按钮改用现有 `primary-master.webp`/`secondary-master.webp` 九宫格贴图背景，统一为咖啡奶油色并保留原有业务逻辑；废弃旧绿色按钮视觉板并同步设计注册说明。
- 验证：Android `testDebugUnitTest`、串行 `assembleDebug`、全部资源 XML `xmllint --noout` 和 `git diff --check` 均通过；Pixel 10 Pro API 37.1 模拟器安装启动配置页成功，UI Automator 确认标题、选项、取消/完成按钮均可见，点击选项后确认 `checked=true`，截图确认标题和底部操作区未进入系统安全区且按钮贴图尺寸正常。
- 未验证：未在真实 Android 设备、不同挖孔/刘海形态及 Launcher 完整“拖放→配置→桌面保留”链路上验收；未发布或执行 Git 提交。

## 2026-09-05 — Android 小组件配置页底部按钮等宽修正

- 状态：待评审；未发布、未提交。
- 目标：让配置页“取消/完成”底部按钮与“编辑小类”页面一致，左右各占一半可用宽度并保留当前咖啡奶油色主次贴图，不使用删除危险贴图。
- 范围：Android 配置布局、按钮贴图样式契约测试和本进度记录；不改变选择项、绑定逻辑、安全区或业务文案。
- 设计与需求基线：`frontend/src/styles.css` 中 `.p5-custom-actions` 的 `repeat(2, minmax(0, 1fr))` 与 `8px` 间距；拟物主题 `primary-master.webp`/`secondary-master.webp` 按钮资源；本次用户反馈。
- 已完成：底部操作区改为 8dp 间距、两个 `0dp + layout_weight=1` 等宽按钮；取消继续使用 `secondary-master.webp`，完成继续使用 `primary-master.webp`，未接入删除危险贴图。
- 验证：Android `testDebugUnitTest`、串行 `assembleDebug`、资源 XML 校验和 `git diff --check` 均通过；Pixel 10 Pro API 37.1 模拟器 UI Automator 确认两个按钮宽度均为 556px、间距为 24px（8dp），截图确认颜色和贴图样式保持不变。
- 未验证：未在真实 Android 设备、不同屏幕密度和 Launcher 完整配置链路上验收；未发布或执行 Git 提交。

## 2026-09-05 — 排查 Android 首页持续加载

- 状态：待评审，已在 Android 模拟器验证修复，未发布。
- 目标：定位 Android 模拟器首页持续显示“正在读取首页数据…”的真实原因，并修复启动状态机或 APK 资源同步问题；未登录、已登录、缓存存在和请求失败均必须最终收敛到可操作状态。
- 范围：Capacitor Android 包内前端资源版本、`App.loadOwner` 首页启动请求与状态收敛、Android 模拟器 Logcat/网络证据、回归测试和本记录；不改变后端认证协议、用户业务数据或用户图片资源。
- 设计与需求基线：本次用户反馈；`PR-071`、`PR-078`、`RG-013`、`RG-020`；`docs/mobile-deployment-design.md` P13.3/P13.5 和现有首页缓存/认证状态机约定。
- 预期验证：先确认 APK 包内资源与当前源码一致并读取模拟器实际启动请求，再补可复现测试（如发现状态机缺口），运行前端 test/lint/build、Android 单元/构建检查和模拟器人工回归；未确认根因前不宣称修复完成。
- 根因结论：此前直接执行 Android Gradle 构建时没有先运行 Capacitor sync，APK 继续使用旧的 `android/app/src/main/assets/public`；`frontend/dist` 与包内入口资源分别为 21:45 和 14:41 构建，导致模拟器运行旧版首页启动逻辑，表现为长期停在“正在读取首页数据…”。网络正常，主机访问 `/healthz` 返回 `{"status":"ok"}`，不是服务端不可达。
- 已完成：执行 `npm run --prefix frontend build` 后运行 `npx cap sync android`，确认 `frontend/dist/index.html` 与包内入口 hash 一致；重新构建并安装 Debug APK，模拟器启动后 3 秒内显示正常冰箱布局、搜索框和底部导航，UI 树不再包含“正在读取首页数据…”。标准 `npm run --prefix frontend build:android` 已包含资源同步步骤。
- 验证：`npx cap sync android`、Android `assembleDebug`、`adb install -r` 返回 `Success`；模拟器 `emulator-5554` 的 UI Automator 启动回归通过；前端全量测试（49 个文件、454 项通过）、lint、build、移动权限检查和 `git diff --check` 均通过。
- 未验证：未在正式发布 APK、真实 Android 设备或无缓存/已登录真实账号场景下重复验收；未执行发布或 Git 提交。

## 2026-09-05 — 修复 Android 小组件添加后消失

- 状态：待评审，模拟器配置页验证通过，未发布。
- 目标：修复从 Android Launcher 添加“今日食谱打卡”小组件后配置页消失、桌面不保留小组件的问题。
- 范围：小组件配置 Activity 与布局资源、Android 回归契约测试、模拟器安装和配置页启动验证；不改变小组件数据接口、凭证存储、用户图片资源或桌面布局设计。
- 设计与需求基线：本次用户反馈；`PR-080`、`RG-022`；`docs/functional-design-and-feasibility.md` §9.6 和 `docs/mobile-deployment-design.md` P13.5/P13.7。
- 现象与根因：Logcat 记录 `RecipeWidgetConfigureActivity.onCreate(RecipeWidgetConfigureActivity.java:34)` 抛出 `ClassCastException: android.widget.LinearLayout cannot be cast to android.widget.RadioGroup`。配置页启动即崩溃，Launcher 收到未完成配置结果后移除临时小组件，因此表现为添加后消失。
- 已完成：将 `activity_recipe_widget_configure.xml` 中 `widget_fridge_choices` 容器改为 `RadioGroup`，与配置 Activity 的 `getCheckedRadioButtonId()`/动态 `RadioButton` 逻辑一致；新增布局类型和 ID 契约测试。
- 验证：Android `testDebugUnitTest`、`assembleDebug`、配置布局 `xmllint --noout` 和 `git diff --check` 均通过；重新安装 APK 后以 `appWidgetId` 启动配置 Activity，模拟器 UI Automator 确认页面显示“选择小组件冰箱”、冰箱选项和“完成”按钮，未出现新的 `ClassCastException`/`FATAL EXCEPTION`。
- 未验证：未在 Launcher 中重新完成“拖放小组件→选择冰箱→点击完成→桌面保留并渲染”的完整人工链路；未发布或执行 Git 提交。

## 2026-09-05 — 修复 Android 登录找不到系统浏览器

- 状态：待评审，自动化验证通过，尚未正式发布。
- 目标：修复 Android 模拟器点击“登录或注册”时误报“未找到可用的系统浏览器”的问题；已安装并可手动打开 Chrome 时，登录 URL 必须能够交给 Custom Tabs 或系统浏览器处理。
- 范围：Android `NativeCapabilities.openExternalUrl` 的浏览器探测/Intent 兜底、Manifest Android 11+ 包可见性声明、原生桥接契约测试和本记录；不改变 SSO URL、回调协议、PWA 登录或用户图片资源。
- 设计与需求基线：本次用户反馈；`PR-071`、`RG-013`；`docs/mobile-deployment-design.md` P13.5/P13.8 中“系统浏览器 SSO”和 Android Custom Tabs 约定。
- 预期验证：先补“ResolverActivity 不应被当成无浏览器”和浏览器查询声明回归断言，再运行前端相关测试/lint/build、Android `testDebugUnitTest`/`assembleDebug`、移动权限检查和 `git diff --check`；真实模拟器点击登录及浏览器回跳保留为人工验收项。
- 根因结论：Custom Tabs 探测失败时，旧实现通过 `resolveActivity()` 取得系统 `ResolverActivity`，随后把它误判为无浏览器并拒绝启动；Android 11+ Manifest 也没有声明 Custom Tabs/HTTPS VIEW 查询，可能使已安装的 Chrome 对应用查询不可见。
- 已完成：Manifest 增加 Custom Tabs 服务和 HTTPS `ACTION_VIEW` 的 `<queries>`；Custom Tabs 启动失败时回退到普通 HTTPS `ACTION_VIEW`；删除对 `ResolverActivity` 的错误拒绝和预先绑定解析出的包名，让 Android 自己处理默认浏览器或选择器。
- 验证：`nativeBridgeContract.test.ts`（5 项通过）、前端全量测试（49 个文件、454 项通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`npm run --prefix frontend check:mobile-permissions`、Android `testDebugUnitTest`、`assembleDebug`、Manifest `xmllint` 和 `git diff --check` 均通过；Pixel 10 Pro API 37.1 模拟器上 APK 安装返回 `Success`，已确认 Chrome 包存在、HTTPS `ACTION_VIEW` 解析到 `com.android.chrome`、Custom Tabs 服务已注册。
- 未验证：未在模拟器中从 App 页面实际点击“登录或注册”并完成 SSO 回跳；未正式发布或在真实 Android 设备上验收。

## 2026-09-05 — 发布 FridgeBoard 0.2.2 到服务器与 Android APK

- 状态：完成，自动化验证通过，待真实 Android 安装更新验收。
- 目标：发布当前 `main` 的 Android“今日食谱打卡”桌面小组件及相关前端改动到生产服务器，并生成正式签名 Android APK；按项目约定将“小版本”从 `0.2.1` 升级为 `0.2.2`。
- 范围：产品版本、Android `versionCode`、生产容器/PWA、数据库备份、健康检查、同域 Android 更新元数据、GitHub Release APK 和发布文档；不提交密钥、生产数据或运行时日志。
- 设计与发布基线：功能提交 `e7a4295`，最终发布提交 `d6aecce3d24bc7559409db3aa9cdd080614d41a9`；`scripts/deploy-image.sh`、`scripts/mobile-release.sh`、`.github/workflows/android-release.yml`、`docs/mobile-deployment-design.md`；Android 小组件设计与功能规则记录见下方 2026-09-05 条目。
- 预期验证：版本一致性、`uv lock --check`、后端 Ruff/pytest、前端 lint/test/build、移动权限检查、Android 单元测试与正式签名 APK 校验、Docker 构建、发布脚本语法/dry-run、服务器备份/容器健康/公网健康检查、同域更新元数据、GitHub Actions APK digest 和 `git diff --check`。
- 发布参数：产品版本 `0.2.2`，Android `versionCode=1700000019`；服务器 release 由 `scripts/deploy-image.sh` 自动生成，服务器与 APK 使用同一 release。
- 发布结果：提交 `d6aecce3d24bc7559409db3aa9cdd080614d41a9` 已推送 `origin/main`，标签 `v0.2.2` 已推送；服务器 release 为 `260905144157`，镜像 digest 为 `sha256:0752886bd09db07a1b0ae63cc9c7339ac0d3232f737782e48317fa409e179229`，容器 `running/healthy`、重启 `0`，远端 Alembic 为 `20260831_33 (head)`；数据库备份为 `/data/fridgeboard.db.backup-20260905-064219`，大小 `1560576` 字节、权限 `600`、属主 `appuser:appuser`，当前库和备份 `integrity_check=ok`、外键违规为 0。
- 验证：`uv lock --check`、`uv run ruff check backend`、`uv run pytest`（247 passed，77 条既有警告）、`npm run --prefix frontend lint`、前端全量测试（49 个文件、454 项通过）、`npm run --prefix frontend build`、移动权限检查、Android `testDebugUnitTest`、正式签名 APK 构建/校验、脚本语法/dry-run、`docker build --tag fridgeboard:local .` 和 `git diff --check` 均通过；公网 `/healthz` 返回 `{"status":"ok"}`，同域更新接口返回版本 `0.2.2`、release `260905144157`、build `1700000019` 和 APK SHA-256。
- Android 发布：GitHub Actions run [`33950625812`](https://github.com/flywhc/FridgeBoard/actions/runs/33950625812) 成功，[v0.2.2 Release](https://github.com/flywhc/FridgeBoard/releases/tag/v0.2.2) 已发布 APK `FridgeBoard-0.2.2-android-1700000019.apk`；文件大小 `7273794` 字节，SHA-256/digest 为 `692305cb58e4aedcd99e30dc22a1ecfc045d147c76b4762b423664a04258a6ac`，独立下载校验通过，包名 `com.fridgeboard.app`、`versionName=0.2.2`、`versionCode=1700000019`。
- 未验证：未在真实 Android 设备上安装 APK，未执行桌面小组件配置/换绑、分页、刷新、打卡、断网和认证失效的人工验收；未运行 `connectedDebugAndroidTest`（当前无连接设备）。发布过程中首次自动触发的重复 Actions run `33950618746` 已取消，不影响正式 run。

## 2026-09-05 — Android“今日食谱打卡”桌面小组件

- 状态：待评审；0.2.2 实机反馈的持续同步和视觉偏差已完成代码修复及自动化验证，尚未重新发布。
- 本次回归目标：定位配置后无数据快照的真实根因并补自动化用例；按用户复核调整为左侧浅咖啡色微凸星期标签、无圆形外框的锅图标、底部仅保留“本周完成 X/Y”和浅咖啡色凹陷进度条，右侧使用纵向分页圆点并放大/加深当前页；移除可见上一页、下一页和页码文字。
- 本次范围：Widget Worker/API 响应解析和状态收敛、`StackView` 上下平扫与按页圆点、Widget 布局/drawable/颜色/尺寸、对应单元与资源契约测试、功能和验收文档；不修改用户参考图片，不安装 APK，不提交或发布。
- 本次预期验证：先补配置同步失败复现测试，再运行 Android `testDebugUnitTest`、`assembleDebug`、资源 XML 校验、前端 lint/test/build、可用设备上的 `connectedDebugAndroidTest` 和 `git diff --check`；真实 Launcher 仍保留为未验证项。
- 本次根因：`RecipeWidgetPlugin.publishWeek` 成功写入 App 后台获取的本周快照后只触发重绘，没有把配置阶段持久化的 `loading` 状态恢复为 `idle`；同时调度器吞掉入队异常，`STALE_GENERATION` 被映射成 `idle` 后又因无快照回到加载文案，形成另外两条永久同步路径。Widget metadata 还缺少标准 `android:configure` 声明。旧实现下新增桥接状态测试和视觉契约测试共确认 6 项失败，其中桥接 `loading` 状态用例单独确认失败。
- 本次已完成：快照写入后仅将绑定同一冰箱的 Widget 实例恢复为 `idle`；配置成功立即渲染已有缓存并后台刷新；账号代次过期任务自动排入当前代次刷新，入队失败显示可重试错误；补齐标准配置 Activity metadata。视觉改为浅咖啡色微凸星期标签、无圆形外框的普通锅/锅内勾完成图标、仅含完成统计和浅咖啡色凹陷进度条的底部区域，以及每页一个可点击的纵向页点窗口，当前页点放大并加深阴影；页面改用 `StackView` 支持上下平扫；移除日期/时区/时间设置广播，避免非事件驱动刷新；删除旧箭头、页码和圆形锅按钮资源。
- 本次验证：`npm run --prefix frontend test`（49 个文件、454 项通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`frontend/scripts/build-android.sh testDebugUnitTest`（30 项）、`frontend/scripts/build-android.sh assembleDebug`、`frontend/scripts/build-android.sh connectedDebugAndroidTest`（Pixel 10 Pro API 37，1 项）、全部 Android 资源 XML 的 `xmllint --noout` 和 `git diff --check` 均通过；Debug APK 已重新生成。
- 本次未验证：未在 Launcher 中完成“添加到桌面→配置冰箱→渲染本周食谱”的完整人工流程，未人工核对圆点点击、上下平扫、各高度布局、阴影、锅按钮和多实例隔离；未安装产品 APK、未提交、未发布。
- 目标：新增 Android 原生桌面小组件；每个实例绑定一台冰箱，展示本周非空食谱，支持显式分页、手动刷新以及在小组件内直接完成/撤销食谱。
- 范围：Android AppWidget Provider、配置页、响应式 RemoteViews、拟物资源、私有快照与实例配置、一次性后台同步、现有安全会话复用、Capacitor 数据桥接、自动化测试和相关文档；不新增后端接口，不修改用户提供的参考图片，不执行提交、发布或 APK 安装。
- 设计与需求基线：本次用户提供的“今日食谱打卡”参考图；`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §9；冻结周食谱设计 `b2e77ba8-52dd-4722-8e89-accdf9f3569f` 及本地资产。参考图确定暖白拟物面板、星期标签、锅形完成按钮和周完成进度，项目规范继续约束状态语义、对比度和触摸热区。
- 交互决策：使用 `StackView` 支持上下平扫，不自动轮播或左右滑动；按可用高度每页显示 1–3 条，右侧每页一个纵向页点可直接切换页面，当前页圆点放大并增加阴影。底部不显示翻页按钮或页码，只保留完成统计和凹陷进度条。未完成食谱按周一至周日排列，已完成食谱按周一至周日置后；空日期不占行。
- 数据与安全：小组件按实例保存冰箱绑定，使用一次性 WorkManager 调用现有 owner/daily recipes、complete、undo 和 mobile refresh 接口；owner 与 daily 凭证严格分流，普通偏好和 Intent 不保存令牌。快照按账号代次、冰箱和周次隔离并排除系统备份，失权后清除旧数据。
- 实施编排：使用多个 `gpt-5.6-luna`、`high` 子代理分别实现原生数据、原生 UI、前端桥接和纯规则测试；主代理冻结接口、独占共享入口接线、逐批审查差异并负责最终集成和验收。
- 预期验证：前端全量 test/lint/build，Android `testDebugUnitTest` 与 `assembleDebug`，条件允许时运行 `connectedDebugAndroidTest`；覆盖 API 24/30/31+、4×3/4×4/扩展高度、多实例、跨周、离线、401/403、重复打卡、失败回滚、敏感日志和备份排除，并执行 `git diff --check`。
- 已完成：新增原生 Provider、按实例配置页、`StackView` 上下平扫页面、每页一个可点击圆点、拟物资源、完成/撤销锅按钮、周完成统计和固定状态布局；新增一次性 WorkManager 串行链、owner 401 单次串行刷新、daily 精确凭证选择、完整周收敛、账号代次和私有快照仓库；抽取共享 Keystore AES-GCM 存储并完成 Capacitor 桥接和 App 数据事件接线。接收器禁止外部广播，WorkManager 使用 `APPEND_OR_REPLACE` 恢复取消/失败链；诊断日志脱敏、按日最多保留 7 份并排除备份。新增 PR-080、RG-022 和功能规则 §9.6。
- 验证：`npm run --prefix frontend test`（49 个文件、454 项通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`frontend/scripts/build-android.sh testDebugUnitTest`（25 项通过）、`frontend/scripts/build-android.sh assembleDebug` 和 `git diff --check` 通过；Debug APK 构建产物位于 `frontend/android/app/build/outputs/apk/debug/FridgeBoard-debug.apk`。`adb devices -l` 可执行但没有连接设备。
- 未验证：因没有连接 Android 设备，未运行 `connectedDebugAndroidTest`，也未在 API 24/30/31+、真实 Launcher、第二个 Launcher、`4×3`/`4×4`/扩展高度下人工验收配置、换绑、分页、并发打卡、断网和认证失效；未安装 APK，未执行真实设备验收。

## 2026-09-05 — Android 小组件模拟器基础验收

- 状态：待评审；已完成可重复的模拟器安装与系统注册验证，未宣称端到端小组件通过。
- 环境：ADB 设备 `emulator-5554`，Pixel 10 Pro（AVD），API 37.1；APK `frontend/android/app/build/outputs/apk/debug/FridgeBoard-debug.apk`，包名 `com.fridgeboard.app`，`versionName=0.2.2`，`minSdk=24`，`targetSdk=36`。
- 已验证：`adb install -r` 返回 `Success`；`dumpsys appwidget` 显示 `RecipeWidgetProvider` 已注册，`updatePeriodMillis=0`、纵向 resize、home screen 类别正确；`frontend/scripts/build-android.sh connectedDebugAndroidTest` 在该模拟器上 1 项测试通过；启动 App 后最近日志无 `RecipeWidget`、`AndroidRuntime` 或 `FATAL EXCEPTION`；Launcher 的 Widgets 页面可打开。
- 未验证：未在 Launcher 中完成“添加到桌面→配置冰箱→渲染本周食谱”的完整人工流程，未验证页点、锅按钮、刷新、打卡/撤销、断网、认证失效、各高度档位和多实例隔离；当前模拟器没有已登录账号/绑定冰箱数据，因此不能判断真实食谱内容。`adb shell cmd appwidget` 在此系统镜像返回 `No shell command implementation.`，不作为产品失败依据。
- 备注：Android Studio 当前打开的是独立的 `My Application` 示例工程，其 Gradle 源码下载 TLS 错误与 FridgeBoard CLI 构建无关；FridgeBoard APK 安装和 connected 测试均未依赖该 IDE 工程。

## 2026-09-04 — 再次发布 FridgeBoard 0.2.1 周食谱完成反馈修复

- 状态：完成，自动化验证通过，待真实 Android 安装更新验收。
- 目标：提交本次周食谱完成/取消完成反馈修复，在不改变产品版本 `0.2.1` 的前提下再次发布生产服务器与正式签名 Android APK。
- 范围：周食谱完成请求期间的图标 spinner、请求结束时机、共享完成图标、前端回归测试、生产容器/PWA、数据库备份、同域更新元数据和同版本 GitHub Release APK；不改变后端完成/撤销接口、库存扣减规则和产品版本。
- 设计与发布基线：本次用户反馈；`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §9.1、§9.4；`scripts/deploy-image.sh`、`scripts/mobile-release.sh`、`.github/workflows/android-release.yml`；冻结周食谱设计稿及本地资产。
- 发布计划：产品版本保持 `0.2.1`，Android `versionCode=1700000018`；完成质量门禁并提交后，以同一提交和 release 标识部署服务器、手动触发同版本 Android Release workflow。
- 预期验证：`uv lock --check`、后端 Ruff/pytest、前端 lint/test/build、Android 权限检查与正式签名 APK 校验、Docker 构建、服务器备份/容器健康/公网健康检查、同域更新元数据、GitHub Actions APK digest 和 `git diff --check`。
- 发布参数：提交 `0df7c2c80e9efe8c7985491ad1bce393e136bda7`，产品版本保持 `0.2.1`，服务器与 APK 共用 release `260904104850`，Android `versionCode=1700000018`。
- 已完成：服务器发布到 `root@107.174.152.245:/opt/fridgeboard`，镜像为 `sha256:6e0520e97d0f22c1365152e25040adb31c7427bc1a04c5aa5481ef8713d35f8a`；容器 `running/healthy`、重启 `0`，远端 Alembic 为 `20260831_33 (head)`；数据库备份为 `/data/fridgeboard.db.backup-20260904-024915`，大小 `1552384` 字节、权限 `600`、属主 `appuser:appuser`；备份 `integrity_check=ok`、外键违规为 0。
- 验证：`uv lock --check`、`uv run ruff check backend`、`uv run pytest`（247 passed，77 条既有依赖/线程警告）、`npm run --prefix frontend lint`、前端全量测试（47 个文件、446 项通过）、`npm run --prefix frontend build`、移动权限检查、脚本语法、`docker build --tag fridgeboard:local .`、`git diff --check` 均通过；同域 `/healthz` 返回 `{"status":"ok"}`，Android 更新接口返回版本 `0.2.1`、release `260904104850`、build `1700000018`。
- Android 发布：GitHub Actions run [`33831029890`](https://github.com/flywhc/FridgeBoard/actions/runs/33831029890) 成功并完成同版本旧 asset 替换，[v0.2.1 Release](https://github.com/flywhc/FridgeBoard/releases/tag/v0.2.1) 当前仅保留 APK `FridgeBoard-0.2.1-android-1700000018.apk`；文件大小 `6805112` 字节，SHA-256/digest 为 `ec4f54387628f79b20e9a380673064c1272a06d467c0fde75e711aa4544d84ae`，独立下载和 APK 校验通过，包名 `com.fridgeboard.app`、`versionName=0.2.1`、`versionCode=1700000018`。
- 未验证：未在真实 Android 设备上人工执行飞行模式、会话故障恢复、APK 覆盖安装和应用内更新流程；Docker 构建输出仍有既有 npm engine/vulnerability 提示，未在本次发布中升级依赖。

## 2026-09-04 — 发布 FridgeBoard 0.2.1 到服务器与 Android APK

- 状态：完成，自动化验证通过，待真实 Android 安装更新验收。
- 目标：提交当前 `main` 工作区改动，升级产品补丁版本并发布生产服务器与正式签名 Android APK。
- 范围：当前工作区全部项目改动、版本号与发布说明、生产容器/PWA、数据库备份、健康检查、同域 Android 更新元数据和 GitHub Release APK；不提交密钥、生产数据或运行时日志。
- 设计与发布基线：`scripts/deploy-image.sh`、`scripts/mobile-release.sh`、`.github/workflows/android-release.yml`、`docs/mobile-deployment-design.md` 及本记录中各项功能的设计/需求基线。
- 发布计划：产品版本 `0.2.1`，Android `versionCode=1700000017`；先完成质量门禁并提交，再以提交引用部署服务器和触发 Android Release workflow。
- 预期验证：`uv lock --check`、后端 Ruff/pytest、前端 lint/test/build、Android 权限检查与正式签名 APK 校验、Docker 构建、服务器备份/容器健康/公网健康检查、同域更新元数据、GitHub Actions APK digest 和 `git diff --check`。
- 发布参数：提交 `d433982e8964d00332eb971ca5efe3c82f396a24`，产品版本 `0.2.1`，服务器与 APK 共用 release `260904024108`，Android `versionCode=1700000017`。
- 已完成：提交已推送 `origin/main`，tag `v0.2.1` 已推送；服务器发布到 `root@107.174.152.245:/opt/fridgeboard`，镜像为 `sha256:27a3d24ae71557d78cf8994555fbfe24768a3c592bf8395a3d906f14f8825ba2`；容器 `running/healthy`、重启 `0`，远端 Alembic 为 `20260831_33 (head)`；数据库备份为 `/data/fridgeboard.db.backup-20260903-184213`，大小 `1552384` 字节、权限 `600`、属主 `appuser:appuser`。
- 验证：`uv lock --check`、`uv run ruff check backend`、`uv run pytest`（247 passed）、`npm run --prefix frontend lint`、前端全量测试（47 个文件、446 项通过）、`npm run --prefix frontend build`、移动权限检查、脚本语法、`docker build --tag fridgeboard:local .`、Android 正式签名构建/元数据校验和 `git diff --check` 均通过；远端 SQLite `integrity_check=ok`、外键违规为 0，公网 `/healthz` 返回 `{"status":"ok"}`，同域更新接口返回版本 `0.2.1`、release `260904024108`、build `1700000017`。
- Android 发布：GitHub Actions run [`33792025716`](https://github.com/flywhc/FridgeBoard/actions/runs/33792025716) 成功，[v0.2.1 Release](https://github.com/flywhc/FridgeBoard/releases/tag/v0.2.1) 已发布 APK `FridgeBoard-0.2.1-android-1700000017.apk`；文件大小 `6805032` 字节，SHA-256/digest 为 `66cf1b0c710e9eda6a5d6e93043a8e23a1551d6ea7d9e40c7f887849342e3d84`，包名 `com.fridgeboard.app`、`versionName=0.2.1`、`versionCode=1700000017`。
- 未验证：未在真实 Android 设备上人工执行飞行模式、会话故障恢复、APK 覆盖安装和应用内更新流程；Docker 构建输出仍有既有 npm engine/vulnerability 提示，未在本次发布中升级依赖。

## 2026-09-04 — 数量为 0 的物品保留添加与保质时间展示

- 状态：待评审，自动化验证通过，未发布。
- 目标：物品数量减至 0 后仍显示此前的添加时间和保质时间；从 0 恢复数量不重置时间，下一次真正新增数量时才由新增业务更新为新的添加时间。
- 范围：P5 手机端物品列表日期展示、库存数量操作的日期保留回归测试、产品/功能规则和本记录；不改变首页统计、临期提醒、数量为 0 的排序和数据库字段。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md` §7、§8.4；`docs/functional-design-and-feasibility.md` §3.5、§3.6、§5.6；冻结设计稿“当前冰箱首页” `23329191-d0fa-48ca-a517-fee9ff3eab9b` 及“添加物品：识别与基础信息” `e4a227ed-0c1c-4f72-8ed0-0af7ab18d668`，本地资产以 `docs/ui-assets/manifest.json` 登记为准。
- 预期验证：先补物品列表数量为 0 的日期展示失败用例，并核对现有后端清零/恢复日期保留测试；再运行前端定向测试、lint、全量 test、build、后端库存定向测试和 `git diff --check`。
- 会话记录：现象是库存行数量归零后日期区域被前端 `!isEmpty` 条件隐藏；初步证据显示后端清零/恢复响应仍保留 `production_date` 和 `best_before`。实现将让 0 数量行继续显示已持久化日期，但保留其不参与统计、风险和首页展示的规则。
- 已完成：移除手机物品列表对 0 数量行日期元信息的隐藏；后端完整编辑和新增/合并在 0→正数时将生产日期重置为当天并保留当前 BBD；数量减至 0 仍保留日期字段，冰箱端撤销恢复继续保留原日期；补充前端日期展示、后端普通编辑和新增合并回归测试，并同步 PR-031/RG-005 规则。
- 验证：旧实现下前端 0 数量日期展示测试和后端 0→正数日期测试均失败；修复后 `uv run ruff check backend`、`uv run pytest`（247 passed，78 条既有依赖/线程警告）、`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（46 个文件、445 项通过）、`npm run --prefix frontend build`、后端库存定向测试（3 passed）和 `git diff --check` 均通过。
- 未验证：未在真实 PWA/Android WebView 中人工确认 0 数量行日期、重新添加日期重置、过期 BBD 展示和 320/390/430px 视口布局；未执行生产发布、数据库备份或 Git 提交。

## 2026-09-04 — 修复库存合并后“最近添加”排序未更新

- 状态：待评审，自动化验证通过，尚未发布。
- 目标：通过扫描或其他新增流程给已有物品合并数量后，该物品按“最近添加”排序位于最新添加项顶部；不改变生产日期、BBD、有效期和数量为 0 的恢复语义。
- 范围：库存批次新增/合并响应、库存列表排序字段、兼容旧缓存、后端和前端回归测试及本记录；不新增数据库列，不修改历史库存数据，不改变非新增编辑的业务字段。
- 设计与需求基线：本次用户反馈；`docs/product-requirements.md` PR-030/PR-031；`docs/functional-design-and-feasibility.md` §3.5、§3.6；现有 `inventory_batches.updated_at` 时间戳。
- 预期验证：先补“旧批次合并加量后排序上移且生产日期不变”的后端 API 测试和前端排序测试，再运行后端 Ruff/pytest、前端 lint/test/build 与 `git diff --check`。
- 已完成：库存响应返回 `updated_at`；新增/合并、完整编辑、数量调整和恢复在响应前 flush，确保更新时间已经持久化；物品列表“最近添加/最早添加”及其派生排序优先使用更新时间，旧缓存缺少字段时回退生产日期；生产日期、BBD 和有效期计算不被合并加量覆盖。
- 验证：先运行新增后端和前端测试确认旧实现分别因缺少更新时间字段和仍按生产日期排序而失败；修复后定向测试通过；`uv run ruff check backend`、`uv run pytest`（245 passed，77 条既有依赖/线程警告）、`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（46 个文件、445 项通过）、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未在真实 PWA/Android WebView 中人工确认扫描识别、合并同名物品、列表排序和离线缓存升级；未执行生产发布、数据库备份或 Git 提交。

## 2026-09-04 — 修复周食谱完成按钮状态切换

- 状态：待评审，未发布。
- 目标：点击每周食谱行右侧的完成/取消完成图标后，立即以动画切换图标、完成样式和列表排序，同时向后端发送对应的完成或撤销请求；不再把正常状态切换显示为“该食谱已完成”提示。
- 范围：周食谱工作区的完成状态更新、请求失败回滚、完成后补货/库存刷新、前端回归测试和需求追踪；不改变完成/撤销后端接口、库存扣减规则或已确认页面骨架。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §9.1、§9.4；冻结设计稿 `b2e77ba8-52dd-4722-8e89-accdf9f3569f`（390×844，本地 `docs/ui-assets/png/pwa-weekly-recipes.png`、`docs/ui-assets/html/pwa-weekly-recipes.html`）；新增 `PR-079`、`RG-021`。
- 预期验证：先补前端可复现测试，再运行前端定向测试、lint、test、build、`git diff --check`；保留真实 PWA/Android WebView 点击、动画和网络失败回滚为人工验收项。
- 已完成：完成/取消完成点击后先在本地按目标状态更新食谱行并按完成分组重排，右侧图标和删除线同步切换；完成状态变化使用 420ms 状态动画；请求成功后继续刷新库存和缺货，请求失败只回滚本行并显示错误；服务端重复完成/重复撤销冲突改为重新同步，不显示“该食谱已完成”作为正常提示。新增 `updateRecipeEntryCompletion`、冲突识别和回归断言，未改变后端完成/撤销接口。
- 验证：食谱定向测试及 `App.test.ts` 共 198 项通过；前端全量测试 46 个文件、444 项通过；`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 通过。
- 未验证：未在真实 PWA/Android WebView 的 390×844、320px、430px 视口人工确认完成/撤销动画、排序移动和断网回滚；未执行发布或 Git 提交。

## 2026-09-04 — 复查周食谱完成按钮重复请求导致 400

- 状态：待评审，未发布。
- 现象：本地点击完成后浏览器出现 HTTP 400，页面没有及时显示完成态，下拉刷新后服务端状态已是完成；需重点排查同一次点击或快速点击造成的重复完成请求，以及成功后的后续刷新失败是否覆盖本地状态。
- 当前证据：后端仅在食谱已经完成时返回“该食谱已完成”；前端完成按钮的防重依赖异步 React 状态 `completingEntryId`，同一事件循环内的重复点击仍可能使用旧渲染闭包发送第二个 `/complete`。
- 预期验证：补同步请求闸门测试，确认同一食谱只发送一次完成/撤销请求；运行前端定向测试、lint、test、build 和 `git diff --check`，再保留真实浏览器网络面板与下拉刷新人工复核。
- 根因结论：完成状态更新本身已改为乐观提交，但异步 React 状态不能阻止同一渲染窗口内的重复事件；第一次请求已提交后，第二个旧状态请求会收到 HTTP 400“该食谱已完成”，从而造成用户看到服务端已完成而页面反馈异常。
- 已完成：新增 `RecipeCompletionRequestGate`，在 `complete()` 发请求前同步互斥同一完成/撤销流程，晚到的重复点击不再发请求；保留状态冲突静默同步和失败回滚逻辑。
- 验证：定向测试 3 个文件、200 项通过；前端全量测试标准并行运行首次出现 1 个既有 `pwaCache.test.ts` 时序失败，单独重跑 9 项通过；使用 `--no-file-parallelism --maxWorkers=1` 全量 47 个文件、446 项通过；`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 通过。
- 后续实测修正：上述闸门解决了同步重复点击，但不能解释“请求 200 后页面仍旧”的现象；真实浏览器进一步确认旧的周食谱页面缓存会覆盖乐观状态，因此补充缓存同步修复，详见下一条记录。
- 未验证：未在 390×844、320px、430px 视口人工确认动画/排序、下拉刷新和断网回滚；未执行发布或 Git 提交。

## 2026-09-04 — 实测确认完成状态被旧缓存覆盖

- 状态：待评审，未发布。
- 目标：修复真实浏览器中完成/取消完成请求成功后页面仍显示旧状态的问题，并让已移动的食谱行在后端返回前持续显示图标加载动画。
- 范围：周食谱完成状态的本地状态与页面缓存同步、图标请求中状态、请求结束时机、对应回归测试和真实浏览器验证；不改变后端完成/撤销接口及库存业务规则。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §9.1、§9.4；冻结设计稿 `b2e77ba8-52dd-4728-8e89-accdf9f3569f` 及本地周食谱资产。
- 现象与证据：在 `http://127.0.0.1:7001` 真实点击“完成小炒肉”后，POST `/complete` 返回 200，随后 recipes GET 也返回 `completed: true`，但 DOM 仍为 `完成小炒肉`、本地 `fb-page-cache...recipes:2026-08-31` 仍为 `completed: false`；再次点击产生 POST 400 `'该食谱已完成'`。点击“取消完成”同样出现 POST 200 后 DOM/缓存不变。
- 预期验证：补缓存同步和图标请求中状态断言；运行前端定向测试、lint、全量 test、build 和 `git diff --check`；用 Playwright 验证行移动后持续转圈、后端返回后停止、失败回滚和无正常状态提示。
- 根因结论：`complete()` 只更新 React 状态，完成后的并行 `load(true)` 会先读取旧周食谱缓存；当刷新请求提交被请求代次/页面刷新保护丢弃时，旧缓存就会把页面状态覆盖回去。此前的防重闸门仍保留，用于阻止同步双击产生重复 POST。
- 已完成：乐观切换时同步写入当前周食谱缓存，完成/取消完成的页面状态、图标、排序和缓存保持一致；请求期间在已移动的图标上叠加持续旋转的 spinner，后端响应后立即停止并恢复按钮可操作；普通失败回滚原状态和排序；不再显示“该食谱已完成”作为正常提示。
- 验证：定向测试 3 个文件、200 项通过；串行全量测试 47 个文件、446 项通过；`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 通过。Playwright 延迟后端 2 秒时确认食谱先移动、spinner 持续显示且按钮禁用，响应返回后 spinner 消失；模拟 500 失败时确认恢复原状态、排序和按钮可用，并显示错误；完成/取消完成各返回 POST 200，同步双击只产生 1 个 `/complete` POST，页面无旧提示。截图：`output/playwright/recipe-completion-fixed.png`。
- 未验证：未在 390×844、320px、430px 视口分别人工确认动画细节、真实断网和下拉刷新；未执行发布或 Git 提交。

## 2026-09-04 — 排查 Android 偶发重新登录并建立现场诊断闭环

- 状态：待评审，自动化验证通过，未发布。
- 目标：找出 Android 已登录用户偶发进入“登录或注册”页的可证实原因；任何自动故障路径都不得清除本地 token 或跳到登录页，必须保留缓存页面、说明原因并允许提交脱敏现场诊断，只有用户明确同意后才可清除并重新登录。
- 范围：Capacitor Owner 会话读取/刷新状态机、Android 安全存储与备份边界、未登录页认证故障提示、后端诊断接收与认证日志、自动化测试和移动部署文档；不改变 SSO 身份源、主动退出语义、PWA Cookie 会话或用户业务数据。
- 现有证据：移动 refresh token 在服务端不过期且可重复刷新；前端当前把 refresh 网络异常折叠为 `null`，随后复用原始 401 并进入未登录页；安全存储缺失/格式损坏和服务端拒绝也没有稳定原因码或可提交诊断编号；Android 当前允许备份加密 SharedPreferences，但 Keystore 密钥不会随应用备份可靠迁移。
- 设计与需求基线：本次用户反馈、`PR-078`/`RG-020`、`docs/mobile-deployment-design.md` P13.3、`docs/ui-design-specification.md` §8.2；未登录页沿用现有冻结设计，仅增加共享通知式故障说明和诊断操作，不改变页面骨架。
- 预期验证：先补可复现“access token 401 + refresh 网络失败不得转成退出”和安全存储异常/服务端拒绝/诊断提交测试，再运行后端 Ruff/pytest、前端 lint/test/build、Android 单元或构建检查、移动权限检查和 `git diff --check`；真实 Android 的断网、撤销、备份恢复与杀进程场景保留为人工验收项。
- 根因结论：已确认旧前端把 refresh 的网络异常、超时以外异常和服务端拒绝统一折叠成 `null`，随后继续处理原始 access token 401 并把 App 切到“登录或注册”；JSON 损坏会直接调用 `clearMobileSession()`；Android 自动刷新写入遇到可恢复 Keystore 错误时，原生插件还会自动执行 `resetStorage()`。这些路径都绕过了用户授权。另有风险是 Android 允许系统备份加密 SharedPreferences，但 Keystore 密钥无法随备份可靠恢复，可能形成无法解密的密文；此项是高可信机制风险，尚无本次用户设备现场证据证明它就是已发生原因。
- 已完成：refresh 断网/超时/服务不可用保留 token 并返回可恢复错误；安全存储缺失、JSON/结构损坏、原生读写失败和服务端拒绝均保留 token 与缓存页面，弹出全局原因说明。服务端区分 `mobile_session_revoked` 与 `mobile_session_not_found`，拒绝日志和客户端共用同一 `auth-*` 诊断编号；用户可提交仅含白名单元数据的错误信息。弹窗提供“提交错误信息”“稍后再试”和“重新登录”，只有最后一项及原有主动退出可清理 token。设备配对 token 的自动 401 清理也已移除。Android 安全存储已排除云备份/设备迁移，原生密钥重置改为只由用户授权入口调用。
- 验证：先确认新增前端状态机测试在旧实现下 3 项失败；修复后 `uv lock --check`、`uv run ruff check backend`、`uv run pytest`（244 passed，77 条既有依赖/线程警告）、认证专项测试（12 passed）、`npm run --prefix frontend lint`、前端全量测试（46 个文件、441 项通过）、`npm run --prefix frontend build`、移动权限检查、Android `testDebugUnitTest`/`assembleDebug`、合并 Manifest 的备份规则核对和 `git diff --check` 均通过。Debug APK 生成于 `frontend/android/app/build/outputs/apk/debug/FridgeBoard-debug.apk`。
- 未验证：未在真实 Android 上人工复现飞行模式跨越 access token 过期、Keystore 失效、系统备份恢复、服务端撤销/记录缺失、诊断提交和用户授权清理流程；未执行正式发布、数据库备份或 Git 提交。

## 2026-09-01 — 统一弹出选择框样式

- 状态：待评审，未发布。
- 目标：让“使用其他主题图标”“所属大类”和“AI 模型”弹出列表框共用同一套标题、关闭按钮、分割线和选项行结构，修复标题下方重复细线、阴影归属错误及关闭按钮布局错位。
- 范围：`OptionPickerField`/主题图标选择弹窗共享组件、弹出列表 CSS、前端回归测试和视觉截图；保留所属大类更换后的编辑保存行为，不改变其他确认类弹窗。
- 设计与需求基线：本轮用户反馈；`docs/ui-design-specification.md`；已确认的“使用其他主题图标”拟物主题弹窗视觉作为统一基线。
- 已完成：新增共享 `OptionPickerDialog`，由“所属大类”“AI 模型”和“使用其他主题图标”统一渲染标题、关闭按钮和选项列表；移除选项区顶部重复细线，拟物主题阴影仅保留在标题下方分割线，并为标题区增加底部留白避免关闭按钮与分割线重叠；选择类弹窗关闭按钮已定位到标题上方右侧，并与选项行保持一致的右侧留白。
- 验证：定向测试 3 个文件、222 个测试通过；前端全量测试 44 个文件、432 个测试通过；`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 通过；真实本地 PWA 截图 `output/playwright/parent-picker-close-aligned.png`、`output/playwright/ai-model-picker-fixed.png`、`output/playwright/theme-icon-picker-fixed.png` 已检查。
- 未验证：未在真实 Android WebView 或 PWA 安装态设备上复核。

## 2026-09-01 — 修复弹出列表标题下方分割线阴影

- 状态：待评审。
- 目标：移除“使用其他主题图标”“所属大类”等弹出列表标题容器的外框阴影，仅让标题下方的分割线带阴影。
- 范围：拟物主题应用内选项弹窗 CSS、样式回归断言和视觉截图；不改变选项行、选择逻辑和保存行为。
- 已完成：标题容器改为无边框、无阴影，由底部 `::after` 分割线承载阴影；选项按钮保持 `box-shadow: none`。
- 验证：真实本地 PWA 截图 `output/playwright/subcategory-parent-picker.png`、`output/playwright/theme-icon-picker.png` 已检查；定向测试 3 个文件、227 个测试通过；`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 通过。
- 未验证：未在真实 Android WebView 或 PWA 安装态设备上复核。

## 2026-09-01 — 发布当前 0.2.0 到服务器与 Android APK

- 状态：完成。
- 目标：将当前 `main` 工作区中已完成并待发布的后端分类/图标完整性修复、前端周食谱与触摸热区修复发布到生产服务器，并补发同版本正式签名 Android APK。
- 范围：当前工作区全部项目改动、生产容器/PWA、数据库备份、健康检查、同域 Android 更新元数据和 GitHub Release APK；产品版本保持 `0.2.0`，Android `versionCode` 从 `1700000015` 递增到 `1700000016`；不提交密钥、生产数据或运行时日志。
- 设计与发布基线：`scripts/deploy-image.sh`、`scripts/mobile-release.sh`、`.github/workflows/android-release.yml`、`docs/releases/v0.2.0.md` 及本记录中各项功能的设计/需求基线。
- 预期验证：`uv lock --check`、后端 Ruff/pytest、前端 lint/test/build、Android 权限检查、Docker 构建、发布脚本与 workflow 校验、服务器备份/容器健康/公网健康检查、同域更新元数据、GitHub Actions APK 签名/元数据/digest 和 `git diff --check`。
- 发布参数：提交 `3ad364c0a289ef1148b0feb1fd66a0121924a4ad`，产品版本 `0.2.0`，服务器与 APK 共用 release `260901011147`，Android `versionCode=1700000016`。
- 已完成：服务器发布到 `root@107.174.152.245:/opt/fridgeboard`；数据库备份为 `/data/fridgeboard.db.backup-20260831-171202`，大小 `1523712` 字节、权限 `600`、属主 `appuser:appuser`；容器为 `running/healthy`、重启 `0`，镜像 ID 为 `sha256:3cf8d9da567800fac6f2105a983ae28990c619181bff52fd86eb331ea5f7069b`。GitHub Actions run `33418351521` 成功并更新 [v0.2.0 Release](https://github.com/flywhc/FridgeBoard/releases/tag/v0.2.0)。
- 验证：远端 Alembic 为 `20260831_33 (head)`，SQLite `integrity_check=ok`、外键违规为 0；公网 `/healthz` 返回 `{"status":"ok"}`；同域更新接口返回版本 `0.2.0`、release `260901011147`、build `1700000016`、APK 大小 `6801548` 字节和 SHA-256 `61f90c83b111f89b6a6e677059345865fcd3f0b29a43bad03c33913a228d1aa`。Release 仅保留 `FridgeBoard-0.2.0-android-1700000016.apk`，下载文件大小和 SHA-256 与接口一致；workflow 已通过正式签名、包元数据和 digest 校验；线上前端资源包含 release `260901011147`。
- 发布前验证：`uv lock --check`、`uv run ruff check backend`、`uv run pytest`（243 passed，76 条既有依赖/运行时警告）、`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（44 个文件、432 个测试通过）、`npm run --prefix frontend build`、`npm run --prefix frontend check:mobile-permissions`、`docker build --tag fridgeboard:local .`、发布脚本语法/dry-run 和 `git diff --check` 均通过。
- 未验证：未在真实 Android 设备安装本次 APK；未执行本次发布后的真实 PWA/Android WebView 人工流程验收。传输阶段的 macOS 扩展属性 tar warning 未影响发布、构建或健康检查。

## 2026-09-01 — 调整选择分类编辑角标触摸热区

- 状态：待评审，未发布。
- 目标：扩大自定义小类右上角“编辑小类”入口的可点击区域，降低移动端误触和难点击问题，同时避免遮挡小分类主图标的有效点击区域。
- 范围：`frontend/src/styles.css` 编辑角标热区与视觉角标尺寸、对应前端样式回归测试；不改变分类选择事件、编辑权限和用户图片资源。
- 设计与需求基线：本次用户反馈；`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §8、§17.1；`docs/final-ui-designs.md` 与 `docs/ui-assets/manifest.json` 中“小类图库”设计稿 `284a5039-9042-484e-b683-b8504875a7e4`（390×844）。预期热区约 `32×32px`，可见角标约 `20×20px`，并通过右上外移减少对 `56×56px` 主图标的覆盖。
- 已完成：编辑按钮热区调整为 `32×32px`，可见圆形保持约 `20×20px`，并向分类格子右上方外移以减少对主图标的覆盖；同步更新前端样式回归断言。未改变分类选择事件、编辑权限和用户图片资源。
- 验证：`npm run test -- --run src/App.test.ts` 通过（189 passed）；前端全量 `npm run test -- --run` 通过（44 个测试文件、432 个测试通过）；`npm run lint`、`npm run build` 和 `git diff --check` 通过。
- 未验证：未在真实 PWA/Android WebView 的 390×844、320px、430px 视口人工点击确认；未发布。

## 2026-09-01 — 修复分类删除草稿外键错误并统一空图标约束

- 状态：完成，未发布。
- 目标：修复存在活动图标草稿时删除自定义小类返回 500 的问题，并确保 `create_database_schema()` 初始化的新数据库也安装自定义小类空图标保护。
- 范围：分类删除服务、图标草稿清理、SQLite schema guard 复用、后端回归测试和本记录；不修改生产数据、不执行发布。
- 设计与需求基线：本次代码审查确认的两个缺陷；`food_categories` 与 `icon_drafts` 外键关系；现有 `20260831_33` 图标约束迁移；预期先补失败用例，再运行后端全量测试、Ruff、迁移检查和 `git diff --check`。
- 预期验证：活动草稿删除成功且草稿/临时变体被清理；fresh schema 直接写入无图标自定义小类被数据库拒绝；Alembic 迁移路径和现有分类、图标流程回归通过。
- 已完成：删除分类前在同一事务内显式删除关联 `IconDraft`，由数据库级联清理主题变体，并在提交后清理草稿临时目录；抽出共享 SQLite guard DDL，Alembic 与 `create_database_schema()` 共用且支持重复初始化；历史空图标修复测试改为从 `20260830_32` 旧 schema 造数，避免绕过新约束。
- 验证：活动草稿删除、Alembic guard、fresh schema guard 定向测试 3 个通过；`uv run ruff check backend`、`uv lock --check`、`git diff --check` 通过；`uv run pytest` 通过（243 passed，76 条既有依赖/运行时警告）。
- 未验证：未发布；未修改生产数据库；未运行前端检查（本次仅修改后端删除事务、数据库初始化和后端测试）。

## 2026-08-31 — 防止自定义小类无图标并保留存量修复入口

- 状态：待评审，未发布；不自动覆盖生产中两个待用户选择图标的存量记录。
- 目标：后端拒绝创建无有效 `icon_key` 的自定义小类，数据库阻止后续无图标写入，覆盖目录清理回归，并保留“生菜”“牛奶”的人工重新绑定路径。
- 范围：分类请求模型、分类服务、SQLite 迁移触发器、分类/目录回归测试和本进度记录；不改变用户图片，不凭名称猜测生产图标。
- 设计与需求基线：本次根因排查结论、`docs/functional-design-and-feasibility.md` §8、`food_categories` 现有用户级作用域约束及当前空图标编辑修复；预期先补失败用例，再运行后端定向/全量测试、Ruff、迁移检查和 `git diff --check`。
- 已完成：`CustomCategoryRequest.icon_key` 改为必填且不得为空白；路由和 `InventoryService.create_custom_subcategory()` 增加服务层防守校验；新增 `20260831_33` SQLite 插入/更新触发器，阻止后续自定义小类保存空图标，同时允许历史异常行通过编辑流程修复；需求与回归矩阵已同步。
- 验证：定向 3 个测试通过；`uv run ruff check backend` 通过；`uv run pytest` 通过（241 passed，76 条既有依赖弃用/线程警告）；迁移测试确认历史空图标行可保留读取、后续非法插入和清空更新均被拒绝；`git diff --check` 通过。
- 未验证：未发布；未修改生产数据库；未在真实 PWA/Android WebView 操作；未自动为生产“生菜”“牛奶”选择图标。

## 2026-08-31 — 排查服务器小类缺少图标的根因

- 状态：完成，待评审；未修改应用代码或生产数据。
- 目标：解释服务器上“生菜”“牛奶”小类存在但 `icon_key` 为空的形成路径，核对是否存在非原子保存、事务边界或并发覆盖，并判断近期改动是否已修复根因。
- 范围：小类创建/编辑、逻辑图标创建与绑定、数据库事务、相关迁移和提交历史；只读检查服务器日志与生产数据库，不覆盖线上数据。
- 设计与需求基线：本次用户反馈、`docs/functional-design-and-feasibility.md` §8、既有小类图标编辑流程及上一条生产只读排查记录；预期输出为带文件/行号和日志证据的现象—根因—修复状态结论，必要时再补最小复现测试或代码修复。
- 预期验证：代码路径与 Git 历史核对、服务器日志/数据库只读核对、现有分类/图标事务测试；若实施修复，再补对应失败用例和质量门禁。
- 结论：根因不是“分类名和 `icon_key` 分两次保存且缺少事务”。旧版 `ensure_builtin_catalog()` 的清理查询在 `FoodCategory.name.in_(removed_names)` 分支漏加 `FoodCategory.is_custom.is_(False)`；而目录清单把“生菜”“牛奶”列在 `removed_subcategory_names` 中。因此应用启动或创建分类时执行目录同步，会把同名用户自定义小类误判为过时内置小类，先执行 `subcategory.icon_key = None`，随后在没有库存/食谱引用时还会删除分类，并清理不再被引用的自定义图标资产。该逻辑位于事务调用链内，错误结果会作为一个完整事务提交，不是中途提交造成的半条记录。
- 服务器证据：只读查询显示当前用户 `2` 仅有“牛奶”和“生菜”两条自定义小类的 `icon_key` 为空，`PRAGMA integrity_check` 为 `ok`，不存在非空但指向缺失资产的键。备份 `/data/fridgeboard.db.backup-20260829-203459` 中两条记录仍分别绑定 `custom-a3ccd23...`、`custom-35976173...`；备份 `/data/fridgeboard.db.backup-20260830-142702` 中“牛奶”已为空，“生菜”出现旧记录为空和新记录绑定 `custom-eafc1966...`；备份 `/data/fridgeboard.db.backup-20260830-172349` 中最终两条记录均为空，三个相关自定义资产均已不存在。
- 日志证据：8 月 29 日有一次旧版直连 `POST /api/owner/refrigerators/4a98408cecd2485ea9a472f205dfcb8d/categories` 返回 201，但目标两条记录随后在草稿确认流程中曾正常绑定图标；8 月 30 日的日志显示新版本启动后仍有图标草稿确认成功，数据库备份随后出现上述清理结果。日志只记录请求路径和状态，不记录请求体，无法仅凭日志还原具体名称；但旧版清理代码、应用启动事务边界和备份时间线足以定位清空动作的业务原因。
- 修复状态：提交 `b69f69d` 已在 `item_catalog.py` 的清理条件补上 `FoodCategory.is_custom.is_(False)`，并同步修正自定义名称在最近小类筛选中的处理；该提交是在生产数据已经被旧逻辑清理后才部署，不能恢复已被清空的 `icon_key`。当前工作区另有未发布的空图标编辑修复，可让用户重新绑定图标，但直接创建接口仍应进一步收紧为后端强制要求有效 `icon_key`，并增加回归测试和数据完整性约束。
- 验证：已核对当前生产容器 `/data/logs/fridgeboard.2026-08-28.log` 至 `/data/logs/fridgeboard.log`、当前数据库及 4 份历史备份，检查 `item_catalog.py`、分类创建/编辑/图标草稿事务和 `20260830_32` 迁移，并比对提交历史；全部为只读检查。未运行全量测试，因为本次未修改应用代码。
- 未验证：日志没有请求体和数据库审计字段，无法确定当时首次触发目录同步的具体 HTTP 请求或用户操作；未执行生产数据修复。建议先在发布后备份两个小类，再由用户在编辑页重新选择图标，或另行设计带审计的修复迁移。

## 2026-08-31 — 明确小类图标引用与逻辑绑定修复

- 状态：待评审，自动化验证通过；未发布。
- 目标：排查远程服务器“生菜”自定义小类图标无法删除/修改的真实引用，接口错误必须逐项列出引用它的橱柜位置、食谱和食谱物品；同时把“小类尚未绑定逻辑图标”改为说明具体缺失关系和可执行修正方式的用户文案。
- 范围：图标/小类删除与编辑校验、引用查询及响应结构、前端错误展示、后端/前端回归测试和相关功能文档；不修改线上数据、不修改用户图片资源、不执行发布。
- 设计与需求基线：本次用户反馈、现有用户级分类与图标数据模型、`docs/ui-design-specification.md` 共享错误反馈约束及既有小类图标编辑流程；预期先以本地日志和代码确认根因，再补失败用例，运行分类/图标定向测试及对应质量门禁。
- 线上排查：只读检查生产 `fridgeboard-app` 日志和 `/data/fridgeboard.db`。用户 `2` 的“生菜”自定义小类 ID 为 `7db79c4b65a54bf8bb38280af3bad5dc`，所属大类为“水果蔬菜”，`icon_key` 为 `NULL`，不存在对应逻辑图标资产；无库存和购物清单引用，有 7 条过去周次食谱食材引用，分别为“冰箱”中 `2026-07-20 星期三《煎饺》`、`2026-08-10 星期三《三鲜馄饨》`、`2026-08-10 星期五《黑椒意面》`、`2026-08-17 星期三《肉夹馍》`、`2026-08-17 星期四《黑椒牛仔骨》`、`2026-08-17 星期五《火鸡面》`、`2026-08-24 星期五《青酱意面》`，每条食材均为“生菜”。全库另有用户 `2` 的“牛奶”小类也为 `icon_key = NULL`；未发现 `icon_key` 指向不存在资产的分类。日志中的删除请求因旧实现只返回存在性提示而无法定位；图标保存请求进入 `copy_on_write()`，因 `icon_key` 为空触发了“小类尚未绑定逻辑图标”。
- 已完成：删除校验只检查当前周及未来食谱、库存和购物清单；历史食谱不参与阻断，删除分类时会在同一事务内清空历史食材的可空小类绑定。阻断响应现在返回每个橱柜物品的冰箱、可读位置、物品名和数量，以及每个当前/未来食谱引用的冰箱、周次、星期、菜名、具体食材和数量，同时列出购物清单引用。编辑时若分类缺少逻辑图标，或逻辑图标资产已丢失，则在用户选中新主题图标后创建并绑定新的用户级逻辑图标集；编辑模式未选图标时“识别此类物品”按钮可点击，会立即提示具体原因并留在编辑页。多行错误在编辑页保持换行显示。
- 验证：先补失败用例并确认旧实现不能列出引用、空 `icon_key` 编辑会失败、历史食谱会错误阻断；分类/图标及购物引用定向测试 3 个通过；`uv run pytest` 239 passed（73 条既有依赖弃用警告）、`uv run ruff check backend`、`npm run --prefix frontend test -- --run`（44 个文件、432 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`uv lock --check` 和 `git diff --check` 均通过。
- 未验证：未发布或修改生产数据库；未在真实 PWA/Android WebView 中人工确认长引用清单滚动、历史食谱删除和空图标修复后的真实操作。
- 复核修正：删除范围已排除食谱历史；未选图标的编辑识别流程已改为前端即时提示；线上两个空图标小类仍保留原数据，等待用户在编辑页选择图标后修复，不做未经授权的数据覆盖。

## 2026-08-31 — 周食谱中间区域平扫切换周次

- 状态：待评审。
- 目标：在每周食谱页面的中间内容区域增加平扫切换；向右平扫等同点击“下周”，向左平扫等同点击“本周”。标题栏和底部导航不响应该手势。
- 范围：`frontend/src/RecipeWorkspace.tsx`、周次平扫映射与前端回归测试、产品需求/回归文档；不改变食谱 API、缓存和页面视觉层级。
- 设计与需求基线：`docs/ui-design-specification.md`；`docs/functional-design-and-feasibility.md` §9；`docs/final-ui-designs.md` 与 `docs/ui-assets/manifest.json` 中 `pwa-weekly-recipes` / `b2e77ba8-52dd-4722-8e89-accdf9f3569f`（390×844）；新增 `PR-077`、`RG-019`。
- 已完成：新增 `getRecipeWeekOffsetForSwipe` 明确表达右扫选下周、左扫选本周；每周食谱通过 `PageShell` body 接入既有横扫 handlers，标题栏和底部导航不挂载手势；`PullToRefresh` 合并横扫回调，保留下拉刷新。
- 验证：定向测试 190 个通过；前端全量 `npm run --prefix frontend test -- --run`（44 个测试文件、431 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 均通过；构建产物无新增 chunk warning。
- 未验证：未在真实 PWA/Android WebView 及 390×844、320px、430px 视口执行人工平扫、纵向滚动、标题栏和底部导航触摸验收；未执行发布。

## 2026-09-01 — 调整周食谱平扫为双向切换

- 状态：待评审。
- 目标：修改 PR-077/RG-019，使周食谱中间区域向左或向右平扫都在本周和下周之间切换。
- 范围：周次平扫映射函数、食谱工作区调用和前端回归测试；不改变标题栏/底部导航边界、下拉刷新、纵向滚动、食谱 API 或缓存。
- 设计与需求基线：已确认周食谱设计稿 `b2e77ba8-52dd-4722-8e89-accdf9f3569f`（390×844）及 `docs/ui-design-specification.md`；本轮用户补充需求。
- 已完成：将周次映射改为 `toggleRecipeWeekOffset`，无论横扫方向都在本周和下周之间切换；保留中间 body 手势边界、标题栏/底部导航排除和下拉刷新合并逻辑。
- 验证：双向切换定向测试 190 个通过；前端全量 `npm run --prefix frontend test -- --run`（44 个测试文件、432 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未在真实 PWA/Android WebView 及 390×844、320px、430px 视口执行人工平扫和纵向滚动验收；未执行发布。

## 2026-08-31 — 再次发布 FridgeBoard 0.2.0 后端与 Android APK

- 状态：完成。
- 目标：将 `main` 上次 `v0.2.0` 发布后的缓存与食谱手势改动再次部署到生产服务器，并补发同版本正式签名 Android APK。
- 范围：当前 `main`、生产容器/PWA、数据库备份、健康检查、同域 Android 更新元数据和 GitHub Release APK；产品版本保持 `0.2.0`，不提交密钥、生产数据或运行时日志。
- 设计与发布基线：提交 `839140b`、`c2d6ea4`，`scripts/deploy-image.sh`、`scripts/mobile-release.sh`、`.github/workflows/android-release.yml`、`docs/releases/v0.2.0.md`；后端与 APK 使用同一提交、release 和版本号，Android `versionCode` 从 `1700000014` 递增。
- 预期验证：后端 Ruff/pytest、前端 lint/test/build、Android 权限检查、Docker 构建、发布脚本与 workflow、服务器备份/容器健康/公网健康检查、同域更新元数据、GitHub Actions APK 签名/元数据/digest 和 `git diff --check`。
- 发布参数：release `260831135730`，Android `versionCode=1700000015`；服务器和 APK 均使用本记录提交后的 `main`。
- 发布前验证：`uv lock --check`、`uv run ruff check backend`、`uv run pytest`（236 passed）、`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（44 个文件、431 个测试通过）、`npm run --prefix frontend build`、`npm run --prefix frontend check:mobile-permissions`、`docker build --tag fridgeboard:local .`、发布脚本语法/dry-run 和 `git diff --check` 均通过。
- 已完成：提交 `51fd0af541cef023b7f237d9aabd32b4f242e7e0` 已部署到生产服务器；镜像摘要为 `sha256:b1575805360c2800f3334f3316a5d72c9b488dbf74d5fcfe02a5ce6aeead9285`，数据库备份为 `/data/fridgeboard.db.backup-20260831-135826`；GitHub Actions run `33400011355` 成功并更新 `v0.2.0` Release。
- 验证：备份 `1,519,616` 字节、权限 `600`、属主 `appuser:appuser`，容器 `running/healthy`、重启 `0`，公网 `/healthz` 返回 `{"status":"ok"}`；同域更新接口返回版本 `0.2.0`、release `260831135730`、build `1700000015` 和 APK 摘要。Release 现仅保留 `FridgeBoard-0.2.0-android-1700000015.apk`，大小 `6801448` 字节，SHA-256/digest 为 `7fe9d90662a9542bb2043cd55505657d5ad39e0651fb8ceed469d8ec39000554`；包内为 `com.fridgeboard.app`、`versionName=0.2.0`、`versionCode=1700000015`。
- 未验证：未在第二台真实 Android 设备安装本次 APK；未执行本次补发后的真实 PWA/Android WebView 人工流程验收。Actions 有既有 Node.js 20/action 弃用提示，未影响本次成功发布。

## 2026-08-31 — 发布 FridgeBoard 0.2.0 到服务器与 Android APK

- 状态：完成。
- 目标：将当前 `main` 的已完成改动发布到生产服务器，并生成正式签名 Android APK；按用户要求将产品小版本号从 `0.1.9` 升级为 `0.2.0`。
- 范围：产品版本、Android `versionCode`、服务器容器/PWA、数据库备份、健康检查、GitHub Release APK 和发布文档；不提交密钥、生产数据或运行时日志。
- 设计与发布基线：`scripts/deploy-image.sh`、`scripts/mobile-release.sh`、`.github/workflows/android-release.yml`、`docs/mobile-deployment-design.md`、`docs/releases/v0.1.9.md`；服务器与 APK 使用同一 Git 提交和 release 标识。
- 预期验证：`uv lock --check`、后端 Ruff/pytest、前端 lint/test/build、Android 权限检查、Docker 构建、发布脚本与 workflow 契约、服务器备份/容器健康/公网健康检查、GitHub Actions APK 签名/元数据/digest 和 `git diff --check`。
- 已完成：版本升级为 `0.2.0`，提交 `927c4bce61426f8d8b7b978a458f701b2f95130e` 已推送 `origin/main` 和 tag `v0.2.0`；服务器发布 release 为 `260831185551`，镜像摘要为 `sha256:3fe7552129c541077b884335f3480187c518d3c2c624a4b5b8f582a33f979b0a`，数据库备份为 `/data/fridgeboard.db.backup-20260831-105632`。
- 验证：服务器迁移为 `20260830_32 (head)`，备份 `1,519,616` 字节、权限 `600`、属主 `appuser:appuser`，容器 `running/healthy`、重启 `0`，公网 `/healthz` 返回 `{"status":"ok"}`；同域更新接口返回版本 `0.2.0`、release `260831185551`、build `1700000014` 和 APK 摘要。GitHub Actions run `33384834652` 成功，Release [v0.2.0](releases/v0.2.0.md) 已发布 APK `FridgeBoard-0.2.0-android-1700000014.apk`，大小 `6803113` 字节，SHA-256/digest 为 `9d303f01ec0a1268395fad841c56baac18cde3bdf8bcf209454703bb2da282a1`；包内为 `com.fridgeboard.app`、`versionName=0.2.0`、`versionCode=1700000014`。`uv lock --check`、后端 Ruff/pytest（236 passed）、前端 lint/test（424 passed）/build、移动端权限检查、Docker 构建、发布脚本语法、`git diff --check` 均通过。
- 未验证：未在第二台真实 Android 设备安装本次 APK；未执行本次发布后的真实 PWA/Android WebView 人工流程验收。Actions 有既有 Node.js 20/action 弃用提示，未影响本次成功发布。

## 2026-08-31 — 修复构建主 chunk 体积 warning

- 状态：完成，未提交或发布。
- 现象：前端生产构建生成约 508.50 kB 的主入口 chunk（历史记录约 503.7 kB），Vite 报告存在超过 500 kB 的 chunk warning。
- 目标：在不改变页面行为和用户可见功能的前提下，拆分可延迟加载的重型功能，使生产构建不再产生主 chunk 体积 warning；若仍存在合理的大型独立 chunk，应记录其边界和原因。
- 范围：前端入口依赖图、二维码扫描和其他按需功能的动态导入、构建产物及相关回归测试；不通过单纯提高 warning 阈值掩盖体积问题，不改变用户图片资源。
- 设计/需求基线：现有 `frontend/vite.config.ts`、`frontend/src/main.tsx`、`frontend/src/App.tsx`、扫码流程及项目已验证的前端 lint/test/build 命令；预期验证为相关前端测试、lint、build 和 `git diff --check`。
- 已完成：库存、搜索、移动库存和食谱页面改为 React 懒加载，首页入口不再静态携带这些页面代码；PWA QR reader 改为深路径动态导入；在 Vite 8/Rolldown 构建配置中为 ZXing 增加 300 kB 分组上限，使其大型依赖拆为多个独立异步 chunk，不提高 warning 阈值。生产构建主入口由 508.50 kB 降至 380.71 kB，最大 ZXing chunk 为 98.56 kB，未再输出 chunk warning。
- 验证：`npm run --prefix frontend test -- --run`（42 个文件、419 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build` 和 `git diff --check` 均通过。
- 未验证：未在真实 PWA/Android WebView 中人工确认首次加载占位和扫码首次加载体验；未执行 Docker 镜像构建、正式发布或生产数据操作。

## 2026-08-31 — 页面缓存与静默后台刷新优化

- 状态：待评审；最新版实机复现的食谱首次导航整页加载提示和非首页食材图标旋转占位已按真实路径修复，前端质量门禁通过。
- 现象：已有本地缓存的页面仍会因自动请求显示顶部刷新动画；数据刷新或缓存更新后可能重置当前页面并跳回首页；启动、版本更新和首页主动刷新没有形成可控的全页面静默预取链路。
- 目标：缓存可用时直接展示且不显示自动加载动画；仅主动下拉刷新或无缓存无数据时显示动画。首页缓存缺失、版本更新及首页主动刷新后，在后台依次刷新各页数据，用户进入尚未完成的页面时提升该页优先级；任何刷新都不得改变当前页面。写操作仅按影响范围更新相关缓存，并按“删除不存在则忽略、保存覆盖服务端并发修改、保存目标不存在则提示并放弃”处理冲突。
- 范围：前端页面缓存、启动与版本检测、跨页面静默预取调度、刷新状态和页面栈稳定性、受影响写操作的缓存失效/更新，以及相应自动化测试和功能文档；不改变既有页面视觉设计和用户图片内容。
- 设计/需求基线：本次用户需求、`docs/ui-design-specification.md` 的共享页面壳与刷新状态约束、现有 `pageCache.ts`/页面栈/请求 API 约定；预期先补失败用例，再运行前端定向测试、全量测试、lint、build 和 `git diff --check`。
- 已完成：缓存存在时首页、冰箱列表和食谱/购物页直接进入 `idle`，不再按缓存年龄显示动画或自动请求；跨冰箱搜索先立即展示已有缓存，仅为缺失冰箱读取数据。新增单并发页面刷新队列，首页缓存缺失或 release 变化时依次刷新当前/其他冰箱工作区、当周食谱/购物和冰箱列表，进入等待中的页面会提升优先级并复用同一请求；完整成功后才记录 release。首页下拉只等待当前工作区并停止动画，再强制安排后台全量刷新。认证复核和数据刷新不再无条件重置到首页；仅首次无缓存启动或用户明确导航会替换页面。库存搜索修改、批量删除/移动及用户级分类/图标变更会同步或重建全部受影响缓存；删除缺失资源幂等，布局并发修改按服务端最新 revision 自动覆盖，保存目标缺失时保留页面并提示。
- 文档：新增 `PR-076`、`RG-018` 和功能设计 §2.3，明确缓存写入来源、静默刷新顺序、页面栈不变量及冲突规则。
- 审查发现：后台读取可能覆盖较新的用户写入、账号切换后旧请求可能回写已清缓存、跨冰箱搜索部分失败会隐藏已有缓存，以及批量删除无法区分缺失与无权限；修复范围因此扩展到前端刷新代次/取消、缓存 mutation version、部分成功展示和后端幂等删除权限契约。
- 审查修复完成：新增统一 `PageRefreshGuard`，后台工作区、食谱、购物、搜索和冰箱列表读取均绑定账号代次、`AbortController` 与缓存 mutation version；退出、401 和切换账号会中止受控请求、废弃旧队列及在途映射，并阻止旧响应写缓存或 release。用户保存、删除、移动、分类和列表修改会提升对应 mutation version，早于写入启动的后台读取无法覆盖新状态。跨冰箱搜索改为 `Promise.allSettled`，部分失败时保留缓存/成功结果并显示警告。批量删除 API 对真正缺失 ID 幂等，对其他账号现存批次返回 403，前端移除原先吞掉权限错误的递归重试。
- 审查修复验证：定向前端守卫/页面测试 179 个通过，定向后端库存 API 14 个通过；`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（40 个文件、410 个测试通过）、`npm run --prefix frontend build`、`uv run ruff check backend`、`uv run pytest`（236 个测试通过，73 条既有依赖弃用警告）和 `git diff --check` 均通过。生产构建成功，仅有主 chunk 约 503.7 kB 的体积 warning。
- 审查修复未验证：尚未在真实 PWA/Android WebView 中人工制造慢请求后切换账号、保存与后台刷新交错、部分冰箱离线和跨账号删除；未执行正式发布。
- 第二轮审查：确认冰箱概览降级请求可能在数据不完整时仍记录完整 release；用户写请求尚未全部绑定账号代次；本周/下周请求可能晚到覆盖；搜索单项保存失败会隐藏已有结果且部分失败警告不会在成功后清除。按用户要求由多个 `gpt-5.6-luna` high 子代理并行修复，主代理完成后再独立审核与全量验证。
- 第二轮修复：后台完整预取对冰箱概览启用严格模式，任一布局、库存或最近删除请求失败均不记录完整 release，普通列表仍可降级展示；App 用户写入、异步导航、设置读取、绑定与轮询统一绑定账号 operation scope 和取消信号；食谱本周/下周及冰箱切换使用请求序号与目标周双重校验，旧响应不能覆盖当前周。搜索保存失败只保留行级错误或非阻塞缺失提示，完整成功会清理旧警告。
- 主代理复审：补齐搜索页数量保存的 operation scope，账号切换会取消旧保存并阻止其更新状态、缓存和父级工作区；搜索页改为用已有冰箱缓存同步初始化首帧，避免先固定渲染 `loading` 再由 effect 切换造成顶部动画闪烁。复核后台队列、release 标记、页面优先级、写入 mutation version、删除幂等和刷新导航路径后未发现新的阻塞问题。
- 最终验证：定向前端测试 4 个文件、188 个用例通过；`npm run --prefix frontend test`（42 个文件、419 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`uv run ruff check backend`、`uv run pytest`（236 个测试通过，73 条既有依赖弃用警告）、`uv lock --check` 和 `git diff --check` 均通过。生产构建仅有既有的单 chunk 超过 500 kB warning。
- 最终未验证：尚未在真实 PWA/Android WebView 中人工制造慢请求、切换账号、跨周快速切换、部分冰箱离线及保存/删除与后台刷新交错；未执行 Docker 镜像构建、正式发布或生产数据操作。
- 第三轮审查：确认食谱保存、完成、导入、复制、删除、自定义购物项和后台分类回写没有统一绑定账号 operation scope 与取消信号；食谱手动刷新会绕过同 key 后台任务，二者可用相同 mutation version 并行写缓存。关于“替换队列会令 Promise 永不结束”的表述不完全成立，旧队列仍被任务 Promise 持有且会在运行项结束后继续结算，但缺少显式取消会让 pending 的结束依赖运行项及时响应 abort。修复范围为食谱写请求守卫、手动刷新抢占提交权、队列显式取消及对应回归测试；预期重跑前端全量测试、lint、build 和 `git diff --check`。
- 第三轮修复：食谱保存、完成/撤销、导入、历史复制、删除、自定义购物项及后台分类识别回写统一创建账号 operation scope，全部网络请求复用其取消信号，并在状态、缓存、导航和后续写入前检查提交资格。手动食谱刷新先提升目标 recipe cache 的 mutation version；旧后台任务失去提交权时以 `AbortError` 结束，使全量预取不记录错误的完整 release。`PageRefreshQueue.cancel()` 会立即拒绝运行项和全部 pending Promise、清空等待项并禁止启动后续旧账号任务，认证上下文失效时在替换队列前显式调用。
- 第三轮验证：先新增失败用例并确认旧实现缺少 `cancel()`、operation scope 和手动刷新 mutation 提升；修复后定向测试 4 个文件、194 个用例通过。最终 `npm run --prefix frontend test`（42 个文件、423 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build` 和 `git diff --check` 均通过；当前生产构建已完成代码拆分，最大入口 chunk 约 381.3 kB，无 500 kB chunk warning。
- 第三轮未验证：未在真实 PWA/Android WebView 中以慢请求复现“写入中切换账号”“后台食谱刷新中下拉刷新”和“缺缓存导航时切换账号”；未执行正式发布。
- 第四轮问题记录：本地调试刷新且首页工作区缓存缺失时，`refreshState` 初始为 `loading`，但启动后的当前冰箱任务以 `visible=false` 进入静默刷新；成功和失败分支都只在 `visible=true` 时更新刷新状态，造成首页数据已显示但顶部动画永久停留。修复范围为当前工作区刷新状态结算和前端回归测试，不改变有缓存时的静默刷新规则；预期运行定向测试、前端全量测试、lint、build 和 `git diff --check`。
- 第四轮修复：`refreshWorkspace` 现在为每次调用计算 `reportRefreshState`。用户主动刷新，或当前首页缺少本地工作区缓存时，即使任务来自静默后台队列，也会负责将初始状态从 `loading` 结算为成功后的 `idle` 或失败后的 `error`；当前首页已有缓存且仅因 release 变化执行后台刷新时仍完全静默。
- 第四轮验证：先补失败用例并确认旧实现没有无缓存后台任务的状态结算分支；修复后定向测试 2 个文件、190 个用例通过。最终 `npm run --prefix frontend test`（42 个文件、424 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build` 和 `git diff --check` 均通过；最大入口 chunk 约 381.3 kB，无体积 warning。
- 第四轮未验证：未连接真实登录账号在浏览器中清除首页缓存后人工刷新；未执行正式发布。
- 第五轮问题记录：ADB 连接设备重启验证时发现后台预取仅写入当前周食谱缓存，而食谱页会持久化“本周/下周”选择；用户上次停留在下周时，重启进入食谱页仍会出现“正在加载”。同时确认首页数据刷新状态已结算，但 Capacitor 图标 Blob URL 在进程重启后需异步恢复，期间逐图旋转占位造成整屏加载动画。
- 第五轮修复：启动队列现在为每台可用冰箱依次预取本周和下周食谱。该轮尝试在 Capacitor 启动阶段从 CacheStorage 恢复首页图标，并提前执行库存、搜索、跨冰箱移动和食谱模块的动态 import；第六轮实机逐帧验证证明，首页范围遗漏了缺货食谱图标，提前执行另一份 import 也不能初始化 `React.lazy` 自身状态，因此当时关于首次导航不显示 fallback 的结论不成立。
- 第五轮验证：设备 `28ffa63d` 已完成强制停止、重启、日志和 0.6/2/7 秒截图核对；2 秒截图复现图标旋转占位，7 秒截图确认资源最终加载。先补失败用例，确认旧实现既不能同步取得持久化 Blob URL，也没有原生启动预加载；修复后定向测试 3 个文件、195 个用例通过。最终 `npm run --prefix frontend test`（42 个文件、426 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build` 和 `git diff --check` 均通过；主入口约 382.2 kB，食谱和库存独立 chunk 分别约 29.3 kB、77.2 kB。
- 第五轮未验证：当前设备未重新安装包含本轮改动的 APK，因此未能在安装新包后做最终截图回归；未执行正式发布。
- 第六轮问题记录：设备 `28ffa63d` 安装最新版后，以屏幕录像逐帧确认点击“食谱”后的前两帧显示“正在打开页面…”，随后食谱首帧中不在首页库存的“豇豆干”仍显示旋转环，下一帧才显示图标；购物页在同一个已挂载 `RecipeWorkspace` 内切换，不经过这两个首次初始化分支。根因是 `React.lazy` 即使提前执行过另一份动态 import，首次渲染仍会初始化自身 Promise 并触发 Suspense；图标启动预热又仅遍历 `homeInventory`，遗漏缺货食谱等页面使用的分类图标。
- 第六轮目标：将食谱/购物共享工作区改为主导航静态模块，完全移除该页面的 Suspense fallback；启动时从持久缓存恢复当前冰箱全部当前主题图标，使首页、食谱和购物的缓存内容首帧使用同一同步图标路径。先补回归用例，再运行前端全量测试、lint、生产构建和差异检查；不执行发布或提交。
- 第六轮修复：`RecipeWorkspace` 已改为 App 的静态一级页面，食谱和购物都不再经过 Suspense fallback。启动图片恢复改为遍历当前冰箱全部图标的当前主题资源，覆盖未在 `homeInventory` 出现的缺货食材；库存、搜索和移动页改用可预加载组件，启动等待与组件渲染复用同一状态。ADB 排查同时发现可调试安装包的 Capacitor 桥接日志会输出安全存储返回值，已将原生桥接 `loggingBehavior` 设为 `none`，避免会话凭据进入 logcat。
- 第六轮验证：先补失败用例并确认旧实现会遗漏仅用于食谱的图标，且食谱仍引用 `React.lazy`；修复后定向 4 个文件、198 个用例通过。最终 `npm run --prefix frontend test`（43 个文件、429 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build` 和 `git diff --check` 均通过。生产构建不再生成独立食谱 chunk，主入口约 414.3 kB；库存和搜索仍保持独立分块。
- 第六轮未验证：尚未把本轮修复重新安装到设备，因此实机录像只用于确认旧实现根因，不能作为修复后验收；未执行正式发布或提交。

## 2026-08-31 — 删除“杂粮”小类并部署

- 状态：完成。
- 目标：从本地测试数据库和远程生产数据库删除用户级“杂粮”小类；已有食谱、分类映射等引用统一转移到内置“主食”，避免数据丢失和外键悬挂。
- 范围：新增幂等 Alembic 数据迁移、迁移回归测试、本地数据库升级、远程备份/升级/健康检查和本进度记录；不删除仍可复用的系统 `bean` 图标，不修改用户图片资源或敏感配置。
- 设计/需求基线：现有分类目录 `removed_subcategory_names`、`builtin-category-staple` 及 PR-033 的“被引用小类不可直接删除”数据完整性约束；远程审计显示“杂粮”为用户 `2` 的自定义记录，含 13 条食谱引用和 1 条分类映射。
- 预期验证：迁移测试覆盖引用转移与重复最近记录处理；`uv lock --check`、`uv run ruff check backend`、`uv run pytest`、前端 lint/test/build、`git diff --check`；本地与远程数据库完整性、迁移版本、容器健康和公网 `/healthz`。
- 已完成：确认无需新增迁移；内置“杂粮”已由目录停用清单排除，用户自定义同名分类与 `bean` 系统图标均保留。提交 `8ffd2752b2f2daf55685499cea5edac6db4fc794` 已部署，release 为 `260831015351`；远程数据库备份为 `/data/fridgeboard.db.backup-20260830-175406`，权限 `600`、属主 `appuser:appuser`，容器镜像 ID 为 `sha256:0b29e29936bb9d30b676ad39dfe7bd959c0122240775b802a32660df15661303`。
- 验证：本地 `fridgeboard.db` 从 `20260830_31` 升级到 `20260830_32`，目录同步后“杂粮”记录数为 0、`integrity_check=ok`；`uv lock --check`、`uv run ruff check backend`、`uv run pytest`（235 passed，73 条既有依赖弃用警告）、`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（38 个文件、398 个测试通过）、`npm run --prefix frontend build`、`docker build --tag fridgeboard:local .` 和 `git diff --check` 均通过。远程 Alembic 为 `20260830_32`、内置“杂粮”为 0、用户自定义“杂粮”仍存在、`bean` 系统图标仍存在；容器 `running/healthy`、重启 `0`，公网 `/healthz` 返回 `{"status":"ok"}`，线上 JS 资源包含 release `260831015351` 和版本 `0.1.9`。
- 未验证：未在真实 PWA/Android WebView 中人工操作分类目录；部署传输中的 macOS 扩展属性 warning 未影响构建、启动或健康检查。

## 2026-08-31 — 同版本发布服务器与 Android APK

- 状态：完成。
- 目标：在不更新产品版本号 `0.1.9` 的前提下，将当前 `main` 发布到生产服务器，并补发正式签名 Android APK；Android `versionCode` 从 `1700000012` 递增到 `1700000013`。
- 范围：当前已验证的用户级共享分类与图标一致性修复、生产容器/PWA、数据库备份、健康检查和同版本 GitHub Release APK；不修改 `frontend/package.json` 版本号，不提交密钥、生产数据或运行时日志。
- 设计与发布基线：`scripts/deploy-image.sh`、`scripts/mobile-release.sh`、`.github/workflows/android-release.yml`、`docs/mobile-deployment-design.md`；服务器 release 由部署脚本自动生成，并与 APK 构建使用同一 release。
- 已完成：提交 `05d82a64ece9e5a0960cd4dd0e63dbd996496818` 已推送 `origin/main` 并部署到 `root@107.174.152.245:/opt/fridgeboard`；服务器 release 为 `260831012333`，镜像摘要为 `sha256:0e45716ecdd4fd92c8a7bb40e417379d3b93879cc931e9f24f9fbd251ee84319`，数据库备份为 `/data/fridgeboard.db.backup-20260830-172349`。GitHub Actions `33325215562` 已成功补发同标签 `v0.1.9` 的正式签名 APK。
- 验证：`uv lock --check`、`uv run ruff check backend`、`uv run pytest`（235 passed，73 条既有依赖弃用警告）、`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（38 个文件、398 个测试通过）、`npm run --prefix frontend build`、`npm run --prefix frontend check:mobile-permissions`、`docker build --tag fridgeboard:local .`、脚本语法和 `git diff --check` 均通过；远端 Alembic 为 `20260830_32 (head)`，备份权限 `600` 且属主 `appuser:appuser`，容器 `running/healthy`、重启 `0`，公网 `/healthz` 返回 `{"status":"ok"}`，线上资源包含 release `260831012333`。APK `FridgeBoard-0.1.9-android-1700000013.apk` 大小 `6783970` 字节，包名 `com.fridgeboard.app`、`versionName=0.1.9`、`versionCode=1700000013`，SHA-256/digest 为 `f4162a5d61c61e3557d11cda3ddf66e2221372f31327320435ab46901cf919ae`；同域更新接口已返回相同版本、release、构建号和摘要。
- 未验证：未在第二台真实 Android 设备安装本次 APK；未执行本次发布后的真实 PWA/Android WebView 人工流程验收。

## 2026-08-31 — 系统图标同名拦截与自定义分类可见性修复

- 状态：待评审，自动化验证通过。
- 现象：系统图标已有“杂粮”时仍可生成同名自定义图标；用户把“杂粮”改名后再次创建“杂粮”，可能提示已创建，却在分类目录中找不到对应条目。
- 根因：目录的 `removed_subcategory_names` 原本用于停用历史系统分类，但分类查询、最近分类和目录同步没有限制 `is_custom = false`，因此同名自定义分类会被隐藏、清空图标，未被引用时还会被删除；图标草稿确认仅检查同名自定义分类，没有检查同名内置图标资产。
- 目标：停用名单只作用于系统分类；同名自定义分类始终可见且不会被目录同步删除。新建小类若名称已存在同名系统图标且用户试图保存自定义图标，应返回明确提示并要求复用系统图标；编辑已有小类不因自身当前系统图标误报。
- 范围：分类目录同步与查询、最近分类、图标草稿确认、错误提示及后端/前端回归测试；不改变用户图片内容，不执行提交或发布。
- 已完成：目录停用名单只作用于内置分类，自定义同名小类不再被查询、最近小类或目录同步隐藏和删除；分类普通创建/编辑与图标草稿确认均校验同名内置图标，名称精确命中时提示从图库复用，选择对应系统图标后分类直接绑定该图标键，不再生成同名自定义图标。前端输入同名名称时立即显示复用提示，确认时再次拦截错误选择。
- 验证：先补失败用例并确认旧实现会隐藏/删除自定义同名分类且允许保存同名自定义图标；定向用例覆盖“创建杂粮→改名杂粮饭→重新创建杂粮→两条均可搜索→再次重复才判重”、最近小类、目录同步和图标草稿复用。`uv run ruff check backend`、`uv run pytest`（235 passed）、`uv lock --check`、`npm run --prefix frontend lint`、`npm run --prefix frontend test`（38 个文件、398 个测试通过）、`npm run --prefix frontend build` 和 `git diff --check` 均通过。
- 未验证：未执行正式发布或生产数据库迁移，未在真实 PWA/Android WebView 中人工操作该流程；生产环境仍未修改。

### 线上数据审计（2026-08-31）

- 已只读连接 `root@107.174.152.245` 的 `fridgeboard-app` 容器并核对 `/data/fridgeboard.db`：数据库完整性为 `ok`，Alembic 为 `20260830_32`。
- 结果：不存在 `label = '杂粮'` 的用户自定义图标；`bean` 是唯一的同名系统图标。用户“杂粮”分类当前绑定 `bean`，不是自定义图标记录。
- 结果：`custom-c88e9bf4fb2a452e8ece4b88e77d826e` 的标签为“杂粮饭”，被 1 个分类、1 条库存和 13 条食谱引用；不能按孤立脏数据删除。另有“奥尔良鸡排”“香菇”两个未被分类引用的孤立图标，与本次问题无关，未删除。
- 未执行：未删除线上任何数据；若要删除“杂粮”分类本身，需要先确认如何处理其 13 条食谱引用。

## 2026-08-30 — 生产分类与图标联动一致性修复

- 状态：待评审，自动化验证及生产备份副本迁移演练通过。
- 现象：生产端“杂粮”内置图标显示异常；“杂粮饭”自定义图标保存提示分类已存在；库存“圆白菜”列表显示为“白菜”且使用牛肉图标，编辑时分类语义又显示为“甘蓝”。
- 目标：以生产库真实记录为依据，将自定义小类和图标改为用户级共享数据；库存、食谱、购物项和识别映射统一引用同一个小类 ID，移除跨冰箱复制，修复不可见重复分类及名称/图标/所属大类错位，并避免继续生成同类脏数据。
- 范围：分类/图标数据库模型与服务、用户级分类识别、自定义分类保存校验、库存移动、食谱与购物分类关联、必要的数据迁移、后端回归测试及分类功能文档；不修改用户图片内容，不执行发布或未经验证的数据覆盖。
- 会话记录：已只读核对生产 SQLite。`圆白菜`库存外键指向自定义“白菜”，但该分类位于“肉蛋水产”大类并引用标签为“甘蓝”的复制图标；“杂粮饭”“白菜”“甘蓝”分类及同一源图标键被复制到多台冰箱；当前冰箱另有隐藏/错位的“杂粮饭”记录，因此保存命中重复校验。生产库 `integrity_check=ok`、外键违规为 0，说明问题是业务语义和资产归属不一致，不是 SQLite 物理损坏。
- 设计/需求基线：用户明确自定义小类和图标对同一用户的全部冰箱一致，不需要跨冰箱复制。库存、食谱食材和购物项继续只保存 `subcategory_id`，分类名称、所属大类和 `icon_key` 从同一用户级分类记录解析；图标标签不得替代分类 ID。预期验证为先补失败用例，再运行分类/图标/库存/食谱/购物定向测试、全量后端测试、Ruff、迁移升级与 `git diff --check`。
- 已完成：`food_categories` 与 `icon_assets` 改为 `owner_user_id` 用户作用域；分类列表、图标访问、自动识别、库存移动、食谱和购物关联直接复用同一用户级小类 ID，不再跨冰箱复制。数据库增加用户级大类/小类唯一索引和自定义分类作用域检查；图标编辑同步资产标签。`20260830_32` 迁移按用户合并历史复制分类并重写库存、食谱、购物、最近使用、名称映射和草稿关联，同时修复“杂粮”内置 `bean` 图标、“白菜/甘蓝”所属大类及“圆白菜→甘蓝”关联。新增 ADR-0005，并同步产品、功能和主题数据模型文档。
- 验证：先补跨冰箱共享 ID 用例并确认旧实现失败；最终 `uv lock --check`、`uv run ruff check backend`、`uv run pytest`（233 passed）、`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（38 个文件、396 个测试通过）、`npm run --prefix frontend build` 和 `git diff --check` 均通过。生产 SQLite 通过在线备份下载到本机临时副本演练迁移：升级到 `20260830_32`，`integrity_check=ok`、外键违规 0、用户级重复分类 0；副本中“杂粮→bean”“杂粮饭→唯一自定义图标”“圆白菜→甘蓝→水果蔬菜”均核对通过。线上数据库未修改。
- 未验证：未执行正式发布或生产数据库迁移，未在真实 PWA/Android WebView 中人工复核三个报告场景；生产数据只有备份副本演练结果，线上仍保持 `20260830_31` 和原有分类记录。

## 2026-08-30 — 发布 FridgeBoard 0.1.9

- 状态：完成。
- 目标：将 `v0.1.8` 之后已合入 `main` 的购物车自动识别类别、历史分类回填和自定义图标持久缓存发布为 `0.1.9`，同步生产服务器并生成包含正式签名 APK 的 GitHub Release。
- 范围：版本号与发布说明、当前 `main` 提交、前后端质量门禁、迁移兼容性、生产容器发布、数据库备份/健康检查和 Android APK 构建发布；不提交密钥、生产数据或其他敏感文件。
- 设计与功能基线：`PR-075`、`RG-017`、`docs/mobile-deployment-design.md` 和 `docs/releases/v0.1.8.md`；预期使用同一 Git 提交部署服务器，并以 `v0.1.9` 触发 Android Release workflow。
- 已完成：版本升级为 `0.1.9`，提交 `900ce2afd465940f19c3e5b8506f7f9ee79550a3` 并推送 `main` 与 `v0.1.9`；生产服务器已部署 release `260830222554`。
- 验证：`uv lock --check`、`uv run ruff check backend`、`uv run pytest`（232 passed）、`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（38 个测试文件、396 个测试通过）、`npm run --prefix frontend build`、`npm run --prefix frontend check:mobile-permissions`、数据库迁移到 `20260830_31 (head)`、SQLite `integrity_check=ok`、正式签名 Android APK 构建与元数据校验均通过。服务器已创建数据库备份 `/data/fridgeboard.db.backup-20260830-142702`，容器为 `healthy`，镜像摘要为 `sha256:778bdb104d5f83cffa8aeadeeffc6f669d98308cb6520db861c0d95ede32514c`，`https://fridge.flycn.fyi/healthz` 返回 `{"status":"ok"}`。GitHub Actions run `33316956672` 成功，Release [v0.1.9](https://github.com/flywhc/FridgeBoard/releases/tag/v0.1.9) 已发布 APK `FridgeBoard-0.1.9-android-1700000012.apk`，线上文件 6,783,746 字节，SHA-256 为 `f35a6c8eff648a9456fd78135dac8ede4c6737097aa031fa15a0e9ad8210e530`，并与 GitHub digest 一致；`git diff --check` 通过且工作区干净。
- 未验证：未在第二台真实 Android 设备上安装本次 APK；GitHub Actions 已完成签名构建和发布校验，服务器/PWA 线上健康检查已完成。

## 2026-08-30 — 自定义图标持久缓存与版本失效

- 状态：待评审，自动化验证通过。
- 目标：让自定义小类图标与内置图标一样写入持久化缓存；同一服务器版本只从缓存读取，服务器版本变化时通过版本 URL 自动加载新资源。
- 范围：前端运行时图标缓存键匹配、受保护自定义图标资源缓存测试和必要的缓存清理说明；不改变图标生成、上传、访问控制和主题 fallback 逻辑。
- 设计/功能基线：`docs/theme-system-requirements-and-design.md` §4.4、§8、`docs/functional-design-and-feasibility.md` §8；预期验证为前端定向测试、全量测试、lint、build 和 `git diff --check`。
- 已完成：运行时缓存将已确认自定义图标的 Owner、daily access 和设备端资源纳入持久化 Cache Storage；PWA/浏览器端点返回 `private, max-age=31536000, immutable`；完整 `v` URL 作为缓存版本键，主资源使用内容摘要、主题变体使用服务端修订号。
- 验证：定向缓存测试 12 passed、图标 API 测试 29 passed；全量 `npm run --prefix frontend test -- --run`（38 个测试文件、396 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`uv run ruff check backend`、`uv run pytest`（232 passed）和 `git diff --check` 均通过。
- 未验证：未在真实 PWA/Android WebView 中人工断网确认跨重启缓存；未进行生产发布。

## 2026-08-30 — 回填历史食谱与购物项分类

- 状态：待评审。
- 目标：为历史 `recipe_ingredients` 与 `custom_shopping_items` 中缺失的小类 ID 执行一次幂等回填，使已确认或确定性可匹配的项目恢复分类图标；不覆盖已有分类，不擅自处理仍不确定的名称。
- 范围：新购物项自动分类、历史数据回填迁移、目标数据库回填命令和后端回归测试；不改变库存已有分类和未匹配项目的无图标语义。
- 设计基线：`docs/functional-design-and-feasibility.md` §9.1、PR-075/RG-017；预期验证为定向后端迁移/API 测试、后端 Ruff、全量 pytest、Alembic 升级、本地数据核对和 `git diff --check`。
- 已完成：未新增“白菜”“酸菜”等迁移专用别名；冰箱录入继续复用确定性匹配未命中后的 AI 候选分类，购物页自定义购物项新增和编辑也复用同一链路。`20260830_31` 迁移只针对执行迁移时的目标数据库，按该库已有分类名称、既有别名和单一库存分类证据回填，不读取本机快照；仍未确定的记录由 `python -m fridgeboard.category_backfill` 在目标环境显式执行，可先使用 `--dry-run`。
- 验证：定向购物页/API 与目标库回填测试 4 passed；全量 `uv run pytest`（232 passed）、`uv run ruff check backend`、`uv lock --check`、`FRIDGEBOARD_DATABASE_URL=sqlite:///./fridgeboard.db uv run alembic upgrade head` 和 `git diff --check` 均通过；本地回填命令 dry-run 识别 4 条未确定记录且未写库，本地 SQLite 完整性检查为 `ok`。
- 未验证：未执行生产数据库回填、生产发布或真实 PWA/Android WebView 人工验收；本机数据库仅用于开发验证，不能代表生产数据已处理。

## 2026-08-30 — 调整所属大类按钮留白

- 状态：待评审。
- 目标：增加新建/编辑小类“所属大类”选择按钮内容与外框之间的水平留白。
- 范围：小类编辑器所属大类按钮 CSS；不改变弹窗选项、保存逻辑和其他主题选择器。
- 已完成：所属大类按钮水平内边距由 `4px 0` 调整为 `4px 10px`。
- 验证：定向 `App.test.ts`、样式相关测试通过；`npm run --prefix frontend lint`、`npm run --prefix frontend build` 和 `git diff --check` 通过。
- 未验证：未进行真实 PWA/Android WebView 视觉验收。

## 2026-08-30 — 小类所属大类切换与拟物分割线修复

- 状态：待评审。
- 目标：让新建/编辑小类可以通过弹出列表更换所属大类，并在编辑保存时持久化归属；修复拟物主题选择列表标题分割线与选项分割线的阴影语义。
- 范围：小类编辑器、已有分类选择弹出框/大类选择逻辑、保存请求参数、拟物主题相关 CSS 与前端回归测试；不改变分类权限、图标候选和其他主题样式。
- 设计基线：`docs/ui-design-specification.md`、`docs/functional-design-and-feasibility.md` §17.1、草稿 `eabace7d-43c5-4326-901f-eaf29b04fda7` 与分类选择抽屉草稿 `284a5039-9042-484e-b683-b8504875a7e4`，本地资产 `docs/ui-assets/html/pwa-custom-icon.html`、`docs/ui-assets/png/pwa-custom-icon.png`；预期验证为定向前端测试、全量前端测试、lint、build 和 diff 检查。
- 已完成：小类编辑器复用应用内选项弹窗展示可用大类；新建/编辑草稿使用当前 `parent_id`，编辑只切换大类时也会进入保存确认；拟物主题弹窗标题分割线增加阴影，选项分割线取消阴影。
- 验证：定向 4 个测试文件、208 个测试通过；全量 `npm run --prefix frontend test -- --run`（38 个文件、395 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未按项目约定自动执行 Playwright 视觉核验；未在真实 PWA/Android WebView 或 320/390/430px 视口人工复核弹窗触摸和拟物阴影；未进行生产发布、数据库备份或部署。

## 2026-08-30 — 发布 FridgeBoard 0.1.8

- 状态：完成。
- 目标：将当前工作区已完成的自定义小类图标与界面修复发布为 `0.1.8`，同步生产服务器并生成包含正式签名 APK 的 GitHub Release。
- 范围：版本号与发布说明、当前未提交应用改动、前后端质量门禁、生产容器发布、数据库备份/健康检查和 Android APK 构建发布；不提交密钥、生产数据或其他敏感文件。
- 设计与功能基线：现有 `PR-075`、`RG-017`、`docs/mobile-deployment-design.md` 和 `docs/releases/v0.1.7.md`；预期使用同一 Git 提交部署服务器，并以 `v0.1.8` 触发 Android Release workflow。
- 已完成：版本升级为 `0.1.8`，同步修正 Android 权限审查脚本的扫码入口路径，提交 `f4c27ce39a6142ee7b412005b0ba6c34be888386` 并推送 `main` 与 `v0.1.8`；生产服务器已部署 release `260830043410`。
- 验证：`uv lock --check`、`uv run ruff check backend`、`uv run pytest`（229 passed）、`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（38 个测试文件、392 个测试通过）、`npm run --prefix frontend build`、`npm run --prefix frontend check:mobile-permissions`、正式签名 Android APK 构建与元数据校验均通过。服务器已创建数据库备份 `/data/fridgeboard.db.backup-20260829-203459`，容器为 `healthy`，镜像摘要为 `sha256:ab349fbe187434ee6c6447a25549136aad6e5a74b62cb8302e43e6bbb83b2bc1`，`https://fridge.flycn.fyi/healthz` 返回 `{"status":"ok"}`。GitHub Actions run `33273932074` 成功，Release [v0.1.8](https://github.com/flywhc/FridgeBoard/releases/tag/v0.1.8) 已发布 APK `FridgeBoard-0.1.8-android-1700000011.apk`，线上文件 6,783,306 字节，SHA-256 为 `327f1eae9e1419cb94b57ef257aaccb83dfbc8b0e0affb09364b321c5cf350e5`，digest 校验通过；`git diff --check` 通过且工作区干净。
- 未验证：未在第二台真实 Android 设备上安装本次 APK；GitHub Actions 已完成签名构建和发布校验，服务器/PWA 线上健康检查已完成。

## 2026-08-30 — 本地小类图标浅色背景移除

- 状态：审查修复完成，待评审。
- 审查修复目标：避免无深色轮廓的白色/浅灰主体被边界连通算法删除；使编辑器缺失主题的借用顺序符合 `fallback_theme → ink → skeuomorphic → cartoon` 规则。
- 审查复现：构造白底、浅色主体、中央彩色区域图片后，当前算法把背景和浅色主体 alpha 都降为 0，仅保留彩色中心；当前编辑器在 fallback/当前主题缺失且 ink、skeuomorphic 同时存在时错误优先借用 skeuomorphic。
- 修复范围：背景连通扩张、阴影软蒙版、主题借用顺序及对应自动化测试；不改变页面结构、上传接口、图像尺寸或候选交互。
- 审查修复结果：背景识别改为两阶段蒙版，硬背景只沿相邻颜色小幅连续变化扩张，明显浅色边缘不再被吞入背景；与硬背景相邻且满足阴影色差的区域再单独生成非零软 alpha。新增无深色轮廓浅色主体测试，确认背景 alpha 为 0、浅色主体与彩色中心 alpha 均为 255；既有奶白渐变与半透明阴影测试继续通过。编辑器借用顺序修正为 `fallback_theme → ink → skeuomorphic → cartoon`，并覆盖 fallback 存在和缺失两种情况。
- 目标：新建/编辑小类的“本地”来源导入白色、奶白色或边缘明暗不均匀背景图片时，在本机生成透明 PNG，同时保留图标主体、既有透明度和半透明阴影。
- 范围：前端图片解码、背景估算、边界连通软蒙版、候选预览与本地上传文件；后端继续执行普通栅格图安全校验和尺寸归一化，不调用外部抠图服务、不引入模型或新运行时依赖。
- 设计基线：`docs/ui-design-specification.md`、`docs/functional-design-and-feasibility.md` §17.1、`docs/final-ui-designs.md` 的“自定义小类与 AI 图标确认”草稿 `eabace7d-43c5-4326-901f-eaf29b04fda7`、本地资产 `docs/ui-assets/html/pwa-custom-icon.html` 与 `docs/ui-assets/png/pwa-custom-icon.png`、`docs/custom-subcategory-multitheme-icon-design.md`。用户本次明确授权本地上传图片去背景，覆盖旧文档中“不自动抠图”的对应边界；仍禁止裁剪、补边、调色、锐化和改变主体占比。
- 交互约束：去背景结果默认应用到当前主题；同一次导入保留原图候选作为失败回退；背景置信度不足时不强制删除像素。复用现有四候选槽位，不改变页面壳、顶部栏、主题槽和底部操作区。
- 已完成：新增独立纯像素背景移除模块，以边缘浅色占比判断置信度，从四边执行 8 邻域连通扩张，按背景色差生成软 alpha 并反混合边缘颜色；分析最长边限制为 1024px，处理后再等比输出最长边 256px PNG。已有透明边界和复杂背景保持原图；成功移除背景时自动生成“去背景”和“原图”两个候选，默认应用去背景结果，四槽位继续循环覆盖。编辑器纯辅助函数和展示组件按职责拆分，主文件从 964 行降至 864 行。
- 测试覆盖：纯白背景、向中心渐深的奶白背景、深色轮廓内白色主体、半透明浅灰阴影、已有透明边界、低置信度彩色背景、PNG/原图双文件输出、候选默认选择与最终上传。
- 验证：首轮 `npm run --prefix frontend test -- --run src/iconBackgroundRemoval.test.ts` 因模块不存在按预期失败；审查修复新增的浅色无轮廓主体和 fallback 顺序用例也先分别以 alpha `0`、错误借用 skeuomorphic 按预期失败。修复后定向 2 个测试文件、9 个用例通过；最终 `npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（38 个测试文件、392 个测试通过）、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：按项目约定未自动执行 Playwright 视觉核验；尚未在真实 PWA/Android WebView 中用用户实际图片人工确认主体边缘、半透明阴影和候选切换；未进行生产发布、数据库备份或部署。

## 2026-08-30 — 替换在线关键词刷新按钮图标

- 状态：待评审。
- 目标：将在线关键词刷新按钮的 SVG 替换为用户提供的双向刷新图标，保持按钮尺寸、旋转加载状态和交互语义不变。
- 范围：小类图标编辑器刷新按钮 SVG；不改变关键词请求、缓存、禁用和无障碍行为。
- 已完成：使用用户提供的 20×20 双向刷新实心 SVG 替换原线框图标，并将按钮 SVG 样式改为填充且保留生成中的旋转动画。
- 验证：`npm run --prefix frontend test -- --run src/SubcategoryIconEditor.mount.test.tsx src/SubcategoryIconEditor.test.ts`（2 个测试文件、34 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未执行真实浏览器/Android WebView/PWA 安装态人工视觉验收。

## 2026-08-30 — 添加物品目录标题与搜索框间距修复

- 状态：待评审。
- 目标：让添加物品页“选择物品”、目录搜索框和“展开选择物品”按钮在同一标题行垂直居中，并移除搜索框继承的无效下方留白。
- 范围：P5 添加物品目录标题及搜索框共享样式、搜索框场景间距回归测试；不改变分类数据、搜索行为和抽屉交互。
- 设计基线：`docs/ui-design-specification.md` §5–§7、`docs/functional-design-and-feasibility.md` §2.1、`docs/final-ui-designs.md` 中的“添加物品：识别与基础信息”草稿 `e4a227ed-0c1c-4f72-8ed0-0af7ab18d668`，本地资产 `docs/ui-assets/html/pwa-add-food.html` 与 `docs/ui-assets/png/pwa-add-food.png`；预期验证为前端测试、lint、build 和 diff 检查。
- 预期回归：添加物品标题行不再被搜索框下边距撑高；分类抽屉搜索、物品列表搜索和在线图标搜索保留明确的场景间距；首页搜索保持既有布局。
- 已完成：将共享 `.p5-search` 默认外部边距归零；添加物品标题行和分类抽屉搜索显式归零，保留物品列表与在线图标搜索已有的场景间距；补充搜索框边距回归断言。
- 验证：`npm run --prefix frontend test -- --run`（36 个测试文件、382 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未执行真实浏览器/Android WebView/PWA 安装态人工视觉验收；未进行生产发布、数据库备份或部署。

## 2026-08-30 — 移除新建/编辑小类顶部重复关闭入口

- 状态：待评审。
- 目标：新建/编辑小类页面只保留左上角返回按钮，不再在右上角重复显示 X/关闭按钮。
- 范围：小类图标编辑器页面头部、对应设计基线与前端回归测试；返回时的取消、生成清理和页面栈行为保持不变。
- 设计基线：`docs/ui-design-specification.md` §6.2.1、`docs/final-ui-designs.md` 的“自定义小类与 AI 图标确认”页面、`docs/custom-subcategory-multitheme-icon-design.md` §7；预期验证为前端测试、lint、build 和 diff 检查。
- 已完成：移除小类编辑器传给共享 `PageHeader` 的右侧关闭按钮，保留左侧返回按钮和原有取消/清理流程；同步修正挂载测试 mock 与设计文档。
- 验证：`npm run --prefix frontend test -- --run`（36 个测试文件、382 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未执行真实浏览器/Android WebView/PWA 安装态人工验收；未进行生产发布、数据库备份或部署。

## 2026-08-30 — 新建小类在线关键词刷新与默认名称处理

- 状态：待评审。
- 目标：新建小类仍为“待命名小类”时不自动请求英文关键词；在线关键词横向列表前增加刷新按钮，生成中显示旋转状态，点击后重新按当前名称请求关键词。
- 范围：前端小类图标编辑器、在线关键词显示与请求状态、前端交互测试及相关功能/设计约束文档；不改变后端关键词接口契约。
- 设计基线：`docs/ui-design-specification.md`、`docs/final-ui-designs.md` 中的“自定义小类与 AI 图标确认”页面、`docs/custom-subcategory-multitheme-icon-design.md` §4；预期验证为前端测试、lint、build 和 diff 检查。
- 已完成：默认名称进入“在线”页不调用 `/icon-keywords`，名称改回占位文案时清空旧关键词；关键词横向列表首项增加圆形刷新 SVG，强制请求绕过页面缓存，生成期间旋转并禁用重复点击，完成后恢复静态状态；同步更新小类图标功能设计文档并补充挂载交互测试。
- 验证：`npm run --prefix frontend test -- --run`（36 个测试文件、382 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未执行真实浏览器/Android WebView/PWA 安装态人工验收；未进行生产发布、数据库备份或部署。

## 2026-08-30 — 继续排查小类编辑页未从右侧滑入

- 状态：完成，真实浏览器逐帧验证与前端质量门禁均通过。
- 现象：从“选择分类”抽屉打开“新建小类/编辑小类”时，页面首帧已经位于左侧最终位置，没有像其他二级页面一样从右向左滑入。
- 排查范围：真实浏览器首帧 `class`、Web Animations、计算后 `transform`、页面栈状态更新时序和嵌套层 CSS；不再以源码类名或静态 HTML 断言代替真实动画验证。
- 根本原因：页面栈用固定 220ms JavaScript 定时器移除动画类；浏览器渲染受阻时，墙钟时间已经到期，但 CSS 动画时间轴实际只推进约 16ms，导致动画被截断并直接跳到左侧最终位置。
- 已完成：页面栈改为由目标栈层的 `animationend` 完成转场；2 秒定时器仅作为动画事件丢失时的故障兜底，不再参与正常动画时序。新建/编辑小类仍显式使用 `from-right`，下层“选择分类”抽屉保持静止。
- 真实界面验证：Playwright 点击“＋ 新建小类”后逐帧采样，编辑页从 `translateX(1200px)` 开始，依次过渡至 `919px`、`603px`、`17px` 和 `0px`；动画完整运行 220ms 后才移除 `page-stack-enter-from-right`。
- 自动化验证：`npm run --prefix frontend test -- --run`（36 个测试文件、380 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未在 Android WebView/PWA 安装态设备上人工复核；未进行生产发布、数据库备份或部署。

## 2026-08-30 — 深入排查抽屉到小类编辑页的复合转场

- 状态：完成，复合根因已修复并通过桌面、手机视口逐帧验证和前端质量门禁。
- 现象：编辑小类内容以半透明状态直接显示在抽屉上方，同时后方存在一层从屏幕左侧向右移动的模糊动画；期望“选择分类”抽屉完全静止，编辑小类页面从屏幕右侧外完整滑入并最终覆盖抽屉。
- 排查范围：嵌套页面栈的 push/pop 状态、每个动画类实际绑定的 DOM 层、编辑页完整不透明背景、`z-index`/层叠上下文、外层页面栈是否被误触发，以及真实浏览器逐帧像素和计算样式。
- 根本原因：小类名称输入框使用 `autoFocus`，编辑页挂载在屏幕右侧时浏览器为聚焦离屏控件自动水平滚动文档，抵消了编辑页的正向位移并把静止抽屉卷到左侧；同时通用入场关键帧把整页透明度从 0 过渡到 1，造成编辑内容与抽屉半透明混合。
- 已完成：入场栈层在 `animationend` 前保持 `inert`，小类名称输入框改为转场结束后通过 `focus({ preventScroll: true })` 聚焦；右侧入场关键帧移除透明度变化，编辑页滑入部分始终不透明。代码注释及功能、设计文档已补充禁止离屏自动聚焦和透明入场的回归约束。
- 真实界面验证：Playwright 桌面视口 30 帧采样中，编辑页 `x` 从 `1200` 连续过渡到 `0`、`opacity` 始终为 `1`、`window.scrollX` 始终为 `0`、抽屉 `x=385` 全程不变；430×730 手机视口中编辑页 `x=430 → 123 → 0`，抽屉 `x=0`、最大水平滚动 `0`、透明度始终为 `1`。返回时编辑页向右退出，抽屉坐标和 transform 全程不变。
- 自动化验证：先新增入场层 `inert`、禁止 `autoFocus`、不透明横向入场断言并确认旧实现失败；修复后 `npm run --prefix frontend test -- --run`（36 个测试文件、380 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未在 Android WebView/PWA 安装态设备上人工复核；未进行生产发布、数据库备份或部署。

## 2026-08-30 — 修复分类抽屉高度回归与小类编辑入场方向

- 状态：完成，自动化验证通过，待真实 PWA/Android WebView 动画验收。
- 目标：恢复“选择分类”抽屉既有弹出高度并确保始终贴底；修正新建/编辑小类页面从右侧向左侧进入。
- 范围：分类抽屉 CSS 与注解、需求/设计约束、页面栈小类编辑入场契约和前端回归测试；不改变分类业务逻辑。
- 回归警告：抽屉高度 `min(600px, calc(100dvh - 80px))` 和底部锚定 `bottom: 0` 是已确认产品约束，禁止改成视口比例高度或触发条相对定位。
- 已完成：恢复抽屉高度 `min(600px, calc(100dvh - 80px))` 与 `bottom: 0` 底部锚定；为需求文档、设计规范、CSS 和组件注解增加回归警告；小类编辑入口显式使用 `from-right` 正向入场，返回时保持分类抽屉下层静止。
- 设计/功能基线：`docs/ui-design-specification.md` §8.2.2、`docs/functional-design-and-feasibility.md` §2.1/§3.4/§3.7、草稿 `284a5039-9042-484e-b683-b8504875a7e4` 与 `eabace7d-43c5-4326-901f-eaf29b04fda7`；预期验证为前端测试、lint、build 和 diff 检查。
- 验证：`npm run --prefix frontend test -- --run`（36 个测试文件、379 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未在真实 PWA/Android WebView 中人工确认动画方向和时序；未进行生产发布、数据库备份或部署。

## 2026-08-30 — 修复选择分类抽屉与小类编辑页转场

- 状态：完成，自动化验证通过，待真实 PWA/Android WebView 动画验收。
- 目标：让“选择分类”作为从底部向上进入、向下退出的抽屉；点击上层可见区域关闭抽屉；抽屉内打开“新建小类/编辑小类”时仅编辑页从右侧进入、从左侧退出，抽屉保持静止。
- 范围：分类选择器、小类编辑器、共享页面栈转场类名与前端回归测试；不改变分类数据、接口和页面视觉内容。
- 设计/功能基线：`docs/ui-design-specification.md` §5–§6、`docs/functional-design-and-feasibility.md` §17.1、草稿 `284a5039-9042-484e-b683-b8504875a7e4` 与 `eabace7d-43c5-4326-901f-eaf29b04fda7`；预期验证为前端测试、lint、build 和 diff 检查。
- 已完成：分类选择器改为半屏底部抽屉，打开向上、关闭向下；透明上层点击区域会触发关闭；分类选择支持异步结果，失败时保留错误和抽屉。小类编辑入口保留分类抽屉所在下层，编辑页从右侧进入、返回时编辑页向右退出且抽屉不执行左侧进入动画；移除旧的触发条定位状态。
- 验证：`npm run --prefix frontend test -- --run`（36 个测试文件、378 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未在真实 Chrome/PWA 或 Android WebView 中人工确认触摸区域和动画时序；未进行生产发布、数据库备份或部署。

## 2026-08-29 — 修复 PWA meta 与页面栈焦点警告

- 状态：完成，自动化验证通过，待真实浏览器人工复核。
- 目标：补充标准 `mobile-web-app-capable` meta；修复页面栈切换时非活动层仍保留焦点导致的 `aria-hidden` 浏览器警告。
- 范围：`frontend/index.html`、共享页面栈实现及对应前端回归测试；不改变业务流程、页面视觉和 PWA 安装交互。
- 设计/功能基线：`docs/ui-design-specification.md` §5–§6、`docs/functional-design-and-feasibility.md` §17.1；预期验证为前端 lint、测试、构建和 diff 检查。
- 已完成：新增 `mobile-web-app-capable`，保留 iOS 专用 meta；页面栈非活动层仅使用 `inert`，移除与保留焦点冲突的 `aria-hidden`；更新页面栈属性回归断言。
- 验证：`npm run --prefix frontend test -- --run`（36 个测试文件、376 个测试通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未在真实 Chrome 页面执行页面切换、键盘焦点和辅助技术人工验收。

## 当前看板

| 范围 | 状态 | 维护入口 |
| --- | --- | --- |
| 阿里云部署与 iOS 发布（P13） | 进行中，正式切换待用户确认 | 本会话记录 |
| 阿里云新站与 iOS 自动发布（P13） | 新站已上线。GitHub 推送触发 CI、镜像构建和 Xcode Cloud，正式 Ad Hoc 已验签并在 iPhone 15 Pro Max 覆盖安装。真机启动通过 | 本会话记录、阿里云迁移文档 |
| 原生截图识别订单（P6 / P13.10） | iOS 快捷指令自动识别待评审；Android 向导已通过模拟器验证 | 本会话记录、功能设计 §6.4、移动端部署设计 P13.10 |
| iOS Ad Hoc 应用内更新（P13.9 / PR-081 / RG-024） | 免登录入口已部署；Flycn 39 项测试及公网 OTA 下载通过，真机覆盖安装待验收 | 本会话记录、`frontend/src/IosAppUpdate.tsx`、`backend/fridgeboard/ios_update_service.py`、移动端部署设计 P13.9 |
| App 长期登录并发恢复（P13） | 已发布 0.2.10；前端 488 项测试、lint、构建及双端签名验证通过；待真机验收 | 本会话记录、`frontend/src/appApi.ts`、`frontend/src/mobileAuth.ts`、移动端部署设计 |
| iOS PWA/Android/iOS App 首次 SSO 登录回跳 | 已发布 0.2.9；自动化、生产健康检查与 Android 签名发布通过；真实设备端到端待验收 | 本会话记录、`frontend/src/App.tsx`、`backend/fridgeboard/main.py`、移动端部署设计 |
| iOS 首次启动联网授权恢复 | 待评审；前端 477 项及 iOS 模拟器编译通过，真机授权待验收 | 本会话记录、首次使用流程设计 |
| Android 首次启动认证状态异常与登录/注册入口（RG-023） | 待评审；前端 458 项通过，首装 APK 模拟器复现已修复 | 本会话记录、`frontend/src/App.tsx`、`frontend/src/startupRefrigerator.ts` |
| iOS「今日食谱打卡」主屏幕小组件（P9） | 待评审；构建及模拟器扩展注册通过，系统交互和真机签名待验收 | 本会话记录、功能设计 §9.6 |
| Android 小组件标准列表、点击路由与咖啡色滚动条（PR-080/RG-022） | 待评审；缺货食材已置前并移除缺少数量文案，前端/Android JVM/Debug 构建通过；真实 Launcher 验收待有设备后执行 | 本会话记录、功能设计 §9.6、回归矩阵 |
| Android 系统小组件添加页预览演示数据 | 待评审；Android 单测、Debug 构建及 Pixel Launcher 预览验证通过 | 本会话记录、`recipe_widget_info.xml`、`recipe_widget_preview.xml` |
| FridgeBoard `0.2.1` 生产与 Android APK 发布 | 已完成（versionCode `1700000017`） | [发布说明](releases/v0.2.1.md)、本会话记录 |
| FridgeBoard `0.2.5` 生产与 Android APK 发布 | 已完成（同版本重发，versionCode `1788941429`） | [发布说明](releases/v0.2.5.md)、本会话记录 |
| FridgeBoard `0.2.0` 生产与 Android APK 发布 | 已完成（再次发布，versionCode `1700000016`） | [发布说明](releases/v0.2.0.md)、本会话记录 |
| FridgeBoard `0.1.9` 生产与 Android APK 发布 | 已完成（同版本补发，versionCode `1700000013`） | [发布说明](releases/v0.1.9.md)、本会话记录 |
| FridgeBoard `0.1.8` 生产与 Android APK 发布 | 已完成 | [发布说明](releases/v0.1.8.md)、本会话记录 |
| Android APK 检查更新与覆盖安装失败排查（P13.8/RG-015） | 已完成，真机验证通过 | 本会话记录、移动端部署设计 |
| 自定义小类跨冰箱全量识别与购物清单图标（PR-075/RG-017） | 待评审（新项自动分类、目标库历史回填已实现） | 本会话记录、需求与回归矩阵 |
| 自定义图标持久缓存与版本失效 | 待评审（自动化验证通过） | 本会话记录、主题系统设计、前端运行时缓存测试 |
| 产品需求 `PR-001` 至 `PR-073` | 已完成并验证 | [产品需求基线](product-requirements.md) |
| 回归场景 `RG-001` 至 `RG-015` | 已完成并验证 | [回归矩阵](requirements-traceability.md) |
| 架构、部署和运维边界 | 已完成并验证 | [架构](architecture/README.md)、[移动端部署](mobile-deployment-design.md) |
| PWA 启动 splash 与 release 升级（PR-074/RG-016） | 待评审 | [PWA 缓存与发布设计](mobile-deployment-design.md)、本会话记录 |

## 2026-08-30 — 修复库存列表新建小类的大类归属

- 状态：待评审。
- 现象：在库存列表批量选择物品后打开“分类”抽屉，切换到非首个大类，再点击“新建小类”并完成“创建并识别此类物品”，新小类的大类会使用首个大类。
- 根因：`InventoryList` 自己维护分类抽屉的大类状态，但创建回调只传递选中物品和完成回调，`InventoryFlow` 无法获知抽屉当前选中的大类，因而使用自身初始化的 `activeGroupId`。
- 已完成：创建回调显式传递 `activeCategoryGroupId`；`InventoryFlow` 接收该 ID 并在新建小类页面使用，同时让添加物品页显式保留当前大类；补充失败后通过的回归断言和功能约束文档。
- 验证：先运行新增回归断言确认旧实现失败；修复后 `npm run --prefix frontend test -- --run src/App.test.ts src/InventoryFlow.test.ts`（2 个文件、178 项通过）、`npm run --prefix frontend test -- --run`（38 个文件、393 项通过）、`npm run --prefix frontend lint`、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未执行真实 PWA/Android WebView 人工操作验收；未进行生产发布、数据库备份或部署。

## 2026-08-29 — 修复页面栈审查问题

- 状态：完成，自动化验证通过，待真实 PWA/Android WebView 验收。
- 目标：修复页面栈重构审查发现的设置加载返回目标错误、食谱同级页面栈无限增长、隐藏页面副作用未暂停和页面栈时序测试不足。
- 范围：共享页面栈生命周期、App 设置加载返回、食谱同级导航、扫码等根级全屏状态的边界说明及前端回归测试；不改变业务接口和视觉设计。
- 设计基线：上一条“重构手机端页面返回栈与转场”记录、`docs/ui-design-specification.md` §5–§6；预期验证为前端 lint、测试、构建和 diff 检查。
- 已完成：设置加载取消返回改为替换到保存的来源页；食谱本周/购物清单同级切换改为替换栈项；新增页面 active 上下文并暂停隐藏页面的网络提示、相机、计时器和图标生成副作用；普通业务扫码器改为覆盖在业务页面栈上，配对/安装引导继续作为根级终态。
- 测试覆盖：补充设置返回、食谱同级导航和页面层可访问性隔离回归断言。
- 验证：`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（36 个测试文件、376 个测试通过）、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未执行真实 PWA/Android WebView 的人工转场、系统返回键和右滑手势验收；未进行生产发布、数据库备份或部署。

## 2026-08-29 — 重构手机端页面返回栈与转场

- 状态：完成，自动化验证通过，待真实 PWA/Android WebView 验收。
- 目标：系统分析并重构手机端全部页面级导航，消除页面替换时下层未挂载导致的白屏和转场露白；统一顶部返回、原生返回和右滑返回的栈行为。
- 范围：共享页面栈与转场、`App.tsx` 外层导航、库存/食谱/配对/设备绑定等局部流程导航及对应前端回归测试；不改变业务接口、数据模型和已确认的页面视觉层级。
- 设计基线：`docs/ui-design-specification.md` §5–§6、`docs/final-ui-designs.md` 中冰箱设置/已有布局编辑资产；功能基线为“已有冰箱从设置进入布局编辑并按进入顺序返回”。
- 已完成：新增共享 `usePageStack` 和 `PageStack`，覆盖应用外层、库存、食谱、设备绑定、设置确认和新建布局流程；返回、原生返回和右滑返回统一走栈操作，页面层使用 `inert` 隔离焦点与交互；移除旧的全局返回入场标记和页面延时卸载转场。
- 验证：`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（36 个测试文件、374 个测试通过）、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未执行真实 PWA/Android WebView 的人工转场、系统返回键和右滑手势验收；未进行生产发布、数据库备份或部署。

## 2026-08-29 — Android APK 覆盖安装失败排查

- 状态：已完成，真机验证通过。
- 目标：调查 Android 关于页检查更新后下载 APK、系统升级安装失败的原因；不改变本次工作区已有应用代码和用户未提交改动。
- 证据：线上 `v0.1.7` APK 的包名为 `com.fridgeboard.app`、`versionCode=1700000010`，SHA-256 为 `79522018d4a92fe2b81fff314091c3b2ca5f846993bc442519b09ec18fb09dbc`，签名证书指纹为 `bcc72627...e9d0a`；连接设备当前安装包为 `versionCode=1`、带 `DEBUGGABLE` 标记，签名为 Android Debug 证书 `798501f3...16ea3`。
- 复现：`adb install -r /tmp/fridgeboard-update-investigation/remote.apk` 返回 `INSTALL_FAILED_UPDATE_INCOMPATIBLE: Package com.fridgeboard.app signatures do not match previously installed version`；因此下载和 SHA-256 校验成功后，失败发生在 Android 覆盖安装的签名校验阶段。
- 结论：Debug 签名 APK 不能直接覆盖安装正式签名 APK；必须卸载 Debug 包后安装正式包，或从一开始使用同一正式 keystore 构建本地开发包。当前原生代码已声明 `REQUEST_INSTALL_PACKAGES`、使用 `FileProvider` 并返回安装失败状态，未发现下载 URL、包名或线上 APK 元数据不一致。
- 验证：已核对线上 metadata、独立下载 APK 的 SHA-256、包名/版本号/版本码/签名，并在真实 Android 设备上复现系统错误；未修改应用代码，未执行卸载或清除设备数据。
- 已完成：所有 Android 主包构建（包括 `npm run install:android` 使用的 Debug variant）强制使用线上正式签名；自动探测用户目录下受保护的 `secure/fridgeboard-keystore.properties`，显式环境变量仅用于覆盖路径；找不到配置或字段不完整时直接失败，不再回退 Debug 证书。
- 验证：未设置环境变量执行 `frontend/scripts/build-android.sh assembleDebug` 和 Android `assembleRelease`，两者产物签名均为线上正式证书；前端 36 个测试文件、375 个测试通过，Android `testDebugUnitTest` 通过，lint、build、`git diff --check` 通过；缺少签名配置时 Gradle 明确失败。
- 新发现与修复：同签名 APK 已能打开 MIUI 系统安装器并完成安装，但 `startActivityForResult` 会在安装器显示后立即回调取消，页面误报“安装已取消”；现改为非回调式启动，并在应用恢复时重新检查版本。
- 真机验证：修复版通过应用内原生桥真实下载并校验 `6778670` 字节 APK，打开 MIUI 安装确认页后完成安装；设备最终为 `versionCode=1700000010`、正式签名，未出现 `APK_INSTALL_CANCELLED`。
- 验证：`npm run install:android` 无环境变量成功构建并部署；前端契约/应用测试、lint、build，Android `testDebugUnitTest`/`assembleDebug`，以及 `git diff --check` 均通过。
- 未验证：未在第二台设备上验证；未覆盖其他厂商 ROM 的安装器行为。

## 当前发布基线

- 产品版本和发布归档以 [releases/](releases/) 及 [移动端部署设计](mobile-deployment-design.md) 为准。
- 生产部署、Android APK、数据库备份、镜像摘要和健康检查等证据不在本页重复维护。
- 当前工作区若存在未提交改动，以 `git status` 和对应会话记录为准；本页不把未发布改动描述为生产状态。

## 会话记录规则

每次领取实现或修复任务时，在本文件顶部增加一条短记录；完成后同步需求、回归和受影响详细文档。记录只回答：改了什么、验证了什么、还缺什么。超过一页的日志、重复的样式微调和已失效的下一步全部进入归档，不作为当前看板。

## 2026-08-29 — 更新本地测试数据库定义

- 状态：完成。
- 目标：将本地默认测试数据库升级到当前仓库的最新 Alembic 迁移头，验证数据库完整性和新增跨冰箱分类识别表结构。
- 范围：本地 `fridgeboard.db`、Alembic 迁移状态和本进度记录；不修改应用代码、迁移文件、生产数据库或 Git 提交。
- 预期验证：执行升级前后版本核对、`PRAGMA integrity_check`、关键表结构检查和 `git diff --check`。
- 完成：本地 `fridgeboard.db` 已从 `20260828_29` 升级到 `20260829_30 (head)`，新增 `custom_shopping_items.subcategory_id`、对应索引和 `food_categories` 外键。
- 验证：`FRIDGEBOARD_DATABASE_URL=sqlite:///./fridgeboard.db uv run alembic upgrade head`、`uv run alembic current`、SQLite `PRAGMA integrity_check`、表结构/索引/外键核对和 `git diff --check` 均通过。
- 未验证：未修改或验证生产数据库；未运行完整应用测试，本次仅更新本地数据库定义。

## 2026-08-29 — 修复审核发现的编辑批次和购物项图标问题

- 状态：待评审。
- 目标：修复编辑中的物品名称仍使用旧持久化名称识别，以及未分类自定义购物项错误继承同名库存图标的问题。
- 范围：分类识别服务、购物清单组件及对应回归测试；不改变跨冰箱扫描范围和已有分类权限。
- 已完成：编辑中的库存批次从普通扫描中排除，优先使用当前草稿名称匹配；未分类自定义购物项不再通过同名库存推断图标；新增两项边界回归测试。
- 验证：`uv lock --check`、`uv run ruff check backend`、`uv run pytest`（229 passed）、`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（36 个测试文件、375 个测试通过）、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未执行真实浏览器/移动设备人工交互验收；未进行生产发布、数据库备份或部署。

## 2026-08-29 — 自定义小类跨冰箱全量识别与购物清单图标

- 状态：待评审。
- 目标：创建或编辑自定义小类后，扫描当前用户全部活跃自有冰箱的库存、食谱和购物项；调整小类编辑按钮和状态模态框，并修复购物清单小类图标缺失。
- 范围：分类识别接口、跨冰箱数据更新、自定义购物项分类字段、迁移、前端小类编辑器/购物清单、对应测试和需求文档；不改变日常访问用户的分类管理权限。
- 设计基线：`docs/ui-design-specification.md`、`docs/final-ui-designs.md` 的小类编辑与动态购物清单资产；功能基线 `PR-075`、`RG-017`。
- 已完成：新增跨所有者自有冰箱扫描接口和事务更新；购物项小类字段、自动重分类和删除引用保护；小类编辑器三种按钮状态与结果模态框；缺货食材/购物项按小类 ID 显示图标；补齐接口、迁移和前端回归测试。
- 验证：`uv lock --check`、`uv run ruff check backend`、`uv run pytest`（228 passed）、`npm run --prefix frontend lint`、`npm run --prefix frontend test -- --run`（36 个测试文件、374 个测试通过）、`npm run --prefix frontend build`、`git diff --check` 均通过。
- 未验证：未执行真实浏览器/移动设备的人工交互验收；未进行生产发布、数据库备份或部署。

## 2026-08-29 — PWA 启动 splash 与 release 升级

- 状态：待评审。
- 目标：缓存优先显示启动 splash；联网检查和 release 同步不阻塞主界面；发现新版本时在 splash 显示“正在更新...”。
- 范围：`frontend/index.html`、`frontend/src/main.tsx`、`frontend/src/pwaCache.ts`、`frontend/public/sw.js` 及对应前端测试；不改业务数据、登录状态和原生 APK 更新流程。
- 设计基线：`docs/ui-design-specification.md` §5、§6.4、§7；现有 `app-boot-ice4.png` 启动资产；功能基线 `PR-074`、`RG-016`。
- 验证：`npm run --prefix frontend test -- --run`（36 个测试文件、373 个测试通过）；`npm run --prefix frontend lint` 通过；`npm run --prefix frontend build` 通过；`git diff --check` 通过。
- 未验证：真实 PWA 安装实例的断网、慢网、旧 release 升级和浏览器 Service Worker 生命周期；需要在目标浏览器手动验收。
- 下一步：评审并在真实 PWA 安装实例执行 `RG-016` 的断网/慢网/旧 release 回归。

## 2026-08-29 — 文档体系整理

- 状态：完成。
- 目标：将需求、计划和进度从混合流水账整理为可维护的当前基线，并把后来补充的行为纳入可回归需求和场景索引。
- 改动：新增 `docs/README.md`、`docs/product-requirements.md`、`docs/requirements-traceability.md`；精简本文件和 `docs/development-execution-plan.md`；将旧进度与旧执行计划原样移至 `docs/archive/`；修正详细文档中的过时状态和未实现描述。
- 验证：已检查主文档链接、需求/回归 ID、归档文件存在性和 `git diff --check`；本次仅整理文档，未重复运行应用测试、构建或设备验收。
- 未验证：无新增应用行为；不适用的应用门禁未运行。
- 下一步：新增功能时按 [文档入口](README.md) 先登记 `PR-*` 和 `RG-*`，再开始实现。
### FridgeBoard 0.2.14 前后端及移动端发布（2026-12-05）

- 状态：已发布；服务器/PWA、Android APK 和 iOS Ad Hoc IPA 均已完成，真机覆盖安装待验收。
- 目标与范围：将当前工作区已完成的后端分类匹配修复、食谱剪切板原生桥接、低价值测试清理及相关文档变更发布为 `0.2.14`；服务器/PWA、Android 签名 APK 和 iOS Ad Hoc IPA 使用同一发布 release。
- 需求基线：本次用户明确要求发布前后端并包含手机端新版本；沿用 `scripts/deploy-image.sh`、Android/iOS release workflow 和既有发布设计。
- 预期验证：发布前后端及前端质量门禁、移动权限与脚本检查、版本/发布说明一致性、服务器数据库备份/镜像/健康检查，以及 Android/iOS workflow 产物与摘要；真机覆盖安装另行记录。
- 当前调研：工作区存在未提交项目改动，发布规则要求纳入本次发布；当前产品版本为 `0.2.13`，目标补丁版本为 `0.2.14`。
- 服务器发布：提交 `4d01c51` 已部署；脚本生成 release `261205221039`。容器内数据库备份 `/data/fridgeboard.db.backup-20261205-141102`，权限 `600`、大小 `1851392` 字节；镜像 `fridgeboard-fridgeboard:261205221039`，ID `sha256:0ba21d2ea113e7b1bf8e498919a29bbccbc8ae0361dd40761a6ffb29a07a9388`；容器 running/healthy，公网 `/healthz` 返回 `{"status":"ok"}`。
- Android：workflow [47530067619](https://github.com/flywhc/FridgeBoard/actions/runs/47530067619) 成功；build `1796480474`，APK `7449811` 字节，SHA-256 `d01f9ded6dfb6e062f4496a21a713f3b14f6518efb2782d85741521f2d088e62`；同域更新接口版本/release/build/大小/摘要一致。
- iOS：workflow [47530065906](https://github.com/flywhc/FridgeBoard/actions/runs/47530065906) 成功；Ad Hoc build `11`，IPA `10307042` 字节，SHA-256 `cc5589b199962457b1f9f5e596c62b42e02d35e7d1f538bd8406cf20ac6a3f35`；同域 iOS 更新接口版本/release/build/大小/摘要一致，GitHub Release `v0.2.14` 双端资产摘要一致。
- 未验证：尚未在真实 Android/iPhone 设备完成覆盖安装、剪切板行为和 App 内更新按钮回归；服务器数据库未执行迁移，未做额外数据恢复。
