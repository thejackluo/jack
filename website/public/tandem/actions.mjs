import { keyboard, pointer, usage, textKey, clamp } from './bridge.mjs'
const int = (v, max) => Number.isInteger(v) && Math.abs(v) <= max
export function allowed(a) {
  if (!a || typeof a !== 'object') return false
  switch (a.kind) {
    case 'click':
    case 'release':
    case 'home':
      return true
    case 'key':
      return (
        typeof a.code === 'string' &&
        !!usage(a.code) &&
        a.code !== 'Escape' &&
        typeof a.down === 'boolean' &&
        (!a.char || (typeof a.char === 'string' && a.char.length === 1))
      )
    case 'text':
      return typeof a.text === 'string' && a.text.length <= 160 && [...a.text].every((c) => textKey(c))
    case 'tap':
      return [a.x, a.y].every((n) => Number.isFinite(n) && n >= 0 && n <= 1)
    case 'swipe':
      return int(a.dx, 500) && int(a.dy, 500) && !!(a.dx || a.dy)
    case 'pointer':
      return int(a.dx, 500) && int(a.dy, 500) && int(a.buttons, 7) && a.buttons >= 0 && int(a.wheel, 8)
    default:
      return false
  }
}
export class Actions {
  constructor(practice) {
    this.practice = practice
    this.held = new Set()
    this.run = 0
  }
  release() {
    this.run++
    this.busy = false
    this.held.clear()
    this.device?.release()
  }
  bind(device) {
    this.release()
    this.device = device
  }
  async act(a) {
    if (!allowed(a)) return
    if (a.kind === 'release') return this.release()
    if (this.busy) return
    const d = this.device
    if (!d) {
      if (a.kind === 'key') {
        if (a.down && a.char) this.practice.act({ kind: 'text', text: a.char })
        return
      }
      return this.practice.act(a)
    }
    if (a.kind === 'key') {
      const k = usage(a.code)
      if (a.down) this.held.add(k)
      else this.held.delete(k)
      d.send(keyboard(this.held))
      return
    }
    if (a.kind === 'pointer') {
      let x = a.dx,
        y = a.dy,
        w = a.wheel
      do {
        const u = clamp(x, -127, 127),
          v = clamp(y, -127, 127)
        d.send(pointer(a.buttons, u, v, w))
        x -= u
        y -= v
        w = 0
      } while (x || y)
      return
    }
    // No absolute pointing on real iOS. Gestures start at the AssistiveTouch cursor.
    if (a.kind === 'tap' || a.kind === 'home') return
    const token = ++this.run
    this.busy = true
    this.held.clear()
    const emit = async (p) => {
      if (!d.active || token !== this.run) return false
      d.send(p)
      await d.draining
      return d.active && token === this.run
    }
    try {
      if (!(await emit(keyboard()))) return
      if (a.kind === 'text') {
        for (const c of a.text) {
          const [k, shift] = textKey(c)
          if (!(await emit(keyboard(shift ? [225, k] : [k])))) return
          if (!(await emit(keyboard()))) return
        }
      } else {
        if (!(await emit(pointer(1)))) return
        if (a.kind === 'swipe')
          for (let i = 1; i <= 12; i++) {
            const delta = (n) => Math.round((i * n) / 12) - Math.round(((i - 1) * n) / 12)
            if (!(await emit(pointer(1, delta(a.dx), delta(a.dy))))) return
            await new Promise((r) => setTimeout(r, 7))
          }
        await emit(pointer())
      }
    } finally {
      if (token === this.run) this.busy = false
    }
  }
}
