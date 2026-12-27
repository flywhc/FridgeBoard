import assert from 'node:assert/strict'
import { test } from 'node:test'

import { planIosReleaseTag } from './ios-release-tag.mjs'

const release = '261227124500'
const tags = ['v9.0.0', 'ios-v0.2.9-261226180233', 'ios-v0.2.17-261226194911']

test('只为更高的正式版本生成本次镜像对应的标签', () => {
  assert.equal(planIosReleaseTag('0.2.18', release, tags), 'ios-v0.2.18-261227124500')
  assert.equal(planIosReleaseTag('0.3.0', release, tags), 'ios-v0.3.0-261227124500')
  assert.equal(planIosReleaseTag('0.2.10', release, tags.slice(0, 2)), 'ios-v0.2.10-261227124500')
})

test('同一版本、重跑及降级都不触发门户发布', () => {
  assert.equal(planIosReleaseTag('0.2.17', release, tags), null)
  assert.equal(planIosReleaseTag('0.2.16', release, tags), null)
  assert.equal(planIosReleaseTag('0.2.18', '261227124501', [...tags, 'ios-v0.2.18-261227124500']), null)
})

test('发布拒绝无效版本和镜像编号', () => {
  assert.throws(() => planIosReleaseTag('0.2.18-beta', release, tags), /格式无效/)
  assert.throws(() => planIosReleaseTag('0.2.18', 'dev', tags), /格式无效/)
})
