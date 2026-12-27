import { publishPortalArtifact } from './xcode-cloud-portal.mjs'

const [path, version, build, release] = process.argv.slice(2)
if (!path || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)
    || !/^[1-9]\d{0,9}$/.test(build) || Number(build) > 2100000000) {
  throw new Error('Android 发布产物或版本无效。')
}
await publishPortalArtifact({
  path,
  version,
  build,
  platform: 'android',
  target: { slug: 'fridgeboard', release, token: process.env.MYFRIDGE_ANDROID_PORTAL_TOKEN },
})
