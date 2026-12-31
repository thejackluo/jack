import { getStore } from '@netlify/blobs'
export const config = {
  path: '/tandem-pair',
  rateLimit: { windowLimit: 80, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
const send = (status, body = {}) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
// Limit storage to 256 reusable slots. Single-use encrypted descriptions only.
export async function exchange(request, store, now = Date.now()) {
  if (
    request.method !== 'POST' ||
    request.headers.get('origin') !== new URL(request.url).origin ||
    request.headers.get('content-type') !== 'application/json'
  )
    return send(403)
  const raw = await request.text()
  if (raw.length > 24576) return send(413)
  let msg
  try {
    msg = JSON.parse(raw)
  } catch {
    return send(400)
  }
  const { op, id, body } = msg || {}
  if (
    typeof id !== 'string' ||
    !/^[0-9a-f]{64}$/.test(id) ||
    !['create', 'read', 'answer', 'close'].includes(op)
  )
    return send(400)
  if (
    (op === 'create' || op === 'answer') &&
    (typeof body !== 'string' || !/^[A-Za-z0-9_-]{45,24000}$/.test(body))
  )
    return send(400)
  const slot = 'channel-' + id.slice(0, 2),
    entry = await store.getWithMetadata(slot, { type: 'json' }),
    prev = entry?.data
  const valid = prev && prev.expires > now
  if (op !== 'create' && (!valid || prev.id !== id)) return send(410)
  if (op === 'read') return send(200, { offer: prev.offer, answer: prev.answer })
  if ((op === 'create' && valid) || (op === 'answer' && prev.answer)) return send(409)
  const next =
    op === 'close'
      ? { expires: 0 }
      : op === 'create'
        ? { id, offer: body, answer: null, expires: now + 120000 }
        : { ...prev, answer: body }
  const result = await store.setJSON(slot, next, entry ? { onlyIfMatch: entry.etag } : { onlyIfNew: true })
  return send(result.modified ? 200 : 409)
}
export default async (request) => {
  try {
    return await exchange(request, getStore({ name: 'tandem-pair-v1', consistency: 'strong' }))
  } catch {
    return send(503)
  }
}
