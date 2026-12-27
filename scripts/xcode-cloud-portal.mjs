import { createHash } from 'node:crypto'
import { createReadStream, openAsBlob } from 'node:fs'
import { pathToFileURL } from 'node:url'

const portal = 'https://app.myfridge.cn'

/** 仅在正式发布标签的归档中使用门户发布令牌。 */
export function portalReleaseTarget(env, version) {
  const match = /^ios-v([0-9]+\.[0-9]+\.[0-9]+)-([0-9]{12})$/.exec(env.CI_TAG ?? '')
  if (!match || env.CI_PULL_REQUEST_NUMBER || env.CI_PULL_REQUEST_ID) return null
  if (match[1] !== version) throw new Error('发布标签与 iOS 产品版本不一致。')
  return {
    slug: 'fridgeboard',
    release: match[2],
    token: env.FRIDGEBOARD_IOS_RELEASE_PORTAL_TOKEN,
  }
}

/** 确认门户记录指向刚验签的 IPA，包括条目、版本、构建号、长度及摘要。 */
export function validatePortalRelease(result, expected) {
  if (!result || Object.entries(expected).some(([key, value]) => result[key] !== value)) {
    throw new Error('门户上传回执与验签产物不一致。')
  }
}

/** 将已验签移动产物上传到中文门户，并验证回执确实指向同一文件。 */
export async function publishPortalArtifact({ path, version, build, platform, target }) {
  if (!target.token || !/^[0-9]{12}$/.test(target.release ?? '')) {
    throw new Error(`门户条目 ${target.slug} 缺少受限发布令牌或有效 release。`)
  }
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(path)) hash.update(chunk)
  const digest = hash.digest('hex')
  const file = await openAsBlob(path, { type: 'application/octet-stream' })
  const form = new FormData()
  form.set('platform', platform)
  form.set('variant', 'universal')
  form.set('version', version)
  form.set('build_number', build)
  form.set('release_notes', `release ${target.release} · Git ${process.env.CI_COMMIT ?? process.env.GITHUB_SHA ?? ''}`)
  const filename = platform === 'ios'
    ? `FridgeBoard-${version}-ios.ipa`
    : `FridgeBoard-${version}-android-${build}.apk`
  form.set('artifact', file, filename)
  const response = await fetch(`${portal}/api/apps/${target.slug}/releases`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${target.token}` },
    redirect: 'error',
    signal: AbortSignal.timeout(240000),
    body: form,
  })
  if (!response.ok) throw new Error(`门户 ${target.slug} 上传返回 HTTP ${response.status}。`)
  validatePortalRelease(await response.json(), {
    app_slug: target.slug,
    platform,
    version,
    build_number: build,
    file_size: file.size,
    sha256: digest,
  })
  console.log(`门户已验收 ${portal}/apps/${target.slug} · ${version} build ${build} · SHA-256 ${digest}`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [path, version, build] = process.argv.slice(2)
  const target = portalReleaseTarget(process.env, version)
  if (target) await publishPortalArtifact({ path, version, build, platform: 'ios', target })
}
