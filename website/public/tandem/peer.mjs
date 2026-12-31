// No media until the host compares codes and chooses a grant. Manual pairing
// skips the hosted mailbox. Only descriptions, never input, use the mailbox.
import { Motion } from './motion.mjs'
const bytes = (s) => new TextEncoder().encode(s)
const random = (n) => crypto.getRandomValues(new Uint8Array(n))
const encode = (v) =>
  btoa(String.fromCharCode(...v))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
const decode = (s) =>
  Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
const digest = async (data) => new Uint8Array(await crypto.subtle.digest('SHA-256', data))
const sleep = (n) => new Promise((r) => setTimeout(r, n))
export async function seal(secret, role, text) {
  const key = await crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['encrypt'])
  const iv = random(12)
  const data = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: bytes(role) },
    key,
    bytes(text),
  )
  return encode([...iv, ...new Uint8Array(data)])
}
export async function unseal(secret, role, text) {
  if (typeof text !== 'string' || text.length > 24000) throw Error('Invalid invitation.')
  const b = decode(text)
  const key = await crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['decrypt'])
  const raw = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b.slice(0, 12), additionalData: bytes(role) },
    key,
    b.slice(12),
  )
  return new TextDecoder().decode(raw)
}
export class Visit {
  constructor(host, notify, input) {
    this.host = host
    this.notify = notify
    this.input = input
    this.motion = new Motion((action) => this.send({ t: 'input', action }))
    this.limit = Date.now() + 120000
    this.timer = setInterval(() => {
      if (Date.now() >= this.limit)
        return this.stop(this.live ? 'Guest time ended.' : 'The invitation expired. Create a new link.')
      if (this.live) {
        if (performance.now() - this.lastSeen > 4500) return this.stop('Peer lost. Input released.')
        this.send({ t: 'ping' })
      }
    }, 500)
  }
  async mail(op, body) {
    const r = await fetch('/tandem-pair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ op, id: this.id, body }),
      cache: 'no-store',
      credentials: 'omit',
      keepalive: op === 'close',
      signal: AbortSignal.timeout(8000),
    })
    if (!r.ok) {
      if (r.status === 410) throw Error('Invitation expired or already used.')
      if (r.status === 409) throw Error('Link already in use. Create a new invitation.')
      throw Error('Pairing service unavailable. Try manual pairing.')
    }
    return r.json()
  }
  async init(secret) {
    this.secret = secret
    this.id = Array.from(await digest(secret), (b) => b.toString(16).padStart(2, '0')).join('')
    if (this.done) throw Error('Cancelled')
    const pc = (this.pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] }))
    pc.onconnectionstatechange = () => {
      if (['disconnected', 'failed', 'closed'].includes(pc.connectionState))
        this.stop('Connection lost. Start a new session.')
    }
    if (this.host) {
      this.sender = pc.addTransceiver('video', { direction: 'sendonly' }).sender
      this.channel(pc.createDataChannel('tandem', { ordered: true }))
    } else {
      pc.ontrack = (e) => {
        this.remoteTrack = e.track
      }
      pc.ondatachannel = (e) => this.channel(e.channel)
    }
  }
  async gather() {
    const pc = this.pc
    await pc.setLocalDescription()
    for (let i = 0; i < 45 && pc.iceGatheringState !== 'complete' && !this.done; i++) await sleep(100)
    if (this.done) throw Error('Session closed.')
    if (!pc.localDescription.sdp.includes('a=candidate:'))
      throw Error('WebRTC is unavailable. Try a snapshot link on the hosted site.')
    return pc.localDescription.sdp
  }
  async invite(manual) {
    await this.init(random(32))
    const local = location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname)
    const url =
      manual && local ? new URL('https://jack-luo.com/tandem/') : new URL(location.pathname, location.origin)
    const value = await seal(this.secret, 'offer', await this.gather())
    if (!manual) {
      await this.mail('create', value)
      this.published = true
      if (this.done) return this.clearMail()
    }
    url.hash = 'guest=' + encode(this.secret) + (manual ? '.' + value : '')
    this.emit('invite', { url: url.href, manual })
    if (manual) return
    while (!this.done && this.published) {
      await sleep(2100)
      if (this.done) return
      const { answer } = await this.mail('read')
      if (answer) return this.accept(answer)
    }
  }
  async accept(answer) {
    const sdp = await unseal(this.secret, 'answer', answer)
    if (this.done) return
    this.clearMail()
    this.emit('connecting')
    this.timeout()
    await this.pc.setRemoteDescription({ type: 'answer', sdp })
  }
  async join(fragment) {
    const [key, packed] = fragment.split('.')
    if (!/^[a-zA-Z0-9_-]{43}$/.test(key)) throw Error('Invalid guest link.')
    await this.init(decode(key))
    const offer = packed || (await this.mail('read')).offer
    await this.pc.setRemoteDescription({ type: 'offer', sdp: await unseal(this.secret, 'offer', offer) })
    const answer = await seal(this.secret, 'answer', await this.gather())
    if (packed) this.emit('answer', answer)
    else {
      await this.mail('answer', answer)
      if (!this.ready) this.emit('connecting')
      this.timeout()
    }
  }
  timeout() {
    if (!this.ready)
      this.connectionTimer = setTimeout(
        () => this.stop('No direct WebRTC connection. Check that both browsers allow peer connections.'),
        22000,
      )
  }
  channel(ch) {
    if (this.ch || ch.label !== 'tandem') {
      ch.close()
      return
    }
    this.ch = ch
    ch.onclose = () => this.stop()
    ch.onerror = () => this.stop('Peer connection failed.')
    ch.onopen = async () => {
      clearTimeout(this.connectionTimer)
      const pair = [this.pc.localDescription, this.pc.remoteDescription]
        .map((d) => d.sdp.match(/a=fingerprint:sha-256 ([\dA-F:]+)/i)?.[1])
        .sort()
      if (!pair[0] || !pair[1]) return this.stop('Cannot verify this browser.')
      const hash = await digest(bytes(pair.join('/')))
      this.code = String(new DataView(hash.buffer).getUint32(0) % 1000000).padStart(6, '0')
      this.ready = true
      if (!this.live) this.emit('verify', this.code)
    }
    let count = 0,
      last = 0
    ch.onmessage = ({ data }) => {
      if (this.done) return
      if (typeof data !== 'string' || data.length > 1200) return this.stop('Invalid message.')
      if (performance.now() - last >= 1000) {
        count = 0
        last = performance.now()
      }
      if (++count > 300) return this.stop('Too many input events.')
      let m
      try {
        m = JSON.parse(data)
      } catch {
        return this.stop('Invalid message.')
      }
      if (!m || typeof m !== 'object') return
      this.lastSeen = performance.now()
      if (m.t === 'bye') return this.stop()
      if (!this.host && m.t === 'start' && !this.live && this.remoteTrack) {
        this.control = m.control === true
        this.live = true
        this.limit = Date.now() + 600000
        this.emit('live', { stream: new MediaStream([this.remoteTrack]), practice: m.practice === true })
      }
      if (this.host && this.live && this.control && m.t === 'input' && Date.now() < this.limit)
        this.input(m.action)
    }
  }
  async approve(track, control, practice) {
    if (
      !this.host ||
      this.live ||
      !this.ready ||
      this.done ||
      Date.now() >= this.limit ||
      track?.readyState !== 'live'
    )
      throw Error('Session or screen is no longer available.')
    this.track = track.clone()
    this.track.contentHint = 'detail'
    await this.sender.replaceTrack(this.track)
    if (this.done) return
    this.control = control
    this.live = true
    this.limit = Date.now() + 600000
    this.lastSeen = performance.now()
    this.send({ t: 'start', control, practice })
    this.emit('live', { practice })
  }
  send(data) {
    if (this.done || this.ch?.readyState !== 'open') return
    if (this.ch.bufferedAmount > 16384) return this.stop('Link too slow. Input released.')
    try {
      this.ch.send(JSON.stringify(data))
    } catch {
      this.stop()
    }
  }
  act(action) {
    if (!this.host && this.live && this.control) this.motion.push(action)
  }
  emit(state, payload) {
    if (!this.done) this.notify(state, payload)
  }
  clearMail() {
    if (this.published) {
      this.published = false
      this.mail('close').catch(() => {})
    }
  }
  stop(message = 'Session ended.') {
    if (this.done) return
    this.done = true
    this.motion.reset()
    this.control = false
    this.live = false
    clearInterval(this.timer)
    clearTimeout(this.connectionTimer)
    this.clearMail()
    this.track?.stop()
    this.remoteTrack?.stop()
    try {
      if (this.ch?.readyState === 'open') this.ch.send('{"t":"bye"}')
    } catch {}
    this.pc?.close()
    this.notify('end', message)
  }
}
