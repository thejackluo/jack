import { readFile } from 'node:fs/promises'
import { floePhoto, encryptedPhoto } from './inbox-floe-fixture.mjs'
import { createRequire } from 'node:module'
const { Attachment } = createRequire(new URL('../client/package.json', import.meta.url))(
  '@matrix-org/matrix-sdk-crypto-wasm',
)
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { serve } from '../serve.mjs'
// Block every non-local request. No credentials or live account needed for these tests.
const server = await serve(new URL('../../public/', import.meta.url), 0)
const home = 'http://127.0.0.1:' + server.address().port
const url = home + '/tandem-inbox/'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
const context = await browser.newContext({ viewport: { width: 1366, height: 780 }, serviceWorkers: 'allow' })
const errors = [],
  outside = [],
  calls = [],
  sends = []
let tries = 0,
  sync = 0,
  seq = 0
const me = '@sample:beeper.com'
let initialFilter,
  uploaded,
  rejectUpload = false,
  statusUpdate
const markers = [],
  syncTokens = []
let offline = false,
  denyDownload = true,
  syncFailure = false,
  addRooms = false,
  dropSync = false,
  droppedIndex,
  sendFailures = 0,
  photoRevision = 1
const annotations = [],
  redactions = []
let phoneRequests = 0,
  redirected = false,
  blockSend = false
