'use strict'
const $ = s => document.querySelector(s),
  $$ = s => Array.from(document.querySelectorAll(s))
const { ch, terms, effects, art } = afterRainBook
const shapes = {
  list: 'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
  book: 'M12 6C8 3 5 4 2 4v15c3-1 6-1 10 1 4-2 7-2 10-1V4c-3 0-6-1-10 2v14',
  play: 'M6 4L20 12 6 20Z',
  pause: 'M6 4h3v16H6zM15 4h3v16h-3z',
  next: 'M5 6l10 6-10 6zM19 6v12',
  prev: 'M19 6 9 12l10 6zM5 6v12',
  wave: 'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4',
  fx: 'M4 13h3l2-7 4 13 3-10 2 4h3',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  close: 'M5 5l14 14M19 5 5 19',
  pin: 'M6 4Q6 3 7 3H17Q18 3 18 4V21L12 16 6 21Z',
  mix: 'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  speaker: 'M3 9h4l5-4v14l-5-4H3ZM16 9c2 2 2 4 0 6M19 6c4 4 4 8 0 12',
  repeat: 'M7 6H5v-4M5 6a9 9 0 1 1-1 11',
}
function icon(k, solid = false) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    shapes[k] +
    '" ' +
    (solid ? 'fill="currentColor"' : '') +
    '/></svg>'
  )
}
$$('[data-i]').forEach(x => (x.outerHTML = icon(x.dataset.i)))
const m = $('#modal'),
  big = $('#enlarge'),
  story = $('#bodytext'),
  red = $('#reader'),
  start = $('#landing'),
  bar = $('#topline'),
  storage = 'limbinal.reader.1'
const readConfig = () => {
  try {
    return JSON.parse(localStorage.getItem(storage)) || {}
  } catch {
    return {}
  }
}
const cfg = {
  size: matchMedia('(max-width:620px)').matches ? 18 : 20,
  night: false,
  sub: false,
  pace: 240,
  voice: 0.92,
  space: 0.3,
  foley: 0.64,
  auto: true,
  c: 0,
  p: 0,
  pins: [],
  unlocked: [],
  ...readConfig(),
}
const role = {
  ryohashi: 'r',
  yumi: 'y',
  s01: 'a',
  s02: 'b',
  e06: 'e',
  fuka: 'f',
  suzumi: 's',
  hiroto: 'h',
  kakkeda: 'k',
  william: 'w',
  mother: 'rmum',
  barber: 'barber',
  porter: 'porter',
}
const hue = {
  ryohashi: '#347aa8',
  yumi: '#c35d3c',
  s01: '#567ab7',
  s02: '#47887d',
  fuka: '#9867a4',
  hiroto: '#46817f',
  suzumi: '#b07036',
  william: '#7d82ad',
  kakkeda: '#b86465',
}
const locationNames = {
  wind: 'Leaves',
  rain: 'Rain',
  cafe: 'Café',
  fan: 'Computer fan',
  room: 'Room tone',
  rail: 'Passing trains',
  cicadas: 'Cicadas',
  surf: 'Surf',
  gulls: 'Seafront',
}
const shown = {
  fx: 'Sound effect',
  pairs: 'Cutlery',
  signal: 'Three taps',
  reverse: 'Three taps',
  tick: 'Wooden clock',
  latch: 'Door latch',
  clink: 'Glass',
  swing: 'Swing chain',
  egg: 'Frying pan',
  bell: 'Doorbell',
  alarm: 'Alarm',
  paper: 'Paper',
  once: 'Knock',
  knock: 'Knock',
  bus: 'Passing traffic',
  phone: 'Telephone',
  echo: 'Glass on the counter',
  buzz: 'Vibration',
  water: 'Water',
  steps: 'Footsteps',
  motor: 'Motor',
  pour: 'Pouring',
  receipt: 'Kitchen printer',
  dog: 'Dog',
  bike: 'Bicycle',
  zip: 'Zipper',
  wrapper: 'Wrapper',
  bath: 'Drip',
  shutter: 'Shutter',
}
const termsAt = {}
for (const [id, g] of Object.entries(terms)) {
  ;(termsAt[g.at] ??= []).push(id)
}
const byKey = new Map()
ch.forEach((v, i) => {
  v.items.filter(x => x.t).forEach((x, j) => byKey.set(x.k, [i, j, x]))
  v.rows = v.items.filter(x => x.t)
})
let ci = cfg.c,
  pi = cfg.p,
  active = [],
  line,
  playing = false,
  mode = cfg.auto,
  done = false,
  inMotion = 0,
  last = 0,
  afterPanel = false,
  changing = false
