import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { networkOf, secureRoom, Inbox } from '../../public/tandem-inbox/bridge.mjs'
import { upload, download, maxBytes, mediaPath } from '../../public/tandem-inbox/media.mjs'
import { preview, timeline, webLink } from '../../public/tandem-inbox/history.mjs'
const sdk = createRequire(new URL('../client/package.json', import.meta.url))(
  '@matrix-org/matrix-sdk-crypto-wasm',
)
const me = '@sample:beeper.com'
function event(id, type, content, sender = '@a:beeper.local', redacted = false) {
  return {
    getId: () => id,
    getSender: () => sender,
    getTs: () => 1000,
    getContent: () => content,
    getType: () => type,
    isRedacted: () => redacted,
    isDecryptionFailure: () => false,
  }
}
function fixture(events = [], id = 'whatsapp', encrypted = true) {
  const bot = '@whatsappbot:beeper.local'
  const meta = event('meta', 'm.bridge', { protocol: { id }, bridgebot: bot }, bot)
  const encryption = event('config', 'm.room.encryption', { algorithm: 'm.megolm.v1.aes-sha2' })
  return {
    getMyMembership: () => 'join',
    currentState: {
      getStateEvents: (key) =>
        key === 'm.bridge' ? [meta] : key === 'm.room.encryption' ? (encrypted ? encryption : null) : [],
    },
    getLiveTimeline: () => ({ getEvents: () => events }),
    getMember: (id) => ({ name: id }),
    findEventById: (id) => events.find((e) => e.getId() === id),
  }
}
test('WhatsApp is recognized through bridge state. Outbound messages require supported room encryption', () => {
  for (const id of ['whatsapp', 'fi.mau.whatsapp', 'mautrix-whatsapp']) {
    assert.equal(networkOf(fixture([], id)), 'WhatsApp')
    assert.equal(secureRoom(fixture([], id)), true)
  }
  assert.equal(secureRoom(fixture([], 'whatsapp', false)), false)
  assert.equal(networkOf(fixture([], 'other-whatsapp')), false)
})
test('Reply navigation and reaction groups are stable across repeated events and redactions', () => {
  const rel = { 'm.relates_to': { rel_type: 'm.annotation', event_id: '$1', key: '❤️' } }
  const events = [
    event('$1', 'm.room.message', { body: 'Original', msgtype: 'm.text' }),
    event(
      '$2',
      'm.room.message',
      {
        body: '> <jack> Original\n\nReply',
        msgtype: 'm.text',
        'm.relates_to': { 'm.in_reply_to': { event_id: '$1' } },
      },
      me,
    ),
    event('$3', 'm.reaction', rel),
    event('$4', 'm.reaction', rel),
    event('$5', 'm.reaction', rel, me, true),
  ]
  const rows = timeline(fixture(events), me)
  assert.equal(rows.length, 2)
  assert.equal(rows[0].reactions[0].people.length, 1)
  assert.equal(rows[1].text, 'Reply')
  assert.equal(rows[1].replyId, '$1')
  assert.deepEqual(rows[0].replies, ['$2'])
})
test('Hidden or limited media never produce a preview. Link cards accept only Matrix images', () => {
  const c = {
    msgtype: 'm.image',
    body: 'secret',
    url: 'mxc://a/b',
    'com.beeper.linkpreviews': [{ 'og:image': 'mxc://a/b', matched_url: 'https://example.org' }],
  }
  const rows = timeline(
    fixture([
      event('$1', 'm.room.message', { ...c, 'com.beeper.view_limited': { count: 1 } }),
      event('$2', 'm.room.message', c, me, true),
      event('$3', 'm.room.encrypted', c),
    ]),
    me,
  )
  for (const row of rows) {
    assert.ok(!row.media && !row.card)
    assert.doesNotMatch(row.text, /secret/)
  }
  assert.equal(preview(c, '').media.url, 'mxc://a/b')
  assert.equal(
    preview({ 'm.url_previews': [{ 'og:image': 'https://tracker.example/img.png' }] }, 'https://example.org')
      .media,
    null,
  )
  for (const value of [
    'javascript:alert(1)',
    'file:///etc/hosts',
    'data:text/html,test',
    'https://foo@example.org',
  ])
    assert.equal(webLink(value), undefined)
  for (const value of ['mxc://../test', 'mxc://test/../login', 'mxc://test/x?a=b', 'https://example.org/a'])
    assert.throws(() => mediaPath(value))
})
test('Round-trip attachment uses the Matrix WASM implementation and rejects corrupt data', async () => {
  const file = new File(['a private message'], 'report.pdf', { type: 'application/pdf' })
  let bytes
  const result = await upload(
    file,
    sdk,
    async (path, init) => {
      assert.equal(path, '/media/v3/upload')
      bytes = init.body
      assert.notEqual(new TextDecoder().decode(bytes), 'a private message')
      return Response.json({ content_uri: 'mxc://beeper.com/x' })
    },
    () => true,
  )
  assert.equal(result.file.v, 'v2')
  const fetchFile = () =>
    download({ file: result.file, url: result.file.url }, sdk, async () => new Response(bytes))
  assert.equal(await (await fetchFile()).text(), 'a private message')
  bytes[0] ^= 1
  await assert.rejects(fetchFile())
  await assert.rejects(
    upload({ size: maxBytes + 1 }, sdk, assert.fail, () => true),
    /32 MB/,
  )
  await assert.rejects(download({ size: maxBytes + 1, url: result.file.url }, sdk, assert.fail), /too large/)
})
test('A changed selection during file upload blocks the message and its decryption key', async () => {
  let active = true,
    sent = false
  const room = fixture()
  const inbox = new Inbox(
    {
      getRoom: () => room,
      getCrypto: () => ({ isEncryptionEnabledInRoom: async () => true }),
      sendMessage: async () => {
        sent = true
      },
    },
    null,
    sdk,
  )
  inbox.online = true
  inbox.request = async () => {
    active = false
    return Response.json({ content_uri: 'mxc://beeper.com/uploaded' })
  }
  await assert.rejects(
    inbox.send('id', '', () => active, { file: new File(['test'], 'file.txt') }),
    /Unavailable/,
  )
  assert.equal(sent, false)
})
test('Reply and caption remain together in the encrypted room payload', async () => {
  const room = fixture([event('$old', 'm.room.message', { msgtype: 'm.text', body: 'Hi' })])
  let payload
  const inbox = new Inbox(
    {
      getRoom: () => room,
      getCrypto: () => ({ isEncryptionEnabledInRoom: async () => true }),
      sendMessage: async (id, c) => {
        payload = c
        return { event_id: '$new' }
      },
    },
    null,
    sdk,
  )
  inbox.online = true
  inbox.request = async () => Response.json({ content_uri: 'mxc://beeper.com/img' })
  await inbox.send('id', 'Caption', () => true, {
    file: new File(['img'], 'picture.jpg', { type: 'image/jpeg' }),
    replyId: '$old',
  })
  assert.equal(payload.msgtype, 'm.image')
  assert.equal(payload.body, 'Caption')
  assert.equal(payload.filename, 'picture.jpg')
  assert.equal(payload['m.relates_to']['m.in_reply_to'].event_id, '$old')
})
test('Only bridge events can mark an attachment delivered or failed', () => {
  const bot = '@whatsappbot:beeper.local'
  const receipt = (sender, status, other = {}) =>
    event(
      '$status',
      'com.beeper.message_send_status',
      { 'm.relates_to': { event_id: '$img' }, status, ...other },
      sender,
    )
  const events = [
    event('$img', 'm.room.message', { msgtype: 'm.image', url: 'mxc://a/photo', body: 'photo' }, me),
  ]
  const room = fixture(events)
  Object.assign(room, { getJoinedMembers: () => [], getReceiptsForEvent: () => [] })
  const inbox = new Inbox({ getRoom: () => room, getUserId: () => me })
  inbox.sent.add('$img')
  const check = () => inbox.history('room')[0]
  events.push(receipt('@untrusted:example.org', 'SUCCESS', { delivered_to_users: ['@friend:beeper.local'] }))
  assert.equal(check().delivery, 'Accepted by Beeper')
  events.push(receipt(bot, 'SUCCESS'))
  assert.equal(check().delivery, 'Sent to WhatsApp')
  events.push(receipt(bot, 'SUCCESS', { delivered_to_users: ['@friend:beeper.local'] }))
  assert.equal(check().delivery, 'Delivered')
  events.push(receipt(bot, 'FAIL_PERMANENT', { reason: 'com.beeper.unsupported_event' }))
  assert.equal(check().failed, true)
  assert.equal(check().delivery, 'Unsupported on this network')
})
test('Matrix download falls back without following off-site redirects and rejects invalid MXC addresses', async () => {
  const paths = []
  const blob = await download({ url: 'mxc://beeper.com/picture' }, sdk, async (path) => {
    paths.push(path)
    if (paths.length === 1) throw new TypeError('Redirect blocked')
    return new Response('ok')
  })
  assert.equal(await blob.text(), 'ok')
  assert.deepEqual(paths, [
    '/client/v1/media/download/beeper.com/picture',
    '/media/v3/download/beeper.com/picture?allow_redirect=false',
  ])
  await assert.rejects(
    download({ url: 'https://example.org/pixel' }, sdk, assert.fail),
    /Invalid Matrix media/,
  )
})
