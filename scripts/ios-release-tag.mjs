import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const versionPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const releaseTagPattern = /^ios-v((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))-\d{12}$/

/** 只为高于所有已发布版本的正式版本生成标签，避免重跑时重复发布。 */
export function planIosReleaseTag(version, release, existingTags) {
  if (!versionPattern.test(version) || !/^\d{12}$/.test(release)) {
    throw new Error('iOS 产品版本或镜像 release 格式无效。')
  }
  const target = version.split('.').map(BigInt)
  for (const tag of existingTags) {
    const publishedVersion = releaseTagPattern.exec(tag)?.[1]
    if (!publishedVersion) continue
    const published = publishedVersion.split('.').map(BigInt)
    const difference = target.findIndex((part, index) => part !== published[index])
    if (difference === -1 || target[difference] < published[difference]) return null
  }
  return `ios-v${version}-${release}`
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const tags = readFileSync(0, 'utf8').split(/\r?\n/)
  const tag = planIosReleaseTag(process.argv[2], process.argv[3], tags)
  if (tag) console.log(tag)
}
