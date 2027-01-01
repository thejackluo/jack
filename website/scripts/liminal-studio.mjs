// Optional Linux check. Uses a fresh temporary profile. Never sign in or start a model turn.
import assert from 'node:assert/strict'
import { withCodex, threadParams } from '../netlify/codex-runtime.mjs'
await withCodex(null, AbortSignal.timeout(105000), async ({ call }) => {
  const account = await call('account/read', { refreshToken: false })
  assert.equal(account.account, null)
  const list = await call('model/list', { limit: 100 })
  const result = await call('thread/start', threadParams(list.data[0].model))
  assert.equal(result.isolatedDynamicTools, true)
  assert.equal(result.thread.ephemeral, true)
  assert.deepEqual(result.thread.environments, [])
  console.log('Signed-out Codex runtime passed. Empty tool set, no environment and no model turn.')
})
