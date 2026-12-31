import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { serve } from '../serve.mjs'
import { steps } from '../../netlify/functions/tandem-steps.mjs'
import { exchange } from '../../netlify/functions/tandem-pair.mjs'
import { memory } from './memory.mjs'
import { testVideo } from './video.mjs'
import { loopback } from './loopback.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')
const store = memory(),
  stun = await loopback()
const server = await serve(new URL('../../public/', import.meta.url), 0, (r) =>
  new URL(r.url).pathname === '/tandem-steps' ? steps(r, store) : exchange(r, store),
)
const url = 'http://127.0.0.1:' + server.address().port + '/tandem/desk.html'
let browser
const errors = []
async function desk() {
  const p = await browser.newPage({ viewport: { width: 1370, height: 910 } })
  p.setDefaultTimeout(17000)
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message.slice(0, 200))
  })
  p.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(0, 200))
  })
  await p.addInitScript((port) => {
    window.RTCPeerConnection = class extends RTCPeerConnection {
      constructor() {
        super({ iceServers: [{ urls: 'stun:127.0.0.1:' + port }] })
        this.addEventListener('datachannel', (e) => {
          window.testChannel = e.channel
        })
      }
    }
    window.reports = []
    Object.defineProperty(navigator, 'serial', {
      value: {
        requestPort: async () => {
          let feed
          return {
            open: async () => {},
            close: async () => {},
            setSignals: async () => {},
            readable: new ReadableStream({
              start(c) {
                feed = c
              },
            }),
            writable: new WritableStream({
              write(p) {
                window.reports.push(Array.from(p))
                const code = p[3],
                  v = code === 1 ? [1, 1, 0, 0, 0, 0, 0, 0] : code === 49 ? [1, 1, 0, 84, 78, 68, 77, 1] : [0]
                const a = [87, 171, 0, code | 128, v.length, ...v]
                feed.enqueue(Uint8Array.of(...a, a.reduce((x, y) => x + y, 0) & 255))
              },
            }),
          }
        },
      },
    })
  }, stun.address().port)
  return p
}
async function point(p, selector, x, y) {
  const b = await p.locator(selector).boundingBox()
  const k = Math.min(b.width / 390, b.height / 844)
  return [b.x + b.width / 2 + (x - 0.5) * 390 * k, b.y + b.height / 2 + (y - 0.5) * 844 * k]
}
const notes = (p) => p.waitForFunction(() => document.querySelector('#canvas').ariaLabel.includes('Notes'))
const ink = (p) =>
  p.evaluate(() => {
    const data = document.querySelector('#canvas').getContext('2d').getImageData(0, 240, 780, 700).data
    let n = 0
    for (let i = 0; i < data.length; i += 4) n += data[i]
    return n
  })
