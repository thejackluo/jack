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
  auto: false,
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
  awning: 'Rain on the awning',
  quay: 'Birds by the river',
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
  foot: 'A footfall',
  paving: 'Footsteps',
  run: 'Running',
  sand: 'Sand',
  stairs: 'The stairs',
  tin: 'Enamel',
  cycle: 'Bicycle',
  fare: 'Two bells',
  bump: 'A thud',
  tower: 'The clock tower',
  cart: 'Cart wheels',
  keys: 'Keys',
  clap: 'A clap',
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
  afterPanel = false,
  panelAuto = false
let ctx,
  timeout,
  progress,
  token = 0,
  bad = false,
  lines = []
const silent = 'A quiet moment'
const player = new SceneSound(
  async key => {
    const res = await fetch('../audio/' + encodeURIComponent(key) + '.mp3')
    if (!res.ok) throw Error('Missing recording ' + key)
    return res.arrayBuffer()
  },
  ui,
  (key, err) => {
    console.warn('Playback', key, err)
    bad = true
    ui()
  }
)
const trail = new SoundTrail(player)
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
      if (o.im) return '<figure class="' + (o.spot ? 'spot' : o.still ? 'stillStreet' : '') + '">' + picture(o) + '</figure>'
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
  lines = $$('#bodytext p[data-p]')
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
        : line.v && cfg.voice
          ? who
          : line.fx && cfg.foley
            ? named
            : locationNames[line.layer] || locationNames[line.bed] || silent
  $('#now').title =
    'Replay here · ' +
    [line.bed, line.layer]
      .filter(Boolean)
      .map(k => locationNames[k])
      .join(' + ')
  $('#now').classList.toggle('voicing', playing && player.speaking && !!cfg.voice)
  $('#now small').textContent =
    pi +
    1 +
    ' / ' +
    active.length +
    '  ·  ' +
    (playing ? (mode ? 'Auto pace' : 'Scroll to read') : 'Tap to play here')
  $('#pin').innerHTML = icon('pin', cfg.pins.includes(line.k))
  $('#pin').ariaLabel = cfg.pins.includes(line.k) ? 'Remove bookmark' : 'Save bookmark'
  $('#play').innerHTML = icon(playing ? 'pause' : 'play')
  $('#play').ariaLabel = playing ? 'Pause' : 'Play'
  $('#mode').textContent = mode ? 'Auto' : 'Scroll'
  $('#mode').ariaLabel = mode ? 'Auto pace. Switch to scroll' : 'Scroll pace. Follow automatically'
  bar.style.width = (100 * (pi + 1)) / active.length + '%'
  $('#rack [data-cmd=prev]').disabled = !pi
}
function adjust() {
  player.levels(cfg.voice, cfg.space, cfg.foley)
}
async function wake() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    player.attach(ctx)
    adjust()
  }
  if (ctx.state !== 'running') await ctx.resume()
}
function cancelPace() {
  ++token
  clearTimeout(timeout)
  clearTimeout(progress)
}
function halt() {
  cancelPace()
  trail.reset()
  playing = false
  ui()
}
function failed(e) {
  console.warn('Playback', e)
  bad = true
  halt()
}
function advance() {
  if (pi + 1 >= active.length) {
    done = true
    halt()
    inMotion = Date.now() + 650
    $('#endnav').scrollIntoView({
      block: 'center',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
    return
  }
  run(pi + 1, true, 'auto')
}
function schedule(wait) {
  const seq = token
  const next = () => {
    if (seq !== token || !playing || !mode || m.open || big.open) return
    if (player.speaking) timeout = setTimeout(next, 100)
    else advance()
  }
  clearTimeout(timeout)
  timeout = setTimeout(next, wait)
}
function duration(x) {
  const items = ch[ci].items
  let margin = 0
  for (let j = items.indexOf(x) + 1; j < items.length && !items[j].t; j++)
    margin += items[j].spot ? 0.95 : 1.55
  const before = x.t.indexOf('“') > 0 ? x.t.split('“')[0].trim().split(/\s+/).length : 0
  const delay = Math.min(4.5, 0.12 + (before * 47) / cfg.pace)
  const wait =
    1000 *
    (margin +
      Math.max(
        1.7,
        0.54 + (x.t.trim().split(/\s+/).length * 60) / cfg.pace,
        x.v && cfg.voice ? delay + x.sec + 0.62 : 0,
        x.fx && cfg.foley ? Math.min(4.35, (x.delay || 0) + (x.echo || 0) + effects[x.fx] + 0.2) : 0
      ))
  return { wait, delay }
}
async function run(n, focus = true, how = 'seek') {
  if (!active[n]) return
  cancelPace()
  const seq = token,
    previous = pi,
    x = active[n]
  playing = true
  done = bad = false
  setLine(n, focus)
  try {
    await wake()
    if (seq !== token || !playing) return
    const { delay, wait } = duration(x)
    trail.move(active, n, previous, {
      direct: how === 'seek',
      delay: how === 'auto' ? delay : 0,
      voice: cfg.voice > 0,
      effects: cfg.foley > 0,
    })
    if (mode) schedule(wait)
  } catch (e) {
    if (seq === token) failed(e)
  }
}
// A single sample in quiet mode does not turn on the soundtrack.
async function previewSound(n) {
  halt()
  const seq = token,
    x = active[n]
  setLine(n, false)
  try {
    await wake()
    if (seq !== token) return
    if (x.fx && cfg.foley) player.effect(x.fx, x.delay, !!x.v, x.echo)
    if (x.v && cfg.voice) player.say(x.v)
  } catch (e) {
    if (seq === token) failed(e)
  }
}
function openAt(n, pos, withSound = playing) {
  halt()
  if (m.open) {
    afterPanel = false
    m.close()
  }
  build(n, pos)
  if (withSound) run(pi, !!pos)
}
function home() {
  halt()
  red.hidden = true
  start.hidden = false
  welcome()
  window.scrollTo(0, 0)
}
function panel(title, content, resume = true) {
  if (!m.open) {
    afterPanel = resume && playing
    panelAuto = mode
    clearTimeout(timeout)
    clearTimeout(progress)
  }
  $('.dtop h2').textContent = title
  $('.panel').innerHTML = content
  if (!m.open) m.showModal()
  m.scrollTop = 0
}
function leavePanel() {
  if (afterPanel && playing && !red.hidden && mode) {
    if (!panelAuto) align(pi)
    schedule(duration(line).wait)
  }
  afterPanel = false
}
m.addEventListener('close', leavePanel)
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
      '</p>' +
      (q.card || '') +
      '<div class="chooser" style="clear:both">' +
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
      '<p>Tap a scene to see the full illustration. Switch between Wide and Portrait to see both drawings.</p><p>Read the English narration between the Japanese lines. Tap any paragraph to move the sound there. Scroll at your own pace. The sound follows the paragraph about a third of the way down the screen. Choose Auto for hands-free reading. A swipe returns to Scroll and leaves the sound on.</p><div class="chooser">' +
      button('about', 'Credits') +
      button('close', 'Done') +
      '</div>'
  )
}
function about() {
  panel(
    'Limbinal',
    '<span class="mini" style="margin-top:0">Last Orders &nbsp; / &nbsp; Volume I</span><p class="desc">The first drop struck her just under the eye. She put her tongue to the corner of her mouth to see if it was salt, and laughed.</p><p>Jack Luo · After Rain · Web edition 4.2 · December 2026</p><p>From the original manga, early manuscripts and story notes by Jack Luo. The prologue and first five chapters revisit the manga. This recording follows one route home. <a href="../">Return to the visual novel and live text.</a></p><p>Revised prose and Japanese adaptation developed with ChatGPT. Original synthetic voices from Irodori TTS v5. Artwork and environmental sound created with OpenAI tools, with additional effects from the original voice studio.</p><p>Read silently or choose sound. English narration stays on the page. <a download href="../Limbinal.epub">Illustrated EPUB (4.0)</a> · <a download href="../Limbinal-Sound.epub">Sound EPUB (4.0)</a></p><p>Tap the wave beside a line to hear Japanese. The field guide remembers the entries you’ve reached on this device.</p><div class="chooser">' +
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
  if (playing) halt()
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
      clearTimeout(timeout)
      if (playing && mode) {
        align(pi)
        schedule(duration(line).wait)
      }
      ui()
      break
  }
}
document.addEventListener('click', e => {
  const b = e.target.closest('button')
  if (b?.dataset.term) return term(b.dataset.term)
  if (b?.dataset.cmd && b.dataset.cmd !== 'hear') return cmd(b.dataset.cmd)
  if (e.target.classList.contains('plate')) {
    afterPanel = playing
    panelAuto = mode
    clearTimeout(timeout)
    clearTimeout(progress)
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
  if (playing) run(n, false)
  else if (b) previewSound(n)
  else {
    setLine(n, false)
    $('#par' + n).classList.add('here')
  }
})
big.onclose = leavePanel
function manualScroll() {
  if (red.hidden || m.open || big.open) return
  inMotion = 0
  if (playing && mode) {
    mode = cfg.auto = false
    clearTimeout(timeout)
    ui()
    write()
  }
}
for (const type of ['wheel', 'touchmove'])
  window.addEventListener(
    type,
    e => {
      if (!e.ctrlKey) manualScroll()
    },
    { passive: true }
  )
window.addEventListener(
  'scroll',
  () => {
    if (Date.now() < inMotion || red.hidden || m.open || big.open) return
    manualScroll()
    clearTimeout(progress)
    progress = setTimeout(() => {
      if (Date.now() < inMotion || red.hidden || m.open || big.open) return
      const i = readingLine(
        lines,
        64,
        innerHeight - 145,
        scrollY < 18,
        scrollY + innerHeight >= document.documentElement.scrollHeight - 5
      )
      if (i === pi) return
      done = false
      if (playing) run(i, false, 'scroll')
      else setLine(i, false)
    }, 145)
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
  if (document.hidden) halt()
})
window.addEventListener('pagehide', () => halt())
prefs()
welcome()
