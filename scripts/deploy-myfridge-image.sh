#!/usr/bin/env bash
set -euo pipefail
umask 077
export PATH=/usr/bin:/bin:/usr/sbin:/sbin

cd /opt/fridgeboard-myfridge
compose=(docker compose -p fridgeboard-myfridge -f compose.yaml -f compose.myfridge.yaml -f compose.production.yaml)
live_curl=(curl --fail --silent --show-error --max-time 6 --resolve f.myfridge.cn:443:127.0.0.1)
command=${SSH_ORIGINAL_COMMAND:-}

if [[ "$command" == check ]]; then
  "${compose[@]}" config --quiet
  "${live_curl[@]}" https://f.myfridge.cn/healthz
  exit
fi

pattern='^deploy ([0-9]{12}) ([0-9a-f]{40}) (sha256:[0-9a-f]{64}) (sha256:[0-9a-f]{64})$'
if [[ ! "$command" =~ $pattern ]]; then
  echo '只接受阿里云正式发布指令。' >&2
  exit 2
fi
release=${BASH_REMATCH[1]}
commit=${BASH_REMATCH[2]}
manifest=${BASH_REMATCH[3]}
config=${BASH_REMATCH[4]}
image="fridgeboard:ci-$release"
exec 9>deploy.lock
flock -w 90 9

old_image=$(sed -n 's/^FRIDGEBOARD_IMAGE=//p' .env)
if [[ ! "$old_image" =~ ^fridgeboard:(ci-|myfridge-)([0-9]{12})$ ]]; then
  echo '无法识别现有阿里云镜像，停止部署。' >&2
  exit 1
fi
old_release=${BASH_REMATCH[2]}
if [[ "$release" < "$old_release" ]]; then
  echo "release $release 早于运行中的 $old_release。" >&2
  exit 1
fi
if [[ "$release" == "$old_release" ]]; then
  # 重跑必须消耗输入，避免发送端因 SSH 提前关闭而失败。
  cat >/dev/null
  [[ "$(docker inspect fridgeboard-myfridge --format '{{.Image}}')" == "$config" ]]
  "${live_curl[@]}" https://f.myfridge.cn/healthz
  exit
fi

archive=$(mktemp "$PWD/incoming.XXXXXXXX")
trap 'rm -f "$archive" "${replacement_env:-}"' EXIT
cat > "$archive"
docker load -i "$archive"
[[ "$(docker image inspect "$image" --format '{{.Id}}')" == "$config" ]]
docker run --rm --network none --entrypoint python "$image" -c '
from pathlib import Path
import sys

assert any(sys.argv[1] in asset.read_text() for asset in Path("/app/frontend/dist/assets").glob("*.js"))
' "$release"

backup="$PWD/backups/pre-image-$release"
install -d -m 700 "$backup"
volume=$(docker volume inspect fridgeboard-myfridge_fridgeboard-data --format '{{.Mountpoint}}')
python3 - "$volume/fridgeboard.db" "$backup/fridgeboard.db" <<'PY'
import os
import pathlib
import sqlite3
import sys

source, target = map(pathlib.Path, sys.argv[1:])
temp = target.with_suffix(".tmp")
with sqlite3.connect(f"file:{source}?mode=ro", uri=True) as src, sqlite3.connect(temp) as dst:
    src.backup(dst)
    if dst.execute("pragma integrity_check").fetchone() != ("ok",):
        raise SystemExit("发布前数据库备份不完整。")
if target.exists():
    temp.unlink()
else:
    os.replace(temp, target)
PY
if [[ ! -f "$backup/compose.env" ]]; then cp -p .env "$backup/compose.env"; fi
replacement_env=$(mktemp "$PWD/.env.next.XXXXXXXX")
sed "s#^FRIDGEBOARD_IMAGE=.*#FRIDGEBOARD_IMAGE=$image#" .env > "$replacement_env"

if ! {
  FRIDGEBOARD_IMAGE="$image" "${compose[@]}" up -d --no-build --wait --wait-timeout 45     && "${live_curl[@]}" https://f.myfridge.cn/healthz     && "${live_curl[@]}" https://f.myfridge.cn/ -o /dev/null     && mv "$replacement_env" .env
}; then
  echo "release $release 健康检查失败，恢复到 $old_image。数据库备份：$backup" >&2
  FRIDGEBOARD_IMAGE="$old_image" "${compose[@]}" up -d --no-build --wait --wait-timeout 45
  "${live_curl[@]}" https://f.myfridge.cn/healthz
  exit 1
fi
printf '%s %s %s %s\n' "$release" "$commit" "$manifest" "$config" > "$backup/published-image.txt"
printf '\n阿里云部署通过 · %s · %s · %s · 数据库备份 %s\n' "$release" "$commit" "$manifest" "$backup"
