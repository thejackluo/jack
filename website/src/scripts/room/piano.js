// All cues use the recording's clock. Seeking, pausing, changing speed and
// resuming a background tab never depend on the number of frames we've drawn.
const cache = new Map()
export async function loadRoll(id) {
  if (cache.has(id)) return cache.get(id)
  let notes
  if (id === '013') {
    const { left, right } = await import('../../data/013-flow.json')
    const ms = 1000 / 288
    notes = [...left, ...right].flatMap(([t, k, d, v]) => {
      const hit = [t * ms, k, d * ms, v]
      // Match the bar-14 echo in the dedicated Flow player.
      return t < 52 * 96 ? [hit] : [hit, [t * ms + 250, k, d * ms, v]]
    })
  } else {
    const r = await fetch('/assets/audio/rolls/' + id + '.json')
    if (!r.ok) throw new Error('Missing piano cues')
    notes = await r.json()
  }
  notes.sort((a, b) => a[0] - b[0])
  cache.set(id, notes)
  return notes
}

const ebony = i => [1, 3, 6, 8, 10].includes(i % 12)
const keys = []
let whites = 0
for (let midi = 21; midi <= 108; midi++) {
  const black = ebony(midi)
  keys.push({ midi, black, center: black ? whites : whites++ + 0.5 })
}

export function drawPiano(canvas, notes, ms, still) {
  const c = canvas.getContext('2d')
  const { width: w, height: h } = canvas
  const unit = w / whites,
    strike = h * 0.76,
    horizon = 4200
  const night = c.createLinearGradient(0, 0, w, h)
  night.addColorStop(0, '#231939')
  night.addColorStop(0.58, '#462040')
  night.addColorStop(1, '#25173f')
  c.fillStyle = night
  c.fillRect(0, 0, w, h)
  const lit = new Map()
  for (const k of keys)
    if (k.midi % 12 === 0) {
      c.fillStyle = '#ffe7cc15'
      c.fillRect((k.center - 0.5) * unit, 0, 1.5, strike)
    }
  for (const [on, midi, duration, v] of notes) {
    if (on > ms + horizon) break
    const age = ms - on,
      remain = duration - age,
      key = keys[midi - 21]
    if (!key || remain < -270) continue
    const x = key.center * unit,
      tw = unit * (key.black ? 0.48 : 0.72)
    const accent = midi < 60 ? '#d5abff' : '#ffc388'
    const y = strike * (1 + age / horizon)
    const top = Math.min(strike - 4, y - Math.max(8, (strike * duration) / horizon))
    c.fillStyle = accent
    if (remain > 0) {
      c.globalAlpha = Math.min(1, 0.5 + v / 177)
      c.beginPath()
      c.roundRect(x - tw / 2, top, tw, Math.min(strike, y) - top, 4)
      c.fill()
      c.globalAlpha = 1
    }
    if (age < 0) continue
    lit.set(midi, accent)
    if (still) continue
    const glow = c.createRadialGradient(x, strike, 0, x, strike, 46)
    glow.addColorStop(0, '#fff7dc')
    glow.addColorStop(0.3, accent + '90')
    glow.addColorStop(1, accent + '00')
    c.fillStyle = glow
    c.fillRect(x - 46, strike - 46, 92, 60)
    if (age < 540) {
      c.fillStyle = '#fff3e4'
      c.globalAlpha = 1 - age / 540
      for (let n = 0; n < 5; n++) {
        c.beginPath()
        c.arc(
          x + Math.sin(n * 23 + midi) * age * 0.047,
          strike - age * (0.07 + 0.03 * n),
          2,
          0,
          Math.PI * 2
        )
        c.fill()
      }
      c.globalAlpha = 1
    }
  }
  c.fillStyle = '#ac5368'
  c.fillRect(0, strike - 3, w, 4)
  for (const layer of [false, true])
    for (const { black, midi, center } of keys) {
      if (black !== layer) continue
      const width = black ? unit * 0.61 : unit - 1.6
      const height = (h - strike) * (black ? 0.62 : 1)
      const x = center * unit - width / 2
      c.fillStyle = lit.get(midi) || (black ? '#201a2b' : '#faefd9')
      c.beginPath()
      c.roundRect(x, strike, width, height, [0, 0, 3, 3])
      c.fill()
      c.fillStyle = black ? '#ffffff28' : '#59245137'
      c.fillRect(x, strike + height - 7, width, 4)
    }
}

// A small halo for the front page. Each line corresponds to a piano key.
// No microphone, analyser or idle animation loop is needed.
export function drawHalo(canvas, notes, ms) {
  const ctx = canvas.getContext('2d')
  const half = canvas.width / 2
  const energy = new Float32Array(88)
  for (const [t, k, len, v] of notes) {
    if (t > ms + 200) break
    if (ms > t + len + 320 || k < 21 || k > 108) continue
    const attack = Math.min(1, (ms - t + 200) / 200)
    const decay = Math.min(1, (t + len + 320 - ms) / 320)
    energy[k - 21] = Math.max(energy[k - 21], attack * decay * (0.42 + (0.58 * v) / 127))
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
    ctx.strokeStyle = i < 39 ? '#d2aaff' : '#ffcf97'
    ctx.beginPath()
    ctx.moveTo(Math.sin(a) * half * 0.815, -Math.cos(a) * half * 0.815)
    ctx.lineTo(Math.sin(a) * reach, -Math.cos(a) * reach)
    ctx.stroke()
  }
  ctx.restore()
}
