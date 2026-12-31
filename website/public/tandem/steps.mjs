import { allowed } from './actions.mjs'
import { seal, unseal } from './peer.mjs'

const rnd = () => crypto.getRandomValues(new Uint8Array(32))
const hex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
const parse = (s) => Uint8Array.from(s.match(/../g), (h) => parseInt(h, 16))
const utf8 = (s) => new TextEncoder().encode(s)
const digest = async (d) => new Uint8Array(await crypto.subtle.digest('SHA-256', d))
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
const curve = { name: 'ECDH', namedCurve: 'P-256' }
const isAllowed = (a, practice) => {
  if (!allowed(a)) return false
  if (['swipe', 'text'].includes(a.kind)) return true
  if (practice) return a.kind === 'tap' || a.kind === 'home'
  return a.kind === 'click' || (a.kind === 'pointer' && a.buttons === 0 && a.wheel === 0)
}
function makeFrame(source) {
  const canvas = document.createElement('canvas')
  const w = source.videoWidth || source.width,
    h = source.videoHeight || source.height
  if (!w || !h) throw Error('The screen is not ready. Check your capture.')
  for (const max of [1280, 1000, 800, 560, 420]) {
    const scale = Math.min(1, max / Math.max(w, h))
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height)
    const data = canvas.toDataURL('image/jpeg', max > 800 ? 0.76 : 0.6)
    if (data.length < 102000) return data
  }
  throw Error('Snapshot too large. Use a smaller capture.')
}

