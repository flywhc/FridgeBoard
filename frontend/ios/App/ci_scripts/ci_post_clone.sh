#!/bin/bash
set -euo pipefail

cd "${CI_PRIMARY_REPOSITORY_PATH:?缺少 Xcode Cloud 仓库路径}"
frontend="$PWD/frontend"
project="$frontend/ios/App"
export VITE_CAPACITOR_API_ORIGIN="${FRIDGEBOARD_IOS_API_ORIGIN:-https://f.myfridge.cn}"
if [[ ! "$VITE_CAPACITOR_API_ORIGIN" =~ ^https://[a-z0-9.-]+(:[0-9]+)?$ ]]; then
  echo "iOS API 地址必须是 HTTPS 源站地址。" >&2
  exit 1
fi

if ! command -v node >/dev/null || [[ "$(node -p 'process.versions.node.split(".")[0]')" != 24 ]]; then
  brew list node@24 >/dev/null 2>&1 || brew install node@24
  export PATH="$(brew --prefix node@24)/bin:$PATH"
fi
version="$(node -p "require('./frontend/package.json').version")"
build="${CI_BUILD_NUMBER:?缺少 Xcode Cloud 构建号}"
if [[ ! "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ || ! "$build" =~ ^[1-9][0-9]{0,9}$ ]] || (( build > 2100000000 )); then
  echo "iOS 版本或构建号无效。" >&2
  exit 1
fi
if [[ "${CI_TAG:-}" =~ ^ios-v[0-9]+\.[0-9]+\.[0-9]+-([0-9]{12})$ ]]; then
  export VITE_APP_RELEASE="${BASH_REMATCH[1]}"
  if [[ "$CI_TAG" != "ios-v$version-$VITE_APP_RELEASE" ]]; then
    echo "iOS 发布标签版本与 package.json 不一致。" >&2
    exit 1
  fi
fi
if [[ "${CI_XCODEBUILD_ACTION:-}" == archive && ! "${VITE_APP_RELEASE:-}" =~ ^[0-9]{12}$ ]]; then
  echo "归档需要部署脚本生成的 12 位 VITE_APP_RELEASE。" >&2
  exit 1
fi

npm ci --prefix "$frontend"
npm run --prefix "$frontend" build
(cd "$frontend" && npm exec --no -- cap sync ios)

# 主 App 和小组件都用本次归档的版本、构建号及 API 地址。
sed -i '' -E "s/(MARKETING_VERSION = )[0-9.]+;/\1$version;/; s/(CURRENT_PROJECT_VERSION = )[0-9]+;/\1$build;/" \
  "$project/App.xcodeproj/project.pbxproj"
for bundle in App RecipeWidget; do
  plutil -insert FridgeBoardAPIOrigin -string "$VITE_CAPACITOR_API_ORIGIN" "$project/$bundle/Info.plist"
done
