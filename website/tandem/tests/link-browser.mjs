import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { serve } from '../serve.mjs'
import { memory } from './memory.mjs'
import { loopback } from './loopback.mjs'
import { link } from '../../netlify/functions/tandem-link.mjs'
const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const store = memory(),
  stun = await loopback()
const errors = [],
  requests = []
const server = await serve(new URL('../../public/', import.meta.url), 0, async (r) => {
  requests.push(await r.clone().text())
  return link(r, store)
})
const url = 'http://127.0.0.1:' + server.address().port + '/tandem/'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--allow-loopback-in-peer-connection', '--disable-dev-shm-usage', '--no-proxy-server'],
})
async function device(mobile, rtc = true, screen = true) {
  const p = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 830 },
    userAgent: mobile ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X)' : 'Chrome',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  p.setDefaultTimeout(17000)
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  await p.addInitScript(
    ({ port, rtc, screen }) => {
      if (rtc)
        window.RTCPeerConnection = class extends RTCPeerConnection {
          constructor() {
            super({ iceServers: [{ urls: 'stun:127.0.0.1:' + port }] })
          }
        }
      else window.RTCPeerConnection = undefined
      Object.defineProperty(navigator.mediaDevices, 'getDisplayMedia', {
        value: screen
          ? async (opts) => {
              if (opts.audio !== false || !navigator.userActivation.isActive) throw Error()
              if (window.rejectShare) throw new DOMException('Denied', 'NotAllowedError')
              const c = document.createElement('canvas')
              c.width = 362
              c.height = 680
              const ctx = c.getContext('2d')
              setInterval(() => {
                ctx.fillStyle = '#278e9d'
                ctx.fillRect(0, 0, 362, 680)
                ctx.fillStyle = '#fff'
                ctx.font = '24px sans-serif'
                ctx.fillText('Capture fixture ' + Math.round(performance.now() / 100), 32, 118)
              }, 80)
              window.capture = c.captureStream(12)
              return window.capture
            }
          : undefined,
      })
    },
    { port: stun.address().port, rtc, screen },
  )
  return p
}
const shot = async (p, file) => {
  if (process.env.TANDEM_SHOTS)
    await p.screenshot({ path: process.env.TANDEM_SHOTS + file + '.png', fullPage: true })
}
async function open(rtc = true, screen = true) {
  const desk = await device(false, rtc)
  await desk.goto(url)
  await desk.waitForSelector('#start')
  await desk.evaluate(() => document.fonts.ready)
  await desk.click('#invite')
  const ticket = await desk.evaluate(() => navigator.clipboard.readText())
  assert.ok(ticket.startsWith(url + '#phone='))
  if (process.env.JSQR) {
    const { data, w, h } = await desk.evaluate(() => {
      const c = document.querySelector('#qr')
      return {
        data: Array.from(c.getContext('2d').getImageData(0, 0, c.width, c.height).data),
        w: c.width,
        h: c.height,
      }
    })
    assert.ok(require(process.env.JSQR)(new Uint8ClampedArray(data), w, h)?.data === ticket)
  }
  const phone = await device(true, rtc, screen)
  await phone.goto(ticket)
  await phone.waitForSelector('#accept')
  assert.equal(new URL(phone.url()).hash, '')
  assert.equal(await phone.innerText('#confirm'), await desk.innerText('#match'))
  assert.equal(await phone.isVisible('#joinLive'), screen)
  for (const p of [desk, phone]) assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth))
  assert.ok(!requests.some((v) => v.includes(new URL(ticket).hash.slice(7))))
  return { desk, phone, ticket }
}
const textOn = (p, text) =>
  p.waitForFunction((t) => document.getElementById('received').textContent === t, text)
