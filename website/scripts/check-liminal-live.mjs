// Read-only production smoke test. Never send an author password or change a draft.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const site = 'https://jack-luo.com'
const root = new URL('../public/liminal/', import.meta.url)
const api = '/.netlify/functions/liminal'
async function request(path, options) {
  const res = await fetch(site + path, {
    signal: AbortSignal.timeout(30000),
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
await page('/liminal/', /id="read"/)
await page('/liminal/novel/', /id="play"/)
await page('/liminal/manga/', /data-book="liminal"/)
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
for (const name of [
  'common.js',
  'volume.js',
  'story.js',
  'guide.js',
  'play.js',
  'read.js',
  'book.css',
  'last-orders.md',
  'Liminal-Last-Orders.epub',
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
  assert.equal(denied.status, 401)
  assert.equal((await denied.json()).ok, false)
  console.log('Guest cannot open the author desk.')
}
