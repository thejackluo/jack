// Exercise a persistent profile against a server we can actually turn off.
// No author credentials or live writes. Run after npm run liminal:prepare.
import { chromium, webkit } from 'playwright'
import { createServer } from 'node:http'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { once } from 'node:events'

const root = new URL('../public/liminal/', import.meta.url)
const manifest = JSON.parse(await readFile(new URL('offline/index.json', root), 'utf8'))
const dir = await mkdtemp(join(tmpdir(), 'limbinal-test-'))
const engine = process.env.WEBKIT ? webkit : chromium
const shots = process.env.LIMINAL_SHOTS
const types = {
  html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', webp: 'image/webp',
  md: 'text/plain', mp3: 'audio/mpeg', mp4: 'video/mp4', png: 'image/png', woff: 'font/woff',
  json: 'application/json', webmanifest: 'application/manifest+json',
}
const hits = []
let broken = true, port = 0, context, page, published = null
const errors = []
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  res.setHeader('Cache-Control', 'no-store')
  if (url.pathname === '/.netlify/functions/liminal') {
    assert.equal(req.method, 'GET')
    return res.end(JSON.stringify({ ok: true, published }))
  }
  if (req.method !== 'GET' || !url.pathname.startsWith('/liminal/')) return res.writeHead(404).end()
  const path = url.pathname.slice('/liminal/'.length) + (url.pathname.endsWith('/') ? 'index.html' : '')
  if (path.endsWith('.bin')) {
    hits.push(path)
    if (broken && hits.length === 3) return res.writeHead(503).end()
  }
  if (path === 'offline-worker.js') res.setHeader('Service-Worker-Allowed', '/liminal')
  res.setHeader('Content-Type', types[path.split('.').pop()] || 'application/octet-stream')
  try {
    res.end(await readFile(new URL('./' + path, root)))
  } catch {
    res.writeHead(404).end()
  }
})
async function online() {
  server.listen(port, '127.0.0.1')
  await once(server, 'listening')
  port = server.address().port
}
async function disconnect() {
  if (!server.listening) return
  const done = once(server, 'close')
  server.close()
  server.closeAllConnections()
  await done
}
async function launch() {
  context = await engine.launchPersistentContext(dir, {
    executablePath: process.env.BROWSER_PATH || undefined,
    viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce',
  })
  context.setDefaultTimeout(30000)
}
async function open(path = '/liminal/') {
  const old = page
  page = await context.newPage()
  if (old && !old.isClosed()) await old.close()
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('http://127.0.0.1:' + port + path)
}
const shot = async name => {
  if (shots) await page.screenshot({ path: join(shots, 'offline-' + name + '.png') })
}
const wait = (id, text) => page.waitForFunction(([id, text]) =>
  document.getElementById(id)?.textContent.includes(text), [id, text])
