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
