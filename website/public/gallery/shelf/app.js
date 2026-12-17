import { shuffled } from './arrangements.js'
import { processArt } from './art.js'
import { createShelf } from './shelf.js'
const $ = s => document.querySelector(s),
  $$ = s => [...document.querySelectorAll(s)]
const hidden = (sel, flag) => ($(sel).hidden = !!flag)
const paths = {
  image:
    '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.4" cy="8.5" r="1.6"/><path d="m3 17 5-5 4 4 4-5 5 6"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
  cube: '<path d="M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  prev: '<path fill="currentColor" d="M5 5v14M19 5 8 12l11 7z"/>',
  next: '<path fill="currentColor" d="M19 5v14M5 5l11 7-11 7z"/>',
  play: '<path fill="currentColor" d="M6.5 4.5a.8.8 0 0 1 1.2-.7l12 7.5a.8.8 0 0 1 0 1.4l-12 7.5a.8.8 0 0 1-1.2-.7z"/>',
  pause: '<path fill="currentColor" d="M6 4h4v16H6zm8 0h4v16h-4z"/>',
  rotate:
    '<path d="M20.5 9.5C19 7.5 15.9 6.4 12 6.4c-5.6 0-10 2.4-10 5.6s4.4 5.6 10 5.6c5.4 0 9.5-2.1 10-5.1M20.7 5.6l.1 4.2-4.2.3"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  minus: '<path d="M4 12h16"/>',
  reset: '<path d="M4 9a8.5 8.5 0 1 1 .2 6M4 4v5h5"/>',
}
const icon = n =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
  paths[n] +
  '</svg>'
