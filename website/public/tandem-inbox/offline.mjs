// Install only for trusted devices. Never intercept Beeper, API requests or private media.
const bucket = 'tandem-inbox-shell-2'
const root = self.registration.scope
const assets = [
  '',
  'index.html',
  'inbox.css',
  'inbox.mjs',
  'device.mjs',
  'bridge.mjs',
  'actions.mjs',
  'media.mjs',
  'floe.mjs',
  'history.mjs',
  'sample.mjs',
  'sample.webp',
  'vendor/client.mjs',
  'vendor/pkg/matrix_sdk_crypto_wasm_bg.wasm',
  '../tandem/mark.svg',
  '../tandem/manrope.woff2',
].map((path) => new URL(path, root).href)
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(bucket)
      await cache.addAll(
        assets.map((url) => new Request(url, { cache: 'reload', credentials: 'omit', redirect: 'error' })),
      )
      await self.skipWaiting()
    })(),
  ),
)
// Retire the old public modules only once the entire replacement has installed.
self.addEventListener('activate', (event) =>
  event.waitUntil(Promise.all([self.clients.claim(), caches.delete('tandem-inbox-shell-1')])),
)
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET' || !assets.includes(req.url) || req.headers.has('authorization')) return
  event.respondWith(
    (async () => {
      try {
        const response = await fetch(req)
        if (response.ok && !response.redirected) {
          const cache = await caches.open(bucket)
          await cache.put(req.url, response.clone()).catch(() => {})
        }
        return response
      } catch {
        return (await caches.match(req.url, { cacheName: bucket })) || Response.error()
      }
    })(),
  )
})
