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
const context = await browser.newContext({ viewport: { width: 1366, height: 780 }, serviceWorkers: 'block' })
const errors = [],
  outside = [],
  calls = [],
  sends = []
let tries = 0,
  sync = 0,
  seq = 0
const me = '@sample:beeper.com'
let initialFilter, uploaded
const markers = []
const pixel = Buffer.from('R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=', 'base64')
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
  const state = [
    event('m.room.create', { creator: me }, '', me),
    event('m.room.member', { membership: 'join', displayname: 'You' }, me, me),
    event('m.room.name', { name }, '', me),
    event('m.bridge', { protocol: { id: network }, bridgebot: bot }, 'fi.mau.' + network),
  ]
  if (encrypted) state.push(event('m.room.encryption', { algorithm: 'm.megolm.v1.aes-sha2' }, '', me))
  const timeline = [event('m.room.message', { msgtype: 'm.text', body: 'Hi <img src=x onerror=alert(1)>' })]
  if (encrypted)
    timeline.push(event('m.room.encrypted', { algorithm: 'm.megolm.v1.aes-sha2', ciphertext: 'fixture' }))
  if (network === 'whatsapp') {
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
  return {
    state: { events: state },
    timeline: { events: timeline, limited: false, prev_batch: 'p0' },
    ephemeral: { events: [] },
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
  if (path.endsWith('/versions'))
    return fulfill({ versions: ['r0.6.1', 'v1.1', 'v1.3', 'v1.6', 'v1.8', 'v1.11'], unstable_features: {} })
  if (path.endsWith('/pushrules/'))
    return fulfill({ global: { content: [], override: [], room: [], sender: [], underride: [] } })
  if (path.endsWith('/filter')) return fulfill({ filter_id: '1' })
  if (path.endsWith('/keys/upload')) return fulfill({ one_time_key_counts: { signed_curve25519: 50 } })
  if (path.endsWith('/keys/query')) return fulfill({ device_keys: { [me]: {} }, failures: {} })
  if (path.endsWith('/keys/claim')) return fulfill({ one_time_keys: {}, failures: {} })
  if (path.endsWith('/members'))
    return fulfill({ chunk: [event('m.room.member', { membership: 'join' }, me, me)] })
  if (path.endsWith('/capabilities')) return fulfill({ capabilities: {} })
  if (path.endsWith('/messages')) return fulfill({ start: 'p0', end: 'p0', chunk: [] })
  if (path.includes('/media/download/')) {
    assert.equal(req.headers().authorization, 'Bearer dummy_local_session')
    const avatar = path.endsWith('/person')
    return route
      .fulfill({
        body: avatar ? pixel : encrypted,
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
    uploaded = req.postDataBuffer()
    return fulfill({ content_uri: 'mxc://beeper.com/newfile' })
  }
  if (path.includes('/account_data/m.marked_unread')) {
    markers.push(req.postDataJSON().unread)
    return fulfill({})
  }
  if (path.includes('/receipt/m.read.private/')) return fulfill({})
  if (path.endsWith('/sync')) {
    if (!sync) initialFilter = JSON.parse(address.searchParams.get('filter'))
    if (sync++) await new Promise((r) => setTimeout(r, 700))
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
            : {},
      },
      to_device: { events: [] },
      account_data: { events: [] },
    })
  }
  if (path.includes('/send/')) {
    sends.push({ path, body: req.postDataJSON() })
    return fulfill({ event_id: '$sent' })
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
    await p.click('#list')
    await p.waitForSelector('#threads')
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
  await p.fill('#pass', 'fixture')
  await p.click('#signin')
  await p.waitForSelector('.contact')
  assert.equal(await p.locator('.contact').count(), 3)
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
  await p.setInputFiles('#image', { name: 'private-name.gif', mimeType: 'image/gif', buffer: pixel })
  await p.waitForSelector('#extras img')
  await p.fill('#compose', 'secret caption')
  await p.click('#send')
  await p.waitForFunction(() => document.querySelector('#receipt').textContent.includes('Accepted'))
  assert.ok(uploaded && uploaded.length === pixel.length)
  assert.notDeepEqual(uploaded, pixel)
  assert.match(sends[0].path, /wa.*send\/m.room.encrypted/)
  assert.ok(sends[0].body.ciphertext)
  assert.doesNotMatch(JSON.stringify(sends), /secret caption|private-name|newfile/)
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
} finally {
  await browser.close()
  server.close()
}