$$('[data-icon]').forEach(b => (b.innerHTML = icon(b.dataset.icon)))
const esc = t =>
  String(t ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const media = $('#media'),
  modal = $('#detail'),
  sheet = $('#sheet'),
  input = $('#query')
const titles = {
  books: 'Books',
  music: 'Records',
  reels: 'Films',
  letters: 'Letters',
  photos: 'Photographs',
}
const collection = JSON.parse($('#shelf-data').textContent)
for (const item of collection) {
  for (const key of ['art', 'src']) {
    if (item[key]) item[key] = new URL(item[key], import.meta.url).href
  }
}
await Promise.allSettled([
  document.fonts.load('italic 500 56px News'),
  document.fonts.load('500 48px News'),
  document.fonts.load('500 16px DM'),
])
processArt(collection)
const find = id => collection.find(o => o.id === id),
  list = t => collection.filter(o => o.type === t)
const originals = list('music').filter(o => o.original)
const songs = shuffled(list('music').filter(o => !o.original))
const firstTrack = songs[0]
const records = [...originals, ...songs]
let bucket = 'all'
let selected = null,
  track = firstTrack,
  view = 'shelf',
  page = 0,
  pageCount = 1,
  shelf,
  notesOnly = false,
  toastTimer,
  failed = false,
  activeResults = []
function toast(msg) {
  $('#toast').textContent = msg
  hidden('#toast', false)
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => hidden('#toast', true), 4200)
}
function direct(url, text) {
  return url
    ? '<a target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">' + text + '</a>'
    : ''
}
function tip(id, x, y) {
  const tip = $('#tip')
  if (!id || modal.open || view !== 'shelf') {
    tip.hidden = true
    return
  }
  tip.textContent =
    id === 'turntable'
      ? track.title
      : id === 'tv'
        ? 'Watch ' + (track.type === 'reels' ? track.title : list('reels')[0].title)
        : find(id)?.title
  tip.hidden = false
  let b = tip.offsetWidth / 2 + 10
  tip.style.left = Math.max(b, Math.min(innerWidth - b, x)) + 'px'
  tip.style.top = Math.max(tip.offsetHeight + 34, y) + 'px'
}
function pages(idx, count) {
  page = idx
  pageCount = count
  $('#pagination span').textContent = page + 1 + ' / ' + count
  footer()
}
function footer() {
  const index = view === 'index'
  const loaded = !!media.getAttribute('src')
  hidden('#hint', index || loaded)
  hidden('#mini', !loaded)
  hidden('#pagination', index || pageCount <= 1)
  hidden('#camera', index)
  hidden('#backShelf', !index || !shelf)
  document.body.classList.toggle('browsing', index)
  $('#index').classList.toggle('active', index)
  $('#index').setAttribute('aria-pressed', index)
  $('#index').setAttribute('aria-label', index ? 'Return to shelf' : 'Index')
  $('#index').title = index ? 'Return to shelf' : 'Open searchable index'
  $('#index').disabled = !shelf && index
}
function indexMode(on, query = false) {
  if (!on && !shelf) {
    toast('3D needs WebGL 2. You can still browse every item in the index.')
    return
  }
  view = on ? 'index' : 'shelf'
  input.value = ''
  notesOnly = false
  hidden('#viewport', on)
  hidden('#browse', !on)
  hidden('#tip', true)
  shelf?.active(!on)
  if (on) {
    gallery()
    $('#browse').scrollTop = 0
  }
  footer()
  if (query) input.focus()
}
function gallery() {
  const q = input.value
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  const items = collection.filter(
    o =>
      (!notesOnly || o.summary) &&
      (!q ||
        [
          o.title,
          o.author,
          o.album,
          o.category,
          o.year,
          o.original ? 'originals' : '',
          o.summary,
          o.body,
          o.type,
          o.description,
        ]
          .join(' ')
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .includes(q))
  )
  activeResults = items
  $('#total').textContent = items.length + ' ' + (items.length === 1 ? 'item' : 'items')
  hidden('#endsearch', !input.value)
  $('#withNotes').classList.toggle('on', notesOnly)
  $('#withNotes').setAttribute('aria-pressed', notesOnly)
  $('#gallery').innerHTML =
    items
      .map(o => {
        const extra =
          o.type === 'books'
            ? o.progress + '% read'
            : o.type === 'reels'
              ? o.album
              : o.type === 'letters'
                ? o.date || 'Paul Graham'
                : o.type === 'music'
                  ? o.author + ' · ' + o.year
                  : o.author
        return (
          '<button class="tile" data-id="' +
          o.id +
          '"><span class="thumb ' +
          o.type +
          '">' +
          (o.type === 'music' ? '<span class="vinyl"></span>' : '') +
          '<img alt="" src="' +
          esc(o.art) +
          '" loading="lazy">' +
          (o.type === 'reels' ? '<span>' + icon('play') + '</span>' : '') +
          '</span><b>' +
          esc(o.title) +
          '</b><small>' +
          esc(extra) +
          '</small></button>'
        )
      })
      .join('') || '<p class="empty">No matches. Try another title, artist or phrase.</p>'
}
$('#index').setAttribute('aria-label', 'Index')
$('#index').onclick = () => indexMode(view !== 'index')
$('#endsearch').onclick = () => {
  input.value = ''
  gallery()
  input.focus()
}
$('#home').onclick = () => {
  if (shelf) {
    indexMode(false)
    shelf.build(0)
  } else indexMode(true)
}
$('#backShelf').onclick = () => indexMode(false)
$('#in').onclick = () => shelf?.zoomBy(1.21)
$('#out').onclick = () => shelf?.zoomBy(1 / 1.21)
$('#reset').onclick = () => shelf?.reset()
$('#withNotes').onclick = () => {
  notesOnly = !notesOnly
  gallery()
}
input.oninput = gallery
function changePage(delta) {
  page = (page + delta + pageCount) % pageCount
  shelf?.build(page)
}
$$('#pagination button').forEach((b, i) => (b.onclick = () => changePage(i ? 1 : -1)))
$('#gallery').onclick = e => {
  const el = e.target.closest('[data-id]')
  if (el) open(el.dataset.id)
}
function adjacentList(o) {
  const items =
    view === 'index' && o.type !== 'photos'
      ? activeResults.filter(x => x.type === o.type)
      : list(o.type)
  return items.some(it => it.id === o.id) ? items : list(o.type)
}
function nav(o) {
  const group = adjacentList(o)
  if (group.length < 2) return ''
  return (
    '<div class="navrow"><span>' +
    titles[o.type] +
    ' &nbsp; ' +
    (group.indexOf(o) + 1) +
    ' / ' +
    group.length +
    '</span><button data-step="-1" aria-label="Previous item">' +
    icon('left') +
    '</button><button data-step="1" aria-label="Next item">' +
    icon('right') +
    '</button></div>'
  )
}
function step(dir) {
  if (!selected) return
  if (selected.type === 'music' || selected.type === 'reels') return next(dir)
  let items = adjacentList(selected)
  open(items[(items.indexOf(selected) + items.length + dir) % items.length].id)
}
function book(o) {
  let tg =
    '<div class="bookdetail"><div class="portrait"><div class="book3"><img alt="' +
    esc(o.title) +
    '" src="' +
    esc(o.art) +
    '"></div></div><section class="copy"><div class="kicker">' +
    esc(o.category === 'SciFi' ? 'Science fiction' : o.category) +
    '</div><h2 id="dTitle">' +
    esc(o.title) +
    '</h2><p class="by">' +
    esc(o.author) +
    '</p>'
  tg +=
    '<div class="digits"><span>' +
    o.progress +
    '% read' +
    (o.finished
      ? ' · ' +
        new Date(o.finished.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-US', {
          month: 'short',
          year: 'numeric',
        })
      : '') +
    '</span>' +
    (o.score
      ? '<span class="stars" aria-label="' +
        o.score +
        ' out of 5 stars">' +
        '★'.repeat(o.score) +
        '☆'.repeat(5 - o.score) +
        '</span>'
      : '') +
    '</div><div class="progress"><i style="width:' +
    o.progress +
    '%"></i></div>'
  if (o.summary)
    tg += '<section class="blurb"><b>Reading notes</b><p>' + esc(o.summary) + '</p></section>'
  if (o.related)
    tg +=
      '<button class="textbtn" data-open="' +
      o.related +
      '">Read “' +
      esc(find(o.related).title) +
      '”</button>'
  tg += nav(o) + '</section></div>'
  sheet.innerHTML = tg
}
function photo(o) {
  sheet.innerHTML =
    '<div class="album-view"><img class="print" alt="' +
    esc(o.description) +
    '" src="' +
    esc(o.full) +
    '"><div class="caption"><div class="kicker">' +
    esc(o.album) +
    ' · ' +
    esc(o.date) +
    '</div><h2 id="dTitle">' +
    esc(o.title) +
    '</h2><p class="by">' +
    esc(o.author) +
    '</p><a href="/gallery/photos/">Full album</a>' +
    nav(o) +
    '</div></div>'
}
let start
sheet.addEventListener(
  'touchstart',
  e => {
    start = selected?.type === 'photos' && e.touches.length === 1 ? e.touches[0] : null
  },
  { passive: true }
)
sheet.addEventListener('touchend', e => {
  if (!start) return
  const dx = e.changedTouches[0].clientX - start.clientX,
    dy = e.changedTouches[0].clientY - start.clientY
  if (Math.abs(dx) > 50 && Math.abs(dx) > 1.4 * Math.abs(dy)) step(dx < 0 ? 1 : -1)
  start = null
})
function letter(o) {
  let body = o.body
    .split(/\n{2,}/g)
    .map(p =>
      p.startsWith('## ')
        ? '<h3>' + esc(p.substring(3)) + '</h3>'
        : '<p>' + esc(p.replace(/^#{1,4} /gm, '').replace(/^- /gm, '• ')) + '</p>'
    )
    .join('')
  sheet.innerHTML =
    '<img class="letterhead" src="' +
    o.art +
    '" alt=""><div class="kicker">' +
    (o.date || 'Reading list') +
    '</div><h2 id="dTitle">' +
    esc(o.title) +
    '</h2><p class="by">' +
    esc(o.author) +
    (o.progress ? ' · ' + o.progress + '% read' : '') +
    '</p><article class="essay">' +
    body +
    '</article><div class="buttons">' +
    direct(o.link, o.progress ? 'Browse essays' : 'Read in Writing') +
    (o.id === 'e30' ? '<button class="textbtn" data-open="b40">Open Zero to One</button>' : '') +
    '</div>' +
    nav(o)
}
function undock() {
  if (sheet.contains(media)) $('#dock').appendChild(media)
  media.controls = false
}
function open(id, auto = true) {
  if (id === 'turntable') id = track.id
  if (id === 'tv') id = track.type === 'reels' ? track.id : 'v0'
  const o = find(id)
  if (!o) return
  hidden('#tip', true)
  undock()
  selected = o
  modal.className = o.type === 'letters' ? 'letter' : o.type === 'photos' ? 'photo' : ''
  if (o.type === 'books') book(o)
  else if (o.type === 'letters') letter(o)
  else if (o.type === 'photos') photo(o)
  else {
    if (o !== track) {
      track = o
      loadTrack()
    }
    player()
    if (auto && !track.soundcloud && media.paused) play()
  }
  sheet.scrollTop = 0
  if (!modal.open) modal.showModal()
  $('#close').focus({ preventScroll: true })
  shelf?.active(false)
}
function close() {
  modal.close()
}
modal.addEventListener('close', () => {
  undock()
  selected = null
  sheet.innerHTML = ''
  if (view === 'index' && notesOnly) gallery()
  shelf?.active(view === 'shelf')
})
$('#close').onclick = close
modal.addEventListener('click', e => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      close()
  }
})
sheet.addEventListener('click', e => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.dataset.step) step(+b.dataset.step)
  if (b.dataset.year) {
    bucket = b.dataset.year
    drawQueue()
    return
  }
  if (b.dataset.open && b.dataset.open !== selected?.id) open(b.dataset.open)
  if (b.matches('.toggle')) toggle()
  if (b.matches('.back')) next(-1)
  if (b.matches('.forward')) next(1)
})
function mini() {
  $('.track b').textContent = track.title
  $('.track span').textContent = track.type === 'music' ? track.author : track.album
  $('.miniDisc span').style.backgroundImage = 'url("' + track.art + '")'
  $('#now').setAttribute('aria-label', 'Open ' + track.title)
  const playing = !media.paused && !media.ended
  document.body.classList.toggle('playing', playing)
  $$('.toggle').forEach(b => {
    b.innerHTML = icon(playing ? 'pause' : 'play')
    b.setAttribute('aria-label', playing ? 'Pause' : 'Play')
  })
  shelf?.updateMedia()
}
function time(secs) {
  return Math.floor(secs / 60) + ':' + String(Math.floor(secs % 60)).padStart(2, '0')
}
function progress() {
  if (!$('#scrub')) return
  const t = media.currentTime,
    d = media.duration
  $('#time').textContent = time(t || 0)
  $('#duration').textContent = isFinite(d) ? time(d) : '–:––'
  $('#scrub').value = d ? (t / d) * 1000 : 0
}
function loadTrack() {
  failed = false
  media.pause()
  media.removeAttribute('poster')
  if (track.soundcloud) media.removeAttribute('src')
  else media.src = track.src
  media.preload = 'metadata'
  if (track.type === 'reels') media.poster = track.art
  media.load()
  mini()
  footer()
}
function error() {
  failed = true
  const msg = track.original
    ? 'This track couldn’t load. Try the piano roll.'
    : track.type === 'music'
      ? 'This preview couldn’t load. Open the track on Spotify.'
      : 'This video couldn’t play in this browser.'
  if ($('#error')) $('#error').textContent = msg
  else if (!modal.open) toast(msg)
  mini()
}
function play() {
  if (track.soundcloud) {
    if (!modal.open) open(track.id)
    return
  }
  if (!media.src || failed) loadTrack()
  if ($('#error')) $('#error').textContent = ''
  const active = track
  media.play().catch(e => {
    if (e.name !== 'AbortError' && track === active) error()
  })
}
function toggle() {
  if (media.paused) play()
  else media.pause()
}
function playlist() {
  if (track.type === 'reels') return list('reels')
  if (bucket === 'all') return records
  if (bucket === 'originals') return originals
  return records.filter(o => !o.original && String(o.year) === bucket)
}
function next(dir) {
  const items = playlist()
  const index = items.indexOf(track)
  const it =
    items[
      index < 0 ? (dir > 0 ? 0 : items.length - 1) : (index + dir + items.length) % items.length
    ]
  if (it.soundcloud || selected?.type === 'music' || selected?.type === 'reels') open(it.id)
  else {
    track = it
    loadTrack()
    play()
  }
}
function drawQueue() {
  const items = playlist()
  const queue = $('.queue')
  queue.innerHTML = items
    .map(
      o =>
        '<button data-open="' +
        o.id +
        '" class="' +
        (o === track ? 'chosen' : '') +
        '"><img alt="" loading="lazy" src="' +
        esc(o.art) +
        '"><span><b>' +
        esc(o.title) +
        '</b><small>' +
        esc(o.type === 'reels' ? o.album : o.author + ' · ' + o.year) +
        '</small></span></button>'
    )
    .join('')
  queue.scrollTop = Math.max(0, items.indexOf(track) * 48 - 48)
  $$('.years button').forEach(b => b.setAttribute('aria-pressed', b.dataset.year === bucket))
}
const filters = [
  ['all', 'All'],
  ['originals', 'Originals'],
  ['2026', '2026'],
  ['2025', '2025'],
  ['2024', '2024'],
]
function yearButtons() {
  return (
    '<div class="years" role="group" aria-label="Filter records">' +
    filters
      .map(([key, label]) => '<button data-year="' + key + '">' + label + '</button>')
      .join('') +
    '</div>'
  )
}
// Let SoundCloud serve the full recording. Only load the widget when a visitor
// chooses a composition. Replacing the detail panel also stops the widget.
function soundcloudPlayer() {
  const src = new URL('https://w.soundcloud.com/player/')
  src.search = new URLSearchParams({
    url: 'https://api.soundcloud.com/tracks/' + track.soundcloud,
    color: '#a34b2d',
    auto_play: 'true',
    show_artwork: 'false',
    show_comments: 'false',
    show_teaser: 'false',
    show_user: 'false',
    hide_related: 'true',
  })
  return (
    '<iframe class="soundcloud" title="Play ' +
    esc(track.title) +
    ' on SoundCloud" allow="autoplay; encrypted-media" src="' +
    esc(src.href) +
    '"></iframe>'
  )
}
function player() {
  const tv = track.type === 'reels'
  if (!tv && !playlist().includes(track)) bucket = 'all'
  const art =
    '<div class="deck"><div class="vinyl"><span style="background-image:url(&quot;' +
    esc(track.art) +
    '&quot;)"></span></div><div class="arm"></div><div class="lamp"></div></div>'
  const tabs =
    '<div class="switcher"><button class="' +
    (!tv ? 'current' : '') +
    '" data-open="' +
    (!tv ? track.id : firstTrack.id) +
    '">Music</button><button class="' +
    (tv ? 'current' : '') +
    '" data-open="' +
    (tv ? track.id : 'v0') +
    '">Films</button></div>'
  const label = tv
    ? 'Video disc'
    : (track.original ? 'Original' : 'Spotify preview') + ' · ' + track.year
  const controls = track.soundcloud
    ? soundcloudPlayer()
    : '<input type="range" class="scrub" id="scrub" aria-label="Playback position" min="0" max="1000" value="0"><div class="digits"><span id="time">0:00</span><span id="duration">–:––</span></div><div class="transport"><button aria-label="Previous" class="back">' +
      icon('prev') +
      '</button><button class="toggle" aria-label="Play"></button><button aria-label="Next" class="forward">' +
      icon('next') +
      '</button></div><p id="error" role="status"></p>'
  const link = tv
    ? shelf
      ? '<button class="textbtn" id="watchShelf">Watch on shelf</button>'
      : ''
    : direct(
        track.url,
        track.soundcloud
          ? 'Open in SoundCloud'
          : track.original
            ? 'Watch the piano roll'
            : 'Open in Spotify'
      )
  sheet.innerHTML =
    '<div class="player"><div class="portrait ' +
    (tv ? 'tv' : '') +
    '">' +
    (tv ? '<div class="screen"></div>' : art) +
    '</div><div class="copy">' +
    tabs +
    '<div class="kicker">' +
    label +
    '</div><h2 id="dTitle">' +
    esc(track.title) +
    '</h2><p class="by">' +
    esc(tv ? track.album : track.author) +
    '</p>' +
    controls +
    '<div class="buttons">' +
    link +
    '</div>' +
    (tv ? '' : yearButtons()) +
    '<div class="queue"></div></div></div>'
  if (tv) {
    $('.screen').appendChild(media)
    media.controls = true
  }
  if ($('#watchShelf'))
    $('#watchShelf').onclick = () => {
      close()
      if (view !== 'shelf') indexMode(false)
      if (media.paused) play()
    }
  drawQueue()
  if ($('#scrub'))
    $('#scrub').oninput = e => {
      if (isFinite(media.duration)) media.currentTime = (media.duration * e.target.value) / 1000
    }
  mini()
  progress()
  if (failed) error()
}
$('#now').onclick = () => open(track.id, false)
$('#mini .back').onclick = () => next(-1)
$('#mini .forward').onclick = () => next(1)
$('#mini .toggle').onclick = toggle
for (let e of ['playing', 'pause', 'ended', 'loadeddata', 'seeked', 'emptied'])
  media.addEventListener(e, mini)
for (let e of ['timeupdate', 'durationchange']) media.addEventListener(e, progress)
media.addEventListener('error', () => {
  if (media.src) error()
})
mini()
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (e.target.matches('textarea,input,video')) {
    if (e.key === 'Escape' && e.target === input) indexMode(false)
    return
  }
  if (e.key === '/' && !modal.open) {
    e.preventDefault()
    indexMode(true, true)
  } else if (e.key === 'Escape' && !modal.open && view === 'index') indexMode(false)
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    let dir = e.key === 'ArrowRight' ? 1 : -1
    if (modal.open) {
      e.preventDefault()
      step(dir)
    } else if (pageCount > 1 && view === 'shelf' && e.target !== $('#viewport')) changePage(dir)
  } else if (e.key === ' ' && e.target === document.body) {
    e.preventDefault()
    toggle()
  }
})
try {
  shelf = createShelf($('#viewport'), {
    find,
    list,
    now: () => track,
    media,
    open,
    tip,
    pages,
    ready: () => hidden('#opening', true),
  })
} catch (err) {
  console.error(err)
  indexMode(true)
}
if (!shelf) hidden('#opening', true)
