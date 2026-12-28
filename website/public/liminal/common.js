'use strict'
const $ = q => document.querySelector(q)
const $$ = q => Array.from(document.querySelectorAll(q))
const esc = v =>
  String(v).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  )
const off = window.LIMINAL_EMBEDDED
const asset = path => (off ? off.files[path] : './' + path)
const imageCache = new Map()
const art = name => {
  const key = 'art/' + name + '.webp'
  if (!off) return asset(key)
  if (!imageCache.has(name)) {
    const data = atob(asset(key).split(',')[1])
    const bytes = new Uint8Array(data.length)
    for (let i = 0; i < data.length; i++) bytes[i] = data.charCodeAt(i)
    imageCache.set(name, URL.createObjectURL(new Blob([bytes], { type: 'image/webp' })))
  }
  return imageCache.get(name)
}
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const icons = {
  left: 'M20 12H4m7-7-7 7 7 7',
  right: 'M4 12h16m-7-7 7 7-7 7',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  music:
    'M9 17V5l12-2v12M9 17a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0M21 15a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0',
  play: 'M6 3.5 20 12 6 20.5Z',
  mute: 'M3 9h4l5-4v14l-5-4H3ZM17 10l5 5m0-5-5 5',
  audio: 'M3 9h4l5-4v14l-5-4H3Zm13-1q3 4 0 8m3-11q6 7 0 14',
  menu: 'M3 5h18M3 12h18M3 19h18',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2',
  pen: 'm4 16 13-13 4 4L8 20l-5 1ZM14 6l4 4',
  people: 'M2 21v-2a7 5 0 0 1 14 0v2M5 7a4 4 0 1 1 8 0 4 4 0 1 1-8 0M16 3q7 4 0 8m2 3q5 1 4 7',
  close: 'm5 5 14 14m0-14L5 19',
  info: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m9 0v5m0-10v.4',
  eye: 'M2 12Q12 -3 22 12 12 27 2 12 M9 12a3 3 0 1 1 6 0 3 3 0 1 1-6 0',
  help: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m6-3a3 3 0 1 1 4 3l-1 1v1m0 3v.2',
  link: 'M8 16l8-8M7 10l-3 3a5 5 0 0 0 7 7l3-3M10 7l3-3a5 5 0 0 1 7 7l-3 3',
  map: 'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
  mark: 'M6 4Q6 3 7 3h10q1 0 1 1v17l-6-4-6 4Z',
  search: 'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0m12 5 6 6',
  download: 'M4 17v4h16v-4m-8-14v13m-5-5 5 5 5-5',
  history: 'M3 4v6h6M3 10a9 9 0 1 1 1 7m8-10v6l3 2',
  check: 'm4 12 5 5 11-11',
  pause: 'M8 5v14M16 5v14',
}
const icon = n => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[n]}"/></svg>`
$$('i[data-icon]').forEach(i => (i.outerHTML = icon(i.dataset.icon)))
const storeKey = k =>
  k === 'case'
    ? 'limbinal.s3.case'
    : (['volume', 'air', 'sound', 'readingMusic', 'typeset'].includes(k)
        ? 'last-orders.2.'
        : 'limbinal.s1.') + k
const get = (k, f = null) => {
  try {
    const current = localStorage.getItem(storeKey(k))
    if (current !== null) return JSON.parse(current) ?? f
    if (k === 'case') {
      const latest = JSON.parse(localStorage.getItem('limbinal.s2.case'))
      const prior = latest || JSON.parse(localStorage.getItem('limbinal.s1.case'))
      if (prior) {
        const moved = migrateGame42(latest || migrateGame41(prior))
        put(k, moved)
        return moved
      }
    }
    if (['case', 'lex', 'newLex'].includes(k) && !off && !window.LIMINAL_PERSONAL) {
      const saved = JSON.parse(localStorage.getItem('last-orders.3.' + k))
      if (saved != null) {
        const migrated = migrateProgress(k, saved)
        put(k, migrated)
        return migrated
      }
    }
    return f
  } catch {
    return f
  }
}
const put = (k, v) => {
  try {
    localStorage.setItem(storeKey(k), JSON.stringify(v))
    return true
  } catch {
    return false
  }
}
const modal = $('#modal'),
  inside = $('#inside')
