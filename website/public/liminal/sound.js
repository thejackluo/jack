'use strict'
// One context for music, dialogue and the room, including on mobile WebKit.
// Decode a small working set, never the entire book.
class SceneSound {
  constructor(load, onSpeech = () => {}, onError = () => {}) {
    this.load = load
    this.onSpeech = onSpeech
    this.onError = onError
    this.cache = new Map()
    this.loops = new Map()
    this.actions = new Set()
    this.lines = []
    this.epoch = 0
    this.speaking = false
  }
  attach(ctx) {
    if (this.ctx) return
    this.ctx = ctx
    const bus = output => {
      const gain = ctx.createGain()
      gain.connect(output)
      return gain
    }
    const master = (this.master = bus(ctx.destination))
    master.gain.value = 0.88
    this.duck = bus(master)
    this.environment = bus(this.duck)
    this.foley = bus(master)
    this.voices = bus(master)
    // Start a real source synchronously in the first user gesture.
    const empty = ctx.createBufferSource()
    empty.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
    empty.connect(master)
    empty.onended = () => empty.disconnect()
    empty.start()
  }
  levels(voice, space, fx) {
    if (!this.ctx) return
    for (const [bus, value] of [
      [this.voices, voice],
      [this.environment, space],
      [this.foley, fx],
    ])
      bus.gain.setTargetAtTime(value, this.ctx.currentTime, 0.025)
    this.voiceLevel = voice
    this.soften()
  }
  soften() {
    this.duck.gain.setTargetAtTime(
      this.speaking && this.voiceLevel ? 0.58 : 1,
      this.ctx.currentTime,
      this.speaking ? 0.07 : 0.24
    )
  }
  buffer(key) {
    if (key instanceof Blob) return key.arrayBuffer().then(data => this.ctx.decodeAudioData(data))
    if (this.cache.has(key)) return this.cache.get(key)
    const result = this.load(key)
      .then(data => this.ctx.decodeAudioData(data))
      .catch(err => {
        if (this.cache.get(key) === result) this.cache.delete(key)
        throw err
      })
    this.cache.set(key, result)
    if (this.cache.size > 14) this.cache.delete(this.cache.keys().next().value)
    return result
  }
  warm(key) {
    if (this.ctx && key) this.buffer(key).catch(() => {})
  }
  start(buffer, bus, level, delay = 0, loop = false) {
    const source = this.ctx.createBufferSource(),
      gain = this.ctx.createGain()
    const at = this.ctx.currentTime + delay
    source.buffer = buffer
    source.loop = loop
    source.connect(gain)
    gain.connect(bus)
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(level, at + (loop ? 0.85 : 0.004))
    source.done = new Promise(resolve => {
      source.onended = () => {
        source.disconnect()
        gain.disconnect()
        resolve()
      }
    })
    source.fade = time => {
      const now = this.ctx.currentTime
      const value = now < at ? 0 : gain.gain.value
      gain.gain.cancelScheduledValues(now)
      gain.gain.setValueAtTime(value, now)
      gain.gain.linearRampToValueAtTime(0, now + time)
      source.stop(now + time + 0.01)
    }
    source.start(at)
    return source
  }
  room(bed, layer) {
    if (!this.ctx) return
    const wanted = new Set([bed, layer].filter(Boolean))
    for (const [key, entry] of this.loops) {
      if (wanted.has(key)) continue
      this.loops.delete(key)
      entry.node?.fade(wanted.size ? 0.85 : 0.12)
    }
    for (const key of wanted) {
      if (this.loops.has(key)) continue
      const entry = {}
      this.loops.set(key, entry)
      this.buffer(key)
        .then(b => {
          if (this.loops.get(key) !== entry) return
          const level =
            key === 'awning'
              ? 0.94
              : key === 'quay'
                ? 0.8
                : key === 'rain'
                  ? 1.6
                  : key === layer
                    ? 0.45
                    : 0.86
          entry.node = this.start(b, this.environment, level, 0, true)
        })
        .catch(e => {
          if (this.loops.get(key) !== entry) return
          this.loops.delete(key)
          this.onError(key, e)
        })
    }
  }
  effect(key, delay = 0, withVoice = false, echo = 0) {
    if (!this.ctx || !key) return
    // Keep a short tail under the next line, but cap the foreground mix.
    if (this.actions.size >= 3) {
      const oldest = this.actions.values().next().value
      oldest.node?.fade(0.1)
      oldest.tail?.fade(0.1)
      this.actions.delete(oldest)
    }
    const entry = { key }
    this.actions.add(entry)
    this.buffer(key)
      .then(async b => {
        if (!this.actions.has(entry)) return
        const level =
          {
            zip: 12,
            tick: 2,
            paper: 1.48,
            swing: 1.6,
            bike: 1.55,
            china: 1.55,
            plate: 1.4,
            egg: 1.35,
            alarm: 2.1,
            bus: 0.65,
            clap: 0.8,
            bump: 0.73,
          }[key] || 1
        const gain = level * (withVoice ? 0.58 : 1)
        entry.node = this.start(b, this.foley, gain, delay)
        // The returning steps share one action slot and are cancelled together on seek.
        if (echo) entry.tail = this.start(b, this.foley, gain * 0.48, delay + echo)
        await (entry.tail || entry.node).done
        this.actions.delete(entry)
      })
      .catch(e => {
        if (this.actions.delete(entry)) this.onError(key, e)
      })
  }
  stopEffects() {
    for (const e of this.actions) {
      e.node?.fade(0.07)
      e.tail?.fade(0.07)
    }
    this.actions.clear()
  }
  silence() {
    ++this.epoch
    this.lines.length = 0
    this.voice?.fade(0.045)
    this.voice = null
    if (this.speaking) {
      this.speaking = false
      this.soften()
      this.onSpeech(false)
    }
  }
  say(ids, { append = false, delay = 0, level = 1 } = {}) {
    if (!append) this.silence()
    if (!ids || !this.ctx) return
    for (const id of [].concat(ids)) {
      this.lines.push({ id, delay, level })
      delay = 0
    }
    if (!this.speaking) this.drain()
  }
  async drain() {
    const ticket = this.epoch
    this.speaking = true
    this.soften()
    this.onSpeech(true)
    while (this.lines.length) {
      const { id, delay, level } = this.lines.shift()
      try {
        const data = await this.buffer(id)
        if (ticket !== this.epoch) return
        this.voice = this.start(data, id instanceof Blob ? this.master : this.voices, level, delay)
        this.voice.clip = id
        this.warm(this.lines[0]?.id)
        await this.voice.done
      } catch (e) {
        if (ticket === this.epoch) this.onError(id, e)
      }
      if (ticket !== this.epoch) return
    }
    this.voice = null
    this.speaking = false
    this.soften()
    this.onSpeech(false)
  }
  stop() {
    this.silence()
    this.stopEffects()
    this.room()
  }
  get busy() {
    return this.speaking || this.actions.size > 0
  }
}

