import { floePhoto, encryptedPhoto, digest } from './inbox-floe-fixture.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { networkOf, secureRoom, Inbox } from '../../public/tandem-inbox/bridge.mjs'
import { upload, download, maxBytes, mediaPath, avatarUri } from '../../public/tandem-inbox/media.mjs'
import {
  preview,
  timeline,
  webLink,
  contact,
  avatarInfo,
  displayName,
  matchesChat,
} from '../../public/tandem-inbox/history.mjs'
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

import { annotation, bridgeReason, copyPayload, retryDelay } from '../../public/tandem-inbox/actions.mjs'
test('Only known emoji annotations pass the plaintext exception', () => {
  const valid = { 'm.relates_to': { key: '👍', rel_type: 'm.annotation', event_id: '$ok' } }
  assert.equal(annotation(JSON.stringify(valid)), true)
  for (const invalid of [
    { ...valid, body: 'private' },
    { 'm.relates_to': { ...valid['m.relates_to'], key: 'private' } },
    { 'm.relates_to': { ...valid['m.relates_to'], event_id: '~local' } },
    { 'm.relates_to': { ...valid['m.relates_to'], note: 'secret' } },
  ]) {
    assert.equal(annotation(JSON.stringify(invalid)), false)
  }
})
test('Bounded retry applies only to encrypted messages and transient errors', () => {
  const msg = { getWireType: () => 'm.room.encrypted' }
  assert.equal(retryDelay(msg, 1, { name: 'ConnectionError' }), 850)
  assert.equal(retryDelay(msg, 2, { httpStatus: 502 }), 2400)
  assert.equal(retryDelay(msg, 3, { httpStatus: 502 }), -1)
  assert.equal(retryDelay(msg, 1, { httpStatus: 403 }), -1)
  assert.equal(retryDelay(msg, 1, { httpStatus: 429, getRetryAfterMs: () => 9000 }), -1)
  assert.equal(
    retryDelay(msg, 1, {
      httpStatus: 429,
      getRetryAfterMs: () => {
        throw Error()
      },
    }),
    -1,
  )
  assert.equal(retryDelay({ getWireType: () => 'm.reaction' }, 1, { httpStatus: 500 }), -1)
})
test('Bridge retries keep reply context, reference the first event and exclude internal errors', () => {
  const reply = { 'm.in_reply_to': { event_id: '$orig' } }
  const ev = event(
    '$a',
    'm.room.message',
    {
      body: 'caption',
      msgtype: 'm.image',
      filename: 'photo.jpg',
      file: { url: 'mxc://beeper.com/y', v: 'v2' },
      'm.relates_to': reply,
    },
    me,
  )
  const retried = copyPayload(ev, true)
  assert.equal(retried.filename, 'photo.jpg')
  assert.deepEqual(retried['m.relates_to'], reply)
  assert.deepEqual(retried['com.beeper.message_send_retry'], { original_event_id: '$a', retry_count: 1 })
  assert.equal(copyPayload(ev, false)['com.beeper.message_send_retry'], undefined)
  assert.equal(
    copyPayload(event('$b', 'm.room.message', retried, me), true)['com.beeper.message_send_retry']
      .retry_count,
    2,
  )
  assert.throws(() =>
    copyPayload(event('$x', 'm.room.message', { ...retried, 'com.beeper.view_limited': {} }, me)),
  )
  const diagnostic = bridgeReason(
    { reason: 'm.bridge_unavailable', error: 'private', internal_error: 'secret' },
    'Instagram',
  )
  assert.match(diagnostic, /Instagram/)
  assert.doesNotMatch(diagnostic, /private|secret/)
})
test('Actions reject deleting or resending other people’s messages', async () => {
  const room = fixture([event('$their', 'm.room.message', { body: 'theirs', msgtype: 'm.text' })])
  Object.assign(room, { getJoinedMembers: () => [], getReceiptsForEvent: () => [] })
  const inbox = new Inbox({
    getRoom: () => room,
    getUserId: () => me,
    redactEvent: assert.fail,
    sendMessage: assert.fail,
  })
  inbox.online = true
  for (const op of ['retry', 'resend', 'delete'])
    await assert.rejects(inbox.perform('id', { id: '$their', mine: true }, op), /Unavailable/)
})
test('A matching server echo replaces a failed local record even after reopening', () => {
  const ev = event('$arrived', 'm.room.message', { body: 'one copy', msgtype: 'm.text' }, me)
  ev.getUnsigned = () => ({ transaction_id: 'txn' })
  const room = fixture([ev])
  Object.assign(room, { getJoinedMembers: () => [], getReceiptsForEvent: () => [] })
  const inbox = new Inbox({ getRoom: () => room, getUserId: () => me })
  inbox.failedSends.set('txn', { room: 'id', content: ev.getContent(), at: 0, reason: 'disconnected' })
  const rows = inbox.history('id')
  assert.equal(rows.length, 1)
  assert.ok(!rows[0].failed)
  assert.equal(inbox.failedSends.size, 0)
})