let view = 'title',
  toastTimer,
  afterClose
const actions = {}
function toast(s) {
  clearTimeout(toastTimer)
  $('#toast').textContent = s
  $('#toast').hidden = false
  toastTimer = setTimeout(() => ($('#toast').hidden = true), 3300)
}
function panel(title, body, wide = false, cb = null) {
  stopNote()
  stopAuto()
  afterClose = cb
  modal.className = wide ? 'wide' : ''
  inside.innerHTML = `<header><h2 id="modalHeading">${esc(title)}</h2><button data-action="dismiss" aria-label="Close dialog">${icon('close')}</button></header>${body}`
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
  inside.querySelector('button').focus({ preventScroll: true })
}
function dismiss() {
  stopNote()
  if (!modal.open) return
  modal.close()
  const done = afterClose
  afterClose = null
  done?.()
}
modal.oncancel = e => {
  e.preventDefault()
  dismiss()
}
modal.onclick = e => {
  if (e.target === modal) dismiss()
}
actions.dismiss = dismiss
document.addEventListener('click', e => {
  const btn = e.target.closest('button[data-action]')
  if (btn && !btn.disabled) actions[btn.dataset.action]?.(btn)
})
function show(id) {
  if (view === 'reader') resetPageSound()
  sceneAudio.stop()
  stopNote()
  takes.stop()
  dismiss()
  stopAuto()
  view = id
  if (id !== 'game') {
    air = secondAir = null
    mix()
  }
  $$('.view').forEach(el => (el.hidden = el.id !== id))
  document.body.dataset.view = id
  document.title =
    {
      title: 'Limbinal · Last Orders',
      reader: 'Limbinal · Light novel',
      writer: 'Author desk',
      game: 'Limbinal · Visual novel',
    }[id] + ' | Jack Luo'
}
actions.home = () => {
  show('title')
  titleState()
  changeTrack('street')
  $('#play').focus({ preventScroll: true })
}
const portraitCover = matchMedia('(max-aspect-ratio:4/5)')
function sceneArt(key) {
  if (!portraitCover.matches) return art(key)
  return art(key === 'cover' ? 'jacket' : 'p-' + key)
}
function updateCover() {
  $('#cover').src = art(portraitCover.matches ? 'jacket' : 'cover')
}
portraitCover.addEventListener('change', updateCover)
updateCover()
if (off || window.LIMINAL_PERSONAL) $('#manga').href = 'https://jack-luo.com/liminal/manga/'

// Two buses. Piano follows the scene, location sound survives a chapter break.
const tracks = {
  street: ['The Street Comes Back', 'A bedroom window'],
  salt: ['The Twist Is Free', 'After school'],
  orders: ['Up the River Steps', 'A city reflected in glass'],
  chase: ['A Little Late', 'The car in the lane'],
  table: ['Below the Waterline', 'A door in the rain'],
  sunday: ['A Table by the Door', 'Sundays'],
}
const weather = {
  'die-rain': 'Rain on the sill',
  'die-rail': 'Passing trains',
  'die-room': 'A room after dark',
  'die-surf': 'Pacific tide',
  'die-fan': 'A computer fan',
  'die-wind': 'Trees in the wind',
  'die-cafe': 'Afternoon in the café',
  'die-gulls': 'The shore',
  'die-cicadas': 'Summer cicadas',
  rain: 'Rain on the sill',
  room: 'Through the floor',
  night: 'Night traffic',
  park: 'Birds and cicadas',
  surf: 'Pacific tide',
  bowls: 'A kitchen after hours',
}
function roomSound(place, past = false) {
  if (place === 'road') return past ? 'night' : 'rain'
  if (['park', 'school', 'cottage', 'barber', 'flat', 'bank'].includes(place)) return 'park'
  if (['tide', 'beach', 'lamp', 'end'].includes(place)) return 'surf'
  if (['white', 'porch'].includes(place)) return 'rain'
  if (['shop', 'cafe'].includes(place)) return place === 'cafe' && past ? 'night' : 'bowls'
  if (['central', 'lane', 'canal', 'halt', 'station', 'suite', 'office'].includes(place))
    return past ? 'park' : 'night'
  if (['room', 'kitchen', 'wall'].includes(place) && past) return 'park'
  return 'room'
}
let ctx,
  musicGain = 1,
  enabled = get('sound', true),
  volume = get('volume', 0.37),
  airVolume = get('air', 0.31),
  air = null,
  secondAir = null,
  active = 'street',
  started = false,
  playingSolo = false