// Hold the preceding paragraph while a plate fills the listening area.
function readingLine(nodes, top, height, first, last) {
  if (first) return 0
  if (last) return nodes.length - 1
  const y = top + height * 0.34
  let lo = 0,
    hi = nodes.length - 1
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2)
    if (nodes[mid].getBoundingClientRect().top <= y) lo = mid
    else hi = mid - 1
  }
  return lo
}

// A short scroll may cross a reply. Play it in order. A fling is a seek.
// Suppress repeated triggers from the small backwards bounce after a swipe.
class SoundTrail {
  constructor(player) {
    this.player = player
    this.recent = new Map()
  }
  reset() {
    this.recent.clear()
    this.player.stop()
  }
  move(rows, n, prev, { direct = false, voice = true, effects = true, delay = 0 } = {}) {
    const sound = this.player,
      line = rows[n]
    sound.room(line.bed, line.layer)
    const jump = direct || Math.abs(n - prev) > 3 || sound.lines.length >= 3
    if (jump) {
      sound.silence()
      sound.stopEffects()
    }
    const now = performance.now()
    const between = rows
      .slice(jump ? n : Math.min(n, prev + 1), n + 1)
      .filter(x => jump || !this.recent.has(x.k) || now - this.recent.get(x.k) > 7500)
    const action = between.findLast(x => x.fx)
    if (effects && action) sound.effect(action.fx, action.delay || 0, !!line.v || sound.speaking, action.echo)
    for (const x of between) {
      if (x.v || x.fx) this.recent.set(x.k, now)
      if (voice && x.v) sound.say(x.v, { append: true, delay: x === line ? delay : 0 })
    }
    for (const [k, t] of this.recent) if (now - t > 7500) this.recent.delete(k)
    if (voice) sound.warm(rows.slice(n + 1, n + 4).find(x => x.v)?.v)
  }
}
