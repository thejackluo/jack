// Keep button edges and the first movement immediate. Fold extra high-rate
// mouse samples into at most one displacement per 8 ms, ahead of WebRTC.
// Do not delay the local serial path, which already combines queued reports.
export class Motion {
  constructor(deliver) {
    this.deliver = deliver
    this.reset()
  }
  reset() {
    clearTimeout(this.timer)
    this.timer = null
    this.last = -Infinity
    this.buttons = 0
    this.pending = null
  }
  flush() {
    clearTimeout(this.timer)
    this.timer = null
    const value = this.pending
    if (!value) return
    this.pending = null
    this.last = performance.now()
    this.deliver(value)
  }
  push(a) {
    if (a.kind === 'release') this.reset()
    if (a.kind !== 'pointer' || a.buttons !== this.buttons || a.wheel) {
      this.flush()
      if (a.kind === 'pointer') {
        this.buttons = a.buttons
        this.last = performance.now()
      }
      this.deliver(a)
      return
    }
    if (!a.dx && !a.dy) return
    const q = this.pending
    if (q && Math.abs(q.dx + a.dx) <= 500 && Math.abs(q.dy + a.dy) <= 500) {
      q.dx += a.dx
      q.dy += a.dy
    } else {
      this.flush()
      this.pending = { ...a }
    }
    const wait = 8 - (performance.now() - this.last)
    if (wait <= 0) this.flush()
    else if (!this.timer) this.timer = setTimeout(() => this.flush(), Math.ceil(wait))
  }
}