test('Avatar references never follow supplied URLs or reuse their query parameters', () => {
  assert.equal(
    avatarUri('https://matrix.beeper.com/_matrix/media/v3/download/beeper.com/id123?ignored=1'),
    'mxc://beeper.com/id123',
  )
  assert.equal(
    avatarUri('https://hs.beeper.com/_matrix/client/v1/media/thumbnail/beeper.local/Ab-c_d?width=128'),
    'mxc://beeper.local/Ab-c_d',
  )
  for (const candidate of [
    'https://tracker.test/pixel',
    'https://matrix.beeper.com.attacker.test/_matrix/media/v3/download/test/a',
    'mxc://beeper.com/../login',
    'https://matrix.beeper.com/_matrix/media/v3/download/beeper.com/..%2flogin',
    'localmxc://beeper.com/abc',
    'mxc://beeper.local/a?access_token=x',
  ]) {
    assert.equal(avatarUri(candidate), '')
  }
})

test('Bridge encrypted membership and room avatars preserve the key and hash', async () => {
  const packet = sdk.Attachment.encrypt(new Uint8Array([41, 42, 43]))
  const file = { ...JSON.parse(packet.mediaEncryptionInfo), url: 'mxc://beeper.com/profile-x' }
  const body = Buffer.from(packet.encryptedData)
  packet.free()
  const data = { 'org.matrix.msc3414.file': file }
  const person = contact(
    { getMember: () => ({ events: { member: { getContent: () => data } } }) },
    '@a:beeper.local',
  )
  assert.equal(person.avatar, file.url)
  assert.deepEqual(person.avatarFile, avatarInfo(data).avatarFile)
  const photo = await download(
    { avatar: true, url: person.avatar, file: person.avatarFile },
    sdk,
    async (path) => {
      assert.ok(path.includes('/download/'))
      return new Response(body)
    },
  )
  assert.deepEqual([...new Uint8Array(await photo.arrayBuffer())], [41, 42, 43])
})