const keys = () => page.evaluate(() => limbinalDownloads.keys())
const click = selector => page.click(selector)
try {
  await online()
  await launch()
  await open()
  await click('#offlineButton')
  console.log(engine.name(), await page.evaluate(() => ({
    worker: !!navigator.serviceWorker, storage: !!window.indexedDB, secure: isSecureContext,
  })))
  await wait('offlineStatus', 'Text is already saved')
  await shot('panel')
  await click('.offlineClose')
  await shot('cover')
  await page.setViewportSize({ width: 320, height: 568 })
  await shot('compact')
  assert.equal(hits.length, 0)
  await disconnect()
  await open('/liminal')
  assert.equal(await page.locator('section').count(), 15)
  await page.selectOption('select', '7')
  await shot('text')
  await open('/liminal/reader/')
  assert.equal(await page.locator('select').inputValue(), '7')
  console.log('Automatic text copy, all 15 sections and saved chapter passed')

  await online()
  await open('/liminal/reader/')
  await wait('offlineStart', 'Download')
  await shot('reader')
  await click('#offlineButton')
  await click('#offlineStart')
  await wait('offlineStart', 'Resume download')
  assert.equal((await keys()).filter(s => s.endsWith('.bin')).length, 2)
  assert(!(await keys()).some(s => s === 'current'))
  broken = false
  await open()
  await click('#offlineButton')
  await wait('offlineStart', 'Resume download')
  await click('#offlineStart')
  await wait('offlineHeading', 'Ready offline')
  assert.equal(hits.length, manifest.packs.length + 1)
  assert.equal(new Set(hits).size, manifest.packs.length)
  await shot('saved')
  console.log('Interruption, no false ready state, resume from the other cover and checksums passed')

  // A desk publication is live-only. Load it under worker control and make
  // sure neither it nor any author response crosses the offline boundary.
  published = await page.evaluate(async () => {
    await loadBook
    return [{ ...baseBook[0], body: 'Online fixture only.' }]
  })
  await open()
  assert.equal(await page.evaluate(async () => (await loadBook)[0].body), 'Online fixture only.')
  assert.equal((await keys()).length, manifest.packs.length + 2)
  published = null
  await context.close()
  await disconnect()
  await launch()
  await open('/liminal')
  await wait('offlineHeading', 'Ready offline')
  await click('#offlineButton')
  await click('#offlineVerify')
  await wait('offlineStatus', 'All saved files passed')
  await click('.offlineClose')
  assert.equal(await page.evaluate(async () => (await loadBook).length), 15)
  await page.evaluate(() => document.fonts.ready)
  await click('#play')
  await page.evaluate(() => enter('open', 2))
  await page.waitForFunction(() =>
    sceneAudio.voice?.clip === '00.002' && sceneAudio.loops.get('awning')?.node)
  await click('#game .home')
  await click('#read')
  await click('#pageSound')
  await page.waitForFunction(() =>
    sceneAudio.loops.get('rain')?.node && sceneAudio.loops.get('awning')?.node)
  await shot('reading')
  await open('/liminal/reader')
  await wait('offlineHeading', 'Ready offline')
  await click('#sound')
  await page.waitForFunction(() => player.loops.get('rain')?.node && player.loops.get('awning')?.node)
  await page.evaluate(() => document.querySelector('#par1 .voice').click())
  await page.waitForFunction(() => player.voice?.clip === '00.002')
  console.log('Cold browser restart without server, saved book, game, voices and ambience passed')
  for (const [name, range, expected] of [
    ['score/orders.mp3', '0-1', 206], ['after-rain.mp4', '-8', 206], ['after-rain.mp4', '99999999-', 416],
  ]) {
    const result = await page.evaluate(async ([name, range]) => {
      const r = await fetch('/liminal/' + name, { headers: { Range: 'bytes=' + range } })
      return { status: r.status, body: Array.from(new Uint8Array(await r.arrayBuffer())).slice(0, 10) }
    }, [name, range])
    assert.equal(result.status, expected)
    if (expected === 206) {
      const bytes = await readFile(new URL(name, root))
      assert.deepEqual(result.body, [...(range === '0-1' ? bytes.subarray(0, 2) : bytes.subarray(-8))])
    }
  }
  await open('/liminal/gallery/')
  await page.waitForFunction(() => [...document.images].some(i => i.naturalWidth))
  await open('/liminal/novel/')
  await wait('offlineHeading', 'Ready offline')
  await page.evaluate(async () => {
    const cache = limbinalDownloads
    const block = (await cache.keys()).find(k => k.endsWith('.bin'))
    await cache.delete(block)
  })
  await open()
  assert.equal(await page.locator('section').count(), 15)
  await online()
  await open()
  await click('#offlineButton')
  await wait('offlineStart', 'Repair files')
  await click('#offlineStart')
  await wait('offlineHeading', 'Ready offline')
  assert.equal(hits.length, manifest.packs.length + 2)
  // A release pointing to the same content should reuse every verified pack.
  await page.evaluate(async () => {
    const saved = await limbinalDownloads.get('current')
    await limbinalDownloads.put('current', { ...saved, version: 'previous' })
  })
  await open()
  await click('#offlineButton')
  await wait('offlineStart', 'Update download')
  await click('#offlineStart')
  await wait('offlineStatus', 'Update saved')
  assert.equal(hits.length, manifest.packs.length + 2)
  await click('#offlineRemove')
  await click('#offlineRemove')
  await wait('offlineStatus', 'Download removed')
  assert.equal((await keys()).length, 1)
  assert.equal((await keys())[0], 'text')
  assert.deepEqual(errors, [])
  console.log('Gallery, media seeking, partial eviction, repair, update and removal passed')
} catch (err) {
  console.error(await page?.evaluate(() => ({
    title: document.title, status: document.getElementById('offlineStatus')?.textContent,
    controlled: navigator.serviceWorker?.controller?.scriptURL,
  })).catch(() => null), errors.slice(0, 5))
  throw err
} finally {
  await context?.close()
  await disconnect()
  await rm(dir, { recursive: true, force: true })
}
