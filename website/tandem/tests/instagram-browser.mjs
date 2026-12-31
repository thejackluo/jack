import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { serve } from '../serve.mjs'
import { memory } from './memory.mjs'
import { loopback } from './loopback.mjs'
import { link } from '../../netlify/functions/tandem-link.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const store = memory(),
  stun = await loopback(),
  requests = [],
  errors = [],
  external = []
const server = await serve(new URL('../../public/', import.meta.url), 0, async (r) => {
  requests.push(await r.clone().text())
  return link(r, store)
})
const root = 'http://127.0.0.1:' + server.address().port + '/tandem/'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--allow-loopback-in-peer-connection', '--disable-dev-shm-usage', '--no-proxy-server'],
})
async function device(mobile, rtc) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 816 },
    userAgent: mobile ? 'iPhone' : 'Desktop',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  page.setDefaultTimeout(15500)
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  await page.context().route('**/*', (r) => {
    if (new URL(r.request().url()).origin === new URL(root).origin) return r.continue()
    external.push(r.request().url())
    return r.abort()
  })
  await page.addInitScript(
    ({ port, rtc }) => {
      if (rtc)
        window.RTCPeerConnection = class extends RTCPeerConnection {
          constructor() {
            super({ iceServers: [{ urls: 'stun:127.0.0.1:' + port }] })
          }
        }
      else window.RTCPeerConnection = undefined
      Object.defineProperty(navigator.mediaDevices, 'getDisplayMedia', { value: undefined })
    },
    { port: stun.address().port, rtc },
  )
  return page
}
const shot = async (p, name) => {
  if (process.env.TANDEM_SHOTS)
    await p.screenshot({ path: process.env.TANDEM_SHOTS + name + '.png', fullPage: true })
}
const received = (p, t) =>
  p.waitForFunction((value) => document.getElementById('received').textContent === value, t)