const bank = {}
function audioButtons() {
  $$('.sound').forEach(b => {
    b.innerHTML = icon(enabled ? 'audio' : 'mute')
    b.setAttribute('aria-label', enabled ? 'Mute sound' : 'Enable sound')
    b.setAttribute('aria-pressed', String(enabled))
  })
}
async function wakeMusic() {
  if (!enabled) return
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)()
    sceneAudio.attach(ctx)
    updateSceneLevels()
    if (ctx.state !== 'running') await ctx.resume()
    started = true
    mix()
  } catch {
    toast('Tap the speaker to enable sound.')
  }
}
let jpSpeaking = false
const sceneAudio = new SceneSound(
  async key => {
    const path = asset('audio/' + key + '.mp3')
    if (off) return Uint8Array.from(atob(path.split(',')[1]), c => c.charCodeAt(0)).buffer
    const r = await fetch(path)
    if (!r.ok) throw Error('Missing audio ' + key)
    return r.arrayBuffer()
  },
  speaking => {
    jpSpeaking = speaking
    if (!speaking) clearNote()
    $('#replayLine').classList.toggle('playing', speaking && !modal.open)
    mix()
  },
  (key, e) => {
    console.warn('Recording unavailable', key, e)
    toast('That recording could not load. Tap the speaker to retry.')
  }
)
function updateSceneLevels() {
  sceneAudio.levels(get('jpVolume', 0.88), airVolume, get('foleyVolume', 0.64))
}
function mix() {
  if (!started) return
  const piano =
    enabled &&
    (playingSolo || (view !== 'writer' && (view !== 'reader' || get('readingMusic', false))))
  const location = enabled && !playingSolo && air && !air.startsWith('die-') ? air : null
  if (piano) ensureCue(active)
  if (location) ensureCue(location)
  if (view === 'game') {
    if (enabled && !playingSolo && air?.startsWith('die-')) sceneAudio.room(air.slice(4), secondAir)
    else sceneAudio.room()
  }
  for (const [id, t] of Object.entries(bank)) {
    const on = (id === active && piano) || id === location
    if (!t.gain) continue
    const g = t.gain.gain,
      now = ctx.currentTime
    g.cancelScheduledValues(now)
    g.setTargetAtTime(
      !on
        ? 0
        : id === air
          ? airVolume * (jpSpeaking ? 0.58 : 1) * (id === 'bowls' ? 0.53 : id === 'park' ? 0.8 : 1)
          : volume * musicGain * (jpSpeaking ? 0.44 : 1),
      now,
      !enabled ? 0.018 : on ? 0.29 : 0.38
    )
    if (on) {
      clearTimeout(t.sleep)
      t.sleep = 0
    }
    // A decoded minute of stereo is large on phones. Release disused cues.
    else if (!t.sleep)
      t.sleep = setTimeout(() => {
        if (bank[id] === t) {
          t.src.stop()
          t.src.disconnect()
          t.gain.disconnect()
          delete bank[id]
        }
      }, 7800)
  }
}
function changeTrack(id, level = 1) {
  active = id
  musicGain = level
  mix()
}
async function ensureCue(id) {
  if (!id || bank[id]) return
  const t = (bank[id] = {})
  try {
    const path = id.startsWith('die-') ? 'audio/' + id.slice(4) + '.mp3' : 'score/' + id + '.mp3'
    let raw
    if (off) {
      const data = atob(asset(path).split(',')[1]),
        bytes = new Uint8Array(data.length)
      for (let i = 0; i < data.length; i++) bytes[i] = data.charCodeAt(i)
      raw = bytes.buffer
    } else {
      const res = await fetch(asset(path))
      if (!res.ok) throw Error()
      raw = await res.arrayBuffer()
    }
    const audio = await ctx.decodeAudioData(raw)
    const src = (t.src = ctx.createBufferSource()),
      gain = (t.gain = ctx.createGain())
    src.buffer = audio
    src.loop = id !== 'chase' || playingSolo
    src.onended = () => {
      if (id === 'chase' && bank[id] === t && !playingSolo && active === id) {
        delete bank[id]
        changeTrack('orders', musicGain)
      }
    }
    gain.gain.value = 0
    src.connect(gain)
    gain.connect(ctx.destination)
    src.start()
    mix()
  } catch {
    delete bank[id]
    toast('A sound could not load. The story will continue.')
  }
}

