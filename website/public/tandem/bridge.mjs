// WCH CH9329 protocol mode, composite HID, address 0. A prepared Feather
// shares the report format but uses a separate identity/status command.
export const clamp = (x, l, h) => Math.max(l, Math.min(x, h))
const sum = (a) => a.reduce((s, b) => (s + b) & 255, 0)
export function packet(cmd, body = []) {
  const p = Uint8Array.of(87, 171, 0, cmd, body.length, ...body, 0)
  p[p.length - 1] = sum(p)
  return p
}
export function decoder(frame) {
  const buf = []
  return (chunk) => {
    for (const byte of chunk) {
      buf.push(byte)
      while (buf.length >= 6) {
        const n = buf[4] + 6
        if (buf[0] !== 87 || buf[1] !== 171 || buf[2] !== 0 || n > 14) {
          buf.shift()
          continue
        }
        if (buf.length < n) break
        if (sum(buf.slice(0, n - 1)) !== buf[n - 1]) {
          buf.shift()
          continue
        }
        const p = buf.splice(0, n)
        frame(p[3], p.slice(5, -1))
      }
    }
  }
}
const codes = new Map()
const seq = (names, n) => names.split(' ').forEach((s, i) => codes.set(s, n + i))
seq(Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ', (s) => 'Key' + s).join(' '), 4)
seq(Array.from('1234567890', (s) => 'Digit' + s).join(' '), 30)
seq(
  'Enter Escape Backspace Tab Space Minus Equal BracketLeft BracketRight Backslash IntlHash Semicolon Quote Backquote Comma Period Slash CapsLock',
  40,
)
seq('Insert Home PageUp Delete End PageDown ArrowRight ArrowLeft ArrowDown ArrowUp', 73)
seq(
  'NumLock NumpadDivide NumpadMultiply NumpadSubtract NumpadAdd NumpadEnter Numpad1 Numpad2 Numpad3 Numpad4 Numpad5 Numpad6 Numpad7 Numpad8 Numpad9 Numpad0 NumpadDecimal',
  83,
)
seq('ControlLeft ShiftLeft AltLeft MetaLeft ControlRight ShiftRight AltRight MetaRight', 224)
export const usage = (s) => codes.get(s) || 0
export function textKey(c) {
  if (typeof c !== 'string' || c.length !== 1) return null
  if (/^[a-zA-Z]$/.test(c)) return [usage('Key' + c.toUpperCase()), c === c.toUpperCase()]
  const plain = "1234567890\n\b\t -=[]\\;'\x60,./"
  const upper = '!@#$%^&*()\n\b\t _+{}|:"~<>?'
  const map = [
    30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 42, 43, 44, 45, 46, 47, 48, 49, 51, 52, 53, 54, 55, 56,
  ]
  if (plain.includes(c)) return [map[plain.indexOf(c)], false]
  return upper.includes(c) ? [map[upper.indexOf(c)], true] : null
}
export function keyboard(held = []) {
  let mod = 0
  const keys = []
  for (const k of held) {
    if (k >= 224 && k <= 231) mod |= 1 << (k - 224)
    else if (k > 0 && k < 224 && keys.length < 6) keys.push(k)
  }
  return packet(2, [mod, 0, ...keys, ...Array(6 - keys.length).fill(0)])
}
export const pointer = (mask = 0, x = 0, y = 0, w = 0) =>
  packet(5, [1, mask & 7, ...[x, y, w].map((n) => clamp(Math.round(n), -127, 127))])
const neutral = () => [keyboard(), pointer()]
const signed = (b) => (b > 127 ? b - 256 : b)
const motion = (p) => p && p[3] === 5 && (p[7] || p[8] || p[9])
export function enqueue(list, p) {
  const tail = list.at(-1)
  if (motion(tail) && motion(p) && tail[6] === p[6]) {
    const v = [7, 8, 9].map((i) => signed(tail[i]) + signed(p[i]))
    if (v.every((n) => Math.abs(n) <= 127)) {
      list[list.length - 1] = pointer(p[6], ...v)
      return
    }
  }
  list.push(p)
}
export class Bridge {
  constructor(port, mode, lost, ping) {
    this.port = port
    this.info = mode === 'ble' ? 49 : 1
    this.lost = lost
    this.ping = ping
    this.queue = []
    this.active = false
  }
  check(b) {
    if (b.length !== 8 || (this.info === 49 && b.slice(3).join() !== '84,78,68,77,1'))
      throw Error('The selected port is not the expected adapter.')
    if (b[1] !== 1)
      throw Error(
        this.info === 49
          ? 'Pair Tandem on your iPhone and press the Feather button.'
          : 'Attach the HID side to the unlocked iPhone and retry.',
      )
  }
  async open(speed) {
    await this.port.open({ baudRate: speed, bufferSize: 1024 })
    try {
      if (this.info === 49) await this.port.setSignals({ dataTerminalReady: true })
      this.writer = this.port.writable.getWriter()
      this.reader = this.port.readable.getReader()
      this.reading = this.read()
      this.check(await this.exchange(packet(this.info), 1800))
      this.verified = true
      for (const p of neutral()) await this.exchange(p)
      this.active = true
      this.timer = setInterval(() => {
        if (!this.busy && this.active) this.send(packet(this.info))
      }, 400)
    } catch (e) {
      await this.close()
      throw e
    }
  }
  async read() {
    const feed = decoder((cmd, b) => {
      const w = this.waiting
      if (!w) return
      if (cmd === (w.cmd | 192)) return w.fail(Error('Adapter rejected the report.'))
      if (cmd !== (w.cmd | 128)) return
      if (w.cmd !== this.info && (b.length !== 1 || b[0] !== 0))
        return w.fail(Error('Phone input unavailable. Reconnect the adapter.'))
      w.ok(b)
    })
    try {
      while (!this.ending) {
        const { done, value } = await this.reader.read()
        if (done) break
        feed(value)
      }
    } catch {}
    if (!this.ending) {
      const err = Error('Adapter disconnected.')
      this.waiting?.fail(err)
      this.fail(err)
    }
  }
  async exchange(p, timeout = 550) {
    const ts = performance.now()
    const b = await new Promise((resolve, reject) => {
      const end = (cb, v) => {
        if (this.waiting !== w) return
        clearTimeout(timer)
        this.waiting = null
        cb(v)
      }
      const w = (this.waiting = { cmd: p[3], ok: (v) => end(resolve, v), fail: (e) => end(reject, e) })
      const timer = setTimeout(
        () => w.fail(Error('No valid response. Check port, adapter and speed.')),
        timeout,
      )
      this.writer.write(p).catch(w.fail)
    })
    this.ping(performance.now() - ts)
    return b
  }
  send(p) {
    if (!this.active) return
    enqueue(this.queue, p)
    if (this.queue.length > 32) return this.fail(Error('Adapter fell behind. Input stopped.'))
    if (!this.busy) this.draining = this.drain()
  }
  async drain() {
    this.busy = true
    try {
      while (this.active && this.queue.length) {
        const p = this.queue.shift(),
          b = await this.exchange(p)
        if (p[3] === this.info) this.check(b)
      }
    } catch (e) {
      this.fail(e)
    } finally {
      this.busy = false
    }
  }
  release() {
    this.queue.length = 0
    neutral().forEach((p) => this.send(p))
  }
  fail(e) {
    if (!this.active) return
    this.close()
    this.lost(e.message)
  }
  close() {
    if (this.closed) return this.closed
    this.active = false
    this.queue.length = 0
    clearInterval(this.timer)
    return (this.closed = this.cleanup())
  }
  async cleanup() {
    await this.draining
    this.ending = true
    if (this.verified)
      for (const p of neutral()) {
        try {
          await Promise.race([this.writer.write(p), new Promise((r) => setTimeout(r, 90))])
        } catch {}
      }
    try {
      await this.reader?.cancel()
    } catch {}
    await this.reading
    try {
      this.reader?.releaseLock()
      this.writer?.releaseLock()
      await this.port.close()
    } catch {}
  }
}
