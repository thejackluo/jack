import { getStore } from '@netlify/blobs'
import { createHash } from 'node:crypto'
export const config = {
  path: '/tandem-link',
  rateLimit: { windowLimit: 260, windowSize: 60, aggregateBy: ['ip', 'domain'] },
}
const reply = (status, body = {}) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
const token = (s) => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s)
const hash = (s) => createHash('sha256').update(s).digest('hex')
const valid = (i) => Number.isSafeInteger(i) && i >= 0 && i < 1e8
// A slot holds the latest sealed snapshot for each of exactly two participants.
// Every write is conditional, including claim, heartbeat, disconnect and reuse.
export async function link(request, store, now = Date.now()) {
  if (
    request.method !== 'POST' ||
    request.headers.get('origin') !== new URL(request.url).origin ||
    request.headers.get('content-type') !== 'application/json'
  )
    return reply(403)
  const raw = await request.text()
  if (raw.length > 155000) return reply(413)
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    return reply(400)
  }
  const { op, id, auth, proof, claim, data, seq, seen = 0 } = body || {}
  if (!token(id) || !token(auth) || !valid(seen)) return reply(400)
  if (
    op === 'sync' &&
    data !== undefined &&
    (!valid(seq) ||
      !seq ||
      typeof data !== 'string' ||
      data.length < 40 ||
      data.length > 150000 ||
      !/^[\w-]+$/.test(data))
  )
    return reply(400)
  const key = 'link-' + id.slice(0, 3),
    participant = { token: hash(auth), at: now, seq: 0 }
  for (let attempt = 0; attempt < 4; attempt++) {
    const row = await store.getWithMetadata(key, { type: 'json' }),
      r = row?.data
    // While the desk remains active, give an iPhone time to leave Safari,
    // paste in another app and return. The 20 minute absolute limit still applies.
    const phoneIdle = r?.replies ? 300000 : 60000
    const alive = r && r.until > now && r.desk?.at > now - 60000 && (!r.phone || r.phone.at > now - phoneIdle)
    let next,
      payload = {}
    if (op === 'create') {
      if (!token(proof)) return reply(400)
      if (alive) return reply(409)
      next = { id, proof, desk: participant, replies: body.replies === true, until: now + 180000 }
    } else {
      if (!alive || r.id !== id) return reply(410)
      if (op === 'join') {
        if (r.phone) return reply(409)
        if (!token(claim) || hash(claim) !== r.proof || participant.token === r.desk.token) return reply(403)
        next = { id, desk: r.desk, phone: participant, replies: r.replies === true, until: now + 1200000 }
      } else {
        const me =
          participant.token === r.desk.token ? 'desk' : participant.token === r.phone?.token ? 'phone' : null
        if (!me) return reply(403)
        if (op === 'close') next = { until: 0 }
        else if (op === 'sync') {
          const mine = r[me],
            other = me === 'desk' ? r.phone : r.desk
          payload = {
            joined: !!r.phone,
            remaining: r.until - now,
            seq: other?.seq || 0,
            data: other?.seq > seen ? other.data : undefined,
          }
          const write = data !== undefined && seq > mine.seq
          if (write && !r.phone) return reply(409)
          if (!write && now - mine.at < 10000) return reply(200, payload)
          next = { ...r, [me]: write ? { ...participant, seq, data } : { ...mine, at: now } }
        } else return reply(400)
      }
    }
    const result = await store.setJSON(key, next, row ? { onlyIfMatch: row.etag } : { onlyIfNew: true })
    if (result.modified) return reply(200, { ...payload, remaining: Math.max(0, next.until - now) })
  }
  return reply(409)
}
export default async (request) => {
  try {
    return await link(request, getStore({ name: 'tandem-link-v1', consistency: 'strong' }))
  } catch {
    return reply(503)
  }
}
