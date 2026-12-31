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
  if (path.endsWith('/sync')) {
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
  assert.equal(sends.length, 1)
  assert.match(sends[0].path, /\/send\/m.room.encrypted\//)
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