async function share(h, manual, control) {
  const g = await desk()
  await h.click('#invite')
  await h.click(manual ? '#manual' : '#create')
  try {
    await h.waitForSelector('#ticket')
    const ticket = await h.inputValue('#ticket')
    await g.goto(url + new URL(ticket).hash)
    await g.click('#request')
    assert.equal(new URL(g.url()).hash, '')
    if (manual) {
      await g.waitForSelector('#ticket')
      await h.fill('#response', await g.inputValue('#ticket'))
      await h.click('#accept')
    }
    await Promise.all([h.waitForSelector('#code'), g.waitForSelector('#code')])
    const code = await g.textContent('#code')
    assert.match(code, /^\d{6}$/)
    assert.equal(await h.textContent('#code'), code)
    assert.ok(await h.isDisabled('#control'))
    assert.ok(await g.isHidden('#video'))
    assert.ok(await g.isHidden('#actions'))
    await h.check('#confirm')
    await h.click(control ? '#control' : '#view')
    await g.waitForFunction(() => document.querySelector('#video').videoWidth > 0)
    assert.equal(await g.isVisible('#actions'), control)
    assert.equal(
      await g.evaluate(() => document.querySelector('#video').srcObject.getAudioTracks().length),
      0,
    )
    return g
  } catch (e) {
    for (const p of [h, g]) console.error((await p.innerText('body')).slice(-475))
    throw e
  }
}
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: [
      '--allow-loopback-in-peer-connection',
      '--disable-dev-shm-usage',
      '--no-proxy-server',
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
    ],
  })
  await testVideo({ desk, url, share })
  if (process.env.TANDEM_VIDEO_ONLY) {
    assert.deepEqual(errors, [])
  } else {
    const h = await desk()
    await h.goto(url)
    await h.waitForSelector('#canvas')
    await h.evaluate(() => document.fonts.ready)
    await h.mouse.click(...(await point(h, '#canvas', 0.16, 0.84)))
    await notes(h)
    const blank = await ink(h)
    await h.keyboard.type('Hello!')
    assert.notEqual(await ink(h), blank)
    await h.mouse.move(...(await point(h, '#canvas', 0.5, 0.9)))
    await h.mouse.down()
    await h.mouse.move(...(await point(h, '#canvas', 0.5, 0.43)), { steps: 6 })
    await h.mouse.up()
    await h.waitForFunction(() => document.querySelector('#canvas').ariaLabel.includes('home'))
    await h.click('#reset')
    for (const w of [360, 768, 1280, 1440]) {
      await h.setViewportSize({ width: w, height: 820 })
      assert.ok(await h.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    }
    console.log('Practice typing, swipe, responsive layouts passed')
    const snaps = await desk()
    await h.click('#invite')
    await h.click('#steps')
    await h.waitForSelector('#ticket')
    await h.click('#agentHelp summary')
    const testBrief = await h.inputValue('#brief')
    assert.ok(testBrief.includes('Tandem test') && testBrief.endsWith(await h.inputValue('#ticket')))
    assert.ok(testBrief.includes('image number'))
    await snaps.goto(url + new URL(await h.inputValue('#ticket')).hash)
    await snaps.click('#request')
    await Promise.all([h.waitForSelector('#code'), snaps.waitForSelector('#code')])
    assert.equal(await h.textContent('#code'), await snaps.textContent('#code'))
    assert.equal(await h.inputValue('#brief'), '')
    assert.ok(await snaps.isHidden('#still'))
    await h.check('#confirm')
    await h.click('#control')
    await snaps.waitForFunction(() => document.querySelector('#still').naturalWidth > 0)
    await snaps.mouse.click(...(await point(snaps, '#still', 0.16, 0.84)))
    assert.ok(await snaps.isDisabled('#type'))
    await notes(h)
    await snaps.waitForFunction(() => document.querySelector('#snapStatus').textContent.includes('Image 2'))
    assert.match(await snaps.textContent('#snapStatus'), /round trip/)
    await snaps.click('#type')
    await snaps.fill('#content', 'Snapshots')
    await snaps.click('#send')
    await snaps.waitForFunction(() => document.querySelector('#snapStatus').textContent.includes('Image 3'))
    assert.notEqual(await ink(h), blank)
    await snaps.click('[data-dir="up"]')
    await h.waitForFunction(() => document.querySelector('#canvas').ariaLabel.includes('home'))
    await h.click('#end')
    await snaps.waitForSelector('#still', { state: 'hidden' })
    await snaps.close()
    await h.click('#reset')
    console.log('Snapshot approval, click, type, swipe and stop passed')
    const guest = await share(h, false, true)
    await guest.mouse.click(...(await point(guest, '#video', 0.16, 0.84)))
    await notes(h)
    await guest.click('#type')
    await guest.fill('#content', 'Hello from a guest')
    await guest.click('#send')
    await h.waitForTimeout(300)
    assert.notEqual(await ink(h), blank)
    await h.click('#end')
    await guest.waitForSelector('#video', { state: 'hidden' })
    assert.ok(await guest.isHidden('#actions'))
    await guest.close()
    console.log('Hosted signaling fixture, approval, real WebRTC video and input, revocation passed')
    await h.click('#connect')
    await h.waitForSelector('#take')
    await h.click('#padStart')
    assert.equal(
      await h.evaluate(
        () => document.pointerLockElement === null && document.activeElement.id === 'screenArea',
      ),
      true,
    )
    await h.mouse.move(250, 320)
    await h.mouse.move(275, 325)
    await h.mouse.down()
    await h.mouse.move(275, 250, { steps: 4 })
    await h.mouse.up()
    await h.keyboard.press('j')
    await h.waitForFunction(() => reports.some((p) => p[3] === 2 && p[7] === 13))
    assert.equal(await h.evaluate(() => reports.some((p) => p[3] === 5 && p[6] === 1 && p[8] > 127)), true)
    await h.keyboard.press('Escape')
    await h.keyboard.press('k')
    assert.equal(await h.evaluate(() => reports.some((p) => p[3] === 2 && p[7] === 14)), false)
    await h.click('#nudge summary')
    await h.click('[data-step="up"]')
    await h.waitForFunction(() => reports.some((p) => p[3] === 5 && p[8] === 232))
    await h.click('#nudge summary')
    await h.evaluate(() => (reports.length = 0))
    console.log('Windowed trackpad, swipe, keypad, arrow nudges and keyboard release passed')
    await h.click('#take')
    await h.waitForFunction(() => document.pointerLockElement !== null)
    await h.keyboard.press('a')
    await h.mouse.down()
    await h.mouse.move(104, 105, { steps: 1 })
    await h.mouse.up()
    await h.mouse.wheel(0, 130)
    await h.waitForTimeout(250)
    await h.evaluate(() => document.exitPointerLock())
    await h.waitForFunction(() => document.pointerLockElement === null)
    await h.keyboard.press('b')
    await h.waitForTimeout(70)
    const seen = await h.evaluate(() => reports)
    assert.ok(seen.some((a) => a[3] === 2 && a[7] === 4))
    assert.ok(!seen.some((a) => a[3] === 2 && a[7] === 5))
    assert.ok(seen.some((a) => a[3] === 5 && a[6] === 1 && (a[7] || a[8])))
    assert.ok(seen.some((a) => a[3] === 5 && a[9] === 255))
    await h.click('#connect')
    await h.click('#ble')
    await h.click('#connect')
    await h.waitForSelector('#take')
    await h.click('[data-dir="up"]')
    await h.waitForTimeout(350)
    assert.ok(
      await h.evaluate(
        () =>
          reports.some((a) => a[3] === 49) &&
          reports.slice(-20).some((a) => a[3] === 5 && a[6] === 1 && a[8] > 127),
      ),
    )
    console.log('Mock USB pointer capture, drag, scroll, keyboard release and Bluetooth swipe passed')
    await h.click('#display')
    await h.click('#listVideo')
    await h.selectOption('#videoList', { index: 1 })
    await h.waitForSelector('#applyVideo')
    assert.ok(await h.isHidden('#video'))
    await h.click('#applyVideo')
    await h.waitForSelector('#video')
    const viewer = await share(h, true, false)
    await viewer.evaluate(() =>
      window.testChannel.send(JSON.stringify({ t: 'input', action: { kind: 'text', text: 'Z' } })),
    )
    await h.waitForTimeout(200)
    assert.equal(await h.evaluate(() => reports.some((a) => a[3] === 2 && a[7] === 29)), false)
    await viewer.keyboard.press('Escape')
    await h.waitForSelector('#live', { state: 'hidden' })
    await viewer.close()
    console.log('Selected capture preview, manual exchange, view-only input denial and guest exit passed')
    await h.selectOption('#crop', 'portrait')
    const operator = await share(h, false, true)
    assert.ok(await operator.evaluate(() => Math.abs(video.videoWidth / video.videoHeight - 6 / 13) < 0.01))
    assert.ok(await h.isDisabled('#crop'))
    console.log('Live video aspect and crop lock passed')
    await operator.click('#type')
    await operator.fill('#content', 'Z')
    await operator.click('#send')
    await h.waitForFunction(() => reports.some((a) => a[3] === 2 && a[5] === 2 && a[7] === 29))
    await operator.click('[data-dir="down"]')
    await h.waitForFunction(() => reports.some((a) => a[3] === 5 && a[6] === 1 && a[8] > 0 && a[8] < 20))
    await h.keyboard.press('Escape')
    await operator.waitForSelector('#video', { state: 'hidden' })
    await h.click('#display')
    await h.click('#connect')
    assert.deepEqual(errors, [])
    console.log('Remote typing and swiping through mock serial, host emergency stop passed')
  }
} finally {
  await browser?.close()
  stun.close()
  server.close()
}