async function notes(desk, phone) {
  await desk.fill('#draft', 'Hello Lund 👋')
  await textOn(phone, 'Hello Lund 👋')
  assert.equal(await phone.isVisible('#open'), false)
  await phone.fill('#draft', 'Hello Atlanta')
  await textOn(desk, 'Hello Atlanta')
  assert.ok(requests.every((v) => !v.includes('Lund') && !v.includes('Atlanta')))
  await desk.fill('#draft', 'https://example.org/read')
  await phone.waitForSelector('#open')
  assert.equal(await phone.getAttribute('#open', 'href'), 'https://example.org/read')
  await phone.fill('#draft', '@example.person')
  await textOn(desk, '@example.person')
  assert.equal(await desk.getAttribute('#open', 'href'), 'https://www.instagram.com/example.person/')
  assert.equal(await desk.innerText('#open'), 'Open Instagram profile ↗')
  await phone.fill('#draft', 'https://www.instagram.com/direct/t/012345678901234567890/?utm_source=test')
  await textOn(desk, 'https://www.instagram.com/direct/t/012345678901234567890/?utm_source=test')
  assert.equal(
    await desk.getAttribute('#open', 'href'),
    'https://www.instagram.com/direct/t/012345678901234567890/',
  )
  assert.equal(await desk.innerText('#open'), 'Open Instagram chat ↗')
  await phone.fill('#draft', 'hello')
  await textOn(desk, 'hello')
  assert.equal(await desk.getAttribute('#open', 'href'), null)
  await desk.fill('#draft', 'https://user:pass@example.org/')
  await textOn(phone, 'https://user:pass@example.org/')
  assert.equal(await phone.isVisible('#open'), false)
  await desk.fill('#draft', 'Line 1\n'.repeat(190))
  await textOn(phone, 'Line 1\n'.repeat(190))
  await desk.evaluate(() => {
    document.querySelector('#draft').scrollTop = 0
  })
  await phone.waitForFunction(() => document.querySelector('#received').scrollTop === 0)
  await desk.evaluate(() => {
    document.querySelector('#draft').scrollTop = 10000
  })
  await phone.waitForFunction(() => document.querySelector('#received').scrollTop > 500)
  await desk.click('#clear')
  await textOn(phone, '')
}
async function close(desk, phone) {
  await desk.click('#leave')
  await phone.waitForSelector('#ended')
  assert.equal(await phone.innerText('#received'), '')
  await Promise.all([desk.close(), phone.close()])
}
try {
  {
    const { desk, phone, ticket } = await open()
    await shot(phone, 'ask')
    await phone.evaluate(() => {
      window.rejectShare = true
    })
    await phone.click('#joinLive')
    await phone.waitForFunction(() => document.getElementById('issue').textContent.length > 0)
    assert.equal(await desk.isVisible('#start'), true)
    await phone.evaluate(() => {
      window.rejectShare = false
    })
    await phone.click('#joinLive')
    await desk.waitForFunction(
      () => document.getElementById('view').videoWidth > 0 && !document.getElementById('view').hidden,
    )
    await desk.waitForFunction(() => document.getElementById('route').textContent === 'Direct connection')
    await notes(desk, phone)
    await shot(desk, 'direct')
    await shot(phone, 'inphone')
    const other = await device(true)
    await other.goto(ticket)
    await other.click('#join')
    await other.waitForSelector('#ended')
    assert.match(await other.textContent('#reason'), /already been used/)
    await other.close()
    await phone.click('#stop')
    await desk.waitForSelector('#empty')
    assert.equal(await phone.evaluate(() => window.capture.getVideoTracks()[0].readyState), 'ended')
    await phone.click('#show')
    await desk.waitForSelector('#view')
    await close(desk, phone)
    console.log(
      'PASS private invitation, direct WebRTC screen, text, scroll, stop, restart, one-use and teardown',
    )
  }
  {
    const { desk, phone } = await open(false, false)
    await phone.click('#join')
    await desk.waitForSelector('#room')
    await notes(desk, phone)
    const png = await phone.screenshot()
    await phone.setInputFiles('#file', { name: 'test.png', mimeType: 'image/png', buffer: png })
    await desk.waitForFunction(
      () => !document.querySelector('#photo').hidden && document.querySelector('#photo').naturalWidth > 0,
    )
    await phone.click('#stop')
    await desk.waitForSelector('#empty')
    await close(desk, phone)
    console.log('PASS fallback without WebRTC or display capture, encrypted notes, screenshots and removal')
  }
  {
    const { desk, phone } = await open(false, true)
    await phone.click('#joinLive')
    await desk.waitForFunction(() => document.querySelector('#photo').naturalWidth > 0)
    assert.ok(requests.every((v) => !v.includes('data:image')))
    await phone.click('#leave')
    assert.equal(await phone.evaluate(() => window.capture.getVideoTracks()[0].readyState), 'ended')
    await desk.waitForSelector('#ended')
    await Promise.all([desk.close(), phone.close()])
    console.log('PASS encrypted video previews when direct video is blocked')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.close()
  stun.close()
}
