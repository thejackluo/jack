import { getStore } from '@netlify/blobs'
export const config = {
  path: '/tandem-steps',
  rateLimit: { windowLimit: 150, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
const reply = (status, body = {}) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
const token = (s) => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s)
const opaque = (s, max = 2048) =>
  typeof s === 'string' && s.length >= 45 && s.length <= max && /^[a-zA-Z0-9_-]+$/.test(s)

// The server never receives an image key. One expiring slot stores only the
// latest encrypted JPEG and at most one command for its specific frame.
export async function steps(request, store, now = Date.now()) {
  if (
    request.method !== 'POST' ||
    request.headers.get('origin') !== new URL(request.url).origin ||
    request.headers.get('content-type') !== 'application/json'
  )
    return reply(403)
  const raw = await request.text()
  if (raw.length > 140000) return reply(413)
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    return reply(400)
  }
  const { op, id, auth, data, seq } = body || {}
  if (!token(id) || !token(auth)) return reply(400)
  const key = 'slot-' + id.slice(0, 2),
    row = await store.getWithMetadata(key, { type: 'json' }),
    r = row?.data
  const save = async (next, payload = {}) => {
    const result = await store.setJSON(key, next, row ? { onlyIfMatch: row.etag } : { onlyIfNew: true })
    return result.modified ? reply(200, payload) : reply(409)
  }
  if (op === 'open') {
    if (!opaque(data)) return reply(400)
    if (r?.expires > now) return reply(409)
    return save({ id, host: auth, offer: data, seq: 0, expires: now + 120000 })
  }
  if (!r || r.expires <= now || r.id !== id) return reply(410)
  if (op === 'claim') {
    if (r.guest || auth === r.host) return reply(409)
    if (!opaque(data)) return reply(400)
    return save({ ...r, guest: auth, answer: data }, { offer: r.offer })
  }
  const host = auth === r.host,
    guest = auth === r.guest
  if (!host && !guest) return reply(403)
  if (op === 'close') return save({ expires: 0 })
  if (op === 'poll') {
    if (host) return reply(200, { answer: r.answer, command: r.command, seq: r.seq })
    return reply(200, { seq: r.seq, frame: r.seq > seq ? r.frame : undefined })
  }
  if (op === 'command' && guest) {
    if (!r.frame || r.command || seq !== r.seq || !opaque(data, 4096)) return reply(409)
    return save({ ...r, command: data })
  }
  if (op === 'frame' && host) {
    if (!r.guest || seq !== r.seq + 1 || (r.frame && !r.command) || !opaque(data, 139000)) return reply(409)
    return save({ ...r, frame: data, command: null, seq, expires: r.frame ? r.expires : now + 600000 })
  }
  return reply(403)
}
export default async (request) => {
  try {
    return await steps(request, getStore({ name: 'tandem-steps-v1', consistency: 'strong' }))
  } catch {
    return reply(503)
  }
}