// HTTP is intentionally turn-based. One authorized operation, then a fresh
// still. No held keys, raw packets or pointer-lock events cross this channel.
export class Steps {
  constructor(host, notify, input) {
    this.host = host
    this.notify = notify
    this.input = input
    this.steps = true
    this.auth = hex(rnd())
    this.seq = 0
    this.limit = Date.now() + 120000
    this.timer = setInterval(() => {
      if (Date.now() >= this.limit) this.stop(this.live ? 'Guest time ended.' : 'Invitation expired.')
    }, 500)
  }
  async post(op, data, seq = this.seq) {
    const r = await fetch('/tandem-steps', {
      method: 'POST',
      credentials: 'omit',
      cache: 'no-store',
      keepalive: op === 'close',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ op, id: this.id, auth: this.auth, data, seq }),
      signal: AbortSignal.timeout(9000),
    })
    if (r.status === 409) throw Error('This invitation or action was already claimed. Start a new session.')
    if (r.status === 410) throw Error('Session closed or expired.')
    if (!r.ok) throw Error('Snapshot service unavailable. No action will be retried.')
    return r.json()
  }
  async init(key) {
    this.secret = key
    this.id = hex(await digest(key))
    this.keys = await crypto.subtle.generateKey(curve, false, ['deriveKey'])
    this.public = hex(new Uint8Array(await crypto.subtle.exportKey('raw', this.keys.publicKey)))
    if (this.done) throw Error('Closed.')
    return seal(key, this.host ? 'host' : 'guest', this.public)
  }
  async verify(data) {
    const peer = await unseal(this.secret, this.host ? 'guest' : 'host', data)
    if (!/^04[0-9a-f]{128}$/.test(peer)) throw Error('Invalid guest.')
    const pub = await crypto.subtle.importKey('raw', parse(peer), curve, false, [])
    this.key = await crypto.subtle.deriveKey(
      { name: 'ECDH', public: pub },
      this.keys.privateKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    )
    const fingerprints = this.host ? this.public + peer : peer + this.public
    const d = await digest(utf8(this.id + fingerprints))
    if (this.done) return
    this.ready = true
    this.notify('verify', String(new DataView(d.buffer).getUint32(0) % 1000000).padStart(6, '0'))
  }
  async wrap(kind, seq, value) {
    const iv = rnd().slice(0, 12)
    const ct = new Uint8Array(
      await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv, additionalData: utf8(this.id + kind + seq) },
        this.key,
        utf8(JSON.stringify(value)),
      ),
    )
    let raw = String.fromCharCode(...iv)
    for (let i = 0; i < ct.length; i += 8192) raw += String.fromCharCode(...ct.subarray(i, i + 8192))
    return btoa(raw).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
  }
  async unwrap(kind, seq, value) {
    const bytes = Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), (c) =>
      c.charCodeAt(0),
    )
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: bytes.slice(0, 12), additionalData: utf8(this.id + kind + seq) },
      this.key,
      bytes.slice(12),
    )
    return JSON.parse(new TextDecoder().decode(plain))
  }
  async invite() {
    const offer = await this.init(rnd())
    await this.post('open', offer)
    this.published = true
    if (this.done) return this.clear()
    const url = new URL(location.pathname, location.origin)
    url.hash = 'guest=steps.' + hex(this.secret)
    this.notify('invite', { url: url.href })
    this.poll()
  }
  async join(fragment) {
    if (!/^steps\.[0-9a-f]{64}$/.test(fragment)) throw Error('Invalid snapshot link.')
    const answer = await this.init(parse(fragment.slice(6)))
    const { offer } = await this.post('claim', answer)
    this.published = true
    if (this.done) return this.clear()
    await this.verify(offer)
    this.poll()
  }
  async approve(source, control, practice) {
    if (!this.host || !this.ready || this.done || this.live || document.hidden || Date.now() >= this.limit)
      throw Error('Session closed.')
    this.source = source
    this.control = control
    this.practice = practice
    this.limit = Date.now() + 600000
    await this.publish()
    if (this.done) return
    this.live = true
    this.notify('live', { practice })
  }
  async publish() {
    if (this.done || document.hidden) return this.stop()
    const seq = this.seq + 1
    const payload = await this.wrap('frame', seq, {
      picture: makeFrame(typeof this.source === 'function' ? this.source() : this.source),
      control: this.control,
      practice: this.practice,
      limit: this.limit,
    })
    if (this.done || document.hidden) return this.stop()
    await this.post('frame', payload, seq)
    this.seq = seq
  }
  async poll() {
    try {
      while (!this.done) {
        await pause(this.host ? 1050 : this.busy ? 770 : 1650)
        if (this.done) return
        const m = await this.post('poll')
        if (this.done) return
        if (this.host) {
          if (m.answer && !this.ready) await this.verify(m.answer)
          if (this.live && m.command && m.seq === this.seq) {
            const a = await this.unwrap('action', this.seq, m.command)
            if (this.done || document.hidden || Date.now() >= this.limit) return this.stop()
            if (a?.kind !== 'refresh') {
              if (!this.control || !isAllowed(a, this.practice)) return this.stop('Action refused.')
              await this.input(a)
              await pause(this.practice ? 80 : 480)
            }
            await this.publish()
          }
        } else if (m.frame && m.seq === this.seq + 1) {
          const frame = await this.unwrap('frame', m.seq, m.frame)
          if (this.done) return
          if (typeof frame.picture !== 'string' || !frame.picture.startsWith('data:image/jpeg;base64,'))
            return this.stop()
          this.seq = m.seq
          this.busy = false
          if (!this.live) {
            this.control = frame.control === true
            this.practice = frame.practice === true
            this.limit = Date.now() + 600000
            this.live = true
            this.notify('live', { practice: this.practice })
          }
          if (!this.done) this.notify('frame', frame.picture)
        }
      }
    } catch (e) {
      this.stop(e.message)
    }
  }
  async act(a) {
    if (!this.live || this.host || this.done || a.kind === 'release') return
    if (a.kind !== 'refresh' && (!this.control || !isAllowed(a, this.practice))) return
    if (this.busy) return this.notify('pending')
    this.busy = true
    this.notify('pending')
    try {
      const seq = this.seq,
        wrapped = await this.wrap('action', seq, a)
      if (!this.done) await this.post('command', wrapped, seq)
    } catch (e) {
      this.stop(e.message)
    }
  }
  clear() {
    if (this.published) {
      this.published = false
      this.post('close').catch(() => {})
    }
  }
  stop(message = 'Session ended.') {
    if (this.done) return
    this.done = true
    this.control = false
    this.live = false
    clearInterval(this.timer)
    this.clear()
    this.key = null
    this.keys = null
    this.source = null
    this.notify('end', message)
  }
}
