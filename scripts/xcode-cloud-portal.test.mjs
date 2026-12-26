import assert from 'node:assert/strict'
import { test } from 'node:test'

import { portalReleaseTarget, validatePortalRelease } from './xcode-cloud-portal.mjs'

test('验收分支只使用自己的门户密钥，PR 和普通分支不分发', () => {
  const env = {
    CI_BRANCH: 'jason/myfridge-rehearsal',
    VITE_APP_RELEASE: '261226180233',
    FRIDGEBOARD_IOS_REHEARSAL_PORTAL_TOKEN: 'rehearsal-token',
    FRIDGEBOARD_IOS_RELEASE_PORTAL_TOKEN: 'release-token',
  }
  assert.deepEqual(portalReleaseTarget(env, '0.2.17'), {
    slug: 'fridgeboard-rehearsal', release: '261226180233', token: 'rehearsal-token',
  })
  assert.equal(portalReleaseTarget({ ...env, CI_BRANCH: 'main' }, '0.2.17'), null)
  assert.equal(portalReleaseTarget({ ...env, CI_PULL_REQUEST_NUMBER: '1' }, '0.2.17'), null)
})

test('正式发布必须以匹配包版本的 iOS 标签显式触发', () => {
  const env = { CI_TAG: 'ios-v0.2.18-261226180233', FRIDGEBOARD_IOS_RELEASE_PORTAL_TOKEN: 'release-token' }
  assert.deepEqual(portalReleaseTarget(env, '0.2.18'), {
    slug: 'fridgeboard', release: '261226180233', token: 'release-token',
  })
  assert.equal(portalReleaseTarget({ ...env, CI_TAG: 'v0.2.18' }, '0.2.18'), null)
  assert.throws(() => portalReleaseTarget(env, '0.2.17'), /版本不一致/)
})

test('门户回执必须对应目标构建及同一签名文件', () => {
  const expected = { app_slug: 'fridgeboard-rehearsal', build_number: '1798310151', sha256: 'a'.repeat(64) }
  validatePortalRelease({ ...expected, status: 'active' }, expected)
  assert.throws(() => validatePortalRelease({ ...expected, sha256: 'b'.repeat(64) }, expected), /不一致/)
})
