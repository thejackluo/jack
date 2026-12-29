// All cues use the recording's clock. Seeking, pausing, changing speed and
// resuming a background tab never depend on the number of frames we've drawn.
const cache = new Map()
export async function loadRoll(id, revision = '') {
  const key = id + revision
  if (cache.has(key)) return cache.get(key)
  let notes,
    pedal = [],
    beats = [],
    bars,
    systems = []
  if (id === '013') {
    const { left, right } = await import('../../data/013-flow.json')
    const ms = 1000 / 288
    notes = [...left.map(n => [...n, 'L']), ...right.map(n => [...n, 'R'])].flatMap(
      ([t, k, d, v, hand]) => {
        const hit = [t * ms, k, d * ms, v, hand]
        // Match the bar-14 echo in the dedicated Flow player.
        return t < 52 * 96 ? [hit] : [hit, [t * ms + 250, k, d * ms, v, hand]]
      }
    )
  } else {
    const r = await fetch('/assets/audio/rolls/' + id + '.json' + revision)
    if (!r.ok) throw new Error('Missing piano cues')
    const data = await r.json()
    // Older rolls contain only notes. Transcriptions may also have CC64 intervals in ms.
    notes = data.notes || data
    pedal = data.pedal || []
    beats = data.beats || []
    bars = data.bars
    systems = data.systems || []
  }
  notes.sort((a, b) => a[0] - b[0])
  const roll = { notes, pedal, beats, bars, systems }
  cache.set(key, roll)
  return roll
}

const ebony = i => [1, 3, 6, 8, 10].includes(i % 12)
const keys = []
let whites = 0
for (let midi = 21; midi <= 108; midi++) {
  const black = ebony(midi)
  keys.push({ midi, black, center: black ? whites : whites++ + 0.5 })
}

// The compact roll and the stage use the same events and the same audio clock.
const tones = [
  ['#d3a7ff', '#ffcc89'],
  ['#94dfef', '#ffd393'],
  ['#a7c2ff', '#ffc4b1'],
  ['#9ee3ce', '#ffdca2'],
  ['#e1affe', '#ffa89c'],
]
// Hand annotations survive crossings. Only legacy four-value cues fall back to register.
const lane = (pitch, hand) => (hand === 'L' ? 0 : hand === 'R' ? 1 : Number(pitch >= 60))
export const palette = id =>
  id === 'etude-op-8-no-4'
    ? ['#a9cbff', '#ffbf96']
    : tones[Array.from(id).reduce((v, x) => v + x.charCodeAt(0), 0) % tones.length]

// Seek directly to the earliest note that could still be ringing.
const tails = new WeakMap()
function firstVisible(notes, time) {
  if (!tails.has(notes)) {
    let last = 0
    tails.set(
      notes,
      notes.map(([t, , length]) => (last = Math.max(last, t + length + 860)))
    )
  }
  const end = tails.get(notes)
  let lo = 0,
    hi = end.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (end[mid] < time) lo = mid + 1
    else hi = mid
  }
  return lo
}