const friend = '@ig_123:beeper.local'
const pixel = Buffer.from('R0lGODlhAQABAPAAAAAA/wAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==', 'base64')
const packet = Attachment.encrypt(pixel)
const file = { ...JSON.parse(packet.mediaEncryptionInfo), url: 'mxc://beeper.com/holiday' }
const encrypted = Buffer.from(packet.encryptedData)
packet.free()
const bot = '@instagrambot:beeper.local'
const event = (type, content, key, sender = bot) => ({
  type,
  content,
  state_key: key,
  sender,
  event_id: '$fixture' + ++seq,
  origin_server_ts: Date.now() - 10000 + seq,
})
function chat(name, network, encrypted) {
  const bridge = network.startsWith('discord') ? '@discordbot:beeper.local' : bot
  const channel =
    network === 'discordgo'
      ? { network: { id: '4242', displayname: 'Film Club' }, channel: { displayname: 'lounge' } }
      : {}
  const waId = '@whatsapp_lid-123:beeper.local'
  const title = network === 'whatsapp' ? name + ' (' + waId + ')' : name
  const state = [
    event('m.room.create', { creator: me }, '', me),
    event('m.room.member', { membership: 'join', displayname: 'You' }, me, me),
    event('m.room.name', { name: title }, '', me),
    event(
      'm.bridge',
      { protocol: { id: network }, bridgebot: bridge, ...channel },
      'fi.mau.' + network,
      bridge,
    ),
  ]
  if (encrypted) state.push(event('m.room.encryption', { algorithm: 'm.megolm.v1.aes-sha2' }, '', me))
  if (name === 'Elm')
    state.push(
      event(
        'm.room.avatar',
        { 'org.matrix.msc3414.file': { ...file, url: 'mxc://beeper.com/EncryptedAvatar_42-Z' } },
        '',
      ),
    )
  if (name === 'Oak')
    state.push(event('m.room.member', { membership: 'join', displayname: 'Oak' }, friend, friend))
  const timeline = [
    event(
      'm.room.message',
      { msgtype: 'm.text', body: 'Hi <img src=x onerror=alert(1)>' },
      undefined,
      name === 'Oak' ? friend : bot,
    ),
  ]
  if (encrypted)
    timeline.push(event('m.room.encrypted', { algorithm: 'm.megolm.v1.aes-sha2', ciphertext: 'fixture' }))
  if (name === '(s)park') {
    for (const body of ['First line', 'Second line']) {
      const line = event('m.room.message', { body, msgtype: 'm.text' }, undefined, me)
      timeline.push(
        line,
        event('com.beeper.message_send_status', {
          status: 'SUCCESS',
          'm.relates_to': { event_id: line.event_id },
        }),
      )
    }
  }
  if (network === 'whatsapp') {
    state.push(event('m.room.member', { displayname: title, membership: 'join' }, waId, waId))
    timeline.push(
      event(
        'm.room.message',
        {
          msgtype: 'm.image',
          body: 'sample.gif',
          file: floePhoto,
          info: { mimetype: 'image/gif', size: pixel.length },
        },
        undefined,
        waId,
      ),
    )
    state.push(event('m.room.avatar', { url: 'mxc://beeper.com/person' }, ''))
    const photo = event('m.room.message', {
      msgtype: 'm.image',
      body: 'holiday.gif',
      file,
      info: { mimetype: 'image/gif', size: pixel.length },
    })
    timeline.push(
      photo,
      event('m.reaction', {
        'm.relates_to': { rel_type: 'm.annotation', event_id: photo.event_id, key: '🔥' },
      }),
      event('m.room.message', {
        msgtype: 'm.text',
        body: 'https://example.org/album',
        'm.relates_to': { 'm.in_reply_to': { event_id: photo.event_id } },
        'm.url_previews': [
          { 'og:title': 'Our trip', 'matrix:image:encryption': file, 'og:image:type': 'image/gif' },
        ],
      }),
    )
  }
  let receipts = []
  if (name === 'Oak') {
    const mine = event(
      'm.room.message',
      { body: 'my image', msgtype: 'm.image', info: { mimetype: 'image/gif' }, file },
      undefined,
      me,
    )
    timeline.unshift(
      mine,
      event('com.beeper.message_send_status', {
        status: 'SUCCESS',
        'm.relates_to': { event_id: mine.event_id },
        delivered_to_users: [friend],
      }),
    )
    receipts = [
      { type: 'm.receipt', content: { [mine.event_id]: { 'm.read': { [friend]: { ts: Date.now() } } } } },
    ]
  }
  return {
    state: { events: state },
    timeline: { events: timeline, limited: false, prev_batch: 'p0' },
    ephemeral: { events: receipts },
    account_data: { events: [] },
  }
}
await context.route('**/*', async (route) => {
  const req = route.request(),
    address = new URL(req.url()),
    path = address.pathname
  if (address.origin === home) {
    if (req.method() !== 'GET' || address.search || req.postData()) outside.push(path)
    return route.continue()
  }
  if (address.origin !== 'https://matrix.beeper.com') {
    outside.push(address.origin)
    return route.abort()
  }
  if (offline) return route.abort()
  const fulfill = (payload, status = 200) =>
    route
      .fulfill({
        status,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-headers': 'Authorization,Content-Type,X-Requested-With',
          'access-control-allow-methods': 'GET,HEAD,POST,PUT,OPTIONS,DELETE',
        },
        json: payload,
      })
      .catch(() => {})
  if (req.method() === 'OPTIONS') return fulfill({})
  calls.push(req.method() + ' ' + path)
  if (process.env.TRACE) console.log(calls.at(-1))
  if (address.searchParams.has('access_token') || req.headers().cookie) outside.push('unexpected auth')
  if (path.endsWith('/login')) {
    if (req.method() === 'GET') return fulfill({ flows: [{ type: 'm.login.password' }] })
    if (!tries++) return fulfill({ errcode: 'M_FORBIDDEN', error: 'test failure' }, 403)
    return fulfill({ access_token: 'dummy_local_session', user_id: me, device_id: 'SAMPLEDEVICE' })
  }
  if (path.includes('/profile/') && path.endsWith('/avatar_url')) {
    if (photoRevision === 2) return fulfill({ errcode: 'M_NOT_FOUND' }, 404)
    return fulfill({ avatar_url: 'mxc://beeper.com/profile' + photoRevision })
  }
  if (photoRevision === 2 && path.includes('/profile/') && decodeURIComponent(path).endsWith('/' + friend))
    return fulfill({
      avatar_url: 'https://matrix.beeper.com/_matrix/media/v3/download/beeper.com/profile2?ignored=value',
    })
  if (path.endsWith('/EncryptedAvatar_42-Z')) {
    assert.equal(req.headers().authorization, 'Bearer dummy_local_session')
    assert.ok(path.includes('/download/'))
    return route.fulfill({
      body: encrypted,
      headers: { 'access-control-allow-origin': '*', 'content-type': 'application/octet-stream' },
    })
  }
  if (path.endsWith('/profile3')) return fulfill({ errcode: 'M_NOT_FOUND' }, 404)
  if (path.includes('/media/thumbnail/') && path.includes('/profile'))
    return route.fulfill({
      body: path.endsWith('profile2')
        ? Buffer.from(
            'iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAD0lEQVR4AWJiYGD4D8IAAAAA//9QayJMAAAABklEQVQDAAYVAgHM1Qc9AAAAAElFTkSuQmCC',
            'base64',
          )
        : pixel,
      headers: {
        'access-control-allow-origin': '*',
        'content-type': path.endsWith('profile2') ? 'image/png' : 'image/gif',
      },
    })
  if (path.endsWith('/versions'))
    return fulfill({ versions: ['r0.6.1', 'v1.1', 'v1.3', 'v1.6', 'v1.8', 'v1.11'], unstable_features: {} })
  if (path.endsWith('/pushrules/'))
    return fulfill({ global: { content: [], override: [], room: [], sender: [], underride: [] } })
  if (path.endsWith('/filter')) return fulfill({ filter_id: '1' })
  if (path.endsWith('/keys/upload')) return fulfill({ one_time_key_counts: { signed_curve25519: 50 } })
  if (path.endsWith('/keys/query'))
    return fulfill({ device_keys: { [me]: {}, [friend]: {}, [bot]: {} }, failures: {} })
  if (path.endsWith('/keys/claim')) return fulfill({ one_time_keys: {}, failures: {} })
  if (path.endsWith('/members'))
    return fulfill({ chunk: [event('m.room.member', { membership: 'join' }, me, me)] })
  if (path.endsWith('/capabilities')) return fulfill({ capabilities: {} })
  if (path.includes('!channel') && path.endsWith('/messages')) {
    assert.match(address.searchParams.get('from'), /^n[0-9]+$/)
    return fulfill({
      start: address.searchParams.get('from'),
      chunk: [event('m.room.message', { body: 'Older channel note', msgtype: 'm.text' })],
    })
  }
  if (path.includes('!first') && path.endsWith('/messages'))
    return fulfill({
      start: 'p0',
      end: 'p1',
      chunk: [
        event(
          'm.room.message',
          { body: 'Older locally saved message', msgtype: 'm.text' },
          undefined,
          friend,
        ),
      ],
    })
  if (path.endsWith('/messages')) return fulfill({ start: 'p0', end: 'p0', chunk: [] })
  if (path.includes('/media/download/')) {
    assert.equal(req.headers().authorization, 'Bearer dummy_local_session')
    if (path.endsWith('/floePhoto') && !phoneRequests) {
      if (address.searchParams.get('com.beeper.interactive_download_request') !== 'true')
        return fulfill({ errcode: 'COM.BEEPER.MEDIA_RELOAD_NEEDED' }, 404)
      phoneRequests++
    }
    if (denyDownload && path.endsWith('/newfile')) return fulfill({ errcode: 'M_NOT_FOUND' }, 404)
    if (path.endsWith('/holiday') && !redirected) {
      redirected = true
      return route.fulfill({
        status: 307,
        headers: {
          'access-control-allow-origin': '*',
          location: 'https://matrix.beeper.com/_matrix/client/v1/media/download/beeper.com/holiday-copy',
        },
      })
    }
    const avatar = path.endsWith('/person')
    return route
      .fulfill({
        body: path.endsWith('/floePhoto')
          ? encryptedPhoto
          : avatar
            ? pixel
            : path.endsWith('/newfile')
              ? uploaded
              : encrypted,
        headers: {
          'access-control-allow-origin': '*',
          'content-type': avatar ? 'image/gif' : 'application/octet-stream',
        },
      })
      .catch(() => {})
  }
  if (path.endsWith('/media/v3/upload')) {
    assert.equal(req.headers().authorization, 'Bearer dummy_local_session')
    assert.equal(address.search, '')
    if (rejectUpload) return fulfill({ errcode: 'M_TOO_LARGE' }, 413)
    uploaded = req.postDataBuffer()
    return fulfill({ content_uri: 'mxc://beeper.com/newfile' })
  }
  if (path.includes('/account_data/m.marked_unread')) {
    markers.push(req.postDataJSON().unread)
    return fulfill({})
  }
  if (path.includes('/receipt/m.read.private/') || path.includes('/receipt/m.read/')) return fulfill({})
  if (path.endsWith('/account/whoami')) {
    assert.equal(req.headers().authorization, 'Bearer dummy_local_session')
    return fulfill({ user_id: me })
  }
  if (path.endsWith('/sync')) {
    syncTokens.push(address.searchParams.get('since'))
    if (!address.searchParams.get('since')) {
      sync = 0
      initialFilter = JSON.parse(address.searchParams.get('filter'))
    }
    if (sync++) await new Promise((r) => setTimeout(r, 700))
    if (dropSync) {
      dropSync = false
      droppedIndex = syncTokens.length - 1
      return route.abort('connectionreset')
    }
    if (syncFailure) return fulfill({ errcode: 'M_UNKNOWN' }, 503)
    const delta = statusUpdate
      ? {
          '!wa:beeper.com': {
            timeline: {
              events: [
                event('com.beeper.message_send_status', {
                  status: statusUpdate,
                  'm.relates_to': { event_id: '$sent' },
                  reason: 'com.beeper.unsupported_event',
                }),
              ],
            },
          },
        }
      : {}
    statusUpdate = null
    if (address.searchParams.get('full_state') === 'true') {
      assert.ok(address.searchParams.get('since'))
      delta['!channel:beeper.com'] = chat('Lounge', 'discordgo', true)
      delta['!channel:beeper.com'].timeline = { events: [] }
      delta['!dm:beeper.com'] = chat('Juniper', 'discord', true)
      delta['!quiet:beeper.com'] = chat('(s)park', 'instagram', true)
    }
    if (addRooms) {
      addRooms = false
      for (let index = 0; index < 1646; index++) {
        const data = chat(index ? 'Example ' + index : '(s)prout', 'instagram', false)
        data.state.events.push(event('m.room.avatar', { url: 'mxc://beeper.com/person' }, ''))
        for (let i = 1; i < 5; i++)
          data.timeline.events.push(event('m.room.message', { body: 'Test message ' + i, msgtype: 'm.text' }))
        delta['!example' + index + ':beeper.com'] = data
      }
    }
    return fulfill({
      next_batch: 'n' + sync,
      device_one_time_keys_count: { signed_curve25519: 50 },
      device_lists: { changed: [], left: [] },
      rooms: {
        join:
          sync === 1
            ? {
                '!first:beeper.com': chat('Oak', 'instagram', true),
                '!plain:beeper.com': chat('Elm', 'instagram', false),
                '!wa:beeper.com': chat('Willow', 'whatsapp', true),
                '!other:beeper.com': chat('Instagram', 'other', true),
              }
            : delta,
      },
      to_device: { events: [] },
      account_data: { events: [] },
    })
  }
  if (path.includes('/send/m.reaction/')) {
    annotations.push(req.postDataJSON())
    return fulfill({ event_id: '$reaction' + annotations.length })
  }
  if (path.includes('/redact/')) {
    redactions.push(decodeURIComponent(path))
    return fulfill({ event_id: '$redaction' + redactions.length })
  }
  if (path.includes('/send/')) {
    sends.push({ path, body: req.postDataJSON() })
    if (blockSend) return fulfill({ errcode: 'M_FORBIDDEN' }, 403)
    if (sendFailures > 0) {
      sendFailures--
      return fulfill({ errcode: 'M_UNKNOWN' }, 503)
    }
    return fulfill({ event_id: sends.length === 1 ? '$sent' : '$sent' + sends.length })
  }
  if (path.endsWith('/logout')) return fulfill({})
  return fulfill({ errcode: 'M_NOT_FOUND', error: 'not available in fixture' }, 404)
})
const p = await context.newPage()
p.setDefaultTimeout(9500)
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.log('Page error', e.message)
})
if (process.env.TRACE) p.on('console', (e) => console.log(e.type(), e.text().slice(0, 170)))
const shot = async (name) => {
  if (process.env.TANDEM_SHOTS) await p.screenshot({ path: process.env.TANDEM_SHOTS + name + '.png' })
}
const fits = async () => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
try {
  const response = await p.goto(url)
  assert.match(response.headers()['content-security-policy'], /wasm-unsafe-eval/)
  await p.evaluate(() => document.fonts.ready)
  await fits()
  await shot('welcome')
  await p.click('.privacy summary')
  assert.match(await p.textContent('.privacy'), /Beeper Cloud/)
  await p.click('.privacy summary')
  await p.click('#demo')
  await p.waitForSelector('#compose')
  await shot('chat')
  await p.click('#profile')
  assert.equal(await p.locator('#content .member').count(), 3)
  await p.click('#dismiss')
  await p.locator('.reaction').last().click()
  assert.match(await p.textContent('#content'), /Mira/)
  await p.click('#dismiss')
  await p.locator('#scroll').evaluate((el) => el.scrollTo(0, 0))
  await p.waitForSelector('#earlier', { state: 'hidden' })
  await p.click('.quote')
  await p.waitForSelector('.flash')
  await p.locator('.line').last().hover()
  await p.locator('.reply').last().click()
  await p.click('#emoji')
  await p.locator('.glyph').first().click()
  assert.equal(await p.inputValue('#compose'), '😀')
  await p.click('#send')
  assert.match(await p.locator('.quote').last().textContent(), /4:30/)
  await p.fill('#compose', 'Sample draft')
  await p.getByText('Nina Patel', { exact: true }).first().click()
  assert.equal(await p.inputValue('#compose'), '')
  await p.keyboard.press('Control+k')
  await p.keyboard.type('mira')
  await p.keyboard.press('Enter')
  assert.equal(await p.inputValue('#compose'), 'Sample draft')
  await p.press('#compose', 'Shift+Enter')
  await p.keyboard.type('Line two')
  await p.press('#compose', 'Enter')
  assert.match(await p.textContent('#messages'), /Sample draft\nLine two/)
  await p.click('#signout')
  assert.equal(await p.textContent('#messages'), '')
  for (const width of [390, 320]) {
    await p.setViewportSize({ width, height: 740 })
    await fits()
    await shot('start' + width)
    await p.click('#demo')
    await p.locator('.contact').first().click()
    await fits()
    await shot('chat' + width)
    await p.locator('.moreActions').last().click()
    await p.getByRole('button', { name: 'React with 😂', exact: true }).click()
    await p.waitForSelector('.mineReaction')
    await fits()
    await p.click('.mineReaction')
    await p.getByRole('button', { name: 'Remove my reaction' }).click()
    await p.waitForSelector('.mineReaction', { state: 'detached' })
    await p.click('#list')
    await p.waitForSelector('#threads')
    assert.ok(await p.locator('#filters').evaluate((el) => el.scrollWidth <= el.clientWidth))
    await p.getByRole('button', { name: 'Discord', exact: true }).click()
    assert.equal(await p.locator('.contact').count(), 2)
    await shot('discord' + width)
    await p.click('#signout')
  }
  assert.deepEqual(calls, [])
  console.log('PASS local sample, draft isolation, keyboard, newlines and mobile navigation')
  await p.setViewportSize({ width: 1366, height: 780 })
  await p.click('#connect')
  await p.waitForFunction(
    () =>
      !document.querySelector('#signin').disabled ||
      document.querySelector('#check').textContent.includes('Could not'),
  )
  console.log(await p.textContent('#check'))
  assert.equal(await p.isEnabled('#signin'), true)
  await p.fill('#user', me)
  await p.fill('#pass', 'fixture')
  await p.check('#permit')
  await p.click('#signin')
  await p.waitForFunction(() => document.querySelector('#check').textContent.includes('Could not sign in'))
  assert.equal(await p.inputValue('#pass'), '')
  // Simulate the reported profile exception on a room with a valid picture.
  // This used to discard the synced picture before issuing a media GET.
  await p.evaluate(async () => {
    const { Inbox } = await import('./bridge.mjs')
    for (const key of ['knownPhotos', 'photoCandidates']) {
      const original = Inbox.prototype[key]
      Inbox.prototype[key] = function (id, ...rest) {
        if (id.startsWith('!plain:')) throw Error('Unavailable profile')
        return original.call(this, id, ...rest)
      }
    }
  })
  await p.fill('#pass', 'fixture')
  await p.click('#signin')
  await p.waitForSelector('.contact')
  assert.equal(await p.locator('.contact').count(), 3)
  await p.locator('.contact').filter({ hasText: 'Elm' }).locator('.avatar img').waitFor()
  assert.equal(calls.filter((s) => s.endsWith('/EncryptedAvatar_42-Z')).length, 1)
  assert.ok(!calls.some((path) => path.includes('!plain') && path.endsWith('/members')))
  assert.ok(
    !calls.some((path) => path.includes('/media/v3/download/') && path.endsWith('/EncryptedAvatar_42-Z')),
  )
  console.log('PASS encrypted room avatar despite a thrown profile lookup')
  assert.equal(initialFilter.room.timeline.limit, 5)
  assert.equal(initialFilter.room.state.lazy_load_members, true)
  assert.ok(!calls.some((path) => path.endsWith('/messages')))
  await p.getByRole('button', { name: 'WhatsApp', exact: true }).click()
  assert.equal(await p.locator('.contact').count(), 1)
  await p.click('.contact')
  await p.waitForFunction(() =>
    ['.tile img', '#messages .view img', '.card img'].every((sel) =>
      Array.from(document.querySelectorAll(sel)).some((img) => img.naturalWidth === 1),
    ),
  )
  assert.equal(await p.locator('.card strong').textContent(), 'Our trip')
  assert.ok(
    calls.filter((path) => path.includes('/client/v1/media/download/') && path.endsWith('/holiday')).length >
      1,
  )
  assert.ok(!calls.some((path) => path.includes('/media/v3/download/') && path.endsWith('/holiday')))
  console.log('PASS redirected authenticated photo recovery')
  assert.doesNotMatch(await p.textContent('#profile'), /whatsapp_lid/)
  assert.match(await p.textContent('#profile'), /Willow/)
  await p.getByRole('button', { name: 'Request from your phone', exact: true }).waitFor()
  assert.equal(phoneRequests, 0)
  await p.getByRole('button', { name: 'Request from your phone', exact: true }).click()
  await p.locator('#messages img[alt="sample.gif"]').click()
  assert.equal(phoneRequests, 1)
  assert.equal(await p.getAttribute('#panel a.save', 'download'), 'sample.gif')
  const [downloaded] = await Promise.all([p.waitForEvent('download'), p.click('#panel a.save')])
  assert.equal(downloaded.suggestedFilename(), 'sample.gif')
  assert.deepEqual(await readFile(await downloaded.path()), pixel)
  await p.click('#dismiss')
  console.log('PASS clean WhatsApp title and byte-for-byte authenticated FLOE image download')
  assert.match(await p.locator('.quote').textContent(), /Photo/)
  assert.match(await p.locator('.reaction').textContent(), /🔥/)
  await p.click('#mark')
  await p.waitForFunction(() => document.querySelector('#mark').title === 'Mark as read')
  await p.click('#onlyUnread')
  assert.equal(await p.locator('.contact').count(), 1)
  await p.click('#mark')
  await p.waitForFunction(() => document.querySelectorAll('.contact').length === 0)
  assert.deepEqual(markers, [true, false])
  await p.click('#onlyUnread')
  await p.locator('.line').last().hover()
  await p.locator('.reply').last().click()
  const png = await p.evaluate(() => document.createElement('canvas').toDataURL().split(',')[1])
  await p.setInputFiles('#image', {
    name: 'capture.png',
    mimeType: 'image/png',
    buffer: Buffer.from(png, 'base64'),
  })
  await p.click('.convert')
  await p.waitForFunction(() => document.querySelector('#extras').textContent.includes('capture.jpg'))
  await p.waitForFunction(() => document.querySelector('#extras img')?.naturalWidth === 300)
  await p.setInputFiles('#image', { name: 'private-name.gif', mimeType: 'image/gif', buffer: pixel })
  await p.waitForSelector('#extras img')
  await p.fill('#compose', 'secret caption')
  rejectUpload = true
  await p.click('#send')
  await p.waitForFunction(() => document.querySelector('#receipt').textContent.includes('upload limit'))
  assert.match(await p.textContent('#extras'), /private-name.gif/)
  assert.equal(await p.inputValue('#compose'), 'secret caption')
  assert.equal(sends.length, 0)
  rejectUpload = false
  await p.click('#send')
  await p.waitForFunction(() => document.querySelector('#receipt').textContent.includes('Accepted'))
  assert.ok(uploaded && uploaded.length === pixel.length)
  assert.notDeepEqual(uploaded, pixel)
  await p.waitForSelector('.own .view img')
  assert.ok(!calls.some((path) => path.endsWith('/newfile')))
  console.log('PASS sent photo loads from verified local ciphertext while server download is unavailable')
  assert.match(sends[0].path, /wa.*send\/m.room.encrypted/)
  assert.ok(sends[0].body.ciphertext)
  assert.doesNotMatch(JSON.stringify(sends), /secret caption|private-name|newfile/)
  statusUpdate = 'PENDING'
  await p.waitForFunction(() =>
    document.querySelector('.delivery')?.textContent.includes('Sending to WhatsApp'),
  )
  statusUpdate = 'FAIL_PERMANENT'
  await p.waitForSelector('.delivery.failed')
  await p.getByRole('button', { name: 'Restore attachment to draft' }).click()
  await p.waitForSelector('#extras img')
  assert.match(await p.textContent('#extras'), /private-name.gif/)
  assert.equal(await p.inputValue('#compose'), 'secret caption')
  assert.equal(sends.length, 1)
  console.log(
    'PASS photo conversion, rejected upload, pending and failed network delivery, explicit return to draft',
  )
  await p.locator('#earlier').evaluate((button) => button.click())
  await p.waitForSelector('#earlier', { state: 'hidden' })
  assert.ok(calls.some((path) => path.endsWith('/messages')))
  console.log(
    'PASS five-event lazy sync, WhatsApp, unread state, encrypted GIF download and upload, profile, replies and rich previews',
  )
  await p.getByRole('button', { name: 'Instagram', exact: true }).click()
  assert.equal(await p.locator('.contact').count(), 2)
  await p.locator('.contact').filter({ hasText: 'Elm' }).click()
  assert.equal(await p.isEnabled('#compose'), false)
  assert.equal(await p.locator('#messages img').count(), 0)
  await p.locator('.contact').filter({ hasText: 'Oak' }).click()
  await p.waitForSelector('.locked')
  await shot('fixture')
  await p.fill('#compose', 'fixture outbound')
  await p.press('#compose', 'Enter')
  await p.waitForFunction(() => /Accepted|unconfirmed/.test(document.querySelector('#receipt').textContent))
  assert.equal(sends.length, 2)
  assert.match(sends[1].path, /\/send\/m.room.encrypted\//)
  assert.ok(sends[0].body.ciphertext)
  assert.ok(!JSON.stringify(sends).includes('fixture outbound'))
  // Exercise SDK annotations, remote redaction and a retryable outage in a joined encrypted room.
  const inbound = p.locator('.line:not(.own)').filter({ hasText: 'Hi <img' }).first()
  await inbound.hover()
  await inbound.locator('.moreActions').first().click()
  await shot('reactions')
  await p.getByRole('button', { name: 'React with ❤️', exact: true }).click()
  await p.waitForSelector('.mineReaction')
  await p.waitForTimeout(300)
  assert.equal(annotations[0]?.['m.relates_to']?.key, '❤️')
  assert.equal(annotations[0]['m.relates_to'].rel_type, 'm.annotation')
  await p.click('.mineReaction')
  await p.getByRole('button', { name: 'Remove my reaction' }).click()
  await p.waitForSelector('.mineReaction', { state: 'detached' })
  assert.ok(redactions[0]?.includes('/$reaction1/'))
  console.log('PASS Matrix reaction and removal')
  sendFailures = 1
  await p.fill('#compose', 'transient test')
  await p.press('#compose', 'Enter')
  await p.waitForFunction(() => document.querySelector('#receipt').textContent.includes('Accepted'))
  assert.equal(sends.length, 4)
  assert.deepEqual(sends[2], sends[3])
  sendFailures = 3
  await p.fill('#compose', 'persistent test')
  await p.press('#compose', 'Enter')
  await p.waitForSelector('.retrySend')
  await shot('failed')
  assert.equal(sends.length, 7)
  assert.equal(await p.inputValue('#compose'), '')
  assert.equal(await p.locator('.retrySend').count(), 1)
  await p.click('.retrySend')
  await p.waitForSelector('.retrySend', { state: 'detached' })
  assert.equal(sends.length, 8)
  assert.deepEqual(sends[4], sends[7])
  assert.equal(await p.locator('#messages').getByText('persistent test', { exact: false }).count(), 1)
  console.log('PASS temporary and persistent 503, manual retry with original encrypted request')
  p.on('dialog', (dialog) => dialog.accept())
  const recent = p.locator('.line.own').last()
  await recent.hover()
  await recent.locator('.moreActions').first().click()
  await p.getByRole('button', { name: 'Send again', exact: true }).click()
  await p.waitForFunction(() => document.querySelectorAll('.line.own').length === 5)
  await p.waitForFunction(() => document.querySelector('#receipt').textContent.includes('Accepted'))
  assert.equal(sends.length, 9)
  assert.notEqual(sends[7].path, sends[8].path)
  await recent.hover()
  await recent.locator('.moreActions').first().click()
  await p.getByRole('button', { name: 'Delete message', exact: true }).click()
  await p.waitForFunction(() => document.querySelector('#messages').textContent.includes('Message removed'))
  assert.ok(redactions.at(-1).includes('/$sent9/'))
  console.log('PASS deliberate resend and own-message redaction')
  await p.getByRole('button', { name: 'Discord', exact: true }).click()
  await p.click('#syncRooms')
  await p.waitForFunction(() => document.querySelectorAll('.contact').length === 2)
  await p.locator('.contact').filter({ hasText: '#lounge' }).click()
  assert.match(await p.textContent('#profile'), /Film Club/)
  await p.locator('#messages').getByText('Older channel note', { exact: false }).first().waitFor()
  await p.locator('.contact').filter({ hasText: 'Juniper' }).click()
  await p.fill('#compose', 'Synthetic Discord test')
  await p.press('#compose', 'Enter')
  await p.waitForFunction(() => document.querySelector('#receipt').textContent.includes('Accepted'))
  assert.match(sends.at(-1).path, /!dm.*send\/m.room.encrypted/)
  assert.ok(sends.at(-1).body.ciphertext)
  await p.fill('#search', 'spark')
  await p.click('#findAll')
  await p.click('.contact')
  await p.waitForSelector('.delivery')
  assert.deepEqual(await p.locator('.delivery').allTextContents(), ['Sent to Instagram'])
  assert.match(await p.locator('.line.own').last().textContent(), /Second line.*Sent to Instagram/)
  console.log('PASS quiet group discovery, Discord DM, guild channel, cross-filter search and latest receipt')
  await p.click('#signout')
  await p.waitForFunction(() => document.querySelector('#result').textContent.startsWith('Signed out.'))
  assert.ok(calls.some((c) => c.endsWith('/logout')))
  assert.equal(await p.textContent('#messages'), '')
  assert.deepEqual(
    await p.evaluate(async () => [
      localStorage.length,
      sessionStorage.length,
      (await indexedDB.databases()).length,
    ]),
    [0, 0, 0],
  )
  assert.deepEqual(outside, [])
  assert.deepEqual(errors, [])
  console.log(
    'PASS Matrix SDK, in-memory crypto, room filtering, locked history, encrypted send to fixture, logout and network isolation',
  )
  // Login once with opt-in, then reuse the same device, crypto database and sync position.
  await p.click('#connect')
  await p.fill('#user', me)
  await p.fill('#pass', 'fixture')
  await p.check('#permit')
  await p.evaluate(async () => {
    const { Device } = await import('./device.mjs')
    const old = Device.prototype.photo
    Device.prototype.photo = function (key) {
      if (key.includes('!first:')) throw Error('Local photo unavailable')
      return old.call(this, key)
    }
  })
  await p.check('#remember')
  await p.click('#signin')
  await p.waitForFunction(() => document.querySelector('#saveState').textContent === 'Saved on this device')
  await p.locator('.contact').filter({ hasText: 'Oak' }).click()
  await p.waitForSelector('#avatar img')
  await p.waitForSelector('.sender img')
  const lookups = () =>
    calls.filter((path) => path.includes('/profile/') && path.endsWith('/avatar_url')).length
  const profiles = lookups()
  photoRevision = 2
  const previous = await p.locator('.sender img').first().getAttribute('src')
  await p.click('#deviceSettings')
  await p.getByRole('button', { name: 'Refresh profile pictures' }).click()
  await p.waitForSelector('#panel', { state: 'hidden' })
  await p.waitForFunction((old) => {
    const next = document.querySelector('.sender img')
    return next && next.naturalWidth === 2 && next.src !== old
  }, previous)
  assert.ok(lookups() > profiles)
  await p.waitForFunction(() => document.querySelector('#avatar img')?.naturalWidth === 2)
  console.log('PASS loading new pixels from the full profile after the avatar-only request failed')
  photoRevision = 3
  await p.click('#deviceSettings')
  await p.getByRole('button', { name: 'Refresh profile pictures' }).click()
  await p.waitForFunction(() => document.querySelector('#avatar')?.title === 'Saved photo')
  assert.equal(await p.locator('#avatar img').evaluate((img) => img.naturalWidth), 2)
  await p.click('#deviceSettings')
  await p.waitForFunction(() => document.querySelector('#photoSummary')?.textContent.includes('Saved photo'))
  assert.doesNotMatch(await p.textContent('#photoSummary'), /Oak|@|mxc|https|profile3/i)
  await p.click('#dismiss')
  photoRevision = 2
  console.log('PASS failed refresh keeps previous pixels and exposes only aggregate status')
  await p.waitForSelector('.seen')
  assert.match(await p.textContent('.seen'), /Seen by Oak/)
  await p.locator('#earlier').evaluate((btn) => btn.click())
  await p.waitForFunction(() =>
    document.querySelector('#messages').textContent.includes('Older locally saved message'),
  )
  blockSend = true
  await p.setInputFiles('#image', { name: 'recover.gif', mimeType: 'image/gif', buffer: pixel })
  await p.fill('#compose', 'persist this failure')
  await p.click('#send')
  await p.waitForSelector('.retrySend')
  await p.waitForFunction(() => document.querySelector('.delivery.failed')?.textContent.includes('denied'))
  blockSend = false
  await p.fill('#compose', 'Draft from a trusted device')
  await p.waitForFunction(() => navigator.serviceWorker.controller !== null)
  await p.waitForTimeout(300)
  const another = await context.newPage()
  await another.goto(url)
  await another.waitForSelector('#retrySaved', { timeout: 5000 })
  assert.match(await another.textContent('#result'), /another tab/)
  await another.close()
  const logins = tries,
    logoutCount = calls.filter((path) => path.endsWith('/logout')).length
  await p.reload()
  await p.waitForSelector('#compose')
  assert.equal(await p.inputValue('#compose'), 'Draft from a trusted device')
  assert.equal(await p.textContent('#person'), 'Oak')
  await p.waitForFunction(() => document.querySelector('#connection').textContent === 'Beeper')
  assert.ok(syncTokens.at(-1))
  assert.equal(tries, logins)
  assert.equal(calls.filter((path) => path.endsWith('/logout')).length, logoutCount)
  assert.ok(
    await p.evaluate(async () => {
      const db = await new Promise((resolve) => {
        const open = indexedDB.open('tandem-inbox-v1')
        open.onsuccess = () => resolve(open.result)
      })
      const records = await new Promise((resolve) => {
        const req = db.transaction('records').objectStore('records').getAll()
        req.onsuccess = () => resolve(req.result)
      })
      db.close()
      return (
        records.some((r) => r instanceof CryptoKey && !r.extractable) &&
        records.filter((r) => r.bytes).length >= 3 &&
        !JSON.stringify(records).includes('dummy_local_session') &&
        localStorage.length === 1
      )
    }),
  )
  console.log('PASS trusted device, encrypted records, tab lock, draft and incremental sync')
  offline = true
  await context.setOffline(true)
  await p.reload({ waitUntil: 'domcontentloaded' })
  await p.waitForSelector('#compose')
  assert.match(await p.textContent('#messages'), /Older locally saved message/)
  await p.waitForSelector('.retrySend')
  await p.waitForFunction(() =>
    [...document.querySelectorAll('.own img')].some(
      (im) => im.alt === 'recover.gif' && im.naturalWidth === 1,
    ),
  )
  assert.equal(await p.locator('.retrySend').count(), 1)
  await p.getByRole('button', { name: 'Delete failed message', exact: true }).click()
  await p.waitForSelector('.retrySend', { state: 'detached' })
  assert.equal(await p.inputValue('#compose'), 'Draft from a trusted device')
  console.log('PASS failed media restored offline and discarded without changing a different draft')
  assert.equal(await p.inputValue('#compose'), 'Draft from a trusted device')
  assert.equal(await p.isEnabled('#send'), false)
  await p.waitForSelector('#avatar img')
  console.log('PASS offline shell, saved messages, photo and draft')
  await context.setOffline(false)
  offline = false
  await p.reload()
  await p.waitForFunction(() => document.querySelector('#connection').textContent === 'Beeper')
  await p.locator('.contact').filter({ hasText: 'Willow' }).click()
  await p.click('#deviceSettings')
  assert.ok(!calls.some((path) => path.includes('/receipt/m.read/')))
  await p.check('#shareRead')
  await p.click('#dismiss')
  await p.bringToFront()
  await p.waitForTimeout(1300)
  assert.ok(calls.some((path) => path.includes('/receipt/m.read/')))
  const previousSends = sends.length
  const loginChecks = calls.filter((path) => path.endsWith('/login')).length
  if (process.env.TANDEM_SCALE) {
    p.setDefaultTimeout(75000)
    await p.evaluate(async () => {
      const { Device } = await import('./device.mjs')
      const save = Device.prototype.save
      Device.prototype.save = async function (id, data) {
        await save.call(this, id, data)
        if (id === 'sync' && Object.keys(data.roomsData.join).length === 1649) window.largeCheckpoint = true
      }
    })
    addRooms = true
    await p.waitForFunction(
      () => window.largeCheckpoint && document.querySelector('#number').textContent === '1649',
    )
    assert.ok((await p.locator('.contact').count()) <= 60)
    assert.doesNotMatch(await p.textContent('#threads'), /sprout|\(s\)prout/)
    await p.fill('#search', 'sprout')
    await p.locator('.contact').filter({ hasText: '(s)prout' }).waitFor()
    await p.fill('#search', '')
    console.log('PASS punctuation search beyond the visible 60 conversations')
    const start = Date.now()
    await p.reload({ waitUntil: 'domcontentloaded' })
    await p.waitForFunction(
      () =>
        document.querySelector('#number').textContent === '1649' &&
        document.querySelector('#connection').textContent === 'Beeper',
    )
    assert.equal(tries, logins)
    console.log('PASS saved 1649-room inbox restored with incremental sync in ' + (Date.now() - start) + 'ms')
  }
  await p.fill('#compose', 'keep this draft on reconnect')
  await p.setInputFiles('#image', { name: 'waiting.gif', mimeType: 'image/gif', buffer: pixel })
  dropSync = true
  await p.waitForFunction(() => document.querySelector('#connection').textContent.includes('Reconnecting'))
  await p.waitForFunction(() => document.querySelector('#connection').textContent === 'Beeper')
  // Earlier fixture logins start numbering cursors from n1 again. Compare
  // only this failed request, its retry and the next committed position.
  assert.ok(syncTokens[droppedIndex])
  assert.equal(syncTokens[droppedIndex + 1], syncTokens[droppedIndex])
  assert.notEqual(syncTokens[droppedIndex + 2], syncTokens[droppedIndex])
  assert.equal(await p.inputValue('#compose'), 'keep this draft on reconnect')
  assert.match(await p.textContent('#extras'), /waiting.gif/)
  assert.equal(sends.length, previousSends)
  assert.equal(tries, logins)
  console.log('PASS automatic reconnect on reset, same cursor and intact attachment without sending')
  syncFailure = true
  await p.waitForFunction(() => document.querySelector('#connection').textContent.includes('Reconnecting'))
  assert.equal(await p.isEnabled('#send'), false)
  await p.fill('#compose', 'draft through outage')
  await p.click('#refresh')
  await p.waitForFunction(() =>
    document.querySelector('#syncNotice').textContent.includes('Session verified'),
  )
  assert.equal(await p.isEnabled('#send'), false)
  assert.ok(calls.some((path) => path.endsWith('/account/whoami')))
  assert.equal(calls.filter((path) => path.endsWith('/login')).length, loginChecks)
  await p.waitForTimeout(4700)
  assert.equal(await p.textContent('#refresh'), 'Reconnect')
  syncFailure = false
  await p.click('#refresh')
  await p.waitForFunction(() => document.querySelector('#connection').textContent === 'Beeper')
  assert.equal(sends.length, previousSends)
  assert.match(await p.textContent('#extras'), /waiting.gif/)
  assert.equal(await p.inputValue('#compose'), 'draft through outage')
  assert.equal(await p.isEnabled('#send'), true)
  console.log('PASS reconnect after failed sync and draft recovery')
  // Hold a second connection briefly so deleteDatabase really does fire blocked.
  await p.evaluate(async () => {
    await new Promise((resolve, reject) => {
      const req = indexedDB.open('tandem-inbox-v1')
      req.onerror = () => reject(req.error)
      req.onsuccess = () => {
        req.result.onversionchange = () => setTimeout(() => req.result.close(), 300)
        resolve()
      }
    })
  })
  await p.click('#signout')
  await p.waitForFunction(
    () => !document.querySelector('#connect').disabled || !document.querySelector('#retrySaved').hidden,
  )
  assert.match(await p.textContent('#result'), /^Signed out\./)
  assert.deepEqual(
    await p.evaluate(async () => [localStorage.length, (await indexedDB.databases()).length]),
    [0, 0],
  )
  console.log('PASS shared receipt and trusted sign-out cleanup')
  assert.deepEqual(errors, [])
  assert.deepEqual(outside, [])
} finally {
  await browser.close()
  server.close()
}
