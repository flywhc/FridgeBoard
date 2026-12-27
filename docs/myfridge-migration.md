# 阿里云生产部署

正式站点为 `https://f.myfridge.cn`，统一登录为 `https://auth.myfridge.cn`，iOS Ad Hoc 门户为 `https://app.myfridge.cn`。北京 ECS 使用 Nginx 将流量转发到仅监听回环的单副本容器。FastAPI 和 PWA 同域，SQLite 和持久图标目录放在同一个数据卷。

## 生产环境

- 使用独立的 Compose 项目、容器名、数据卷、Docker 网络和回环端口，与同机下载门户隔离。Compose 配置由 `compose.yaml` 和 `compose.myfridge.yaml` 组合，指定 `FRIDGEBOARD_IMAGE` 为不可变镜像摘要。使用 `docker compose pull` 和 `docker compose up -d --no-build --wait` 启动。
- Casdoor 正式应用登记 `https://f.myfridge.cn/api/auth/callback`。新站的 Nginx 反代关闭访问日志，应用日志记录脱敏后的请求路径。
- 从 Agnes 中国站控制台创建 `default` API Key，写进项目根目录已忽略的 `.env.myfridge` 的 `FRIDGEBOARD_AGNES_API_TOKEN`。北京 ECS 上的运行配置位于 `/opt/fridgeboard-myfridge/.env`，由部署环境向后端注入 API Key 和 Casdoor 密钥。聊天和视觉使用 `agnes-3.0-flash`，图片使用 `agnes-image-2.5-flash`，将实测返回的 `cos-platform-outputs.agnes-ai.cn` 配入 `FRIDGEBOARD_AGNES_IMAGE_HOSTS`。验收时检查账户当前计费和 RPM，使用合成物品图、合成订单、分类文本、二维码文本和一个图标生成请求。

## 数据及账号

1. 使用 `python scripts/snapshot-myfridge.py dump /data` 从正在运行的源站容器导出 SQLite 一致性备份和持久图标。输出为 gzip tar 字节流，直接经 SSH 写入接收端权限为 0700 的目录。历史备份与轮换日志留在源站。
2. 在隔离目录展开私密归档，再执行 `python scripts/snapshot-myfridge.py verify DIR`。核对每个文件的 SHA-256、每张表的行数、唯一所有者数量、SQLite 完整性和外键完整性。阿里云使用通过校验的在线快照初始化，旧站继续提供独立写入，快照之后的写入不自动同步。
3. 从旧 flycn 权威账号目录取得旧所有者 ID。核验 Casdoor 账号的邮箱所有权和稳定 `sub` 后，将其显式绑定到原 ID。部署的 `FRIDGEBOARD_CASDOOR_LEGACY_OWNERS` 以 JSON 对象配置，键是 Casdoor `sub`，值是旧所有者 ID。只有确切的 issuer 和 subject 获得旧账号数据。邮箱相同的其他 subject 不会继承旧数据。
4. 对已绑定的所有者从真实登录检查冰箱、库存、食谱、配对和权限边界。未绑定旧账号的业务记录保留原 ID，所有者仍通过旧站访问。后续完成 Casdoor 邮箱验证和人工核验后，再添加正式绑定。

## 阿里云全平台发布

- GitHub 的 `MyFridge Production` 在 `main` 推送时执行 CI、Web 和后端镜像构建与启动检查，以及带正式签名的 Android APK 构建。Xcode Cloud 同时接收 `main` 推送并归档 iOS。普通提交不切换生产镜像，也不上架移动安装包。
- 升版发布时，把 `frontend/package.json` 和 `frontend/package-lock.json` 的应用版本一起更新后合入 `main`。版本高于已有正式标签时，同一套工作流自动发布。Android、iOS 和 Web 使用同一产品版本和 release。Android 构建号取 release 对应的 Unix 秒数，iOS 使用 Apple 分配的递增构建号。
- 同版本重发时，从 `main` 选定提交，推送新的 `release-v<版本>-<12 位 UTC release>` 标签。标签工作流重新校验提交、版本、次序和各端产物；不需要为各端分别打标签。示例在本地与 GitHub 主分支同步后执行。

  ```bash
  git fetch origin main
  release="$(scripts/deploy-image.sh --release-stamp)"
  tag="release-v0.2.17-${release}"
  git tag -a "$tag" origin/main -m '阿里云 0.2.17 全平台重发'
  git push origin "refs/tags/$tag"
  ```

- 正式发布先等待 CI、镜像和 APK 通过，再通过仅允许发布指令的 SSH 凭据把已核对的镜像部署到北京 ECS。服务器先备份 SQLite，并校验容器和公网健康接口；健康检查失败恢复上一镜像。镜像发布仍记录 OCI 摘要。工作流通过 SSH 传输已构建镜像，避免 ECS 直拉海外镜像仓库超时。
- ECS 健康后，GitHub 上传签名 APK 到中文门户的家常食橱，校验版本、构建号、文件大小和摘要，再推送内部 `ios-v<版本>-<release>` 标签。Xcode Cloud 检查对应的全平台正式标签指向同一提交，归档并验签后上传 IPA。日常发布只需操作 GitHub。门户允许同版本用更高构建号覆盖已有安装包。
- Android 正式 APK 的 WebView、食谱小组件和配对 App Link 都使用 `f.myfridge.cn`，沿用原应用 ID 和正式签名。阿里云版 APK 从中文门户分发，应用内不会下载旧站 GitHub Release 的 APK。旧渠道的 Android 源站仍为 `fridge.flycn.fyi`。
- GitHub 环境 `myfridge-production` 保存 `MYFRIDGE_DEPLOY_KEY`、`MYFRIDGE_DEPLOY_KNOWN_HOSTS` 和 `MYFRIDGE_ANDROID_PORTAL_TOKEN`。Android 复用仓库的 Android 签名 Secrets。iOS 正式上传令牌保存在 Xcode Cloud。ECS 的 `/usr/local/sbin/fridgeboard-myfridge-release` 由 `scripts/deploy-myfridge-image.sh` 安装，发布凭据只允许检查或调用此脚本。
- 发布失败先查看 GitHub 任务与 Apple 构建结果。GitHub 可重跑失败的任务，沿用已通过的镜像和 APK。上线后的旧版本回退保留当前数据库，若遇到数据库迁移兼容问题，使用发布前备份走人工恢复。

## RackNerd 手工发布

- GitHub 的 `RackNerd Manual Release` 只能手动触发。按需选 Web、Android 或 iOS。Web 调用既有 `scripts/deploy-image.sh`；移动端启动原来的手工发布工作流，沿用旧站和旧安装渠道。
- GitHub 手工 Web 部署需要在 `racknerd-production` 环境配置 `RACKNERD_DEPLOY_HOST`（可选 `RACKNERD_DEPLOY_USER`），以及 `RACKNERD_DEPLOY_KEY`、`RACKNERD_DEPLOY_KNOWN_HOSTS`、`RACKNERD_ENV_PROD`。已有受保护的本地部署配置可继续直接运行 `scripts/deploy-image.sh`。

## 切换与回退

新站恢复已核对的快照后，先通过回环健康检查，再切换 `f.myfridge.cn` 的反代，验证新站账号、业务请求和安装。旧站 `fridge.flycn.fyi` 继续独立服务。新站上线后另存其数据备份，回退反代或容器版本时保留新站写入。发布记录包含 Git 提交、release、镜像摘要、备份和未验证项。