export function drawPiano(
  canvas,
  notes,
  ms,
  still,
  id,
  pedal,
  full = false,
  played,
  beats = [],
  bars
) {
  const c = canvas.getContext('2d')
  const w = canvas.width,
    h = canvas.height
  if (!w || !h) return
  const unit = w / whites
  const strike = full ? h - Math.min(h * 0.24, Math.max(w * 0.092, h * 0.13)) : h * 0.76
  const horizon = full ? 4900 : 4200
  const [low, high] = palette(id)
  if (full) c.clearRect(0, 0, w, h)
  const night = c.createLinearGradient(0, 0, full ? 0 : w, h)
  night.addColorStop(0, full ? '#140f24' : '#231939')
  night.addColorStop(0.56, full ? '#25153c95' : '#462040')
  night.addColorStop(1, full ? '#24103136' : '#25173f')
  c.fillStyle = night
  c.fillRect(0, 0, w, h)
  const lit = new Map()
  for (const k of keys)
    if (k.midi % 12 === 0) {
      c.fillStyle = '#ffe7cc18'
      c.fillRect((k.center - 0.5) * unit, 0, 1.5, strike)
    }
  for (let i = 0; i < beats.length && beats[i] <= ms + horizon; i++) {
    if (beats[i] < ms || i === beats.length - 1) continue
    const measure = bars ? bars.indexOf(beats[i]) : i % 4 === 0 ? i / 4 : -1
    const downbeat = measure >= 0
    const y = strike * (1 - (beats[i] - ms) / horizon)
    c.fillStyle = downbeat ? '#ffecd642' : '#ffecd616'
    c.fillRect(0, y, w, downbeat ? 2 : 1)
    if (downbeat && full && y < strike - 5) {
      c.font = Math.min(30, w * 0.03) + 'px Georgia, serif'
      c.fillStyle = '#ffecd6a6'
      c.fillText(String(measure + 1), w * 0.018, y - 6)
    }
  }
  if (full && !still) {
    // Reflections slowly cross the sky even during a long pedal release.
    c.fillStyle = '#fff0cb'
    for (let j = 0; j < 54; j++) {
      c.globalAlpha = 0.29 + 0.23 * Math.cos(j * 5.1 + ms * 0.0011)
      const x = ((0.618034 * j + ms * 0.000002) % 1) * w
      const y = (0.06 + 0.5 * ((0.32717 * j) % 1)) * strike
      c.fillRect(x, y, ((j % 3) + 1) * 0.82, ((j % 3) + 1) * 0.82)
    }
    c.globalAlpha = 1
  }
  const start = firstVisible(notes, ms)
  for (let i = start; i < notes.length; i++) {
    const [on, midi, duration, v, hand] = notes[i]
    if (on > ms + horizon) break
    const age = ms - on,
      remain = duration - age,
      key = keys[midi - 21]
    if (!key || remain < -800) continue
    const x = key.center * unit,
      tw = unit * (key.black ? 0.47 : 0.71)
    const accent = lane(midi, hand) ? high : low
    const y = strike * (1 + age / horizon)
    const top = Math.min(strike - 2, y - Math.max(unit * 0.45, (strike * duration) / horizon - 1.5))
    if (remain > 0 && y > 0) {
      const depth = Math.min(strike, y) - top
      c.fillStyle = accent
      c.globalAlpha = Math.min(1, 0.56 + v / 180) * Math.min(1, y / (strike * 0.11))
      if (full) {
        c.fillStyle = '#130c2680'
        c.fillRect(x - tw / 2 - 1, top, tw + 2, depth)
        c.fillStyle = accent
      }
      c.beginPath()
      c.roundRect(x - tw / 2, top, tw, depth, Math.min(tw * 0.45, 5))
      c.fill()
      c.fillStyle = '#fffbe7a6'
      c.fillRect(x - tw * 0.31, top + 2, Math.max(1, tw * 0.13), Math.max(0, depth - 5))
      c.globalAlpha = 1
    }
    if (age < 0) continue
    if (remain > 0) lit.set(midi, accent)
    if (still) continue
    const fade = Math.min(1, 1 + remain / 800)
    const r = unit * (1.45 + v / 90) * (1 + 0.45 * Math.exp(-age / 110))
    c.globalAlpha = fade * (0.55 + v / 290)
    const glow = c.createRadialGradient(x, strike, 0, x, strike, r)
    glow.addColorStop(0, '#fff7dc')
    glow.addColorStop(0.33, accent + 'aa')
    glow.addColorStop(1, accent + '00')
    c.fillStyle = glow
    c.fillRect(x - r, strike - r, r * 2, r)
    if (age < 690) {
      const t = age / 690
      if (full) {
        c.strokeStyle = accent
        c.lineWidth = 1.45
        c.globalAlpha = 0.85 * (1 - t)
        c.beginPath()
        c.ellipse(
          x,
          strike - 3,
          unit * (0.35 + 2.3 * t),
          unit * (0.12 + 0.49 * t),
          0,
          Math.PI,
          2 * Math.PI
        )
        c.stroke()
      }
      c.globalAlpha = (1 - t) ** 2
      c.fillStyle = '#fff6d4'
      for (let j = 0; j < 6; j++) {
        const z = unit * (0.075 + 0.025 * (j % 3))
        c.fillRect(
          x + Math.sin(j * 7.3 + midi) * t * unit * 1.8,
          strike - (t * (2.6 + j * 0.84) - t * t) * unit,
          z,
          z
        )
      }
    }
    c.globalAlpha = 1
  }
  if (pedal.length) {
    const down = pedal.some(([on, off]) => ms >= on && ms < off)
    const size = Math.min(w * 0.044, h * 0.11, 44)
    c.save()
    c.font = 'italic ' + size + 'px Georgia, serif'
    c.fillStyle = down ? '#ffdbac' : '#fbeadd80'
    c.fillText('Ped.', size * 0.6, size * 1.36)
    if (down) c.fillRect(size * 0.6, size * 1.55, size * 1.75, size * 0.08)
    c.restore()
  }
  // Play-along notes have their own colour even when the recorded part
  // happens to be sounding the same key.
  for (const midi of played || []) {
    const note = keys[midi - 21]
    if (!note) continue
    lit.set(midi, '#fc83ad')
    const x = note.center * unit
    const marker = c.createLinearGradient(0, strike, 0, strike * 0.62)
    marker.addColorStop(0, '#ff92bc')
    marker.addColorStop(1, '#ff92bc00')
    c.fillStyle = marker
    c.fillRect(x - unit * 0.32, strike * 0.62, unit * 0.64, strike * 0.38)
  }
  c.fillStyle = '#9c425d'
  c.fillRect(0, strike - 3, w, 4)
  c.fillStyle = '#130e20'
  c.fillRect(0, strike, w, h - strike)
  for (const layer of [false, true]) {
    const height = (h - strike) * (layer ? 0.64 : 1)
    const paint = c.createLinearGradient(0, strike, 0, strike + height)
    paint.addColorStop(0, layer ? '#100d1d' : '#c2aebe')
    paint.addColorStop(0.14, layer ? '#383143' : '#f4eadd')
    paint.addColorStop(1, layer ? '#0e0c1c' : '#fff8e9')
    for (const { black, midi, center } of keys) {
      if (black !== layer) continue
      const width = black ? unit * 0.61 : unit - Math.max(1, unit * 0.055),
        x = center * unit - width / 2
      c.fillStyle = lit.get(midi) || paint
      c.beginPath()
      c.roundRect(x, strike, width, height, [0, 0, 3, 3])
      c.fill()
      c.fillStyle = black ? '#ffffff38' : '#59245137'
      c.fillRect(x + 1, strike + height - 7, width - 2, 4)
    }
  }
}

