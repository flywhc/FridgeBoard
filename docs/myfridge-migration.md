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

## 镜像和 iOS

- GitHub Actions 的 `FridgeBoard Deployment Image` 在 `main` 推送时自动构建、启动检查并推送镜像。配置 `MYFRIDGE_ACR_IMAGE`、`MYFRIDGE_ACR_USER` 和 `MYFRIDGE_ACR_PASSWORD` 时使用 ACR，当前默认使用 GHCR。镜像流水线生成 release 号，同时写入时间戳标签、提交标签和可部署摘要。ECS 上线单独执行，按镜像摘要核对来源并在升级前备份数据库。如果 ECS 直拉超时，可从 GHCR 拉取同一摘要并经 SSH 导入，核对镜像配置摘要和公网 release。
- 要发布新 iOS 版本，将版本号随代码合入 `main`，并同步 `frontend/package.json`、对应锁文件及项目已有的版本文件。GitHub 在该提交通过完整 CI 和镜像构建、启动检查及推送后，为高于现有 iOS 发布标签的版本创建 `ios-v<应用版本>-<镜像 release>` 标签。普通提交和重跑不重新发布同版本，标签由 GitHub 创建。
- Xcode Cloud 从 GitHub 的正式标签变更启动 Ad Hoc 归档，保留 `main` 代码推送的常规归档。使用共享 `App` scheme 和 Apple 分配的 `CI_BUILD_NUMBER`。标签归档使用镜像 release，并要求标签版本与 `frontend/package.json` 一致。
- 只有正式标签的归档上传到 `app.myfridge.cn` 的家常食橱，使用范围仅为该应用的 `FRIDGEBOARD_IOS_RELEASE_PORTAL_TOKEN`。归档钩子先验签，再校验门户回执中的版本、构建号、文件大小和摘要。正常发布无需打开 Xcode 或 App Store Connect。旧站用户继续使用原站和原安装渠道。

## 切换与回退

新站恢复已核对的快照后，先通过回环健康检查，再切换 `f.myfridge.cn` 的反代，验证新站账号、业务请求和安装。旧站 `fridge.flycn.fyi` 继续独立服务。新站上线后另存其数据备份，回退反代或容器版本时保留新站写入。发布记录包含 Git 提交、release、镜像摘要、备份和未验证项。
