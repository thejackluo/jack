import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { link } from '../../netlify/functions/tandem-link.mjs'
import { memory } from './memory.mjs'
const id = '1'.repeat(64),
  desk = '2'.repeat(64),
  phone = '3'.repeat(64),
  claim = '4'.repeat(64)
const proof = createHash('sha256').update(claim).digest('hex')
function fixture() {
  const store = memory()
  return async (op, auth, props = {}, time = 0, origin = 'https://example.com') =>
    link(
      new Request('https://example.com/tandem-link', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin },
        body: JSON.stringify({ id, auth, op, ...props }),
      }),
      store,
      time,
    )
}
test('origin, one-use claim, role secrets, concurrent updates and disconnect', async () => {
  const send = fixture()
  assert.equal((await send('create', desk, { proof }, 0, 'https://other.test')).status, 403)
  assert.equal((await send('create', desk, { proof })).status, 200)
  assert.equal((await send('create', phone, { proof })).status, 409)
  assert.equal((await send('join', phone, { claim: id })).status, 403)
  assert.deepEqual(
    (await Promise.all([send('join', phone, { claim }), send('join', phone, { claim })]))
      .map((x) => x.status)
      .sort(),
    [200, 409],
  )
  assert.equal((await send('sync', id)).status, 403)
  assert.equal((await send('sync', desk, { data: 'bad', seq: 2 })).status, 400)
  const both = await Promise.all([
    send('sync', desk, { seq: 2, data: claim }),
    send('sync', phone, { seq: 1, data: proof }),
  ])
  assert.ok(both.every((x) => x.ok))
  await send('sync', desk, { seq: 1, data: id })
  assert.equal((await (await send('sync', phone)).json()).data, claim)
  assert.equal((await (await send('sync', desk)).json()).data, proof)
  assert.equal((await (await send('sync', phone, { seen: 2 })).json()).data, undefined)
  assert.equal((await send('close', id)).status, 403)
  assert.equal((await send('close', phone)).status, 200)
  assert.equal((await send('sync', desk)).status, 410)
})
test('idle, unclaimed and paired sessions expire independently of the UI', async () => {
  for (const limit of [60000, 180000, 1200000]) {
    const send = fixture()
    await send('create', desk, { proof })
    if (limit === 1200000) await send('join', phone, { claim })
    if (limit !== 60000)
      for (let t = 30000; t < limit; t += 30000) {
        assert.ok((await send('sync', desk, {}, t)).ok)
        if (limit === 1200000) assert.ok((await send('sync', phone, {}, t)).ok)
      }
    assert.equal((await send('sync', desk, {}, limit)).status, 410)
  }
})
test('reply mode holds the newest draft during an iPhone app switch, with bounded expiry', async () => {
  for (const max of [120000, 300000, 1200000]) {
    const send = fixture()
    await send('create', desk, { proof, replies: true })
    await send('join', phone, { claim })
    for (let t = 30000; t < max; t += 30000) {
      assert.ok((await send('sync', desk, { seq: t, data: claim }, t)).ok)
      if (max === 1200000 && t % 240000 === 0) assert.ok((await send('sync', phone, {}, t)).ok)
    }
    const resume = await send('sync', phone, {}, max)
    if (max === 120000) {
      assert.ok(resume.ok)
      const body = await resume.json()
      assert.equal(body.seq, 90000)
      assert.equal(body.data, claim)
    } else assert.equal(resume.status, 410)
  }
  const send = fixture()
  await send('create', desk, { proof, replies: true })
  await send('join', phone, { claim })
  assert.equal((await send('sync', phone, {}, 61000)).status, 410)
})
