// The one-time invitation key stays in the URL fragment. Authenticate
// snapshots against their sender and revision even on the HTTPS fallback.
const bytes = (s) => new TextEncoder().encode(s)
const random = (n) => crypto.getRandomValues(new Uint8Array(n))
const hex = (b) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
const digest = async (s) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes(s))))
const encode = (b) => {
  let str = ''
  for (let i = 0; i < b.length; i += 8192) str += String.fromCharCode(...b.subarray(i, i + 8192))
  return btoa(str).replaceAll('/', '_').replaceAll('+', '-').replaceAll('=', '')
}
const decode = (s) =>
  Uint8Array.from(atob(s.replaceAll('_', '/').replaceAll('-', '+')), (c) => c.charCodeAt(0))
async function encrypt(key, role, seq, value) {
  const iv = random(12)
  const body = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: bytes(role + seq) },
    key,
    bytes(JSON.stringify(value)),
  )
  const packet = new Uint8Array(12 + body.byteLength)
  packet.set(iv)
  packet.set(new Uint8Array(body), 12)
  return encode(packet)
}
async function decrypt(key, role, seq, data) {
  const packet = decode(data)
  const body = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: packet.slice(0, 12), additionalData: bytes(role + seq) },
    key,
    packet.slice(12),
  )
  return JSON.parse(new TextDecoder().decode(body))
}
export function fresh() {
  return encode(random(32))
}
export class Connection {
  constructor(phone, notify, replies = false) {
    this.replies = replies
    this.phone = phone
    this.notify = notify
    this.role = phone ? 'phone' : 'desk'
    this.other = phone ? 'desk' : 'phone'
    this.auth = hex(random(32))
    this.state = { text: '', position: 0, video: 'off' }
    this.seq = this.seen = this.sent = 0
  }
  async prepare(secret) {
    if (!/^[A-Za-z0-9_-]{43}$/.test(secret) || encode(decode(secret)) !== secret)
      throw Error('Invalid invitation')
    this.id = await digest((this.replies ? 'tandem-replies/' : 'tandem-id/') + secret)
    this.claim = await digest('tandem-join/' + secret)
    this.key = await crypto.subtle.importKey('raw', decode(secret), 'AES-GCM', false, ['encrypt', 'decrypt'])
    const code = String(parseInt(this.id.slice(0, 10), 16) % 1000000).padStart(6, '0')
    return code.slice(0, 3) + ' ' + code.slice(3)
  }
  async request(op, body = {}) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 9000)
    try {
      const r = await fetch('/tandem-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'omit',
        cache: 'no-store',
        keepalive: op === 'close',
        signal: controller.signal,
        body: JSON.stringify({ id: this.id, auth: this.auth, op, ...body }),
      })
      if (!r.ok) throw Object.assign(Error('Connection unavailable.'), { status: r.status })
      return await r.json()
    } finally {
      clearTimeout(timer)
    }
  }
  async start() {
    const r = this.phone
      ? await this.request('join', { claim: this.claim })
      : await this.request('create', { proof: await digest(this.claim), replies: this.replies })
    this.open = true
    if (this.done) {
      this.request('close').catch(() => {})
      return
    }
    this.until = Date.now() + r.remaining
    this.ok = Date.now()
    this.guard = setInterval(() => {
      if (Date.now() >= this.until)
        this.end(this.joined ? 'Your 20-minute session ended.' : 'This code expired. Create a new one.')
      else if (Date.now() - this.ok > 30000) {
        // Safari may freeze timers while Instagram is in front. Allow a short
        // resume check without extending the server's hard expiry.
        if (this.replies && this.phone && this.joined && Date.now() - this.ok < 300000) {
          if (document.hidden) return
          if (!this.resuming) {
            this.resuming = Date.now()
            this.schedule(0)
            return
          }
          if (Date.now() - this.resuming < 10000) return
        }
        this.end('Connection lost. Open a new session.')
      }
    }, 1000)
    if (this.phone) this.pair()
    this.schedule(this.phone ? 100 : 1100)
  }
  pair() {
    if (this.joined || this.done) return
    this.joined = true
    this.notify('paired')
    if (this.phone) this.negotiate()
  }
  get direct() {
    return this.channel?.readyState === 'open' && !this.done
  }
  sendDirect() {
    if (!this.direct || this.channel.bufferedAmount > 65536) return
    const { text, position, video, reply, receipt, album, slide, image } = this.state
    try {
      const packet = { seq: this.seq, text, position, video, reply, receipt, album, slide }
      // Keep an image out of later keystroke updates. Oversized frames still arrive via the relay.
      if (video === 'photo' && image && image !== this.sentImage) {
        const frame = JSON.stringify({ ...packet, image })
        if (new TextEncoder().encode(frame).byteLength <= 62000) {
          this.channel.send(frame)
          this.sentImage = image
          return
        }
      }
      if (video !== 'photo') this.sentImage = null
      this.channel.send(JSON.stringify(packet))
    } catch {
      this.channel.close()
    }
  }
  update(patch) {
    if (this.done || !this.joined) return
    Object.assign(this.state, patch)
    this.seq++
    if (this.direct) this.sendDirect()
    // A data channel can look open while the phone app has put Safari to
    // sleep. Keep the latest explicit transfer available for its return.
    if (
      !this.direct ||
      'image' in patch ||
      'sdp' in patch ||
      (this.replies && ('text' in patch || 'receipt' in patch))
    ) {
      this.publish = this.seq
      this.schedule(80)
    }
  }
  schedule(delay) {
    if (this.done) return
    if (this.busy) {
      this.pending = true
      return
    }
    const due = Date.now() + delay
    if (this.due && this.due <= due) return
    this.due = due
    clearTimeout(this.timer)
    this.timer = setTimeout(() => this.sync(), delay)
  }
  async sync() {
    if (this.busy || this.done) return
    this.busy = true
    this.due = 0
    let delay = this.direct ? 4000 : 1200
    try {
      const body = { seen: this.seen }
      if (this.publish > this.sent) {
        const seq = this.seq
        body.data = await encrypt(this.key, this.role, seq, this.state)
        if (this.done) return
        body.seq = seq
      }
      const r = await this.request('sync', body)
      if (this.done) return
      this.ok = Date.now()
      this.resuming = 0
      this.until = this.ok + r.remaining
      if (r.joined) this.pair()
      if (body.seq) this.sent = body.seq
      if (r.data && r.seq > this.seen) {
        const state = await decrypt(this.key, this.other, r.seq, r.data)
        if (this.done) return
        this.seen = r.seq
        if (state.sdp && !this.remoteDescription) {
          this.remoteDescription = true
          this.negotiate(state.sdp)
        }
        this.receive(r.seq, state, true)
      }
      if (!this.joined) delay = 1550
      else if (!this.direct) delay = 900
      if (this.retrying) {
        this.retrying = false
        this.notify('route', this.direct)
      }
    } catch (e) {
      if (this.done) return
      if ([403, 410].includes(e.status))
        return this.end('The other device disconnected or this session expired.', false)
      if ([400, 413].includes(e.status) || e.name === 'OperationError')
        return this.end('Unable to verify the connection. Please reconnect.')
      this.retrying = true
      if (this.joined) this.notify('retry')
      delay = e.status === 429 ? 5000 : 1500
    } finally {
      this.busy = false
      this.schedule(this.pending ? 400 : delay)
      this.pending = false
    }
  }
  receive(seq, state, relay) {
    if (this.done || !Number.isSafeInteger(seq) || seq < 0 || !state) return
    // HTTPS screenshots may arrive after a newer keystroke on the direct path.
    if (relay && seq >= (this.lastVideoChange || 0)) this.notify('image', state.image || '')
    if (seq <= (this.lastReceived ?? -1)) return
    this.lastReceived = seq
    if (!relay && state.video === 'photo' && typeof state.image === 'string')
      this.notify('image', state.image)
    const frame = state.video === 'photo' ? String(state.album?.id) + '/' + String(state.album?.index) : ''
    if (state.video !== this.lastVideo || frame !== this.lastFrame) {
      this.lastFrame = frame
      this.lastVideoChange = seq
      this.lastVideo = state.video
    }
    this.notify('state', state)
  }
  bind(dc) {
    this.channel = dc
    dc.bufferedAmountLowThreshold = 8192
    dc.onbufferedamountlow = () => this.sendDirect()
    dc.onmessage = (e) => {
      if (typeof e.data !== 'string' || e.data.length > 62000) return
      try {
        const packet = JSON.parse(e.data)
        this.receive(packet.seq, packet, false)
      } catch {}
    }
    dc.onopen = () => {
      if (this.done) return
      this.notify('route', true)
      this.sendDirect()
    }
    dc.onclose = () => {
      if (this.done) return
      this.notify('route', false)
      this.update({})
    }
    if (this.direct) dc.onopen()
  }
  async negotiate(sdp) {
    try {
      if (this.phone && sdp) {
        if (this.pc) await this.pc.setRemoteDescription({ type: 'answer', sdp })
        return
      }
      if (!window.RTCPeerConnection) return
      const pc = (this.pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }],
      }))
      if (this.phone) {
        this.sender = pc.addTransceiver('video', { direction: 'sendonly' }).sender
        this.bind(pc.createDataChannel('tandem-notes', { ordered: true }))
        if (this.track) await this.sender.replaceTrack(this.track)
        await pc.setLocalDescription(await pc.createOffer())
      } else {
        pc.ontrack = (e) => {
          if (e.track.kind === 'video' && !this.done) this.notify('track', e.track)
        }
        pc.ondatachannel = (e) => this.bind(e.channel)
        await pc.setRemoteDescription({ type: 'offer', sdp })
        await pc.setLocalDescription(await pc.createAnswer())
      }
      for (let i = 0; i < 35 && pc.iceGatheringState !== 'complete' && !this.done; i++)
        await new Promise((resolve) => setTimeout(resolve, 100))
      if (!this.done && pc.localDescription.sdp.length < 24000) this.update({ sdp: pc.localDescription.sdp })
    } catch {
      // HTTPS transfer continues where WebRTC is disabled or cannot connect.
      this.pc?.close()
    }
  }
  setTrack(track) {
    this.track = track
    if (this.sender) this.sender.replaceTrack(track).catch(() => this.pc?.close())
  }
  end(reason = 'Disconnected.', close = true) {
    if (this.done) return
    this.done = true
    clearTimeout(this.timer)
    clearInterval(this.guard)
    this.track?.stop()
    this.channel?.close()
    this.pc?.close()
    if (close && this.open) this.request('close').catch(() => {})
    this.state = {}
    this.sentImage = null
    this.key = null
    this.notify('end', reason)
  }
}
