import assert from 'node:assert/strict'
import test from 'node:test'
import { exchange } from '../../netlify/functions/tandem-pair.mjs'
import { memory } from './memory.mjs'
test('same origin, slot expiry, collision rejection and first answer wins', async () => {
  const store = memory()
  const id = 'a'.repeat(64),
    origin = 'https://jack-luo.com'
  const run = (op, fields = {}, when = 0, from = origin) =>
    exchange(
      new Request(origin + '/tandem-pair', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: from },
        body: JSON.stringify({ op, id, body: 'X'.repeat(128), ...fields }),
      }),
      store,
      when,
    )
  assert.equal((await run('create', {}, 0, 'https://other.invalid')).status, 403)
  assert.equal((await run('create', { body: '42' })).status, 400)
  assert.equal((await run('create')).status, 200)
  assert.equal((await run('create')).status, 409)
  assert.equal((await run('read', { id: 'a'.repeat(63) + 'b' })).status, 410)
  const race = await Promise.all([run('answer'), run('answer')])
  assert.deepEqual(race.map((r) => r.status).sort(), [200, 409])
  assert.equal((await run('read', {}, 120001)).status, 410)
  assert.equal((await run('create', {}, 120010)).status, 200)
  assert.equal((await run('close', {}, 120020)).status, 200)
  assert.equal((await run('read', {}, 120030)).status, 410)
})

import { steps } from '../../netlify/functions/tandem-steps.mjs'
test('snapshot host and single guest, one action per image and hard expiry', async () => {
  const store = memory()
  const host = 'a'.repeat(64),
    guest = 'b'.repeat(64),
    stranger = 'c'.repeat(64),
    id = 'd'.repeat(64)
  const origin = 'https://jack-luo.com'
  const run = async (op, auth, seq = 0, now = 0, data = 'X'.repeat(104)) => {
    const request = new Request(origin + '/tandem-steps', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin },
      body: JSON.stringify({ op, auth, id, seq, data }),
    })
    return steps(request, store, now)
  }
  assert.equal((await run('open', host)).status, 200)
  assert.equal((await run('claim', guest)).status, 200)
  assert.equal((await run('claim', stranger)).status, 409)
  assert.equal((await run('poll', stranger)).status, 403)
  assert.equal((await run('frame', guest, 1)).status, 403)
  assert.equal((await run('command', guest)).status, 409)
  assert.deepEqual(await (await run('poll', guest)).json(), { seq: 0 })
  assert.equal((await run('frame', host, 1)).status, 200)
  assert.equal((await run('frame', host, 2)).status, 409)
  assert.equal((await run('command', host, 1)).status, 403)
  const results = await Promise.all([run('command', guest, 1), run('command', guest, 1)])
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409])
  assert.equal((await run('frame', host, 2, 2200)).status, 200)
  assert.equal((await run('command', guest, 1, 2250)).status, 409)
  assert.equal((await run('poll', guest, 1, 600001)).status, 410)
  assert.equal((await run('open', host, 0, 601000)).status, 200)
  assert.equal((await run('claim', stranger, 0, 721001)).status, 410)
})