function knock(times = [0]) {
  if (!enabled || !ctx) return
  for (const delay of times) {
    const start = ctx.currentTime + delay,
      oscillator = ctx.createOscillator(),
      gain = ctx.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.setValueAtTime(930, start)
    oscillator.frequency.exponentialRampToValueAtTime(165, start + 0.046)
    gain.gain.setValueAtTime(0.32 * volume, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.13)
    oscillator.connect(gain)
    gain.connect(ctx.destination)
    oscillator.start(start)
    oscillator.stop(start + 0.14)
  }
}
audioButtons()
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopAuto()
    ctx?.suspend()
  } else if (enabled && started && view !== 'writer') ctx?.resume().catch(() => {})
})
actions.sound = () => {
  enabled = !enabled
  if (!enabled) {
    if (view === 'reader') resetPageSound()
    takes.stop()
    stopNote()
    sceneAudio.stop()
  }
  put('sound', enabled)
  audioButtons()
  if (enabled) {
    wakeMusic()
    if (started) mix()
    if (view === 'game' && !talk.hidden && !modal.open) takes.tap()
  }
  mix()
}
actions.music = () => {
  const saved = { track: active, level: musicGain }
  panel(
    'Music room',
    `<button class="row" data-action="samples">${icon('audio')}Voices &amp; effects</button><p class="muted">Six original piano pieces. Select a title to listen on its own.</p><div id="playlist">${Object.entries(
      tracks
    )
      .map(
        ([id, t], i) =>
          `<button data-track="${id}" class="row"><small>0${i + 1}</small><span>${t[0]}<small>${t[1]}</small></span>${icon('play')}</button>`
      )
      .join('')}</div>
    <div class="line"><button class="sound" data-action="sound"></button><label for="volume">Piano</label><input id="volume" aria-label="Piano volume" type="range" min="0" max="100" value="${Math.round(volume * 100)}"></div>
    <div class="line"><label for="air">Ambience</label><input id="air" aria-label="Ambient volume" type="range" min="0" max="100" value="${Math.round(airVolume * 100)}"></div>
    <div class="line"><label><input id="jpOn" type="checkbox" ${get('japaneseDub', true) ? 'checked' : ''}> Japanese voices</label><input id="jpVol" type="range" min="0" max="100" aria-label="Japanese voice volume" value="${Math.round(100 * get('jpVolume', 0.88))}"></div>
    <div class="line"><label><input id="foleyOn" type="checkbox" ${get('foleyOn', true) ? 'checked' : ''}> Story effects</label><input type="range" min="0" max="100" id="foleyVol" aria-label="Story effects volume" value="${Math.round(100 * get('foleyVolume', 0.64))}"></div>
    <p class="muted">Japanese dialogue throughout Volume I and both alternate endings. Clues speak when you find them. Tap the speaker to replay a line or open Log to hear an earlier line. Synthetic voices by Irodori TTS v5.</p>
    <p class="muted" id="roomtone">${weather[air] || 'Each place has its own sound.'}</p>`,
    false,
    () => {
      playingSolo = false
      if (view === 'game') changeTrack(saved.track, saved.level)
      if (view === 'title') mix()
    }
  )
  audioButtons()
  $('#foleyOn').onchange = e => {
    put('foleyOn', e.target.checked)
    if (!e.target.checked) sceneAudio.stopEffects()
  }
  $('#foleyVol').oninput = e => {
    const v = +e.target.value / 100
    put('foleyVolume', v)
    updateSceneLevels()
  }
  $('#jpOn').onchange = e => {
    put('japaneseDub', e.target.checked)
    if (!e.target.checked) takes.stop(true)
  }
  $('#jpVol').oninput = e => {
    put('jpVolume', +e.target.value / 100)
    updateSceneLevels()
  }
  const mark = () =>
    $$('[data-track]').forEach(b =>
      b.classList.toggle('chosen', b.dataset.track === active && enabled && started)
    )
  mark()
  $$('[data-track]').forEach(
    b =>
      (b.onclick = async () => {
        if (!enabled) {
          enabled = true
          put('sound', true)
          audioButtons()
        }
        playingSolo = true
        const track = b.dataset.track
        active = track
        if (bank[track]?.src) {
          bank[track].src.stop()
          bank[track].gain.disconnect()
          delete bank[track]
        }
        await wakeMusic()
        changeTrack(active)
        mark()
      })
  )
  $('#volume').oninput = e => {
    volume = e.target.value / 100
    put('volume', volume)
    mix()
  }
  $('#air').oninput = e => {
    airVolume = e.target.value / 100
    put('air', airVolume)
    updateSceneLevels()
    if (playingSolo && view === 'game') {
      playingSolo = false
      changeTrack(saved.track, saved.level)
      mark()
    }
    mix()
  }
}

