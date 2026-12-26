# 阿里云迁移与验收

正式站点为 `https://f.myfridge.cn`，统一登录为 `https://auth.myfridge.cn`，iOS Ad Hoc 门户为 `https://app.myfridge.cn`。北京 ECS 使用 Nginx 将流量转发到仅监听回环的单副本容器。FastAPI 和 PWA 同域，SQLite 和持久图标目录放在同一个数据卷。

## 验收环境

- 使用单独的 Compose 项目、容器名、数据卷、Docker 网络和回环端口，防止与现有门户及正式服务共享数据。Compose 配置由 `compose.yaml` 和 `compose.myfridge.yaml` 组合，指定 `FRIDGEBOARD_IMAGE` 为不可变镜像摘要。使用 `docker compose pull` 和 `docker compose up -d --no-build --wait` 启动。
- Casdoor 验收应用 `fridgeboard-rehearsal` 只登记 `https://localhost:18443/api/auth/callback`，通过本地 TLS 入口或测试客户端回跳。正式应用注册后登记 `https://f.myfridge.cn/api/auth/callback`。正式 Nginx 日志使用 `$uri` 记录认证路径，避免把授权码和 state 写入访问日志。
- 从 Agnes 中国站控制台创建 `default` API Key，写进项目根目录已忽略的 `.env.myfridge` 的 `FRIDGEBOARD_AGNES_API_TOKEN`。验收运行配置将该 Key 和 Casdoor 密钥只传给后端。聊天和视觉使用 `agnes-3.0-flash`，图片使用 `agnes-image-2.5-flash`，将实测返回的 `cos-platform-outputs.agnes-ai.cn` 配入 `FRIDGEBOARD_AGNES_IMAGE_HOSTS`。验收时检查账户当前计费和 RPM，使用合成物品图、合成订单、分类文本、二维码文本和一个图标生成请求。

## 数据及账号

1. 使用 `python scripts/snapshot-myfridge.py dump /data` 从正在运行的源站容器导出 SQLite 一致性备份和持久图标。输出为 gzip tar 字节流，直接经 SSH 写入接收端权限为 0700 的目录。历史备份与轮换日志留在源站。
2. 在隔离目录展开私密归档，再执行 `python scripts/snapshot-myfridge.py verify DIR`。核对每个文件的 SHA-256、每张表的行数、唯一所有者数量、SQLite 完整性和外键完整性。阿里云使用通过校验的在线快照初始化，旧站继续提供独立写入，快照之后的写入不自动同步。
3. 从旧 flycn 权威账号目录取得旧所有者 ID。核验 Casdoor 账号的邮箱所有权和稳定 `sub` 后，将其显式绑定到原 ID。部署的 `FRIDGEBOARD_CASDOOR_LEGACY_OWNERS` 以 JSON 对象配置，键是 Casdoor `sub`，值是旧所有者 ID。只有确切的 issuer 和 subject 获得旧账号数据。邮箱相同的其他 subject 不会继承旧数据。
4. 对已绑定的所有者从真实登录检查冰箱、库存、食谱、配对和权限边界。未绑定旧账号的业务记录保留原 ID，所有者仍通过旧站访问。后续完成 Casdoor 邮箱验证和人工核验后，再添加正式绑定。

## 镜像和 iOS

- GitHub Actions 的 `FridgeBoard Deployment Image` 在 `main` 推送时自动构建、启动检查并推送镜像。配置 `MYFRIDGE_ACR_IMAGE`、`MYFRIDGE_ACR_USER` 和 `MYFRIDGE_ACR_PASSWORD` 时使用 ACR，当前默认使用 GHCR。镜像流水线生成 release 号，同时写入时间戳标签、提交标签和可部署摘要。
- Xcode Cloud 监听 `main` 和 `jason/myfridge-rehearsal` 的 GitHub 推送，并监听以 `ios-v` 开头的发布标签。选择 `frontend/ios/App/App.xcodeproj` 的共享 `App` scheme，签名构建号一律使用 Apple 递增的 `CI_BUILD_NUMBER`。分支验收使用当前环境的 `VITE_APP_RELEASE`。正式标签格式为 `ios-v<应用版本>-<后端 release>`，该 release 由镜像发布脚本生成，标签版本必须与 `frontend/package.json` 一致。
- 归档生成 Ad Hoc IPA，验签成功后，验收分支使用 `FRIDGEBOARD_IOS_REHEARSAL_PORTAL_TOKEN` 上传 `fridgeboard-rehearsal`，正式 iOS 标签使用 `FRIDGEBOARD_IOS_RELEASE_PORTAL_TOKEN` 上传 `fridgeboard`。两个密钥分别限制在各自的门户 App。普通 `main` 推送只归档，验签脚本校对门户回执中的版本、构建号、文件大小和摘要。应用内自动更新还需要独立验收门户元数据和 GitHub 摘要登记链路。
- 在已登记 iPhone 上用门户覆盖安装，检查主 App、小组件、系统浏览器登录回跳、配对以及应用内更新。先为现有安装提供可发现的升级包，再安排旧域名的后续策略。正式域名切换前提交验收结果供确认。

## 切换与回退

新站恢复已核对的快照后，先通过回环健康检查，再切换 `f.myfridge.cn` 的反代，验证新站账号、业务请求和安装。旧站 `fridge.flycn.fyi` 继续独立服务。新站上线后另存其数据备份，回退反代或容器版本时保留新站写入。发布记录包含 Git 提交、release、镜像摘要、备份和未验证项。