let ctx,
  master,
  envBus,
  fxBus,
  voiceBus,
  amb,
  ambName = '',
  token = 0,
  weather = 0,
  timeout,
  finish,
  current,
  foley,
  progress,
  bad = false
const cache = new Map(),
  silent = 'A quiet moment'
function write() {
  try {
    localStorage.setItem(storage, JSON.stringify(cfg))
  } catch {}
}
function button(cmd, txt, cls = '') {
  return '<button class="' + cls + '" data-cmd="' + cmd + '">' + txt + '</button>'
}
function prefs() {
  document.body.classList.toggle('night', cfg.night)
  document.documentElement.style.setProperty('--sz', cfg.size + 'px')
  $('#pace').textContent = cfg.pace + ' wpm'
  $$('.sub').forEach(el => (el.hidden = !cfg.sub))
}
function welcome() {
  $('#where').hidden = !cfg.started
  if (cfg.started) {
    $('#where').textContent =
      ch[cfg.c].label + '   ·   ' + Math.round(((cfg.p + 1) * 100) / ch[cfg.c].rows.length) + '%'
    $('#sound span').textContent = 'Continue with sound'
  }
}
function picture(item, head = false) {
  const portrait = art['p-' + item.im],
    f =
      '<img class="plate" loading="' +
      (head ? 'eager' : 'lazy') +
      '" width="' +
      art[item.im].w +
      '" height="' +
      art[item.im].h +
      '" alt="' +
      item.alt.replaceAll('"', '&quot;') +
      '" src="' +
      art[item.im].data +
      '" data-im="' +
      item.im +
      '">'
  return (
    '<picture>' +
    (portrait && !item.spot
      ? '<source media="(max-width:640px) and (orientation:portrait)" width="' +
        portrait.w +
        '" height="' +
        portrait.h +
        '" srcset="' +
        portrait.data +
        '">'
      : '') +
    f +
    '</picture>'
  )
}
function build(n, at, focus = true) {
  red.dataset.chapter = String(n)
  ci = n
  pi = Math.min(at, ch[n].rows.length - 1)
  active = ch[n].rows
  start.hidden = true
  red.hidden = false
  done = false
  $('#chapTitle .mini').textContent = ch[ci].label
  $('#chapTitle h1').textContent = ch[ci].title
  $('.mid').innerHTML = '<small>' + ch[ci].label + '</small>' + ch[ci].title
  $('#opener').innerHTML = picture(ch[ci].op, true)
  $('#endnav button:last-child').innerHTML =
    (ci === 14 ? 'Back to cover' : ch[ci + 1].title) + icon('right')
  let i = 0
  story.innerHTML = ch[ci].items
    .map(o => {
      if (o.im) return '<figure class="' + (o.spot ? 'spot' : '') + '">' + picture(o) + '</figure>'
      if (o.br) return '<div class="orn" aria-hidden="true">✧</div>'
      const id = i++
      const marker = o.v
        ? button('hear', icon('wave'), 'voice')
        : o.fx
          ? button('hear', icon('fx'), 'foley')
          : ''
      return (
        '<p id="par' +
        id +
        '" data-p="' +
        id +
        '" style="--accent:' +
        (hue[o.actor] || 'var(--love)') +
        '">' +
        marker +
        (o.h || o.t) +
        (o.v
          ? '<span class="sub" lang="ja"' + (cfg.sub ? '' : ' hidden') + '>' + o.ja + '</span>'
          : '') +
        '</p>'
      )
    })
    .join('')
  $$('.voice,.foley').forEach(x => {
    x.title = x.ariaLabel = x.matches('.voice') ? 'Play Japanese line' : 'Play sound effect'
  })
  $$('.plate').forEach(x => {
    x.tabIndex = 0
    x.setAttribute('role', 'button')
    x.setAttribute('aria-label', 'View full illustration. ' + x.alt)
  })
  inMotion = Date.now() + 650
  window.scrollTo(0, 0)
  setLine(pi, false)
  if (focus && pi) requestAnimationFrame(() => align(pi, true))
}
function align(num, force = false) {
  const p = $('#par' + num)
  if (!p) return
  const rect = p.getBoundingClientRect(),
    h = innerHeight,
    shift = rect.top - (rect.height > h - 220 ? 84 : h * 0.28)
  if (!force && rect.top > 74 && rect.bottom < h - 101) return
  inMotion = Date.now() + 930
  window.scrollBy({
    top: shift,
    behavior: force || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
  })
}
function setLine(n, follow = true) {
  if (!active[n]) return
  pi = n
  line = active[pi]
  cfg.c = ci
  cfg.p = n
  cfg.started = true
  let previous = $('p.here')
  if (previous) previous.classList.remove('here')
  const el = $('#par' + pi)
  if (playing) el.classList.add('here')
  if (follow) align(n)
  if (termsAt[line.k])
    for (const id of termsAt[line.k]) if (!cfg.unlocked.includes(id)) cfg.unlocked.push(id)
  write()
  ui()
}
function ui() {
  if (!line) return
  const person = role[line.actor],
    who = person && cfg.unlocked.includes(person) ? terms[person].name : 'Japanese dialogue',
    named = shown[line.fx] || 'Sound effect'
  $('#now span').textContent = bad
    ? 'Tap to retry sound'
    : done
      ? 'Chapter complete'
      : !playing
        ? 'Sound paused'
        : line.v
          ? who
          : line.fx
            ? named
            : locationNames[line.bed] || silent
  $('#now small').textContent =
    pi +
    1 +
    ' / ' +
    active.length +
    '  ·  ' +
    (playing ? (mode ? 'Following text' : 'Tap any line') : 'Tap to play here')
  $('#pin').innerHTML = icon('pin', cfg.pins.includes(line.k))
  $('#pin').ariaLabel = cfg.pins.includes(line.k) ? 'Remove bookmark' : 'Save bookmark'
  $('#play').innerHTML = icon(playing ? 'pause' : 'play')
  $('#play').ariaLabel = playing ? 'Pause' : 'Play'
  $('#mode').textContent = mode ? 'Auto' : 'Manual'
  $('#mode').ariaLabel = mode ? 'Change to manual reading' : 'Follow automatically'
  bar.style.width = (100 * (pi + 1)) / active.length + '%'
  $('#rack [data-cmd=prev]').disabled = !pi
}
function adjust() {
  if (!ctx) return
  const t = ctx.currentTime
  voiceBus.gain.setTargetAtTime(cfg.voice, t, 0.025)
  fxBus.gain.setTargetAtTime(cfg.foley, t, 0.025)
  envBus.gain.setTargetAtTime(cfg.space, t, 0.065)
}
function wake() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    master = ctx.createGain()
    master.gain.value = 0.93
    master.connect(ctx.destination)
    envBus = ctx.createGain()
    fxBus = ctx.createGain()
    voiceBus = ctx.createGain()
    ;[envBus, fxBus, voiceBus].forEach(b => b.connect(master))
    adjust()
    let pulse = ctx.createBufferSource()
    pulse.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
    pulse.connect(master)
    pulse.start()
  }
  return ctx.state === 'running' ? Promise.resolve() : ctx.resume()
}
function decode(key) {
  if (!key) return Promise.resolve(null)
  if (cache.has(key)) return cache.get(key)
  const task = fetch('../audio/' + encodeURIComponent(key) + '.mp3')
    .then(response => {
      if (!response.ok) throw Error('Missing sound ' + key)
      return response.arrayBuffer()
    })
    .then(buffer => ctx.decodeAudioData(buffer))
    .catch(err => {
      cache.delete(key)
      throw err
    })
  cache.set(key, task)
  if (cache.size > 16) cache.delete(cache.keys().next().value)
  return task
}
function quiet(src, time = 0.06) {
  if (!src) return
  try {
    const t = ctx.currentTime,
      g = src.level.gain
    g.cancelScheduledValues(t)
    g.setValueAtTime(g.value, t)
    g.linearRampToValueAtTime(0, t + time)
    src.stop(t + time + 0.025)
  } catch {}
}
function source(buffer, bus, wait = 0, loop = false, fade = 0.009, gain = 1) {
  const s = ctx.createBufferSource(),
    l = ctx.createGain()
  s.buffer = buffer
  s.loop = loop
  s.connect(l)
  l.connect(bus)
  s.level = l
  const at = ctx.currentTime + wait
  l.gain.setValueAtTime(0, at)
  l.gain.linearRampToValueAtTime(gain, at + fade)
  s.start(at)
  s.onended = () => {
    s.disconnect()
    l.disconnect()
  }
  return s
}
async function room(name) {
  if (name === ambName) return
  const seq = ++weather
  ambName = name
  quiet(amb, name ? 0.85 : 0.19)
  amb = null
  if (!name) return
  const b = await decode(name)
  if (seq !== weather || !playing) return
  amb = source(b, envBus, 0, true, name === 'cicadas' ? 0.15 : 0.85)
}
function halt(reset = false) {
  ++token
  clearTimeout(timeout)
  clearTimeout(finish)
  quiet(current)
  quiet(foley)
  current = foley = null
  if (reset) {
    playing = false
    room(null)
    ui()
  }
}
function failed(e) {
  console.warn('Playback', e)
  bad = true
  halt(true)
}
function advance() {
  if (pi + 1 >= active.length) {
    done = true
    halt(true)
    inMotion = Date.now() + 580
    $('#endnav').scrollIntoView({ block: 'center', behavior: 'smooth' })
    return
  }
  run(pi + 1)
}
async function run(n, focus = true, one = false) {
  if (!active[n]) return
  halt()
  const seq = token
  playing = true
  bad = false
  done = false
  setLine(n, focus)
  const x = active[n]
  try {
    await wake()
    if (seq !== token) return
    await Promise.all([room(x.bed), decode(x.v), decode(x.fx)])
    if (seq !== token) return
    const [v, z] = await Promise.all([decode(x.v), decode(x.fx)])
    if (seq !== token) return
    const before = x.t.indexOf('“') > 0 ? x.t.split('“')[0].trim().split(/\s+/).length : 0
    let delay = one || !mode ? 0.035 : Math.min(4.5, 0.12 + (before * 47) / cfg.pace)
    adjust()
    if (v) {
      current = source(v, voiceBus, delay)
      const t = ctx.currentTime + delay
      envBus.gain.cancelScheduledValues(t)
      envBus.gain.setTargetAtTime(cfg.space * (cfg.voice > 0 ? 0.49 : 1), t, 0.08)
      envBus.gain.setTargetAtTime(cfg.space, t + v.duration, 0.2)
    }
    if (z)
      foley = source(
        z,
        fxBus,
        one ? 0 : { '00.030': 1.68, 13.153: 1.62, 14.137: 1.35, 14.141: 1.1 }[x.k] || 0,
        false,
        0.005,
        v ? 0.69 : 1
      )
    const dur = Math.max(
      1.7,
      0.54 + (x.t.trim().split(/\s+/).length * 60) / cfg.pace,
      v ? delay + v.duration + 0.62 : 0,
      z ? Math.min(4.35, z.duration + 0.2) : 0
    )
    if (one) {
      finish = setTimeout(
        () => {
          if (seq === token) halt(true)
        },
        1000 * Math.max((v?.duration || 0) + 0.29, (z?.duration || 0) + 0.3, 1.4)
      )
      return
    }
    if (mode) {
      const between = ch[ci].items,
        idx = between.indexOf(x)
      let margin = 0
      for (let j = idx + 1; j < between.length && !between[j].t; j++)
        margin += between[j].spot ? 0.95 : 1.55
      if (active[n + 1]?.v) decode(active[n + 1].v).catch(() => {})
      timeout = setTimeout(
        () => {
          if (seq === token && playing && mode) advance()
        },
        1000 * (dur + margin)
      )
    }
  } catch (e) {
    if (token === seq) failed(e)
  }
}
function openAt(n, pos, withSound = playing) {
  halt(true)
  if (m.open) {
    afterPanel = false
    m.close()
  }
  if (withSound) wake().catch(failed)
  build(n, pos)
  if (withSound) run(pos, !!pos)
}
function home() {
  halt(true)
  red.hidden = true
  start.hidden = false
  welcome()
  window.scrollTo(0, 0)
}
function panel(title, content, resume = true) {
  if (!m.open) {
    afterPanel = resume && playing
    halt(true)
  }
  $('.dtop h2').textContent = title
  $('.panel').innerHTML = content
  if (!m.open) m.showModal()
  m.scrollTop = 0
}
m.addEventListener('close', () => {
  if (afterPanel && !red.hidden) run(pi, false)
  afterPanel = false
})
m.addEventListener('click', e => {
  if (
    e.target === m &&
    (e.clientX < m.getBoundingClientRect().left ||
      e.clientX > m.getBoundingClientRect().right ||
      e.clientY < m.getBoundingClientRect().top ||
      e.clientY > m.getBoundingClientRect().bottom)
  )
    m.close()
})
function toc() {
  const pins = cfg.pins.filter(k => byKey.has(k))
  panel(
    'Contents',
    '<div class="chooser"><a href="../">Limbinal</a>' +
      button('home', 'Cover', 'pill') +
      button('about', 'Edition notes', 'pill') +
      '</div>' +
      (pins.length
        ? '<div class="mini">Bookmarks</div>' +
          pins
            .map(k => {
              const [n, i, x] = byKey.get(k)
              return button(
                'go-' + k,
                '<span>' +
                  ch[n].label +
                  '  ·  ' +
                  x.t.slice(0, 48) +
                  (x.t.length > 48 ? '…' : '') +
                  '</span>' +
                  icon('right'),
                'entry'
              )
            })
            .join('')
        : '') +
      ch
        .map((c, i) =>
          button(
            'jump-' + i,
            '<img loading="lazy" alt="" src="' +
              art[c.op.im].data +
              '"><span><small>' +
              c.label +
              '　/　' +
              Math.round(c.wc / cfg.pace) +
              ' min</small>' +
              c.title +
              '</span>' +
              icon(i === cfg.c && cfg.started ? 'pin' : 'right', i === cfg.c && !!cfg.started),
            'chap'
          )
        )
        .join('') +
      '<p>Open any chapter at its beginning. The cover remembers your latest paragraph on this device when browser storage is available.</p>'
  )
}
function guide() {
  let unlocked = Object.keys(terms).filter(id => cfg.unlocked.includes(id))
  panel(
    'Field guide',
    '<p>Tap the dotted words in the book to look them up. Your guide grows as you read.</p><div class="mini">' +
      unlocked.length +
      ' of ' +
      Object.keys(terms).length +
      ' entries</div>' +
      unlocked.map(id => button('term-' + id, terms[id].name + icon('right'), 'entry')).join('')
  )
}
function term(id) {
  let q = terms[id]
  if (!q) return
  if (!cfg.unlocked.includes(id)) {
    cfg.unlocked.push(id)
    write()
  }
  const pic =
    q.im ||
    {
      cat: 'obj2',
      charms: 'obj2',
      phone: 'obj12',
      switch: 'obj1',
      bike: 'obj3',
      umbrella: 'obj4',
      sheet: 'obj6',
      van: 'obj22',
      wheel: 'obj23',
      trolley: 'obj28',
      weather: 'obj8',
    }[id]
  panel(
    q.name,
    (pic ? '<img class="portrait" alt="" src="' + art[pic].data + '">' : '') +
      '<p class="desc">' +
      q.t +
      '</p><div class="chooser" style="clear:both">' +
      button('guide', 'All entries', 'pill') +
      button('go-' + q.at, 'First mention', 'pill') +
      '</div>'
  )
}
function settings() {
  const slider = (title, key, min = 0, max = 100, step = 1) =>
    '<label>' +
    title +
    '<input type="range" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    Math.round(cfg[key] * (max === 100 ? 100 : 1)) +
    '" data-key="' +
    key +
    '"></label>'
  const box = (title, key) =>
    '<label>' +
    title +
    '<input type="checkbox" ' +
    (cfg[key] ? 'checked' : '') +
    ' data-key="' +
    key +
    '"></label>'
  panel(
    'Reading room',
    '<span class="mini" style="margin-top:0">Page</span>' +
      '<div class="chooser">' +
      button('small', 'A −') +
      '<span id="measure">' +
      cfg.size +
      ' px</span>' +
      button('large', 'A +') +
      '</div>' +
      box('Night paper', 'night') +
      box('Show Japanese under dialogue', 'sub') +
      '<span class="mini">Sound</span>' +
      slider('Voices', 'voice') +
      slider('Surroundings', 'space') +
      slider('Effects', 'foley') +
      '<span class="mini">Pace</span>' +
      box('Follow the text automatically', 'auto') +
      slider('<span id="tempo">' + cfg.pace + ' words/min</span>', 'pace', 120, 390, 15) +
      '<p>Tap a scene to see the full illustration. Switch between Wide and Portrait to see both drawings.</p><p>Read the English narration between the Japanese lines. Tap any paragraph to move the sound there. Scrolling pauses automatic playback so you can take your time.</p><div class="chooser">' +
      button('about', 'Credits') +
      button('close', 'Done') +
      '</div>'
  )
}
function about() {
  panel(
    'Limbinal',
    '<span class="mini" style="margin-top:0">Last Orders &nbsp; / &nbsp; Volume I</span><p class="desc">The first drop struck her just under the eye. She put her tongue to the corner of her mouth to see if it was salt, and laughed.</p><p>Jack Luo · After Rain edition · December 2026</p><p>From the original manga, early manuscripts and story notes by Jack Luo. The prologue and first five chapters revisit the manga. This recording follows one route home. <a href="../">Return to the visual novel and live text.</a></p><p>Revised prose and Japanese adaptation developed with ChatGPT. Original synthetic voices from Irodori TTS v5. Artwork and environmental sound created with OpenAI tools, with additional effects from the original voice studio.</p><p>Read silently or choose sound. English narration stays on the page. <a download href="../Limbinal.epub">Illustrated EPUB</a> · <a download href="../Limbinal-Sound.epub">Sound EPUB</a></p><p>Tap the wave beside a line to hear Japanese. The field guide remembers the entries you’ve reached on this device.</p><div class="chooser">' +
      button('toc', 'Contents') +
      button('close', 'Close') +
      '</div>'
  )
}
$('.panel').addEventListener('input', e => {
  const el = e.target,
    k = el.dataset.key
  if (!k) return
  cfg[k] = el.type === 'checkbox' ? el.checked : Number(el.value) / (el.max === '100' ? 100 : 1)
  mode = cfg.auto
  prefs()
  adjust()
  write()
  ui()
  if (k === 'pace') $('#tempo').textContent = cfg.pace + ' words/min'
  if (k === 'sub') align(pi, true)
})
function toggle() {
  if (playing) halt(true)
  else run(pi)
}
function jumpTo(k) {
  const [n, i] = byKey.get(k)
  openAt(n, i, afterPanel)
}
function artView(tall) {
  const im = big.querySelector('img'),
    id = im.dataset.art
  const portrait = art['p-' + id]
  $('#artSwitch').hidden = !portrait
  im.src = (tall && portrait ? portrait : art[id]).data
  for (const b of $$('#artSwitch button'))
    b.setAttribute('aria-pressed', String(b.dataset.cmd === (tall ? 'view-tall' : 'view-wide')))
}
function cmd(op) {
  if (op.startsWith('jump-')) {
    const n = Number(op.slice(5))
    openAt(n, 0, afterPanel)
    return
  }
  if (op.startsWith('go-')) return jumpTo(op.slice(3))
  if (op.startsWith('term-')) return term(op.slice(5))
  switch (op) {
    case 'sound':
    case 'quiet':
      openAt(cfg.c, cfg.p, op === 'sound')
      break
    case 'prevCh':
      if (ci === 0) home()
      else openAt(ci - 1, 0)
      break
    case 'nextCh':
      if (ci === ch.length - 1) home()
      else openAt(ci + 1, 0)
      break
    case 'home':
      afterPanel = false
      m.close()
      home()
      break
    case 'play':
      toggle()
      break
    case 'restart':
      run(pi)
      break
    case 'next':
    case 'prev': {
      const n = pi + (op === 'prev' ? -1 : 1)
      if (n >= active.length) {
        cmd('nextCh')
        return
      }
      if (n < 0) return
      if (playing) run(n)
      else {
        setLine(n)
        $('#par' + n).classList.add('here')
      }
      break
    }
    case 'settings':
      settings()
      break
    case 'about':
      about()
      break
    case 'toc':
      toc()
      break
    case 'guide':
      guide()
      break
    case 'close':
      m.close()
      break
    case 'view-wide':
    case 'view-tall':
      artView(op === 'view-tall')
      break
    case 'closeArt':
      big.close()
      break
    case 'small':
    case 'large':
      cfg.size = Math.min(30, Math.max(15, cfg.size + (op === 'small' ? -1 : 1)))
      $('#measure').textContent = cfg.size + ' px'
      prefs()
      write()
      align(pi, true)
      break
    case 'pin':
      cfg.pins = cfg.pins.includes(line.k)
        ? cfg.pins.filter(x => x !== line.k)
        : [line.k, ...cfg.pins]
      write()
      ui()
      break
    case 'mode':
      cfg.auto = mode = !mode
      write()
      if (playing) run(pi, false)
      else ui()
      break
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('button')
  if (b?.dataset.term) return term(b.dataset.term)
  if (b?.dataset.cmd && b.dataset.cmd !== 'hear') return cmd(b.dataset.cmd)
  if (e.target.classList.contains('plate')) {
    afterPanel = playing
    halt(true)
    const target = big.querySelector('img')
    target.dataset.art = e.target.dataset.im
    target.alt = e.target.alt
    target.className = e.target.closest('.spot') ? 'cut' : ''
    artView(matchMedia('(max-width:640px) and (orientation:portrait)').matches)
    big.showModal()
    return
  }
  if (e.target.closest('#artSwitch')) return
  if (e.target.closest('#enlarge')) {
    big.close()
    return
  }
  const p = e.target.closest('p[data-p]')
  if (!p || window.getSelection().toString()) return
  const n = +p.dataset.p
  if (b || playing) run(n, false, !playing && mode)
  else {
    setLine(n, false)
    $('#par' + n).classList.add('here')
  }
})
big.onclose = () => {
  if (afterPanel) run(pi, false)
  afterPanel = false
}
function manualScroll() {
  if (red.hidden || m.open || big.open) return
  inMotion = 0
  if (playing && mode) halt(true)
}
window.addEventListener('wheel', manualScroll, { passive: true })
window.addEventListener('touchmove', manualScroll, { passive: true })
window.addEventListener(
  'scroll',
  () => {
    if (Date.now() < inMotion || red.hidden || m.open || big.open || playing) return
    clearTimeout(progress)
    progress = setTimeout(() => {
      if (Date.now() < inMotion || playing || red.hidden || m.open || big.open) return
      const point = Math.max(94, innerHeight * 0.34)
      let i = 0
      for (; i < active.length - 1 && $('#par' + i).getBoundingClientRect().bottom < point; i++) {}
      if (scrollY < 18) i = 0
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) i = active.length - 1
      if (i !== pi) setLine(i, false)
    }, 135)
  },
  { passive: true }
)
if ('IntersectionObserver' in window) {
  const observed = new WeakSet()
  const ob = new IntersectionObserver(
    items => {
      if (red.hidden) return
      for (const x of items)
        if (
          x.isIntersecting &&
          x.target.isConnected &&
          !cfg.unlocked.includes(x.target.dataset.term)
        ) {
          cfg.unlocked.push(x.target.dataset.term)
          write()
        }
    },
    { rootMargin: '-65px 0px -90px 0px' }
  )
  new MutationObserver(() => {
    ob.disconnect()
    $$('.term').forEach(el => ob.observe(el))
  }).observe(story, { childList: true })
}
document.addEventListener('keydown', e => {
  if (m.open || big.open || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.target.matches('button,input')) return
  if (e.target.matches('.plate') && ['Enter', ' '].includes(e.key)) {
    e.preventDefault()
    e.target.click()
    return
  }
  if (red.hidden) return
  const actions = {
    ' ': 'play',
    ArrowRight: 'next',
    ArrowLeft: 'prev',
    b: 'pin',
    g: 'guide',
    t: 'toc',
  }
  if (actions[e.key]) {
    e.preventDefault()
    cmd(actions[e.key])
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) halt(true)
})
window.addEventListener('pagehide', () => halt(true))
prefs()
welcome()