// A small halo for the front page. Each line corresponds to a piano key.
// No microphone, analyser or idle animation loop is needed.
export function drawHalo(canvas, notes, ms, id) {
  const ctx = canvas.getContext('2d')
  const half = canvas.width / 2
  const energy = new Float32Array(88)
  const hands = []
  const colors = palette(id)
  for (let i = firstVisible(notes, ms); i < notes.length; i++) {
    const [t, k, len, v, hand] = notes[i]
    if (t > ms + 200) break
    if (ms > t + len + 320 || k < 21 || k > 108) continue
    const attack = Math.min(1, (ms - t + 200) / 200)
    const decay = Math.min(1, (t + len + 320 - ms) / 320)
    const power = attack * decay * (0.42 + (0.58 * v) / 127)
    if (power > energy[k - 21]) {
      energy[k - 21] = power
      hands[k - 21] = hand
    }
  }
  ctx.clearRect(0, 0, 2 * half, 2 * half)
  ctx.save()
  ctx.translate(half, half)
  ctx.lineCap = 'round'
  ctx.lineWidth = 4
  for (let i = 0; i < 88; i++) {
    const a = ((i - 42) * Math.PI) / 44
    const n = energy[i] + 0.38 * ((energy[i - 1] || 0) + (energy[i + 1] || 0))
    const reach = half * 0.833 + Math.min(1, n) * half * 0.147
    ctx.globalAlpha = Math.min(0.94, 0.38 + n * 0.74)
    ctx.strokeStyle = colors[lane(i + 21, hands[i])]
    ctx.beginPath()
    ctx.moveTo(Math.sin(a) * half * 0.815, -Math.cos(a) * half * 0.815)
    ctx.lineTo(Math.sin(a) * reach, -Math.cos(a) * reach)
    ctx.stroke()
  }
  ctx.restore()
}

// Keep the two hands in the same lanes on the full-length overview.
export function drawPhrases(canvas, notes, duration, id) {
  const c = canvas.getContext('2d')
  const w = canvas.width,
    h = canvas.height
  c.clearRect(0, 0, w, h)
  if (!duration || !notes.length) return
  const count = Math.min(196, Math.max(48, Math.round(duration / 470)))
  const lanes = [new Float32Array(count), new Float32Array(count)]
  const unit = w / count
  const colors = palette(id)
  for (const [t, pitch, length, velocity, hand] of notes) {
    const layer = lanes[lane(pitch, hand)]
    const from = Math.max(0, Math.floor((count * t) / duration))
    const end = Math.min(count, Math.ceil((count * (t + length)) / duration))
    for (let j = from; j < end; j++) layer[j] += (velocity || 64) / (1 + 0.6 * (j - from))
  }
  const peak = Math.max(1, ...lanes[0], ...lanes[1])
  for (let j = 0; j < count; j++) {
    const width = unit * 0.76
    for (let i = 0; i < 2; i++) {
      const amplitude = Math.sqrt(lanes[i][j] / peak)
      const size = 2 + (h * 0.48 - 2) * amplitude
      c.fillStyle = colors[i]
      c.globalAlpha = amplitude ? 0.91 : 0.37
      c.fillRect(j * unit, h / 2, width, i ? -size : size)
    }
  }
  c.globalAlpha = 1
}
