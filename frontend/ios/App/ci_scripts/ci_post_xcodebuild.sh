#!/bin/bash
set -euo pipefail

[[ "${CI_XCODEBUILD_ACTION:-}" == archive ]] || exit 0
[[ "${CI_XCODEBUILD_EXIT_CODE:-0}" == 0 ]] || exit 0
cd "${CI_PRIMARY_REPOSITORY_PATH:?缺少 Xcode Cloud 仓库路径}"
export PATH="$(brew --prefix)/opt/node@24/bin:$PATH"
exported="${CI_AD_HOC_SIGNED_APP_PATH:?Xcode Cloud 未导出 Ad Hoc 产物}"
if [[ -f "$exported" && "$exported" == *.ipa ]]; then
  ipa="$exported"
else
  shopt -s nullglob
  candidates=("$exported"/*.ipa)
  if [[ ${#candidates[@]} -ne 1 ]]; then
    echo "Ad Hoc 导出目录应包含一份 IPA。" >&2
    exit 1
  fi
  ipa="${candidates[0]}"
fi
version="$(node -p "require('./frontend/package.json').version")"
node scripts/verify-mobile-artifact.mjs --platform ios --path "$ipa" \
  --package fyi.flycn.fridgeboard.ios --version "$version" \
  --build-number "${CI_BUILD_NUMBER:?缺少 Xcode Cloud 构建号}" \
  --ios-export-method ad-hoc
shasum -a 256 "$ipa"
if [[ "${CI_TAG:-}" =~ ^ios-v[0-9]+\.[0-9]+\.[0-9]+-[0-9]{12}$ ]]; then
  release_ref="refs/tags/release-v${CI_TAG#ios-v}"
  # Android 和后端通过后，GitHub 才会同时推送正式标签与 iOS 归档标签。
  refs="$(git ls-remote --exit-code origin "$release_ref" "$release_ref^{}")"
  release_commit="$(awk -v ref="$release_ref" '$2 == ref {sha=$1} $2 == ref "^{}" {peeled=$1} END {print peeled ? peeled : sha}' <<< "$refs")"
  if [[ "$release_commit" != "$(git rev-parse HEAD)" ]]; then
    echo "正式发布标签与 iOS 归档提交不一致。" >&2
    exit 1
  fi
fi
node scripts/xcode-cloud-portal.mjs "$ipa" "$version" "$CI_BUILD_NUMBER"
