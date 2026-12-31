import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { Inbox, instagramRoom, providerFetch, secureRoom } from '../../public/tandem-inbox/bridge.mjs'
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
