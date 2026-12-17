import score from '../data/013-flow.json'

const ticksPerSecond = (96 * 180) / 60
const lookAhead = 4.7

// Rows are [start tick, MIDI pitch, length in ticks, velocity]. The first two
// patterns have no hand labels, so their bass and opening fifths go to the left.
function hand(rows: number[][], color: string) {
  return rows.flatMap(([tick, pitch, length, velocity]) => {
    const note = {
      start: tick / ticksPerSecond,
      pitch,
      duration: length / ticksPerSecond,
      velocity,
      color,
    }
    // The first audible repeat starts in bar 14 and stays with its hand.
    return tick < 52 * 96 ? [note] : [note, { ...note, start: note.start + 0.25 }]
  })
}

const notes = [...hand(score.left, '#7addfc'), ...hand(score.right, '#ffd18a')].sort(
  (a, b) => a.start - b.start
)

// An 88-key piano starts at A0. Position sharps on the seams between white keys.
let whiteKeys = 0
const keys = Array.from({ length: 88 }, (_, index) => {
  const pitch = index + 21
  const black = [1, 3, 6, 8, 10].includes(pitch % 12)
  const center = whiteKeys + (black ? 0 : 0.5)
  if (!black) whiteKeys++
  return { pitch, black, center }
})
const paintOrder = keys.filter(key => !key.black).concat(keys.filter(key => key.black))

export function createPianoRoll(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const dust = Array.from({ length: 1000 }, () => ({
    x: Math.random(),
    y: Math.random(),
    depth: Math.random(),
    light: Math.random(),
  }))
  const active = new Map<number, (typeof notes)[number]>()
  let width: number, height: number, strike: number, keyWidth: number
  let ivory: CanvasGradient, ebony: CanvasGradient

  function gradient(bottom: number, colors: string[]) {
    const fill = ctx.createLinearGradient(0, strike, 0, bottom)
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color))
    return fill
  }

  function resize() {
    const scale = Math.min(window.devicePixelRatio, 2)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.round(width * scale)
    canvas.height = Math.round(height * scale)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    keyWidth = width / whiteKeys
    const keyHeight = Math.min(height * 0.25, Math.max(62, Math.min(width * 0.12, 142)))
    strike = Math.round(height - keyHeight)
    ivory = gradient(height, ['#7e8990', '#ced2cf', '#edeae1', '#fbf6e9'])
    ebony = gradient(strike + keyHeight * 0.63, ['#010713', '#14202a', '#151f28', '#05080f'])
  }

  function tide(time: number) {
    function surface(x: number, depth: number) {
      const swell = 0.095 * Math.cos(x * 7 + depth * 1.9 + time * 0.18)
      const ripple = 0.06 * Math.sin(x * 11 - depth * 2 + time * 0.1)
      return strike * (0.63 + swell + ripple + 0.13 * (depth - 0.5))
    }

    ctx.lineWidth = 0.65
    for (let i = 0; i < 26; i++) {
      ctx.beginPath()
      for (let x = 0; x <= width + 6; x += 7) ctx.lineTo(x, surface(x / width, i / 25))
      ctx.strokeStyle = i < 14 ? '#63bfe425' : '#f1c7911c'
      ctx.stroke()
    }
    dust.forEach(({ x, y, depth, light }, i) => {
      const u = (x + time * 0.003 * (0.4 + depth)) % 1
      const top = i % 3 ? surface(u, light) + (y - 0.5) * depth * strike * 0.22 : y * strike
      const size = 0.5 + depth * 1.1
      ctx.globalAlpha = light * (0.32 + 0.2 * Math.cos(5 * depth + time * (0.4 + light)))
      ctx.fillStyle = light < 0.55 ? '#b4eaff' : '#ffe1b1'
      ctx.fillRect(u * width, top, size, size)
    })
    ctx.globalAlpha = 1
  }

  function keyboard(time: number) {
    const keyHeight = height - strike
    ctx.fillStyle = '#01050a'
    ctx.fillRect(0, strike, width, keyHeight)
    for (const { pitch, black, center } of paintOrder) {
      const w = black ? keyWidth * 0.62 : keyWidth - Math.min(1.4, 0.1 * keyWidth)
      const h = black ? keyHeight * 0.63 : keyHeight - 4
      const x = center * keyWidth - w / 2
      const radius = Math.min(3, keyWidth * 0.1)
      ctx.fillStyle = active.get(pitch)?.color ?? (black ? ebony : ivory)
      ctx.beginPath()
      ctx.roundRect(x, strike, w, h, [0, 0, radius, radius])
      ctx.fill()
      if (black && active.has(pitch)) {
        ctx.strokeStyle = '#01050aa0'
        ctx.lineWidth = 1
        ctx.stroke()
      }
      ctx.fillStyle = black ? '#ffffff38' : '#10172333'
      ctx.fillRect(x + 1, strike + h - 4, w - 2, 1.6)
    }
    ctx.fillStyle = '#ffdc9877'
    ctx.fillRect(0, strike - 1, width, 1)
    for (const { pitch, start, color } of active.values()) {
      const x = keys[pitch - 21].center * keyWidth
      const r = Math.min(76, keyWidth * 3) * (0.67 + 0.33 * Math.exp((start - time) * 7))
      const glow = ctx.createRadialGradient(x, strike, 0, x, strike, r)
      glow.addColorStop(0, '#ffffead8')
      glow.addColorStop(0.26, color + '9f')
      glow.addColorStop(1, color + '00')
      ctx.fillStyle = glow
      ctx.fillRect(x - r, strike - r, r * 2, r * 2)
    }
  }

  function draw(time: number) {
    if (!width || !height) return
    ctx.clearRect(0, 0, width, height)
    const still = reducedMotion.matches
    tide(still ? 0 : time)
    active.clear()
    const speed = strike / lookAhead
    // Adjacent white and black key centers are half a key apart.
    const w = Math.min(17, keyWidth * 0.46)
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, width, strike)
    ctx.clip()
    for (const note of notes) {
      const { start, duration, pitch, velocity, color } = note
      if (start > time + lookAhead) break
      const age = time - start
      if (age > Math.max(duration, 0.48)) continue
      const x = keys[pitch - 21].center * keyWidth
      if (age < duration) {
        if (age >= 0) active.set(pitch, note)
        const y = strike + age * speed
        const h = Math.max(4, duration * speed - 1.5)
        ctx.globalAlpha = Math.min(1, y / (strike * 0.19)) * Math.min(1, 0.42 + velocity / 116)
        ctx.fillStyle = ctx.shadowColor = color
        ctx.shadowBlur = w
        ctx.beginPath()
        ctx.roundRect(x - w / 2, y - h, w, h, w * 0.48)
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.fillStyle = '#fffde9b0'
        ctx.fillRect(x - w * 0.24, y - h + 2, w * 0.22, Math.max(1, h - 4))
      }
      if (age >= 0 && age < 0.48 && !still) {
        const u = age / 0.48
        ctx.globalAlpha = (1 - u) * 0.94
        ctx.fillStyle = color
        for (let j = 0; j < 7; j++) {
          const particle = dust[pitch * 7 + j]
          const dx = u * (particle.x - 0.5) * keyWidth * 3
          const dy = u * (24 + particle.y * 91) - u * u * 32
          ctx.fillRect(x + dx, strike - dy, 1.7, 2.1)
        }
      }
    }
    ctx.restore()
    keyboard(time)
  }
  return { resize, draw }
}
