'use strict'
// This worker only reads the public book package. Nothing fetched from an
// author session, another site, the manga or arbitrary URLs is written here.
const root = new URL('./', self.location.href)
importScripts('offline-store.js')
const cache = limbinalDownloads
const directories = new Set(['', 'reader/', 'gallery/', 'samples/'])
const pages = new Set([...directories].map(dir => dir + 'index.html'))
const types = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8', md: 'text/markdown; charset=utf-8',
  mp3: 'audio/mpeg', mp4: 'video/mp4', woff: 'font/woff', webp: 'image/webp',
  png: 'image/png', webmanifest: 'application/manifest+json',
}
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

let index
async function lookup(path, navigation) {
  const saved = await cache.get('current')
  if (!saved) return
  const version = saved.version
  if (!index || index.version !== version) {
    const entries = new Map()
    for (const pack of saved.packs) {
      let start = 0
      for (const [name, size] of pack.files) {
        entries.set(name, { pack, start, size })
        start += size
      }
    }
    index = { version, entries, packs: saved.packs }
  }
  const edition = index
  // Fall back to readable text if storage eviction left a broken app shell.
  if (navigation || !edition.complete) {
    const keys = new Set(await cache.keys())
    edition.complete = edition.packs.every(p => keys.has(p.sha + '.bin'))
  }
  if (edition.complete) return edition.entries.get(path)
}

// Coalesce concurrent requests for the same block without keeping audio in
// the service worker's heap after a chapter has changed.
const pending = new Map()
function readBlock(sha) {
  if (!pending.has(sha)) {
    pending.set(sha, cache.get(sha + '.bin').finally(() => pending.delete(sha)))
  }
  return pending.get(sha)
}
function respond(data, entry, path, range) {
  const { start, size } = entry
  const type = types[path.split('.').pop()]
  const headers = new Headers({
    'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes', 'Content-Length': String(size),
  })
  if (path.endsWith('.html')) {
    headers.set('X-Frame-Options', 'SAMEORIGIN')
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    headers.set('Permissions-Policy', 'camera=(), geolocation=(), microphone=()')
  }
  // Safari probes the start and end of media before playing or seeking.
  const part = /^bytes=(\d*)-(\d*)$/.exec(range || '')
  if (part && (part[1] || part[2])) {
    const a = part[1] ? Number(part[1]) : Math.max(0, size - Number(part[2]))
    const b = part[1] && part[2] ? Math.min(size - 1, Number(part[2])) : size - 1
    if (a > b || a >= size)
      return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } })
    headers.set('Content-Range', 'bytes ' + a + '-' + b + '/' + size)
    headers.set('Content-Length', String(b - a + 1))
    return new Response(data.slice(start + a, start + b + 1), { headers, status: 206 })
  }
  return new Response(data.slice(start, start + size), { headers })
}
async function serve(req, path) {
  const navigation = req.mode === 'navigate'
  try {
    const entry = await lookup(path, navigation)
    if (entry) {
      const data = await readBlock(entry.pack.sha)
      if (data?.byteLength === entry.pack.bytes)
        return respond(data, entry, path, req.headers.get('Range'))
    }
  } catch { /* Storage can be evicted or disabled. Use the live route. */ }
  if (!navigation) return fetch(req)
  const text = await cache.get('text').catch(() => null)
  if (!text) return fetch(req)
  const fallback = () => new Response(text.bytes, { headers: {
    'Content-Type': 'text/html; charset=utf-8', 'X-Frame-Options': 'SAMEORIGIN',
    'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
  } })
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), 4500)
  try {
    const res = await fetch(req, { signal: abort.signal })
    return res.status >= 500 ? fallback() : res
  } catch {
    return fallback()
  } finally {
    clearTimeout(timer)
  }
}
self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== root.origin) return
  const bare = url.pathname === root.pathname.slice(0, -1)
  if (!bare && !url.pathname.startsWith(root.pathname)) return
  let path = url.pathname.slice(root.pathname.length)
  if (req.mode === 'navigate' && (bare || directories.has(path + '/') || /^novel\/?$/.test(path))) {
    url.pathname = root.pathname + (bare || path.startsWith('novel') ? '' : path + '/')
    event.respondWith(Response.redirect(url.href, 302))
    return
  }
  if (directories.has(path)) path += 'index.html'
  if (path.endsWith('.html') && !pages.has(path)) return
  if (!Object.hasOwn(types, path.split('.').pop()) || path.startsWith('manga/') ||
      path === 'offline-worker.js') return
  event.respondWith(serve(req, path))
})
