// Read-only production smoke test. Never send an author password or change a draft.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const site = process.env.LIMINAL_ORIGIN || 'https://jack-luo.com'
const production = site === 'https://jack-luo.com'
if (!production && !/^https:\/\/deploy-preview-\d+--jackluo\.netlify\.app$/.test(site))
  throw Error('Unknown site')
const root = new URL('../public/liminal/', import.meta.url)
const api = '/.netlify/functions/liminal'
async function request(path, options) {
  const res = await fetch(site + path, {
    signal: AbortSignal.timeout(150000),
    ...options,
  })
  assert.equal(new URL(res.url).origin, site, path)
  return res
}
async function page(path, expected) {
  const r = await request(path)
  assert.equal(r.status, 200, path)
  assert.match(await r.text(), expected, path)
  console.log('OK', path)
}
await page('/liminal', /id="play"/)
await page('/liminal/', /<h1>Limbinal<\/h1>/)
await page('/liminal/reader/', /Read with sound/)
await page('/liminal/gallery/', /All scenes/)
await page('/liminal/novel/', /id="play"/)
await page('/liminal/manga/', /data-book="liminal"/)
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
for (const name of [
  'offline-worker.js',
  'offline-store.js',
  'offline.js',
  'offline.css',
  'site.webmanifest',
  'offline/index.json',
  'offline/text.txt',
  'common.js',
  'sound.js',
  'art/detail-ferry.webp',
  'art/detail-still.webp',
  'art/detail-cypress.webp',
  'art/detail-crossing.webp',
  'art/detail-avel.webp',
  'audio/awning.mp3',
  'audio/quay.mp3',
  'audio/paving.mp3',
  'volume.js',
  'story.js',
  'guide.js',
  'play.js',
  'read.js',
  'book.css',
  'last-orders.md',
  'Limbinal.epub',
  'Limbinal-Sound.epub',
  'progress.js',
  'audio/00.002.mp3',
  'audio/14.045-1.mp3',
  'audio/cicadas.mp3',
  'audio/signal.mp3',
  'reader/reader.js',
  'reader/book.js',
  'after-rain.mp4',
  'art/p-hand.webp',
  'art/threshold.webp',
  'art/double.webp',
  'art/detail-breakfast.webp',
  'art/detail-cooker.webp',
  'art/detail-king.webp',
  'art/detail-noodles.webp',
  'art/detail-pan.webp',
  'art/detail-tray.webp',
  'art/p-kitchen.webp',
  'art/p-kitchen-then.webp',
  'art/p-road-then.webp',
  'art/road-then.webp',
  'art/kitchen-then.webp',
  'art/kitchen.webp',
  'score/orders.mp3',
]) {
  const res = await request('/liminal/' + name)
  assert.equal(res.status, 200, name)
  if (name === 'offline-worker.js')
    assert.equal(res.headers.get('service-worker-allowed'), '/liminal')
  if (name.startsWith('offline/')) assert(!res.redirected)
  if (name.endsWith('.epub')) {
    assert.match(res.headers.get('content-type') || '', /^application\/epub\+zip/i)
    assert.match(res.headers.get('content-disposition') || '', /^attachment/i)
  }
  assert.equal(
    digest(new Uint8Array(await res.arrayBuffer())),
    digest(await readFile(new URL(name, root))),
    name
  )
  console.log('Matches checkout', name)
}
const offline = JSON.parse(await readFile(new URL('offline/index.json', root), 'utf8'))
assert.equal(offline.version, digest(JSON.stringify(offline.packs)))
assert.equal(offline.text, digest(await readFile(new URL('offline/text.txt', root))))
for (let i = 0; i < offline.packs.length; i += 4) {
  await Promise.all(offline.packs.slice(i, i + 4).map(async pack => {
    const res = await request('/liminal/offline/' + pack.sha + '.bin')
    assert.equal(res.status, 200, pack.sha)
    assert(!res.redirected)
    const bytes = new Uint8Array(await res.arrayBuffer())
    assert.equal(bytes.byteLength, pack.bytes)
    assert.equal(digest(bytes), pack.sha)
  }))
}
console.log('Verified all', offline.packs.length, 'offline blocks,', offline.bytes, 'bytes')
const legacy = await request('/liminal/Liminal-Last-Orders.epub')
assert.equal(new URL(legacy.url).pathname, '/liminal/Limbinal.epub')
assert.equal(legacy.status, 200)
await legacy.body?.cancel()
const guest = await request(api)
assert.equal(guest.status, 200)
assert.match(guest.headers.get('cache-control') || '', /no-store/i)
assert.deepEqual(Object.keys(await guest.json()).sort(), ['ok', 'published'])
console.log('Guest sees only the published edition.')
if (!process.argv.includes('--get-only')) {
  const denied = await request(api, {
    method: 'POST',
    headers: { Origin: site, 'Content-Type': 'application/json' },
    redirect: 'error',
    body: JSON.stringify({ action: 'open' }),
  })
  assert.equal(denied.status, production ? 401 : 403)
  assert.equal((await denied.json()).ok, false)
  console.log('Guest cannot open the author desk.')
}
