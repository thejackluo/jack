// The demonstration is entirely in memory. Cache the landscapes once so
// typing into the practice canvas never has to redraw thousands of details.
const palettes = [
  ['#82bad0', '#ffe2ad', '#fd8a57', '#fffbcd', '#69809b', '#28465f', '#132c42', '#102636', '#0a1a2a'],
  ['#383868', '#ad85a9', '#ef9a9c', '#fff1df', '#635782', '#37395e', '#212240', '#141329', '#070b20'],
  ['#86c7cb', '#fff2c6', '#eca455', '#fffbc9', '#7b998b', '#396663', '#1f4646', '#0a353c', '#06242b'],
]
function landscape(theme) {
  const panel = document.createElement('canvas')
  panel.width = 780
  panel.height = 1688
  const c = panel.getContext('2d', { alpha: false })
  c.scale(2, 2)
  let seed = 127 + theme
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }
  const [sky, edge, tint, sun, far, mid, near, dark, ink] = palettes[theme]
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const disc = (x, y, r, color) => {
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    c.fillStyle = color
    c.fill()
  }
  const path = (s, col) => {
    c.fillStyle = col
    c.fill(new Path2D(s))
  }
  const grad = (y, h, ...colors) => {
    const g = c.createLinearGradient(0, y, 0, y + h)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  const shape = (p, col) => {
    c.beginPath()
    p.forEach(([x, y]) => c.lineTo(x, y))
    c.closePath()
    c.fillStyle = col
    c.fill()
  }
  rect(0, 0, 390, 844, grad(0, 460, sky, edge, tint))
  for (let i = 0; i < 185; i++)
    rect(random() * 450 - 70, 220 + random() * 176, random() * 120, random() * 1.8, '#fff9db46')
  disc(112, 336, 62, sun)
  for (let i = 0; i < 90; i++) {
    const x = 228 + random() * 31,
      y = 297 + random() * 12
    const b = (i / 89) * 450 + 10
    shape(
      [
        [x, y],
        [b, 432],
        [b + 8 + random() * 25, 432],
      ],
      [mid, near, mid, far][i % 4],
    )
  }
  shape(
    [
      [26, 439],
      [147, 378],
      [210, 326],
      [224, 304],
      [245, 298],
      [260, 302],
      [310, 357],
      [416, 420],
      [410, 475],
      [28, 475],
    ],
    mid,
  )
  for (let i = 0; i < 110; i++) {
    const b = random() * 400 + 40
    shape(
      [
        [226 + random() * 29, 302],
        [b, 425 + random() * 30],
        [b + 5 + random() * 23, 457],
      ],
      [near + '94', far + '8a', dark + '65', mid][i % 4],
    )
  }
  path(
    'M192 341L226 304 245 298 260 302 294 341 266 324 275 344 246 317 252 342 237 322 226 344 229 324 210 351 218 330Z',
    '#fff6e8',
  )
  path('M244 299L260 302 295 342 266 325 275 343 246 317Z', '#9eaebb')
  for (let i = 0; i < 4; i++) {
    const points = []
    for (let x = 0; x < 396; x += 3)
      points.push([x, 416 + i * 25 + 38 * Math.sin(x / 84 + i * 1.88 - 0.82) + random() * 5])
    shape([...points, [396, 547], [0, 547]], [far, mid, near, dark][i])
  }
  rect(0, 493, 390, 351, grad(493, 255, sky, edge, mid, dark))
  for (let i = 0; i < 2200; i++) {
    const x = random() * 390,
      y = random() * 169
    rect(
      x,
      493 + y,
      random() * 20 + 0.4,
      random() * 1.3,
      x < 148 + random() * 32 && x > 53 + random() * 35 ? '#fff5bca0' : i % 2 ? mid + '50' : sun + '62',
    )
  }
  const pine = (x, y, h, color) => {
    rect(x - h * 0.012, y - h, h * 0.024, h, color)
    for (let j = 0; j < 20; j++) {
      const span = (0.02 + j * 0.008) * h,
        py = y - h * (1 - j / 22)
      shape(
        [
          [x, py],
          [x - span * random(), py + h * 0.15],
          [x + random() * span, py + h * 0.14],
        ],
        color,
      )
    }
  }
  path('M0 446Q55 474 72 493L122 507 95 510H0Z M390 416L329 471 281 494 214 512 209 517H390Z', dark)
  for (let i = 0; i < 70; i++) {
    const x = random() * 150
    pine(393 - x, 476 + x * 0.27, random() * (155 - x) * 0.46 + 3, dark)
    if (i < 45) pine(x * 0.5, 482 + x * 0.18, random() * (114 - x * 0.5) * 0.44, dark)
  }
  for (let x = 8; x < 390; x += 57) {
    path('M' + x + ' 577l12 0 3 92h-18Z', dark)
    rect(x - 4, 580, 21, 6, ink)
  }
  rect(0, 573, 390, 9, ink)
  for (let x = 0; x < 390; x += 6) rect(x, 569, 2, 4, ink)
  rect(0, 568, 390, 2, dark)
  for (let i = 0; i < 3; i++) {
    const x = 66 + 85 * i
    c.fillStyle = '#ffddb0'
    c.beginPath()
    c.roundRect(x, 545, 82, 23, [6, 6, 1, 1])
    c.fill()
    rect(x, 558, 82, 8, '#e34023')
    rect(x + 10, 542, 36, 3, near)
    for (let j = 0; j < 8; j++) {
      rect(x + 4 + j * 9.5, 549, 7, 8, near)
      if (j % 3) rect(x + 5 + j * 9.5, 550, 5, 6, '#ffd174')
    }
    for (const n of [8, 17, 65, 74]) disc(x + n, 567, 2.7, ink)
    rect(x + 82, 554, 3, 10, ink)
  }
  for (let x = 19; x < 410; x += 124) {
    rect(x, 517, 2.3, 59, dark)
    rect(x - 9, 522, 20, 1.5, dark)
  }
  c.lineWidth = 0.85
  c.strokeStyle = near
  c.stroke(new Path2D('M-34 528L19 523Q80 538 143 523Q205 538 267 523Q330 538 391 523'))
  path('M0 547Q124 661 235 634L390 573V845H0Z', ink)
  for (let i = 0; i < 70; i++) {
    const x = random() * 390
    pine(x, 661 + random() * 58, random() * Math.abs(x - 191) * 0.94 + 42, ink)
  }
  for (const [x, y, s] of [
    [42, 267, 0.9],
    [78, 281, 0.65],
    [89, 253, 0.45],
  ]) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    path('M0 0Q7 -1 12 4Q17 -4 27 -3Q18 -2 12 7Q5 1 0 0', near)
    c.restore()
  }
  for (let i = 0; i < 52000; i++)
    rect(random() * 390, random() * 844, 0.7, 0.7, i % 2 ? '#ffe6ce15' : '#16223812')
  return panel
}
export function makePractice(canvas, onChange) {
  const c = canvas.getContext('2d', { alpha: false })
  c.scale(2, 2)
  const posters = []
  const poster = (i) => (posters[i] ??= landscape(i))
  const labels = ['Notes', 'Calc', 'Timer', 'Scenes']
  const keys = [
    'AC',
    '±',
    '%',
    '÷',
    '7',
    '8',
    '9',
    '×',
    '4',
    '5',
    '6',
    '−',
    '1',
    '2',
    '3',
    '+',
    '0',
    '.',
    '⌫',
    '=',
  ]
  let page = 'home',
    theme = 0,
    note = '',
    answer = '0',
    operand,
    op,
    fresh = true,
    elapsed = 0,
    start = 0,
    lastTime = ''
  const black = '#151925',
    white = '#fff'
  const box = (x, y, w, h, r, color) => {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  const text = (s, x, y, sz, color = black, weight = 650, align = 'center') => {
    c.fillStyle = color
    c.font = weight + ' ' + sz + 'px Manrope, sans-serif'
    c.textAlign = align
    c.fillText(s, x, y)
  }
  const circle = (x, y, r, col) => box(x - r, y - r, 2 * r, 2 * r, r, col)
  function icon(i) {
    c.save()
    c.translate(30 + 88 * i, 682)
    box(0, 0, 65, 65, 16, [white, '#35373f', '#11151e', '#79cdea'][i])
    if (i === 0) {
      box(0, 0, 65, 19, [16, 16, 0, 0], '#ffd349')
      for (let y = 28; y < 59; y += 10) box(7, y, 51, 1.6, 0, '#c7c9cd')
      box(13, 19, 1, 44, 0, '#eed0d0')
    } else if (i === 1) {
      box(12, 10, 41, 12, 4, '#cdd3cf')
      for (let j = 0; j < 6; j++)
        circle(18 + (j % 3) * 14, 34 + Math.floor(j / 3) * 14, 5.4, j % 3 === 2 ? '#ff9924' : white)
    } else if (i === 2) {
      circle(32.5, 32.5, 29, white)
      c.translate(32.5, 32.5)
      for (let j = 0; j < 12; j++) {
        box(-1, -27, 2, 5, 1, black)
        c.rotate(Math.PI / 6)
      }
      c.lineWidth = 2.5
      c.strokeStyle = black
      c.stroke(new Path2D('M-10 -10L0 0L13 -15'))
      box(0.5, -2, 1.5, 25, 1, '#f04a1a')
    } else {
      circle(44, 20, 10, '#fff6bb')
      c.fillStyle = '#214866'
      c.fill(new Path2D('M0 49L17 30 43 65H16Q0 65 0 49Z'))
      c.fillStyle = '#faf8e9'
      c.fill(new Path2D('M7 41L17 30 26 42 18 39 15 43 13 38Z'))
      c.fillStyle = '#153c50'
      c.fill(new Path2D('M15 65L44 32 65 52Q62 65 50 65Z'))
    }
    c.restore()
    text(labels[i], 62 + 88 * i, 769, 14, white)
  }
  function draw() {
    const now = new Date()
    lastTime = now.toTimeString().slice(0, 5)
    const ink = page === 'home' && theme === 1 ? white : '#10263a'
    if (page === 'home') {
      c.drawImage(poster(theme), 0, 0, 390, 844)
      text(
        now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
        195,
        112,
        19,
        ink,
        700,
      )
      text(lastTime, 195, 203, 94, ink, 760)
      for (let i = 0; i < 3; i++) {
        circle(181 + 14 * i, 652, 3.8, theme === i ? white : '#ffffff70')
        icon(i)
      }
      icon(3)
    } else {
      box(0, 0, 390, 844, 0, '#fffcf6')
      text('‹ Home', 26, 94, 20, '#b64516', 650, 'left')
      text(page, 195, 94, 21)
      if (page === 'Notes') {
        text('Quick note', 24, 174, 36, black, 790, 'left')
        if (!note) text('Start typing…', 25, 222, 22, '#989390', 500, 'left')
        const lines = ['']
        c.font = '550 22px Manrope, sans-serif'
        for (const char of note) {
          if (char === '\n') {
            lines.push('')
            continue
          }
          if (c.measureText(lines.at(-1) + char).width > 335) lines.push('')
          lines[lines.length - 1] += char
        }
        lines.slice(-18).forEach((s, i) => text(s, 25, 222 + i * 32, 22, black, 550, 'left'))
      } else if (page === 'Calc') {
        text(answer, 360, 270, answer.length > 8 ? 36 : 58, black, 600, 'right')
        keys.forEach((s, i) => {
          const x = 23 + (i % 4) * 87,
            y = 315 + Math.floor(i / 4) * 91
          box(x, y, 78, 82, 35, i % 4 === 3 ? '#ef5620' : i < 3 ? '#d5d4cc' : '#e9e8e0')
          text(s, x + 39, y + 51, 28, i % 4 === 3 ? white : black)
        })
      } else if (page === 'Timer') {
        const t = elapsed + (start ? performance.now() - start : 0)
        circle(195, 345, 157, '#f7e4d8')
        circle(195, 345, 147, '#fffcf6')
        text(new Date(t).toISOString().slice(11, 19), 195, 361, 49)
        for (let i = 0; i < 2; i++) {
          box(24 + 178 * i, 607, 163, 94, 42, i ? '#ef5620' : '#e9e8e0')
          text(i ? (start ? 'Pause' : 'Start') : 'Reset', 106 + i * 178, 662, 24, i ? white : black)
        }
      } else
        for (let i = 0; i < 3; i++) {
          const y = 135 + 223 * i
          c.save()
          c.beginPath()
          c.roundRect(24, y, 342, 169, 18)
          c.clip()
          c.drawImage(poster(i), 0, 499, 780, 385, 24, y, 342, 169)
          c.restore()
          text(['Last train', 'Blue hour', 'First light'][i], 26, y + 195, 18, ink, 700, 'left')
          if (theme === i) text('Selected', 363, y + 195, 16, '#bc3d19', 650, 'right')
        }
    }
    text(lastTime, 72, 37, 17, ink, 750)
    box(136, 14, 118, 34, 22, '#080809')
    for (let i = 0; i < 4; i++) box(281 + i * 5, 35 - i * 3 - 4, 3.7, 4 + i * 3, 1, ink)
    box(312, 22, 25, 13, 4, ink)
    box(338, 26, 2, 5, 1, ink)
    box(124, 824, 142, 6, 5, page === 'home' ? white : ink)
  }
  function calculate(v) {
    if (/^[0-9.]$/.test(v)) {
      if (fresh || answer === 'Error') answer = '0'
      if (v === '.' && answer.includes('.')) return
      if (answer.length < 12) answer = (answer === '0' && v !== '.' ? '' : answer) + v
      fresh = false
    } else if (v === 'AC') {
      answer = '0'
      op = null
      fresh = true
    } else if (v === '±') answer = String(-Number(answer))
    else if (v === '%') answer = String(Number(answer) / 100)
    else if (v === '⌫') answer = answer.slice(0, -1) || '0'
    else if (['÷', '×', '−', '+', '='].includes(v)) {
      const b = Number(answer)
      if (op && !fresh) {
        const n = op === '+' ? operand + b : op === '−' ? operand - b : op === '×' ? operand * b : operand / b
        answer = Number.isFinite(n) ? String(Number(n.toPrecision(10))) : 'Error'
      }
      operand = Number(answer)
      op = v === '=' ? null : v
      fresh = true
    }
  }
  function act(a) {
    const x = a.x * 390,
      y = a.y * 844
    if (a.kind === 'swipe') {
      if (page === 'home') theme = (theme + (a.dx > 0 || a.dy > 0 ? 2 : 1)) % 3
      else if (a.dy < 0) page = 'home'
    } else if (a.kind === 'tap') {
      if (y > 796 || (page !== 'home' && x < 120 && y < 117)) page = 'home'
      else if (page === 'home' && y >= 665 && y < 785) page = labels[Math.min(3, Math.floor(x / 97.5))]
      else if (page === 'Timer' && y > 602 && y < 710) {
        if (x < 195) {
          start = 0
          elapsed = 0
        } else if (start) {
          elapsed += performance.now() - start
          start = 0
        } else start = performance.now()
      } else if (page === 'Scenes' && y >= 135 && y < 795) {
        theme = Math.floor((y - 135) / 223)
        page = 'home'
      } else if (page === 'Calc' && x >= 22 && x < 370 && y >= 314 && y < 769)
        calculate(keys[Math.floor((y - 314) / 91) * 4 + Math.floor((x - 22) / 87)])
    } else if (a.kind === 'home') page = 'home'
    else if (a.kind === 'text') {
      if (page === 'Notes')
        for (const v of a.text) note = v === '\b' ? note.slice(0, -1) : (note + v).slice(-750)
      if (page === 'Calc')
        for (const v of a.text) calculate({ '\n': '=', '\b': '⌫', '*': '×', '/': '÷', '-': '−' }[v] || v)
      if (page === 'Timer' && a.text === ' ') act({ kind: 'tap', x: 0.75, y: 0.8 })
    } else if (a.kind === 'reset') {
      note = ''
      theme = 0
      page = 'home'
      start = 0
      elapsed = 0
      calculate('AC')
    } else return
    draw()
    onChange(page)
  }
  draw()
  document.fonts.ready.then(draw)
  setInterval(() => {
    if ((start && page === 'Timer') || new Date().toTimeString().slice(0, 5) !== lastTime) draw()
  }, 250)
  return { draw, act }
}