function lazyRoom({
  peer,
  network = 'instagram',
  id = '!dm',
  avatar,
  kind = 'dm',
  size = 2,
  loaded = false,
} = {}) {
  const bot = '@bridge:beeper.local'
  const meta = event(
    'meta',
    'm.bridge',
    { protocol: { id: network }, bridgebot: bot, 'com.beeper.room_type.v2': kind },
    bot,
  )
  const room = fixture([], network, false)
  const people = loaded ? [{ userId: peer }] : []
  return Object.assign(room, {
    roomId: id,
    name: 'Test',
    currentState: {
      getStateEvents: (key) =>
        key === 'm.bridge'
          ? [meta]
          : key === 'm.room.avatar' && avatar
            ? event('avatar', 'm.room.avatar', { url: avatar })
            : null,
    },
    getUnreadNotificationCount: () => 0,
    getAccountData: () => undefined,
    getLiveTimeline: () => ({ getEvents: () => [], getPaginationToken: () => null }),
    getJoinedMemberCount: () => size,
    getJoinedMembers: () => people,
    getAvatarFallbackMember: () => undefined,
    guessDMUserId: () => bot,
    loadMembersIfNeeded: assert.fail,
  })
}
function lazySession(rooms, direct = {}) {
  const inbox = new Inbox({
    getRoom: (id) => rooms.find((r) => r.roomId === id),
    getRooms: () => rooms,
    getUserId: () => me,
    getUser: () => undefined,
    getAccountData: () => ({ getContent: () => direct }),
  })
  inbox.online = true
  return inbox
}
test('An absent lazy member is recovered by the joined roster, with concurrent requests coalesced', async () => {
  const room = lazyRoom(),
    inbox = lazySession([room]),
    calls = []
  inbox.request = async (path) => {
    calls.push(path)
    return path.endsWith('joined_members')
      ? Response.json({
          joined: {
            [me]: { avatar_url: 'mxc://beeper.com/me' },
            '@bridge:beeper.local': { avatar_url: 'mxc://beeper.com/bot' },
            '@other:beeper.local': { display_name: 'Test', avatar_url: 'mxc://beeper.com/other' },
          },
        })
      : Response.json({}, { status: 404 })
  }
  const [r] = inbox.rooms()
  const [a, b] = await Promise.all([inbox.photoCandidates(r.id, r), inbox.photoCandidates(r.id, r)])
  assert.deepEqual(a, b)
  assert.deepEqual(a.result.map((p) => p.avatar).filter(Boolean), ['mxc://beeper.com/other'])
  assert.equal(calls.filter((s) => s.endsWith('joined_members')).length, 1)
  assert.ok(!calls.some((s) => s.includes('bridge%3A') || s.includes('sample%3A')))
})
test('Only the same account on the same network can reuse its direct conversation avatar', async () => {
  const peer = '@one:beeper.local'
  const dm = lazyRoom({ avatar: 'mxc://beeper.com/direct' })
  const group = lazyRoom({ id: '!group', size: 50, kind: 'group_dm', avatar: 'mxc://beeper.com/group' })
  const other = lazyRoom({ id: '!other', size: 50, network: 'whatsapp', kind: 'group_dm' })
  const inbox = lazySession([dm, group, other], { [peer]: [dm.roomId] })
  inbox.rooms()
  const known = (id, user) =>
    inbox
      .knownPhotos(id, { id: user, name: 'Test' })
      .map((p) => p.avatar)
      .filter(Boolean)
  assert.deepEqual(known(group.roomId, peer), ['mxc://beeper.com/direct'])
  assert.deepEqual(known(group.roomId, '@two:beeper.local'), [])
  assert.deepEqual(known(other.roomId, peer), [])
  inbox.request = async (path) => {
    assert.ok(!path.endsWith('/joined_members'))
    return Response.json({}, { status: 404 })
  }
  await inbox.photoCandidates(group.roomId, { isRoom: true })
})
test('A thumbnail timeout falls through to the authenticated original', async () => {
  const calls = []
  const blob = await download({ avatar: true, url: 'mxc://beeper.com/photo' }, sdk, async (path) => {
    calls.push(path)
    if (path.includes('/thumbnail/')) throw new DOMException('Timed out', 'TimeoutError')
    return new Response('original')
  })
  assert.equal(await blob.text(), 'original')
  assert.equal(calls.length, 2)
  assert.equal(calls[1], '/client/v1/media/download/beeper.com/photo')
})

test('A throwing profile endpoint does not discard independent membership photos', async () => {
  const uid = '@one:beeper.local'
  const room = lazyRoom({ peer: uid, loaded: true })
  const inbox = lazySession([room])
  const [record] = inbox.rooms()
  inbox.avatarLookup = async (key, path) => {
    if (path.includes('/profile/')) throw Error('Profile lookup failed')
    if (path.includes('m.room.member/')) return { data: { avatar_url: 'mxc://beeper.com/fromMember' } }
    return {}
  }
  const photos = await inbox.photoCandidates(room.roomId, record)
  assert.ok(photos.result.some((p) => p.avatar === 'mxc://beeper.com/fromMember'))
})

test('A direct chat defers its missing room avatar until the member photo fails', async () => {
  const peer = '@other:beeper.local'
  const room = lazyRoom({ peer, loaded: true })
  const inbox = lazySession([room], { [peer]: [room.roomId] })
  const calls = []
  inbox.request = async (path) => {
    calls.push(path)
    if (path.endsWith('/m.room.avatar')) return Response.json({ url: 'mxc://beeper.com/backup' })
    if (path.endsWith('/avatar_url')) return Response.json({ avatar_url: 'mxc://beeper.com/profile' })
    return Response.json({}, { status: 404 })
  }
  const [record] = inbox.rooms()
  const photos = await inbox.photoCandidates(room.roomId, record)
  assert.ok(photos.result.some((p) => p.avatar === 'mxc://beeper.com/profile'))
  assert.ok(photos.roomFallback)
  assert.ok(!calls.some((path) => path.endsWith('/m.room.avatar')))
  const [fallback] = await inbox.fallbackRoomPhotos(room.roomId)
  assert.equal(fallback.avatar, 'mxc://beeper.com/backup')
  await inbox.fallbackRoomPhotos(room.roomId)
  assert.equal(calls.filter((path) => path.endsWith('/m.room.avatar')).length, 1)
})

