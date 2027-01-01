import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import {
  Inbox,
  SyncConnection,
  instagramRoom,
  providerFetch,
  secureRoom,
} from '../../public/tandem-inbox/bridge.mjs'
import { validAlbum } from '../../public/tandem/viewer.mjs'
function room({
  id = 'instagramgo',
  sender = '@instagrambot:beeper.local',
  joined = true,
  encrypted = true,
  redacted = false,
} = {}) {
  const bridge = {
    getSender: () => sender,
    isRedacted: () => redacted,
    getContent: () => ({ protocol: { id }, bridgebot: '@instagrambot:beeper.local' }),
  }
  return {
    name: 'Instagram',
    getMyMembership: () => (joined ? 'join' : 'leave'),
    currentState: {
      getStateEvents: (key) =>
        key === 'm.bridge'
          ? [bridge]
          : key === 'm.room.encryption'
            ? encrypted
              ? { getContent: () => ({ algorithm: 'm.megolm.v1.aes-sha2' }) }
              : null
            : [],
    },
  }
}
test('Familiar room names, unrelated bridges, abandoned rooms and mismatched senders are excluded', () => {
  assert.equal(secureRoom(room()), true)
  assert.equal(secureRoom(room({ id: 'fi.mau.instagram' })), true)
  for (const opts of [
    { id: 'other' },
    { sender: '@fake:beeper.local' },
    { sender: '@instagrambot:example.org' },
    { joined: false },
    { redacted: true },
  ])
    assert.equal(instagramRoom(room(opts)), false)
  assert.equal(secureRoom(room({ encrypted: false })), false)
})
test('Only the provider is allowed. Plaintext sends and authentication in the URL stop before fetching', () => {
  for (const url of [
    'https://example.org/_matrix/client/v3/login',
    'https://matrix.beeper.com/other',
    'https://matrix.beeper.com/_matrix/client/v3/sync?access_token=fake',
    'https://matrix.beeper.com/_matrix/client/v3/rooms/!a/send/m.room.message/txn',
  ])
    assert.throws(() => providerFetch(url), /Unexpected|plaintext/)
})
test('Room or selection changes during an asynchronous encryption check block sends', async () => {
  let selected = true
  let r = room()
  let change = () => {
    selected = false
  }
  const session = new Inbox({
    getRoom: () => r,
    getCrypto: () => ({
      isEncryptionEnabledInRoom: async () => {
        change()
        return true
      },
    }),
    sendTextMessage: () => assert.fail('unexpected send'),
  })
  session.online = true
  await assert.rejects(
    session.send('x', 'hello', () => selected),
    /Unavailable/,
  )
  selected = true
  change = () => {
    r = room({ joined: false })
  }
  await assert.rejects(
    session.send('x', 'hello', () => selected),
    /Unavailable/,
  )
})
test('Device comparison needs explicit approval. Cancellation prevents late approval.', async () => {
  const req = new EventEmitter(),
    verifier = new EventEmitter()
  let confirms = 0,
    cancels = 0
  req.phase = 'ready'
  req.cancel = async () => {
    cancels++
  }
  req.startVerification = async () => verifier
  const stages = []
  verifier.verify = async () => {
    verifier.emit('show_sas', {
      sas: { emoji: [['🐈', 'Cat']] },
      confirm: async () => {
        confirms++
      },
    })
    await new Promise(() => {})
  }
  const session = new Inbox(
    { getCrypto: () => ({ requestOwnUserVerification: async () => req }) },
    { Ready: 'ready', Started: 'started', Done: 'done', Cancelled: 'cancelled' },
  )
  const task = session.verify((stage) => stages.push(stage))
  await new Promise((r) => setImmediate(r))
  assert.deepEqual(stages, ['symbols'])
  assert.equal(confirms, 0)
  task.cancel()
  await task.confirm()
  assert.equal(cancels, 1)
  assert.equal(confirms, 0)
})
test('The viewer accepts only a valid index in a collection of 1 to 12 images', () => {
  const valid = { id: 1, index: 0, size: 1 }
  assert.ok(validAlbum(valid))
  for (const changes of [
    { id: 0 },
    { index: 1 },
    { index: -1 },
    { size: 13 },
    { size: 0 },
    { index: '0' },
    { size: 2.5 },
  ])
    assert.ok(!validAlbum({ ...valid, ...changes }))
})

const syncUrl = 'https://matrix.beeper.com/_matrix/client/v3/sync?since=saved_1&timeout=10000&filter=2'
test('A stalled incremental sync can wake without losing its cursor or starting parallel polls', async () => {
  const requests = []
  const transport = new SyncConnection(async (url, { signal }) => {
    requests.push(new URL(url))
    if (requests.length === 1)
      return new Promise((resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason)))
    return Response.json({ next_batch: 'saved_2' })
  }, new AbortController().signal)
  const poll = transport.poll(syncUrl, { method: 'GET' })
  assert.equal(transport.wake(true), false)
  transport.current.progress -= 6000
  assert.equal(transport.wake(true), true)
  await new Promise((resolve) => setImmediate(resolve))
  assert.equal(transport.wake(true), true)
  assert.deepEqual(await (await poll).json(), { next_batch: 'saved_2' })
  assert.equal(requests.length, 2)
  assert.equal(requests[1].searchParams.get('timeout'), '0')
  for (const key of ['since', 'filter'])
    assert.equal(requests[0].searchParams.get(key), requests[1].searchParams.get(key))
  assert.equal(transport.current, null)
})

