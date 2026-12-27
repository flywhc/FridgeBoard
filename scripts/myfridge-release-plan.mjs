import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const productVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const releaseTag = /^(?:release|ios)-v((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))-(\d{12})$/

function compareVersions(a, b) {
  const left = a.split('.').map(BigInt)
  const right = b.split('.').map(BigInt)
  const index = left.findIndex((part, slot) => part !== right[slot])
  return index === -1 ? 0 : left[index] > right[index] ? 1 : -1
}

/** 选择阿里云全平台发布。历史 iOS 标签作为首次全平台发布的版本下限。 */
export function planRelease({ version, stamp, commit, requestedTag, refs }) {
  if (!productVersion.test(version)) throw new Error('产品版本必须为 MAJOR.MINOR.PATCH。')
  const published = refs.flatMap(([name, sha]) => {
    const match = releaseTag.exec(name)
    return match ? [{ name, sha, version: match[1], release: match[2] }] : []
  })
  const newest = published.reduce((latest, item) => {
    if (!latest) return item
    const order = compareVersions(item.version, latest.version)
    return order > 0 || (order === 0 && item.release > latest.release) ? item : latest
  }, null)
  const previous = published.find(item =>
    item.name.startsWith('release-v') && item.sha === commit && item.version === version
      && item.version === newest?.version && item.release === newest?.release
      && !published.some(ref => ref.name === `ios-v${version}-${item.release}`),
  )
  let release = stamp
  let publish = false
  if (requestedTag) {
    const match = releaseTag.exec(requestedTag)
    if (!match || !requestedTag.startsWith('release-v') || match[1] !== version) {
      throw new Error('正式标签版本必须与 frontend/package.json 一致。')
    }
    release = match[2]
    if (published.some(item => item.name !== requestedTag
      && (compareVersions(item.version, version) > 0 || item.release >= release)
      && item.name !== `ios-v${version}-${release}`)) {
      throw new Error('正式标签落后于已有发布。')
    }
    publish = true
  } else if (previous) {
    release = previous.release
    publish = true
  } else if (!newest || compareVersions(version, newest.version) > 0) {
    publish = true
  }
  const match = /^(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/.exec(release)
  const parsed = match && new Date(`20${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:${match[6]}Z`)
  const build = parsed ? parsed.getTime() / 1000 : NaN
  if (!Number.isSafeInteger(build) || build <= 0 || build > 2100000000
      || parsed.toISOString().slice(2, 19).replace(/\D/g, '') !== release) {
    throw new Error('release 必须是有效的 12 位 UTC 时间，且可转换为 Android 构建号。')
  }
  return { version, release, build, publish, tag: `release-v${version}-${release}` }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [version, stamp, commit, requestedTag] = process.argv.slice(2)
  const refs = readFileSync(0, 'utf8').trim().split('\n').map(line => {
    const [tag, sha, peeled] = line.split(' ')
    return [tag, peeled || sha]
  })
  for (const [key, value] of Object.entries(planRelease({ version, stamp, commit, requestedTag, refs }))) {
    console.log(`${key}=${value}`)
  }
}