test('Beeper ghost suffixes are hidden on names and read receipts without changing identities', () => {
  const uid = '@whatsapp_lid-123:beeper.local'
  const name = 'Willow (studio) (' + uid + ')'
  const room = { getMember: () => ({ name }) }
  assert.equal(displayName(name), 'Willow (studio)')
  assert.equal(contact(room, uid).id, uid)
  assert.equal(contact(room, uid).name, 'Willow (studio)')
  assert.equal(contact({ getMember: () => null }, uid).name, 'WhatsApp contact')
  assert.equal(displayName('Willow (@photography)'), 'Willow (@photography)')
  assert.equal(displayName('Willow (@discord_42:beeper.com)'), 'Willow')
})
test('Search normalizes punctuation and accents across conversation, member and server names', () => {
  const group = { name: '(s)park', members: [{ name: 'Renée' }] }
  for (const name of ['spark', '(s)park', 'renee', '(']) assert.ok(matchesChat(group, name))
  assert.ok(!matchesChat(group, '#'))
  assert.ok(matchesChat({ name: '#photo-walks', server: 'Film Club' }, 'filmclub'))
})
test('Only joined Discord conversations with supported bridge metadata are included', () => {
  for (const id of ['discord', 'discordgo', 'fi.mau.discord', 'mautrix-discord']) {
    assert.equal(networkOf(fixture([], id)), 'Discord')
    assert.equal(secureRoom(fixture([], id, false)), false)
  }
  assert.equal(networkOf(fixture([], 'other-discord')), false)
  const space = fixture([], 'discordgo')
  const state = space.currentState.getStateEvents
  space.currentState.getStateEvents = (k) =>
    k === 'm.room.create' ? event('create', k, { type: 'm.space' }) : state(k)
  assert.equal(networkOf(space), false)
  const spoof = fixture([], 'discord')
  spoof.currentState.getStateEvents = (k) =>
    k === 'm.bridge' ? [event('meta', k, { protocol: { id: 'discord' } }, '@bot:example.org')] : []
  assert.equal(networkOf(spoof), false)
})
const openPhoto = (file, bytes = encryptedPhoto) =>
  download({ url: floePhoto.url, file, mime: 'image/gif' }, sdk, async () => new Response(bytes))
test('Beeper FLOE v1 and MSC4571 attachments authenticate a known mautrix-go ciphertext before use', async () => {
  for (const file of [floePhoto, { ...floePhoto, v: 'v3', hashes: { sha256: digest } }]) {
    const photo = await openPhoto(file)
    assert.equal(photo.type, 'image/gif')
    assert.equal(
      Buffer.from(await photo.arrayBuffer()).toString('base64'),
      'R0lGODlhAQABAPAAAAAA/wAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==',
    )
  }
})
test('Malformed header, missing fields, truncation, corrupt data and mismatched digest expose no file', async () => {
  const broken = Buffer.from(encryptedPhoto)
  broken[33] ^= 1
  await assert.rejects(openPhoto(floePhoto, broken), /Verification failed/)
  await assert.rejects(openPhoto(floePhoto, encryptedPhoto.subarray(0, -1)), /Verification failed/)
  await assert.rejects(openPhoto({ ...floePhoto, floe_header: 'invalid' }), /Verification failed/)
  await assert.rejects(openPhoto({ ...floePhoto, floe_key: 'A'.repeat(43) }), /Verification failed/)
  await assert.rejects(openPhoto({ ...floePhoto, hashes: { sha256: 'A'.repeat(43) } }), /Verification failed/)
  await assert.rejects(openPhoto({ ...floePhoto, floe_header: '' }), { permanent: true })
})
test('WhatsApp reload requests require explicit interaction after an expired file response', async () => {
  const paths = []
  const request = async (path) => {
    paths.push(path)
    if (paths.length === 1)
      return Response.json({ errcode: 'COM.BEEPER.MEDIA_RELOAD_NEEDED' }, { status: 404 })
    return new Response(encryptedPhoto)
  }
  const media = { url: floePhoto.url, file: floePhoto }
  await assert.rejects(download(media, sdk, request), { fromPhone: true })
  assert.deepEqual(paths, ['/client/v1/media/download/beeper.com/floePhoto'])
  const photo = await download(media, sdk, request, null, null, true)
  assert.equal(photo.size, 43)
  assert.equal(paths[1], paths[0] + '?com.beeper.interactive_download_request=true')
})