test('The reconnect button can cancel a stalled response after the headers arrived', async () => {
  const transport = new SyncConnection(
    async (url, { signal }) =>
      new Response(
        new ReadableStream({
          start(stream) {
            stream.enqueue(new TextEncoder().encode('{"next_batch":'))
            signal.addEventListener('abort', () => stream.error(signal.reason))
          },
        }),
      ),
    new AbortController().signal,
  )
  const body = (await transport.poll(syncUrl, {})).json()
  await new Promise((resolve) => setImmediate(resolve))
  assert.equal(transport.wake(), false)
  transport.current.progress -= 16000
  assert.equal(transport.wake(), true)
  await assert.rejects(body, { name: 'AbortError' })
  assert.equal(transport.current, null)
})

test('A cold start, authentication failure, or explicit rate limit never triggers a fast replay', async () => {
  for (const [status, headers, cold] of [
    [401, {}, false],
    [429, {}, false],
    [503, { 'Retry-After': '60' }, false],
    [502, {}, true],
  ]) {
    let requests = 0
    const transport = new SyncConnection(async () => {
      requests++
      return new Response('error', { status, headers })
    }, new AbortController().signal)
    assert.equal((await transport.poll(cold ? syncUrl.split('?')[0] : syncUrl, {})).status, status)
    assert.equal(requests, 1)
  }
})
test('Leaving during automatic retry cancels the request and all subsequent work', async () => {
  const owner = new AbortController()
  let calls = 0
  const transport = new SyncConnection(async () => {
    calls++
    throw new TypeError('network')
  }, owner.signal)
  transport.interrupted = () => owner.abort()
  await assert.rejects(transport.poll(syncUrl, {}), { name: 'AbortError' })
  assert.equal(calls, 1)
})
test('An authenticated session check cannot mark an offline account live', async () => {
  const session = new Inbox({ getUserId: () => '@test:beeper.com' })
  session.request = async (path) => {
    assert.equal(path, '/client/v3/account/whoami')
    return Response.json({ user_id: '@test:beeper.com' })
  }
  assert.equal(await session.checkSession(), 'Session verified')
  assert.equal(session.online, false)
  session.request = async () => Response.json({ user_id: '@other:beeper.com' })
  assert.equal(await session.checkSession(), 'Session could not be verified')
  session.request = async () => new Response('', { status: 401 })
  assert.equal(await session.checkSession(), 'Session not accepted')
})

test('A slow encrypted device write cannot hold up the next sync or produce mixed checkpoints', async () => {
  const { Device } = await import('../../public/tandem-inbox/device.mjs')
  const device = new Device()
  const gate = Promise.withResolvers()
  const writes = []
  device.save = async (id, data) => {
    assert.equal(id, 'sync')
    writes.push([data.nextBatch, data.roomsData.join['!test'].count])
    if (writes.length === 1) await gate.promise
  }
  class MemoryStore {
    getRoom() {
      return {}
    }
  }
  class SyncAccumulator {
    accumulate({ rooms, next_batch }) {
      this.value = { roomsData: rooms, nextBatch: next_batch }
    }
    getJSON() {
      return this.value
    }
  }
  const store = device.makeStore({ MemoryStore, SyncAccumulator }, () => true)
  const apply = (n) => store.setSyncData({ rooms: { join: { '!test': { count: n } } }, next_batch: 'n' + n })
  await apply(1)
  await new Promise((resolve) => setTimeout(resolve, 20))
  await apply(2)
  await apply(3)
  assert.deepEqual(writes, [['n1', 1]])
  gate.resolve()
  await new Promise((resolve) => setTimeout(resolve, 1600))
  assert.deepEqual(writes, [
    ['n1', 1],
    ['n3', 3],
  ])
  device.close()
})

test('Room discovery uses the next sync once, with the current cursor and filter', async () => {
  const calls = []
  const transport = new SyncConnection(async (url) => {
    calls.push(new URL(url).searchParams)
    return Response.json({ next_batch: 'saved_2' })
  }, new AbortController().signal)
  const inbox = new Inbox({ syncConnection: transport })
  inbox.online = true
  inbox.refreshChats()
  inbox.refreshChats()
  await (await transport.poll(syncUrl, { method: 'GET' })).json()
  await (await transport.poll(syncUrl, { method: 'GET' })).json()
  assert.equal(calls[0].get('full_state'), 'true')
  assert.equal(calls[0].get('since'), 'saved_1')
  assert.equal(calls[0].get('filter'), '2')
  assert.equal(calls[0].get('timeout'), '0')
  assert.equal(calls[1].has('full_state'), false)
  assert.equal(calls[1].get('timeout'), '10000')
})
