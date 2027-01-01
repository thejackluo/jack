const cacheName = 'jack-senate-throne-06b54d3c52'
const base = new URL('./', self.location.href)
const files = ['./', 'manifest.webmanifest', 'crown-192.png', 'crown-512.png', 'Senate-Throne-Offline.html']
const urls = files.map(file => new URL(file, base).href)

async function prepare() {
  const cache = await caches.open(cacheName)
  const missing = []
  for (const url of urls) if (!(await cache.match(url))) missing.push(url)
  if (missing.length) await cache.addAll(missing)
}
self.addEventListener('install', event => event.waitUntil(prepare().then(() => self.skipWaiting())))
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith('jack-senate-throne-') && key !== cacheName) await caches.delete(key)
  }
  await self.clients.claim()
})()))
self.addEventListener('message', event => {
  if (event.data === 'court:prepare') {
    event.waitUntil(prepare().then(() => event.ports[0].postMessage(true), () => event.ports[0].postMessage(false)))
  }
})
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  url.search = ''
  if (url.href === base.href + 'index.html') url.href = base.href
  if (event.request.method !== 'GET' || !urls.includes(url.href)) return
  event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(url.href)) || fetch(event.request)))
})