const clipboard = (p) => p.evaluate(() => navigator.clipboard.readText())
const fits = async (p) => assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth))
async function replies(rtc) {
  const desk = await device(false, rtc)
  await desk.goto(root + 'instagram/')
  await desk.waitForSelector('#start')
  assert.equal(desk.url(), root + '?mode=replies')
  await desk.click('#invite')
  const ticket = await clipboard(desk)
  assert.ok(ticket.startsWith(root + '?mode=replies#phone='))
  if (process.env.JSQR) {
    const { rgba, w, h } = await desk.evaluate(() => {
      const c = document.querySelector('#qr')
      return {
        rgba: Array.from(c.getContext('2d').getImageData(0, 0, c.width, c.height).data),
        w: c.width,
        h: c.height,
      }
    })
    assert.ok(require(process.env.JSQR)(new Uint8ClampedArray(rgba), w, h)?.data === ticket)
  }
  const phone = await device(true, rtc)
  await phone.goto(ticket)
  await phone.waitForSelector('#accept')
  assert.equal(new URL(phone.url()).hash, '')
  assert.equal(await phone.innerText('#confirm'), await desk.innerText('#match'))
  assert.equal(await phone.isVisible('#joinLive'), false)
  assert.equal(await phone.innerText('#join'), 'Pair for replies')
  await phone.click('#join')
  await desk.waitForSelector('#room')
  if (rtc)
    await desk.waitForFunction(() => document.querySelector('#route').textContent === 'Direct connection')
  else assert.equal(await desk.innerText('#route'), 'Encrypted relay')
  const context = 'Are we still meeting at the station at six?'
  await phone.fill('#draft', context)
  await phone.click('#sendDraft')
  await received(desk, context)
  const text = 'Yes! I’ll meet you by the main entrance at 6. See you then 👋'
  await desk.fill('#username', '@tandem.test')
  await desk.fill('#draft', text)
  await desk.waitForTimeout(rtc ? 200 : 1350)
  assert.equal(await phone.innerText('#received'), '')
  assert.equal(await phone.isDisabled('#copyReply'), true)
  await desk.press('#draft', 'Control+Enter')
  await received(phone, text)
  await desk.waitForSelector('#arrived.complete')
  assert.equal(await phone.getAttribute('#phoneApp', 'href'), 'https://ig.me/m/tandem.test')
  assert.equal(await desk.getAttribute('#phoneApp', 'href'), null)
  await fits(desk)
  await fits(phone)
  if (rtc) await shot(phone, 'replyphone')
  await phone.click('#copyReply')
  assert.equal(await clipboard(phone), text)
  await desk.waitForSelector('#copied.complete')
  if (rtc) await shot(desk, 'replypc')
  await desk.fill('#username', 'https://example.net')
  assert.equal(await desk.isDisabled('#sendDraft'), true)
  assert.equal(await desk.isVisible('#copied.complete'), false)
  await desk.fill('#username', '@tandem.test')
  assert.equal(await desk.isVisible('#copied.complete'), true)
  await desk.fill('#username', '')
  await desk.fill('#draft', 'Second draft')
  // Simulate a phone that stops receiving both data channel and HTTPS
  // traffic. Its peer may still report that the channel is open.
  if (rtc)
    await desk.evaluate(() => {
      const send = RTCDataChannel.prototype.send
      window.resumeDirect = () => {
        RTCDataChannel.prototype.send = send
      }
      RTCDataChannel.prototype.send = () => {}
    })
  await phone.context().setOffline(true)
  await desk.click('#sendDraft')
  await desk.waitForTimeout(2100)
  assert.equal(await phone.innerText('#received'), text)
  assert.equal(await desk.isVisible('#arrived.complete'), false)
  if (rtc) await desk.evaluate(() => window.resumeDirect())
  await phone.context().setOffline(false)
  await phone.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await received(phone, 'Second draft')
  assert.equal(await phone.getAttribute('#phoneApp', 'href'), 'https://www.instagram.com/direct/inbox/')
  await desk.waitForSelector('#arrived.complete')
  assert.equal(await desk.isVisible('#copied.complete'), false)
  await phone.evaluate(() => {
    Object.defineProperty(navigator.clipboard, 'writeText', {
      value: async () => {
        throw new DOMException('Denied', 'NotAllowedError')
      },
    })
  })
  await phone.click('#copyReply')
  assert.match(await phone.innerText('#copyStatus'), /choose Copy/)
  assert.equal(await phone.evaluate(() => getSelection().toString()), 'Second draft')
  assert.equal(await desk.isVisible('#copied.complete'), false)
  const url = 'https://www.instagram.com/direct/t/123456789/'
  await phone.fill('#draft', url)
  await phone.click('#sendDraft')
  await received(desk, url)
  assert.equal(await desk.getAttribute('#open', 'href'), null)
  assert.equal(
    await desk.locator('a[href*="instagram.com"],a[href*="ig.me"],input[type=password]').count(),
    0,
  )
  assert.equal(await desk.isVisible('#screen'), false)
  const picture = await phone.locator('#draft').screenshot()
  await phone.setInputFiles('#file', { name: 'sample.png', mimeType: 'image/png', buffer: picture })
  await desk.waitForSelector('#photo')
  await phone.click('#stop')
  await desk.waitForSelector('#screen', { state: 'hidden' })
  await phone.setViewportSize({ width: 320, height: 680 })
  await desk.setViewportSize({ width: 820, height: 768 })
  await fits(desk)
  await fits(phone)
  await desk.fill('#draft', '')
  await desk.click('#clear')
  await received(phone, '')
  assert.equal(await phone.isDisabled('#copyReply'), true)
  await desk.click('#leave')
  await phone.waitForSelector('#ended')
  assert.equal(await phone.getAttribute('#phoneApp', 'href'), null)
  assert.equal(await desk.innerText('#received'), '')
  for (const secret of [
    new URL(ticket).hash.slice(7),
    context,
    'tandem.test',
    'main entrance',
    'Second draft',
    url,
  ])
    assert.ok(!requests.some((r) => r.includes(secret)))
  // Scanning a fresh code in a tab left open after disconnect can be a
  // same-document navigation. A new match and explicit consent are required.
  await desk.click('#again')
  await desk.waitForSelector('#start')
  await desk.click('#invite')
  const second = await clipboard(desk)
  assert.ok(second.startsWith(root + '?mode=replies#phone=') && second !== ticket)
  await phone.goto(second)
  await phone.waitForSelector('#accept')
  assert.equal(new URL(phone.url()).hash, '')
  assert.equal(await phone.innerText('#confirm'), await desk.innerText('#match'))
  assert.ok(await desk.isVisible('#start'))
  await phone.click('#join')
  await desk.waitForSelector('#room')
  assert.equal(await phone.innerText('#received'), '')
  assert.equal(await desk.inputValue('#draft'), '')
  await phone.click('#leave')
  await desk.waitForSelector('#ended')
  await desk.close()
  await phone.close()
  assert.deepEqual(errors, [])
  assert.deepEqual(external, [])
  console.log(
    'PASS',
    rtc ? 'direct' : 'relay',
    'QR pairing, transfer, offline recovery, clipboard denial, screenshot, receipts, disconnect and re-pair without external web requests',
  )
}
try {
  await replies(true)
  await replies(false)
} finally {
  await browser.close()
  server.close()
  stun.close()
}
