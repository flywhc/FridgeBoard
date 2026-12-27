import assert from 'node:assert/strict'
import { test } from 'node:test'

import { planRelease } from './myfridge-release-plan.mjs'

const prior = [['ios-v0.2.17-261226194911', 'old']]
const input = { version: '0.2.17', stamp: '261227120000', commit: 'main', refs: prior }

test('main 普通提交只构建，升版本生成一个全平台正式标签', () => {
  assert.equal(planRelease(input).publish, false)
  assert.equal(planRelease({ ...input, version: '0.2.16' }).publish, false)
  const plan = planRelease({ ...input, version: '0.2.18' })
  assert.equal(plan.publish, true)
  assert.equal(plan.tag, 'release-v0.2.18-261227120000')
  assert.equal(plan.build, Date.parse('2026-12-27T12:00:00Z') / 1000)
})

test('同版本重发要求新正式标签，重跑沿用同一次 release', () => {
  const requestedTag = 'release-v0.2.17-261227110000'
  const refs = [...prior, [requestedTag, 'main'], ['ios-v0.2.17-261227110000', 'main']]
  assert.equal(planRelease({ ...input, refs, requestedTag }).release, '261227110000')
  assert.equal(planRelease({ ...input, refs }).publish, false)
  assert.equal(planRelease({ ...input, refs, commit: 'next' }).publish, false)
  assert.equal(planRelease({ ...input, refs: [...prior, ['release-v0.2.18-261227110000', 'main']], version: '0.2.18' }).release, '261227110000')
  assert.throws(() => planRelease({ ...input, requestedTag: 'release-v0.2.17-261226190000' }), /落后/)
  assert.throws(() => planRelease({ ...input, requestedTag: 'release-v0.2.18-261227110000' }), /一致/)
  assert.throws(() => planRelease({ ...input, stamp: '261230260000' }), /有效/)
})