// A dated copy of the public book. A private preview must never be exported here.
function epubLink() {
  if (off || window.LIMINAL_PERSONAL) return ''
  return `<a class="row glass" href="./Limbinal.epub" download="Limbinal.epub">${icon('book')}<span>Illustrated EPUB<small>After Rain 4.0 · 25 MB</small></span></a>
     <a class="row glass" href="./Limbinal-Sound.epub" download="Limbinal-Sound.epub">${icon('audio')}<span>Sound EPUB<small>After Rain 4.0 · 117 MB · Requires media overlays</small></span></a>`
}

actions.about = () =>
  panel(
    'Limbinal · After Rain',
    `${
      off || window.LIMINAL_PERSONAL
        ? ''
        : `<a class="row" href="./reader/">${icon('audio')}<span>Read with sound<small>Japanese dialogue, sound effects and optional subtitles</small></span></a>
    <a class="row" href="./after-rain.mp4">${icon('play')}<span>Watch the opening<small>1 min 49 sec</small></span></a>
    <a class="row" href="./gallery/">${icon('eye')}<span>Art book<small>All 95 illustrations · Includes later locations</small></span></a>`
    }<p>In Tokyo, a kitchen printer receives an order from a woman who’s been missing for years. In Limbo, a boy has just walked past his own house for the sixth time.</p><p>Volume I begins with the knock at Ryohashi’s door. Both editions include a prologue and fourteen chapters. The visual novel adds five investigations, a hotel ticket puzzle, a signal puzzle and three endings. Open the game menu to jump to a chapter. The encyclopedia grows from words on the page or in dialogue. Tap a marked word in the reader to look it up.</p><p>Based on Jack Luo’s manga, his <em>Limbinal</em> manuscripts and character notes. New prose and adaptation developed with ChatGPT. Japanese dialogue uses original synthetic voices from Irodori TTS v5. Original illustrations and piano score and environmental sounds created for this edition with OpenAI’s image and audio tools.</p><p class="muted">After Rain · Web edition 4.2 · 28 December 2026 · Contains confinement, coercion and a recollection of physical restraint. Progress stays in this browser.</p>${epubLink()}`
  )
