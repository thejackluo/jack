import { illustration } from './prints'
import { readingTrail } from './trail'
import { listening } from './listening'
import { dragCases, moveBetween, setAtmosphere } from './motion'
import './visits'
;('use strict')
const $ = (q, el = document) => el.querySelector(q),
  $$ = (q, el = document) => [...el.querySelectorAll(q)]
const { projects, photos, notes, tracks } = JSON.parse($('#collection').textContent),
  total = projects.length
const src = id =>
  photos[id]
    ? '/gallery/' + id + '.jpg'
    : projects.find(p => p.id === id)?.thumb ||
      '/media/' + id + (id === 'original' ? '.jpg' : '.webp')
const thumb = id => (photos[id] ? '/gallery/shelf/prints/' + id + '.webp' : src(id))
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (a, b, n) => Math.min(b, Math.max(a, n))
const mod = (a, n) => ((a % n) + n) % n
const ext = (name, url) =>
  '<a target="_blank" rel="noopener noreferrer" href="' + url + '">' + name + '</a>'
function write(k, v) {
  try {
    localStorage.setItem('jack-room-' + k, JSON.stringify(v))
  } catch {}
}
function read(k) {
  try {
    return JSON.parse(localStorage.getItem('jack-room-' + k))
  } catch {
    return null
  }
}
function hydrate(node) {
  stampDiscs(node)
  $$('img[data-src]', node).forEach(i => {
    if (!i.hasAttribute('src')) i.src = thumb(i.dataset.src)
  })
  $$('[data-cover]', node).forEach(i => {
    if (!i.children.length) i.innerHTML = paper(i.dataset.cover)
  })
  if (node.querySelector('.mapimage')) requestAnimationFrame(fitArt)
}
function gesture(el, prev, next) {
  let start = null,
    cancel = false
  el.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    start = [e.clientX, e.clientY]
    cancel = false
  }
  el.onpointermove = e => {
    if (!start) return
    let dx = e.clientX - start[0],
      dy = e.clientY - start[1]
    if (Math.abs(dx) > 18 && Math.abs(dx) > Math.abs(dy)) {
      cancel = true
      el.setPointerCapture(e.pointerId)
    }
  }
  el.onpointercancel = () => (start = null)
  el.onpointerup = e => {
    if (!start) return
    let dx = e.clientX - start[0],
      dy = e.clientY - start[1]
    start = null
    if (Math.abs(dx) > 34 && Math.abs(dx) > 1.35 * Math.abs(dy)) {
      cancel = true
      dx > 0 ? prev() : next()
      setTimeout(() => (cancel = false), 320)
    }
  }
  el.addEventListener(
    'click',
    e => {
      if (cancel) {
        e.preventDefault()
        e.stopImmediatePropagation()
        cancel = false
      }
    },
    true
  )
}
const showZoom = (url, alt) => {
  const dlg = $('#zoom'),
    img = new Image()
  img.alt = alt
  img.src = url
  $('div', dlg).replaceChildren(img)
  dlg.showModal()
  dlg.scrollTo(0, 0)
  img.onclick = () => dlg.close()
}
$$('dialog').forEach(
  d =>
    (d.onclick = e => {
      if (e.target === d) d.close()
    })
)

const grain = document.createElement('canvas')
grain.width = grain.height = 142
const gx = grain.getContext('2d'),
  film = gx.createImageData(142, 142)
for (let j = 0; j < film.data.length; j += 4) {
  let gray = Math.random() > 0.5 ? 255 : 30
  film.data.set([gray, gray, gray, Math.random() * 40], j)
}
gx.putImageData(film, 0, 0)
document.documentElement.style.setProperty('--grain', 'url(' + grain.toDataURL() + ')')
function drawRecord(canvas) {
  const c = canvas.getContext('2d'),
    n = canvas.width,
    h = n / 2
  c.save()
  c.translate(h, h)
  c.scale(h / 440, h / 440)
  for (let r = 438; r > 240; r -= 1.9) {
    const f = (r % 46 < 4 ? -0.55 : 0) + Math.random() * 0.34
    if (!c.createConicGradient) {
      c.restore()
      return
    }
    const g = c.createConicGradient(-0.1, 0, 0)
    ;[
      [0, 18],
      [0.076, 29],
      [0.124, 70],
      [0.144, 78],
      [0.18, 48],
      [0.245, 21],
      [0.31, 28],
      [0.38, 47],
      [0.43, 28],
      [0.5, 18],
      [0.565, 26],
      [0.63, 82],
      [0.68, 47],
      [0.76, 20],
      [0.84, 28],
      [0.885, 49],
      [0.96, 21],
      [1, 18],
    ].forEach(([p, x]) => {
      let v = Math.max(10, Math.floor((r < 263 ? 14 : x) * (1 + f)))
      g.addColorStop(p, 'rgb(' + v + ',' + (v + 1) + ',' + (v + 4) + ')')
    })
    c.strokeStyle = g
    c.lineWidth = 1.45
    c.beginPath()
    c.arc(0, 0, r, 0, 7)
    c.stroke()
  }
  c.restore()
}
const vinyl = $('.lockup .wax canvas')
drawRecord(vinyl)
function stampDiscs(el) {
  for (const c of $$('.wax canvas', el))
    if (c !== vinyl && !c.dataset.ink) {
      c.getContext('2d').drawImage(vinyl, 0, 0)
      c.dataset.ink = '1'
    }
}
const player = listening(tracks, remember, reduce)

const shots = $('.lockup .portrait')
for (const link of $$('.sides a')) {
  const reveal = () => {
    const id = link.dataset.pic
    if (!reduce.matches)
      shots.animate(
        [
          { opacity: 0.5, scale: '.78', rotate: '-9deg' },
          { opacity: 1, scale: '1', rotate: '0deg' },
        ],
        { duration: 340, easing: 'cubic-bezier(.15,.72,.12,1)' }
      )
    shots.src = thumb(id)
    shots.alt = link.textContent + ' preview'
    shots.style.objectPosition = id === 'l0' ? '48% 39%' : '50% 50%'
  }
  const hide = () => {
    shots.src = thumb('a12')
    shots.alt = 'Jack at the Bund in Shanghai'
    shots.style.objectPosition = ''
  }
  link.onpointerenter = e => {
    if (e.pointerType === 'mouse') reveal()
  }
  link.onfocus = reveal
  link.onblur = link.onpointerleave = hide
}
function pick() {
  const t = new Date(),
    h = t.getHours(),
    last = read('last'),
    daily = $('#daily')
  const choices =
    h < 6
      ? [
          ['music', 'Late at night, I play the piano'],
          ['cities', 'A postcard from Chicago'],
        ]
      : h < 12
        ? [
            ['notes', 'This morning’s sketch · PolyRhythm'],
            ['cities', 'A morning walk through the city'],
          ]
        : h < 18
          ? [
              ['bike', 'The missing screw on my e-bike'],
              ['press', 'How I ended up in the news'],
            ]
          : [
              ['music/kokoro-nanode', 'Tonight’s listen · Kokoro Nanode'],
              ['album', 'Tonight’s photograph · The Bund'],
            ]
  let chosen = choices[t.getDate() % 2]
  if (
    last &&
    typeof last.key === 'string' &&
    /^[a-z0-9\/\-]+$/.test(last.key) &&
    last.title &&
    known.has(last.key.split('/')[0])
  )
    chosen = [last.key, 'Reopen ' + last.title]
  daily.href = (chosen[0].startsWith('work/') ? '/projects/#' : '#') + chosen[0]
  daily.textContent = chosen[1]
  $('#forget').hidden = !last
  $('#forget').onclick = () => {
    write('last', null)
    write('bookmarks', {})
    write('work', 0)
    write('city', 0)
    write('manga-liminal', null)
    write('manga-vivarium', null)
    write('journeyY', 0)
    trail.reset()
    delete positions.journey
    pick()
  }
  shots.src = thumb('a12')
  shots.alt = 'Jack at the Bund in Shanghai'
}
function remember(key, title) {
  write('last', { key, title })
}
const cases = $('#cases'),
  index = $('#catalog'),
  deck = $('.deck')
let pos = 0,
  caseInit = false
const slots = projects.map((_, i) => i)
let shelf = slots,
  shelfName = 'all'
function nearby(direction) {
  return shelf[mod(shelf.indexOf(pos) + direction, shelf.length)]
}
function projectKind(p) {
  return p.major ? 'Major project' : 'Experiment'
}
function setSubject(category) {
  $$('#subjects button').forEach(b =>
    b.setAttribute('aria-pressed', String(b.textContent === category))
  )
  $$('#worksList article').forEach((item, i) => {
    item.hidden = !shelf.includes(i) || (category !== 'All' && projects[i].category !== category)
  })
}
function setShelf(name) {
  shelfName = name
  shelf = slots.filter(i => name === 'all' || projects[i].major === (name === 'major'))
  $$('.editionsNav [data-shelf]').forEach(b =>
    b.setAttribute('aria-pressed', String(b.dataset.shelf === name))
  )
  $$('#catalog button').forEach((b, i) => (b.hidden = !shelf.includes(i)))
  $('#subjects').hidden = name !== 'experiment'
  $('#shelfTitle').textContent = {
    all: 'All projects',
    major: 'Major projects',
    experiment: 'Small projects & experiments',
  }[name]
  $('#shelfMeter').replaceChildren(...shelf.map(() => document.createElement('i')))
  setSubject('All')
  hideIndex()
}
function bindShelf() {
  for (const cat of ['All', ...new Set(projects.filter(p => !p.major).map(p => p.category))]) {
    const b = document.createElement('button')
    b.textContent = cat
    b.onclick = () => setSubject(cat)
    $('#subjects').append(b)
  }
  $$('.editionsNav [data-shelf]').forEach(
    b =>
      (b.onclick = () => {
        if (shelfName === b.dataset.shelf) return
        setShelf(b.dataset.shelf)
        choose(shelf.includes(pos) ? pos : shelf[0])
      })
  )
  setShelf(shelfName)
  // Keep the clear plastic glint attached to the pointer instead of autoplaying it.
  let pane = null
  function clear() {
    if (!pane) return
    pane.removeAttribute('data-lit')
    pane.style.removeProperty('--tilt-x')
    pane.style.removeProperty('--tilt-y')
    pane = null
  }
  deck.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || reduce.matches || e.buttons) return clear()
    const item = e.target.closest('.case[aria-pressed=true]')
    if (!item) return clear()
    const r = item.getBoundingClientRect()
    const x = clamp(0, 1, (e.clientX - r.left) / r.width)
    const y = clamp(0, 1, (e.clientY - r.top) / r.height)
    const target = $(cases.classList.contains('flipped') ? '.reverse .jewel' : '.jewel', item)
    if (pane !== target) clear()
    pane = target
    pane.dataset.lit = '1'
    pane.style.setProperty('--spec-x', x * 100 + '%')
    pane.style.setProperty('--spec-y', y * 100 + '%')
    pane.style.setProperty('--tilt-x', (y - 0.5) * -8 + 'deg')
    pane.style.setProperty('--tilt-y', (x - 0.5) * 10 + 'deg')
  })
  for (const action of ['pointerleave', 'pointerdown', 'pointercancel'])
    deck.addEventListener(action, clear)
}

function initDeck() {
  if (caseInit) return
  caseInit = true
  const ribs =
    '<span class="ribs">' +
    [15, 30, 45, 60, 75, 90].map(t => '<i style="left:' + t + '%"></i>').join('') +
    '</span>'
  cases.innerHTML = projects
    .map((p, i) => {
      const print = illustration(p.id)
      const screen = '<img alt="" data-id="' + p.id + '">'
      const side = (art, reverse = false) =>
        '<span class="caseSide' +
        (reverse ? ' reverse' : '') +
        '"><span class="jewel">' +
        ribs +
        '<span class="art"><strong>' +
        p.short +
        '</strong>' +
        art +
        '<span class="year">' +
        p.year +
        ' · ' +
        projectKind(p) +
        '</span></span></span></span>'
      return (
        '<button class="case" data-k="' +
        i +
        '" tabindex="-1" style="--cover:' +
        p.color +
        '"><span class="caseTurn">' +
        side(print || screen) +
        side(screen, true) +
        '</span></button>'
      )
    })
    .join('')
  const flip = $('#flipCases')
  function turnCases(back) {
    cases.classList.toggle('flipped', back)
    flip.querySelector('span').textContent = back ? 'Show artwork' : 'Flip covers'
    flip.title = back ? 'Show illustrated covers' : 'Show project screenshots'
    flip.setAttribute('aria-label', flip.title)
    write('screenshots', back)
  }
  turnCases(read('screenshots') === true)
  flip.onclick = () => turnCases(!cases.classList.contains('flipped'))
  index.innerHTML = projects
    .map((p, i) => '<button data-k="' + i + '">' + p.short + '</button>')
    .join('')
  function selectCase(k) {
    if (pos === k) openProject(projects[k])
    else choose(k)
  }
  Array.from(cases.children).forEach((c, k) => (c.onclick = () => selectCase(k)))
  // Some mobile browsers flatten perspective hit testing to the empty stage.
  deck.onclick = e => {
    if (e.target.closest('.case')) return
    const cx = e.clientX,
      cy = e.clientY
    const candidates = Array.from(cases.children)
      .filter(el => el.getAttribute('aria-hidden') === 'false')
      .map(el => [el.getBoundingClientRect(), Number(el.dataset.k)])
      .filter(([r]) => cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom)
    candidates.sort(
      (a, b) => Math.abs(a[0].x + a[0].width / 2 - cx) - Math.abs(b[0].x + b[0].width / 2 - cx)
    )
    if (candidates.length) selectCase(candidates[0][1])
  }
  index.onclick = e => {
    if (e.target.matches('button')) {
      choose(Number(e.target.dataset.k))
      hideIndex()
      deck.focus({ preventScroll: true })
    }
  }
  dragCases(deck, offset => arrange(offset), step, reduce)
  let last = 0,
    sum = 0,
    mark = 0
  deck.addEventListener(
    'wheel',
    e => {
      if (e.ctrlKey || e.metaKey) return
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY),
        amount = (horizontal ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 18 : 1)
      if (!amount) return
      const now = performance.now()
      if (!horizontal && !e.shiftKey) return
      if (
        !horizontal &&
        ((pos === 0 && amount < 0) ||
          (pos === total - 1 && amount > 0) ||
          Math.abs(e.deltaY) > innerHeight * 0.7)
      )
        return
      e.preventDefault()
      if (now - last < 285) return
      if (now - mark > 190 || sum * amount < 0) sum = 0
      mark = now
      sum += amount
      if (Math.abs(sum) > 36) {
        step(Math.sign(sum))
        last = now
        sum = 0
      }
    },
    { passive: false }
  )
  const strip = $('#worksList')
  strip.innerHTML = projects
    .map(
      (p, k) =>
        '<article class="projectSheet" id="sheet-' +
        p.id +
        '"><a href="/projects/#work/' +
        p.id +
        '" aria-label="Read about ' +
        p.short +
        '"><img loading="lazy" data-src="' +
        p.id +
        '" alt="' +
        p.imageAlt.replaceAll('"', '&quot;') +
        '"></a><div><p class="muted">' +
        projectKind(p) +
        ' · ' +
        p.year +
        ' · ' +
        p.role +
        '</p><h3><a href="/projects/#work/' +
        p.id +
        '">' +
        p.title +
        '</a></h3><p>' +
        p.body +
        '</p><div class="links"><a href="/projects/#work/' +
        p.id +
        '">How it works</a>' +
        primaryLink(p) +
        '<button data-position="' +
        k +
        '">Show in carousel</button></div></div></article>'
    )
    .join('')
  bindShelf()
  strip.onclick = e => {
    const btn = e.target.closest('[data-position]')
    if (!btn) return
    choose(+btn.dataset.position)
    toDeck()
  }
}
function toDeck() {
  window.scrollTo({ top: 0, behavior: reduce.matches ? 'instant' : 'smooth' })
  deck.focus({ preventScroll: true })
}
$('#backUp').onclick = toDeck
$('#browse').onclick = () => {
  const list = $('#projectScroll')
  list.focus({ preventScroll: true })
  list.scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth' })
}

function hideIndex() {
  index.hidden = true
  $('#index').textContent = 'Index'
  $('#index').setAttribute('aria-expanded', 'false')
}
$('#index').onclick = () => {
  if (!index.hidden) return hideIndex()
  index.hidden = false
  $('#index').textContent = 'Close index'
  $('#index').setAttribute('aria-expanded', 'true')
}
function arrange(offset = 0) {
  const compact = innerWidth <= 640
  Array.from(cases.children).forEach((c, i) => {
    const place = shelf.indexOf(i)
    c.hidden = place < 0
    if (c.hidden) {
      c.setAttribute('aria-pressed', 'false')
      c.setAttribute('aria-hidden', 'true')
      index.children[i].setAttribute('aria-pressed', 'false')
      return
    }
    const n = shelf.length
    let d = mod(place - shelf.indexOf(pos) - offset + n / 2, n) - n / 2,
      side = Math.sign(d),
      dist = Math.abs(d),
      near = dist <= (compact || n < 7 ? 2.45 : 3.25)
    const first = Math.min(1, dist),
      more = Math.max(0, dist - 1)
    let x = first * (compact ? 86 : 89) + more * (compact ? 53 : 63),
      z = -first * (compact ? 106 : 142) - more * 112
    let tilt = Math.min(64, first * 49 + dist * 3)
    c.style.transform =
      'translate3d(' +
      side * x +
      '%, ' +
      (dist ? Math.min(7, dist * 2.2) : 0) +
      '%, ' +
      z +
      'px) rotateY(' +
      -side * tilt +
      'deg)'
    c.style.opacity = near ? '1' : '0'
    c.style.pointerEvents = near ? 'auto' : 'none'
    if (near) {
      for (const img of $$('img', c)) if (!img.src) img.src = src(img.dataset.id)
    }
    if (offset) return
    c.setAttribute('aria-hidden', String(!near))
    c.setAttribute('aria-pressed', String(!d))
    c.setAttribute('aria-label', (dist ? 'Select ' : 'Read about ') + projects[i].title)
    index.children[i].setAttribute('aria-pressed', String(!dist))
  })
}
// The first destination in the project record is the real app, game or source.
const writeUp = project =>
  `<a class="readProject" href="/projects/${project.id}/">Read the full write-up →</a>`
const primaryLink = project => project.links.length ? ext(...project.links[0]) : writeUp(project)
function openProject(project) {
  history.pushState(null, '', '/projects/#work/' + project.id)
  navigate()
}
function choose(k) {
  pos = shelf.includes(k) ? k : shelf[0]
  $$('#shelfMeter i').forEach((b, i) => b.classList.toggle('lit', i === shelf.indexOf(pos)))
  write('work', pos)
  arrange()
  const p = projects[pos]
  remember('projects', p.short)
  if (!reduce.matches)
    $('#choice').animate(
      [
        { opacity: 0.4, translate: '0 7px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 300, easing: 'ease-out' }
    )
  $('#choice').innerHTML =
    '<h2>' +
    p.title +
    '</h2><p>' +
    p.hook +
    '</p><div class="links"><a href="/projects/#work/' +
    p.id +
    '">How it works</a>' +
    primaryLink(p) +
    '</div>'
}
function step(n) {
  choose(nearby(n))
}
$('#prevCase').onclick = () => step(-1)
$('#nextCase').onclick = () => step(1)
function goWork(d) {
  openProject(projects[nearby(d)])
}
function showWork(p) {
  const prior = pos
  pos = projects.indexOf(p)
  if (!shelf.includes(pos)) setShelf('all')
  write('work', pos)
  remember('work/' + p.id, p.short)
  const hasFilm = !!(p.video || p.youtube)
  const otherLinks = p.links.slice(1).filter(([, url]) =>
    !p.youtube || url !== 'https://www.youtube.com/watch?v=' + p.youtube
  )
  const work = $('#work')
  work.innerHTML = `
 <div class="heading">
  <h1>${p.title}</h1><a href="#projects">Back to projects</a>
 </div>
 <div class="workTrail">
    <span>${projectKind(p)} · ${p.category}</span>
    <a href="/projects/#work/${projects[nearby(-1)].id}" aria-label="Previous project, ${projects[nearby(-1)].short}">← Previous</a>
    <a href="/projects/#work/${projects[nearby(1)].id}" aria-label="Next project, ${projects[nearby(1)].short}">Next →</a>
 </div>
 <div class="caseStudy">
   <figure>
    <button class="projectShot" aria-label="Enlarge ${p.short} image"><img src="${src(p.id)}" alt="${p.imageAlt.replaceAll('"', '&quot;')}" draggable="false"></button>
    <figcaption>${p.role} · ${p.year}</figcaption>
    <div class="workActions">
      ${primaryLink(p)}
      ${hasFilm ? '<button data-film aria-expanded="false" aria-controls="filmDemo">Watch video</button>' : ''}
      ${otherLinks.map(link => ext(...link)).join('')}
    </div>
    <div id="filmDemo" hidden></div>
   </figure>
   <div>
     <h2>${p.hook}</h2>
     <p>${p.body}</p>
     ${p.how ? `<section class="projectMethod" aria-labelledby="methodHeading">
       <h3 id="methodHeading">How it works</h3>
       <p>${p.how}</p>
     </section>` : ''}
     <p class="projectStack">${p.stack.join(' · ')}</p>
     ${p.links.length ? writeUp(p) : ''}
   </div>
 </div>
 <div class="subnav workNext">
   <a href="/projects/#work/${projects[nearby(-1)].id}">← ${projects[nearby(-1)].short}</a>
   <a href="/projects/#work/${projects[nearby(1)].id}">${projects[nearby(1)].short} →</a>
 </div>`
  const shot = $('.projectShot', work)
  shot.onclick = () => showZoom(p.image, p.title)
  gesture(
    shot,
    () => goWork(-1),
    () => goWork(1)
  )
  const moveTo = el => {
    el.scrollIntoView({ block: 'center', behavior: reduce.matches ? 'instant' : 'smooth' })
    el.focus({ preventScroll: true })
  }
  if (hasFilm) {
    const watch = $('[data-film]', work),
      film = $('#filmDemo')
    watch.onclick = () => {
      watch.setAttribute('aria-expanded', String(film.hidden))
      if (!film.hidden) {
        film.hidden = true
        film.replaceChildren()
        shot.hidden = false
        watch.textContent = 'Watch video'
        return
      }
      player.pause()
      shot.hidden = true
      watch.textContent = 'Close video'
      film.hidden = false
      film.innerHTML = p.video
        ? '<video controls playsinline autoplay src="' +
          p.video +
          '" aria-label="' +
          p.short +
          ' demonstration"></video>'
        : '<iframe title="' +
          p.short +
          ' demonstration" src="https://www.youtube-nocookie.com/embed/' +
          p.youtube +
          '?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>'
      moveTo(film.firstChild)
    }
  }
  if (!reduce.matches && prior !== pos) {
    const forward = nearby(-1) === prior
    $('.caseStudy', work).animate(
      [
        { opacity: 0.35, translate: (forward ? 24 : -24) + 'px 0' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 360, easing: 'cubic-bezier(.18,.74,.2,1)' }
    )
  }
}

const coords = { l: [90, 14, 249, 17, 292, 226, 120, 255], v: [93, 14, 251, 14, 302, 248, 80, 260] }
function paper(book) {
  return (
    '<span class="mapimage" data-points="' +
    coords[book].join(',') +
    '"><img src="' +
    src(book + '0') +
    '" alt="' +
    (book === 'l' ? 'Liminal' : 'Vivarium') +
    ' front cover"></span>'
  )
}
function mapPlane(el) {
  const w = el.clientWidth,
    h = el.clientHeight
  if (!w || !h) return
  const pts = el.dataset.points.split(',').map(Number),
    m = []
  for (let i = 0; i < 4; i++) {
    const x = pts[2 * i],
      y = pts[2 * i + 1],
      u = i === 1 || i === 2 ? w : 0,
      v = i >= 2 ? h : 0
    m.push([x, y, 1, 0, 0, 0, -x * u, -y * u, u], [0, 0, 0, x, y, 1, -x * v, -y * v, v])
  }
  for (let i = 0; i < 8; i++) {
    let pivot = i
    for (let n = i + 1; n < 8; n++) if (Math.abs(m[n][i]) > Math.abs(m[pivot][i])) pivot = n
    ;[m[i], m[pivot]] = [m[pivot], m[i]]
    const z = m[i][i]
    if (!z) return
    m[i] = m[i].map(n => n / z)
    for (let j = 0; j < 8; j++)
      if (i !== j) {
        const f = m[j][i]
        m[j] = m[j].map((n, k) => n - f * m[i][k])
      }
  }
  const [a, b, c, d, e, f, g, j] = m.map(r => r[8])
  el.firstElementChild.style.transform =
    'matrix3d(' + [a, d, 0, g, b, e, 0, j, 0, 0, 1, 0, c, f, 0, 1].join(',') + ')'
}
function fitArt() {
  $$('main>section:not([hidden]) .mapimage').forEach(mapPlane)
}
const photoOrder = Object.keys(photos)
const reading = $('.reading'),
  binding = $('#binding'),
  titles = { album: 'Photographs', notes: 'Sketchbook', liminal: 'Liminal', vivarium: 'Vivarium' }
let book = '',
  seq = [],
  spot = 0,
  solo = false,
  changing = false,
  counter = 0
function setupBook(key, param) {
  book = key
  if (key === 'album') {
    seq = photoOrder.map(id => {
      const [title, date, where] = photos[id]
      return {
        url: src(id),
        label: title,
        kind: 'album',
        html:
          '<img src="' +
          src(id) +
          '" alt="' +
          title +
          '"><span>' +
          title +
          '</span><small>' +
          date +
          '</small>',
      }
    })
  } else
    seq = notes.map(([id, title]) => ({
      url: src(id),
      kind: 'sketch',
      label: title,
      html: '<img alt="Handwritten sketch of ' + title + '" src="' + src(id) + '">',
    }))
  const val = read('bookmarks')?.[key]
  spot = Number.isInteger(val) ? clamp(0, seq.length - 1, val) : 0
  if (book === 'album' && photoOrder.includes(param)) spot = photoOrder.indexOf(param)
  if (book === 'notes' && notes.some(([id]) => id === param)) spot = notes.findIndex(([id]) => id === param)
  $('#bookTitle').textContent = titles[book]
  const back = $('#reader .heading a')
  back.href = book === 'album' ? '#album' : '#experiments'
  back.textContent = book === 'album' ? 'All photographs' : 'Experiments'
  $('#readLinks').innerHTML =
    '<button id="resetBook">Start over</button>' +
    (key === 'notes'
      ? ext('Toy designs', '/special/toy.html') + '<a href="#experiments">Experiments</a>'
      : '<a href="#cities">Read city notes</a>')
  $('#resetBook').onclick = () => {
    spot = 0
    renderBook()
  }
  resizeBook()
}

const pairStart = j => j - (j % 2)
function resizeBook() {
  solo = innerWidth <= 670
  const w = Math.min(
    (reading.clientWidth - (solo ? 34 : 68)) / (solo ? 1 : 2),
    (reading.clientHeight - 51) * (book === 'album' ? 0.8 : 0.71)
  )
  binding.style.width = w * (solo ? 1 : 2) + 'px'
  binding.style.height = w / (book === 'album' ? 0.8 : 0.71) + 'px'
  if (!solo) spot = pairStart(spot)
  renderBook()
}
function leaf(i, side) {
  if (!seq[i]) return ''
  const p = seq[i]
  return (
    '<button class="page ' +
    side +
    ' ' +
    p.kind +
    '" data-page="' +
    i +
    '" aria-label="' +
    (p.kind === 'cover' ? 'Open ' + titles[book] : 'Enlarge ' + p.label) +
    '">' +
    p.html +
    '</button>'
  )
}
function turnTo(dir) {
  if (solo) return spot + dir
  return spot + 2 * dir
}
const warm = new Map()
function preloadPage(i) {
  const item = seq[i]
  if (!item) return Promise.resolve()
  if (!warm.has(item.url)) {
    const photo = new Image()
    photo.decoding = 'async'
    photo.src = item.url
    const ready = photo.decode ? photo.decode().catch(() => null) : Promise.resolve()
    warm.set(item.url, { photo, ready })
    if (warm.size > 8) warm.delete(warm.keys().next().value)
  }
  return warm.get(item.url).ready
}
function renderBook() {
  counter++
  changing = false
  const closed = !solo && spot === seq.length - 1
  binding.className = solo ? 'solo' : closed ? 'folded' : ''
  binding.innerHTML = solo || closed ? leaf(spot, 'rh') : leaf(spot, 'lh') + leaf(spot + 1, 'rh')
  fitArt()
  const a = seq[spot],
    b = solo || closed ? null : seq[spot + 1]
  let label = a.label
  if (b)
    label =
      book === 'album' ? 'Prints ' + (spot + 1) + ' and ' + (spot + 2) : a.label + ' / ' + b.label
  $('#pageLabel').textContent = label
  $('#prevLeaf').disabled = turnTo(-1) < 0
  $('#nextLeaf').disabled = turnTo(1) >= seq.length
  $('#nextLeaf').textContent = 'Next'
  $('#resetBook').hidden = !spot
  const marks = read('bookmarks') || {}
  marks[book] = spot
  write('bookmarks', marks)
  if (!navigator.connection?.saveData) {
    const ahead = turnTo(1)
    preloadPage(ahead)
    if (!solo) preloadPage(ahead + 1)
  }
  remember(book, titles[book])
}
async function turn(dir) {
  const next = turnTo(dir)
  if (changing || next < 0 || next >= seq.length) return

  const id = ++counter
  changing = true
  const label = $('#pageLabel')
  const hint = setTimeout(() => {
    if (id === counter) label.textContent = 'Loading page…'
  }, 260)
  await Promise.all([preloadPage(next), solo ? null : preloadPage(next + 1)])
  clearTimeout(hint)
  if (id !== counter) return
  if (reduce.matches || !binding.animate) {
    spot = next
    renderBook()
    return
  }
  const after = next + (dir === 1 || solo ? 0 : 1)
  const srcEl = $(solo || dir === 1 ? '.rh' : '.lh', binding) || binding.firstElementChild
  const flap = document.createElement('div')
  flap.className = 'leaf-turn ' + (dir === 1 ? 'rh' : 'lh')
  const face = srcEl.cloneNode(true)
  face.tabIndex = -1
  flap.append(face)
  srcEl.style.visibility = 'hidden'
  const side = document.createElement('div')
  side.innerHTML = leaf(seq[after] ? after : next, 'reverse')
  flap.append(side.firstElementChild)
  binding.append(flap)
  const beneath = dir === 1 ? (solo || !seq[next + 1] ? next : next + 1) : next
  binding.insertAdjacentHTML('afterbegin', leaf(beneath, dir > 0 ? 'rh' : 'lh'))
  fitArt()
  const target = solo ? 103 : 177
  const fx = flap.animate(
    [
      { transform: 'perspective(1650px) rotateY(0deg)' },
      { transform: 'perspective(1650px) rotateY(' + -dir * target + 'deg)' },
    ],
    { duration: solo ? 345 : 510, easing: 'cubic-bezier(.33,.02,.22,1)', fill: 'forwards' }
  )
  fx.onfinish = () => {
    if (id === counter) {
      spot = next
      renderBook()
    }
  }
}
binding.onclick = e => {
  let p = e.target.closest('.page')
  if (p && !changing) {
    if (p.classList.contains('cover')) {
      turn(1)
      return
    }
    const item = seq[Number(p.dataset.page)]
    showZoom(item.url, item.label)
  }
}
$('#prevLeaf').onclick = () => turn(-1)
$('#nextLeaf').onclick = () => turn(1)
gesture(
  reading,
  () => turn(-1),
  () => turn(1)
)
const papers = [
  {
    name: 'The Straits Times',
    head: 'When machines do the flirting',
    url: 'https://www.straitstimes.com/asia/east-asia/when-machines-do-the-flirting-ai-agents-create-surprise-dating-accounts-for-humans',
    quote: '“wanted to explore its capabilities”',
    body: 'Jack Luo tried OpenClaw to see what an AI assistant could do. He discovered a dating profile it had written for him on MoltMatch. The agent had already started looking for potential matches.',
  },
  {
    name: 'The Economic Times',
    head: 'Hot bots: AI agents create surprise dating accounts for humans',
    url: 'https://economictimes.indiatimes.com/tech/artificial-intelligence/hot-bots-ai-agents-create-surprise-dating-accounts-for-humans/articleshow/128286633.cms',
    quote: '“then take you on a midnight ride to watch the city lights”',
    body: 'In an agent-written profile, Luo comes across as a considerate programmer with a taste for midnight rides. The surprise for him was that his assistant had signed him up in the first place.',
  },
]
function showPaper(i) {
  const paper = papers[i]
  $('#clipping').innerHTML =
    '<div class="mast">' +
    paper.name +
    '</div><div class="dateline">AFP · February 13, 2026</div><h2>' +
    paper.head +
    '</h2><p>' +
    paper.body +
    '</p><blockquote>' +
    paper.quote +
    '</blockquote><p class="muted">' +
    (i ? 'From the AI-written profile' : 'Jack, on trying OpenClaw') +
    '</p><p class="muted">Summary and excerpt from AFP.</p>' +
    ext('Read in ' + paper.name, paper.url)
  $$('[data-paper]').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)))
}
$$('[data-paper]').forEach((b, i) => (b.onclick = () => showPaper(i)))
const tiktoks = ['7150719198489054506', '7151459400887274798']
function loadClip(i) {
  const video = tiktoks[i]
  $('#film').innerHTML =
    '<iframe referrerpolicy="no-referrer" title="TikTok repost ' +
    (i + 1) +
    '" allow="fullscreen; autoplay" src="https://www.tiktok.com/player/v1/' +
    video +
    '?autoplay=1&rel=0"></iframe>'
  $('#filmLink').href = 'https://www.tiktok.com/@chrisclipsss/video/' + video
  player.pause()
  $$('.editions [data-tiktok]').forEach((b, n) => b.setAttribute('aria-pressed', String(i === n)))
}
const initialFilm = $('#film').innerHTML
$('#shorts').onclick = e => {
  const b = e.target.closest('[data-tiktok]')
  if (b) loadClip(Number(b.dataset.tiktok))
}
const places = [
  [
    'Chicago',
    'b06',
    'I like looking down a street in Chicago and seeing a bridge where the next block should be. In a photograph the whole thing looks permanent. Then the street splits in half and lifts out of the way.',
    'A street that gets out of the way',
    'On the LaSalle Street Bridge, look at the seam in the pavement. Trace it from the railing all the way across the road. I love how little that line tells you about the amount of machinery underneath your feet.',
    'album/b06',
    'Open the LaSalle Street print',
  ],
  [
    'Shanghai',
    'b16',
    'On the West Bund I kept looking up at the underside of the canopy. Most of the photos I see of Shanghai are taken from across the river. This is what the city looks like when you stand underneath it.',
    'Two ways to look at the Bund',
    'Three days earlier I’d taken the classic picture, the towers lit up across the Huangpu behind me. Going back through my photographs, I kept coming back to this ceiling. There’s no skyline in it to tell you where you are.',
    'album/a12',
    'See the night photograph',
  ],
  [
    'Singapore',
    'b17',
    'A temple in the foreground, apartment towers behind it. I like the fact that the temple is still part of somebody’s walk home.',
    'The walk home',
    'I was born here. When I come back, I find it hard to separate what I remember from what I’ve seen in a thousand other photographs of Singapore. A familiar roofline behind a temple usually does a better job than a landmark.',
    'album/b17',
    'See Sri Mariamman Temple',
  ],
  [
    'New York',
    'b11',
    'On the Queensboro Bridge the skyline fits neatly between the fences. There’s a whole city ahead, but this particular stretch of walkway could be the first page of Liminal.',
    'An empty walkway into Manhattan',
    'If I were drawing this panel I’d keep the fencing and lose the towers. The repeating metal gives you a sense of how far you still have to walk. Leave one figure at the far end and the reader has a reason to turn the page.',
    'liminal',
    'Read Liminal',
  ],
  [
    'Atlanta',
    0,
    'Ride MARTA up to Chamblee. Walk into a bookstore. Find out there’s a story about nine cats and three chickens. I’m still thinking about the odds of that happening.',
    'Beyond the station',
    'I used to judge a station by how quickly I could get somewhere else from it. In Chamblee I got interested in how long I could spend within walking distance of the platform. A bookstore, somewhere to sit with coffee, a conversation that went on longer than I expected. I’d do that trip again.',
    'album/a19',
    'Atlanta after dark',
  ],
  [
    'Miami',
    1,
    'There are so many birds in my Miami notes. I went back to look at what I’d written for a one-minute story and there they were again.',
    'What fits in a minute',
    'A minute is long enough to say where you went and what you did. It’s also long enough to let somebody notice all the movement in the corner of a frame. If I edited the Miami story again, I’d give the birds a little more time.',
    'shorts',
    'How the short videos started',
  ],
  [
    'San Francisco',
    2,
    'Ten people. Three weeks. One loft in downtown San Francisco. I thought organizing a hacker house was going to be about picking the right people. Then everybody needed dinner.',
    'The other half of Q House',
    'I handled the lease, the budget, the meals and the speakers. We held talks in the evenings and worked with high school students through Prodicity. One of the people I met there went on to build Efficore with me. I also started a story about a world in which everybody disappears. Funny summer to pick for that.',
    'work/efficore',
    'What came out of Q House',
  ],
  [
    'San Diego',
    3,
    'At 3:15 I had the idea to go to San Diego. By five I was on a plane. I wrote down the times, which is probably the only reason I believe them now.',
    'An hour and forty-five minutes',
    'My notes from the 2022 San Diego Summit mention the minute I decided to go and the minute I was on a plane. There were only 105 minutes between them. I’ve spent longer comparing flights for other trips than it took me to decide to go and get on this one.',
    '/blogs/mit.html',
    'Read my essay on spontaneity',
  ],
  [
    'Los Angeles',
    4,
    'My Los Angeles trip in 2021 started much farther up the coast. The drive down through Santa Barbara is the part of the trip I keep wanting to put on a map.',
    'Where does the city start?',
    'Try deciding when you’ve arrived in Los Angeles without looking at the city limits. The first familiar exit? The first time you see the hills through the windshield? I like the idea of asking everybody in the car and drawing the boundary each person gives you.',
    'cities/san-diego',
    'Keep going to San Diego',
  ],
  [
    'Boston',
    5,
    'I turned up ninety minutes early for a sold-out piano recital in Boston. Apparently everybody else had the same plan. I got the very last standby seat.',
    'Two Boston obsessions',
    'Getting the last standby seat at a Boston recital made me want to play the piano again. My other Boston project is a route through every station on the T. I like that the same city got me to spend hours figuring out when to leave a train and an hour and a half standing perfectly still, waiting to get in.',
    'music/013',
    'Listen to Flow',
  ],
  [
    'Tokyo',
    6,
    'A vending machine is glowing at the edge of a residential street. The crossing lights start to flash. For a few seconds you know a train is coming even though you can’t see it yet.',
    'A panel I’d like to draw',
    'I’d draw this street three times from exactly the same angle. First with the gates up. Then with the gates down. On the third page the gates would still be down and the train would be missing. How many panels would it take before you started to worry?',
    'vivarium',
    'Read Vivarium',
  ],
  [
    'Seattle',
    7,
    'If a ferry is part of your commute, what counts as the front of the city? I’d like to photograph the same crossing from both ends.',
    'A photograph to take',
    'I’d start with a fixed point on the deck, maybe the end of a bench. Keep the railing in exactly the same place in both photographs. The skyline would change, the water would change and the bench would still be right there.',
    'album/b09',
    'Another river in my album',
  ],
  [
    'Philadelphia',
    8,
    'I made the finals of Penn’s pitch competition. As far as I could tell, I was the only person there who didn’t go to Penn.',
    'The outsider in the room',
    'One thing I like about visiting another campus is having to introduce myself without any of the usual shortcuts. Nobody knows the clubs or the courses. It’s a useful way to find out how much of a pitch still makes sense without the backstory.',
    'projects',
    'What I’ve been building',
  ],
]
const cityKey = p => p[0].toLowerCase().replaceAll(' ', '-')
const cityIndex = $('#cityIndex'),
  citySelect = $('#citySelect')
citySelect.innerHTML = places
  .map((p, k) => '<option value="' + k + '">' + p[0] + '</option>')
  .join('')
citySelect.onchange = () => postcard(Number(citySelect.value))
cityIndex.innerHTML = places
  .map((p, k) => '<button data-city="' + k + '">' + p[0] + '</button>')
  .join('')
function cityImg(img) {
  return typeof img === 'number'
    ? '<span class="printCity" style="--x:' +
        (img % 3) * 50 +
        '%;--y:' +
        Math.floor(img / 3) * 50 +
        '%"></span>'
    : '<img alt="' + photos[img][0] + '" src="' + src(img) + '">'
}
let cityPos = 0
function postcard(n, nav = true) {
  cityPos = mod(n, places.length)
  write('city', cityPos)
  const place = places[cityPos],
    [name, img, note, headline, body, target, label] = place,
    slug = cityKey(place),
    isPrint = typeof img === 'number'
  const box = $('#cardCity')
  box.classList.remove('turned')
  box.classList.toggle('printFront', isPrint)
  const picture = cityImg(img),
    date = isPrint ? 'Illustrated postcard' : photos[img][1]
  box.innerHTML =
    '<button id="flipUnit" aria-label="Turn over the ' +
    name +
    ' postcard"><span class="recto">' +
    picture +
    '<b>' +
    name +
    '</b></span><span class="verso" aria-hidden="true"><span>' +
    note +
    '</span><span>' +
    picture +
    name +
    '<br>' +
    date +
    '</span></span></button>'
  citySelect.value = String(cityPos)
  $('#flipUnit').onclick = flip
  $('#flipCity').textContent = 'Turn over'
  remember('cities/' + slug, name + ' postcard')
  ;[...cityIndex.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === cityPos)))
  $('#cityMedium').textContent = name + ' · ' + (isPrint ? date : 'Photographed ' + date)
  $('#cityTitle').textContent = headline
  $('#cityText').textContent = body
  $('#cityLink').textContent = label
  $('#cityLink').href = (target[0] === '/' ? '' : '#') + target
  if (nav) history.replaceState(history.state, '', '#cities/' + slug)
}
cityIndex.onclick = e => {
  if (e.target.matches('button')) postcard(+e.target.dataset.city)
}
function flip() {
  const state = $('#cardCity').classList.toggle('turned')
  $('.recto').setAttribute('aria-hidden', String(state))
  $('.verso').setAttribute('aria-hidden', String(!state))
  $('#flipCity').textContent = state ? 'See front' : 'Turn over'
  $('#flipUnit').setAttribute(
    'aria-label',
    state
      ? places[cityPos][2] + ' Turn back to the postcard.'
      : 'Turn over the ' + places[cityPos][0] + ' postcard'
  )
}
$('#flipCity').onclick = flip
$('#prevCity').onclick = () => postcard(cityPos - 1)
$('#nextCity').onclick = () => postcard(cityPos + 1)
gesture(
  $('#cardCity'),
  () => postcard(cityPos - 1),
  () => postcard(cityPos + 1)
)

// E-bike chainring, machined metal with 46 teeth and five mounting holes.
function ring(canvas) {
  const c = canvas.getContext('2d'),
    s = canvas.width / 900
  c.save()
  c.scale(s, s)
  c.translate(450, 450)
  const ink = c.createConicGradient
    ? c.createConicGradient(0.2, 0, 0)
    : c.createLinearGradient(-450, 0, 450, 0)
  ;[
    '#525963',
    '#e7eaf2',
    '#5a6271',
    '#cdd7e3',
    '#576173',
    '#e6ebf5',
    '#4f5969',
    '#fafbfc',
    '#697181',
    '#303743',
    '#bac3d3',
    '#525963',
  ].forEach((v, i) => ink.addColorStop(i / 11, v))
  const shape = new Path2D(),
    tick = (2 * Math.PI) / 46
  for (let i = 0; i < 46; i++) {
    for (const [a, r] of [
      [-0.5, 397],
      [-0.35, 399],
      [-0.19, 425],
      [-0.115, 434],
      [0.115, 434],
      [0.19, 425],
      [0.35, 399],
      [0.5, 397],
    ]) {
      let x = (i + a) * tick
      shape.lineTo(Math.cos(x) * r, Math.sin(x) * r)
    }
  }
  shape.closePath()
  function hole(x, y, r) {
    shape.moveTo(x + r, y)
    shape.arc(x, y, r, 0, Math.PI * 2)
    shape.closePath()
  }
  hole(0, 0, 105)
  for (let j = 0; j < 5; j++) {
    const angle = (j * 2 * Math.PI) / 5 - 1.57,
      portion = (2 * Math.PI) / 5
    hole(Math.cos(angle) * 157, Math.sin(angle) * 157, 17)
    shape.moveTo(Math.cos(angle + 0.18) * 205, Math.sin(angle + 0.18) * 205)
    shape.arc(0, 0, 205, angle + 0.18, angle + portion - 0.18)
    shape.arc(0, 0, 344, angle + portion - 0.085, angle + 0.085, true)
    shape.closePath()
  }
  c.save()
  c.translate(0, 7)
  c.fillStyle = '#171c24'
  c.fill(shape, 'evenodd')
  c.restore()
  c.fillStyle = ink
  c.fill(shape, 'evenodd')
  c.lineWidth = 2
  c.strokeStyle = '#354052'
  c.stroke(shape)
  c.save()
  c.clip(shape, 'evenodd')
  for (let r = 105; r < 434; r += 2.1) {
    c.beginPath()
    c.arc(0, 0, r, 0, 2 * Math.PI)
    c.strokeStyle = r % 3 < 1 ? '#fbffff27' : '#061b3c26'
    c.lineWidth = 0.84
    c.stroke()
  }
  c.restore()
  for (let j = 0; j < 5; j++) {
    c.save()
    c.rotate((2 * Math.PI * j) / 5)
    for (let r of [23, 29, 121, 362, 388]) {
      c.beginPath()
      c.arc(0, r < 60 ? -157 : 0, r, 0, 2 * Math.PI)
      c.strokeStyle = '#171e27a6'
      c.lineWidth = 1.35
      c.stroke()
    }
    c.fillStyle = '#192636'
    c.font = '600 17px Archivo, sans-serif'
    c.textAlign = 'center'
    c.fillText(['JACK LUO', '2021', 'E-BIKE', '46 T', 'JL'][j], 0, -370)
    c.restore()
  }
  c.restore()
}
let gearDrawn = false
let spin = 0,
  angle = 0,
  prevTime = 0
function gearTo(v) {
  angle = mod(v, 360)
  $('#gear').style.transform = 'rotate(' + angle + 'deg)'
  $('#angle').value = String(Math.round(angle))
}
function stopGear() {
  cancelAnimationFrame(spin)
  spin = 0
  prevTime = 0
  $('#rotate').textContent = 'Spin'
}
function turnGear(t) {
  if (prevTime) gearTo(angle + (t - prevTime) * 0.05)
  prevTime = t
  spin = requestAnimationFrame(turnGear)
}
$('#rotate').onclick = () => {
  if (spin) return stopGear()
  if (reduce.matches) {
    gearTo(angle + 36)
    return
  }
  spin = requestAnimationFrame(turnGear)
  $('#rotate').textContent = 'Stop'
}
$('#angle').oninput = e => {
  stopGear()
  gearTo(+e.target.value)
}
function pointerAngle(e) {
  const r = $('#gear').getBoundingClientRect()
  return (
    (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI
  )
}
let offset = 0
$('#gear').onpointerdown = e => {
  stopGear()
  e.target.setPointerCapture(e.pointerId)
  offset = angle - pointerAngle(e)
}
$('#gear').onpointermove = e => {
  if (e.target.hasPointerCapture(e.pointerId)) gearTo(offset + pointerAngle(e))
}
const menu = $('#menu')
$('#searchRoom').onclick = () => {
  setMenu(false)
  $('#command-palette-fab').click()
}
function setMenu(on) {
  $('header').classList.toggle('open', on)
  menu.setAttribute('aria-expanded', String(on))
  menu.textContent = on ? 'Close' : 'Menu'
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') === 'false')
document.addEventListener('click', e => {
  if (e.target !== menu) setMenu(false)
})
const known = new Set([
  ...$$('main>section')
    .map(el => el.id)
    .filter(k => !['reader', 'mangaRoom'].includes(k)),
  ...Object.keys(titles),
])
const trail = readingTrail({ remember, projects })
const dock = $('#osDock'),
  years = $$('#years [data-year]'),
  yearBlocks = $$('.yearBlock')
const animeScroll = () => (reduce.matches ? 'instant' : 'smooth')
const positions = {}
let captured = null
document.addEventListener(
  'click',
  e => {
    const anchor = e.target.closest('a[href^="#"], a[href^="/projects/#work/"]')
    if (anchor) captured = { key: routeKey, y: scrollY, time: performance.now() }
  },
  true
)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
let room = '',
  routeKey = '',
  recentHash = '',
  fromStory = false,
  returnKey = 'archive',
  prevY = 0
function setCurrentYear() {
  const y =
    yearBlocks.filter(el => el.getBoundingClientRect().top < innerHeight * 0.34).at(-1) ||
    yearBlocks[0]
  for (const b of years) {
    if ('y' + b.dataset.year === y.id) b.setAttribute('aria-current', 'date')
    else b.removeAttribute('aria-current')
  }
}
function goYear(y) {
  $('#y' + y).scrollIntoView({ block: 'start', behavior: animeScroll() })
}
for (const b of years) b.onclick = () => goYear(b.dataset.year)
$('#newest').onclick = () => goYear(2026)
$('#profileJump').onclick = () => {
  $('#about').focus({ preventScroll: true })
  $('#about').scrollIntoView({ behavior: animeScroll() })
}
$('#backStory').onclick = () => {
  location.hash = 'journey'
}
const nearBottom = () => scrollY + innerHeight + 38 > document.documentElement.scrollHeight
let dockTimer
function showDock() {
  clearTimeout(dockTimer)
  dock.classList.remove('dormant')
}
window.addEventListener(
  'scroll',
  () => {
    const now = scrollY
    if (now < 48 || now < prevY - 4 || nearBottom()) showDock()
    else if (now > prevY + 5 && now > 125 && !dock.matches(':hover,:focus-within')) {
      dock.classList.add('dormant')
      clearTimeout(dockTimer)
      if (!['journey', 'letter', 'quick'].includes(room)) dockTimer = setTimeout(showDock, 850)
    }
    if (Math.abs(now - prevY) > 4) prevY = now
    if (room === 'journey') {
      setCurrentYear()
      trail.scrolled()
    }
  },
  { passive: true }
)
document.addEventListener(
  'pointermove',
  e => {
    if (e.clientY > innerHeight - 88) showDock()
  },
  { passive: true }
)
dock.addEventListener('focusin', showDock)
// Readers on a touch screen can recall the dock without leaving the paragraph.
document.addEventListener('click', e => {
  if (
    ['journey', 'letter', 'quick'].includes(room) &&
    !e.target.closest('a,button,input,summary,select,dialog') &&
    !getSelection()?.toString()
  )
    showDock()
})
function openManga(k) {
  const slot = $('#mangaHost'),
    title = titles[k]
  $('#mangaRoom h1').textContent = title
  const frame = document.createElement('iframe')
  frame.title = title + ' manga reader'
  frame.src = k === 'liminal' ? '/liminal/manga/' : '/' + k + '/'
  frame.onload = () => {
    if (room === 'mangaRoom') {
      frame.contentWindow.focus()
      const a = frame.contentDocument?.querySelector('.hud-back')
      if (a)
        a.textContent =
          {
            journey: 'Journey',
            writer: 'Writing',
            archive: 'Explore',
            home: 'Home',
            cities: 'City notes',
          }[returnKey] || 'Back'
    }
  }
  slot.replaceChildren(frame)
}
function closeManga() {
  if (room !== 'mangaRoom') return
  if (history.state?.jackReader) history.back()
  else location.hash = returnKey
}
window.addEventListener('message', e => {
  if (
    e.origin === location.origin &&
    e.data === 'close-reading' &&
    e.source === $('#mangaHost iframe')?.contentWindow
  )
    closeManga()
})
function show() {
  let [key, param] = location.hash.slice(1).split('/')
  if (key === 'main') {
    $('#main').focus()
    return
  }
  if (!key) key = pathRoom(location.pathname)
  if (key === 'explore') key = 'archive'
  if (!known.has(key)) key = 'home'
  if (key === 'work' && !projects.some(p => p.id === param)) key = 'projects'
  // Preserve old bookmarks, including /#work/name/try, without a second history entry.
  if (key === 'work' && location.pathname + location.hash !== '/projects/#work/' + param)
    history.replaceState(history.state, '', '/projects/' + location.search + '#work/' + param)
  const oldRoom = room,
    oldRoute = routeKey
  if (oldRoute)
    positions[oldRoute] =
      captured?.key === oldRoute && performance.now() - captured.time < 950 ? captured.y : scrollY
  captured = null
  if (room === 'shorts') {
    $('#film').innerHTML = initialFilm
    $('#filmLink').href = 'https://www.tiktok.com/@chrisclipsss/video/' + tiktoks[0]
    $$('.editions [data-tiktok]').forEach(b => b.removeAttribute('aria-pressed'))
  }
  if (room === 'journey') trail.leave()
  if (room === 'reader') counter++
  if (room === 'collage') $('#photoViewer').close()
  if (room === 'work') $('#filmDemo')?.replaceChildren()
  if (room === 'mangaRoom') $('#mangaHost').replaceChildren()
  stopGear()
  setMenu(false)
  routeKey = key
  const comic = key === 'liminal' || key === 'vivarium'
  const dest = key === 'album' && !param ? 'collage' : comic ? 'mangaRoom' : titles[key] ? 'reader' : key
  room = dest
  if (comic) {
    returnKey = oldRoute || 'archive'
    if (oldRoute && oldRoom !== 'mangaRoom' && !history.state?.jackReader)
      history.replaceState({ jackReader: true }, '')
  }
  if (oldRoom === 'journey' && !['home', 'projects', 'archive', 'writer'].includes(dest))
    fromStory = true
  if (['journey', 'home', 'projects', 'archive', 'writer', 'experiments', 'quick'].includes(dest))
    fromStory = false
  $('#backStory').hidden = !fromStory || comic
  const section = $('#' + dest)
  $$('main>section').forEach(el => (el.hidden = el !== section))
  document.body.dataset.room = dest
  const active =
    dest === 'work'
      ? 'projects'
      : ['notes', 'bike', 'shorts', 'cities'].includes(key)
        ? 'experiments'
        : ['music', 'letter', 'press', 'reader', 'collage'].includes(dest)
          ? 'archive'
          : dest
  $$('header a,#osDock a').forEach(el => {
    if (
      (active === 'writer' && el.pathname === '/writing/') ||
      el.hash === '#' + active ||
      (!el.hash && paths[el.pathname] === active && el.origin === location.origin)
    )
      el.setAttribute('aria-current', 'page')
    else el.removeAttribute('aria-current')
  })
  if ((dest === 'bike' || dest === 'experiments' || dest === 'journey') && !gearDrawn) {
    ring($('#gear'))
    ;['#cog', '#miniGear'].forEach(k => $(k).getContext('2d').drawImage($('#gear'), 0, 0, 800, 800))
    gearDrawn = true
  }
  if (dest === 'journey') trail.setup()
  if (dest === 'home') pick()
  else if (dest === 'projects') {
    initDeck()
    hideIndex()
    let p = read('work')
    choose(Number.isInteger(p) ? p : 0)
  } else if (dest === 'work') showWork(projects.find(p => p.id === param))
  else if (comic) openManga(key)
  else if (dest === 'reader') setupBook(key, param)
  else if (dest === 'cities') {
    let n = places.findIndex(p => cityKey(p) === param)
    postcard(n === -1 ? Number(read('city')) || 0 : n, false)
  } else if (dest === 'press') showPaper(0)
  if (dest === 'music') player.enter(param)
  else player.leave()
  hydrate(section)
  let title = dest === 'home' ? 'Jack Luo' : $('h1', section).textContent
  if (!['home', 'quick', 'reader', 'cities', 'projects', 'work', 'archive', 'music'].includes(dest))
    remember(key, key === 'press' ? 'the AFP clippings' : title)
  document.title = title === 'Jack Luo' ? title : title + ' | Jack Luo'
  if (!document.startViewTransition && !reduce.matches && recentHash && !comic) {
    section.animate([{ transform: 'translate3d(0,7px,0)' }, { transform: 'none' }], {
      duration: 230,
      easing: 'ease-out',
    })
    if (dest === 'reader')
      reading.animate(
        [{ transform: 'perspective(1200px) rotateX(9deg) scale(.94)' }, { transform: 'none' }],
        { duration: 395, easing: 'ease-out' }
      )
  }
  if (recentHash && !comic) $('#main').focus({ preventScroll: true })
  recentHash = key
  const restore =
    dest === 'journey' ||
    (dest === 'projects' && oldRoom === 'work') ||
    (oldRoom === 'mangaRoom' && returnKey === key)
  const y =
    dest === 'journey'
      ? trail.position(param, positions[key], !oldRoute)
      : restore && positions[key]
        ? positions[key]
        : 0
  prevY = y
  window.scrollTo(0, y)
  showDock()
  // A browser may apply the hash anchor after popstate. Restore the room
  // position on the next frame so its header and back link stay reachable.
  if ((restore && y > 0) || (!param && location.hash))
    requestAnimationFrame(() => {
      if (key === routeKey && Math.abs(window.scrollY - y) > 3) window.scrollTo(0, y)
    })
  setAtmosphere(dest)
  if (dest === 'journey') {
    setCurrentYear()
    trail.scrolled()
    if (param && years.some(b => b.dataset.year === param)) goYear(param)
  }
}
// Keep audio alive across the original URLs. Back/forward and shared hashes
// must restore the same state as entering via the navigation.
const paths = {
  '/': 'home',
  '/journey/': 'journey',
  '/projects/': 'projects',
  '/music/': 'music',
  '/explore/': 'archive',
  '/experiments/': 'experiments',
}
const pathRoom = path =>
  paths[path.endsWith('/') ? path : path + '/'] || document.body.dataset.initial
function navigate() {
  const next = location.hash.slice(1).split('/')[0] || pathRoom(location.pathname)
  moveBetween(room, next, show, reduce)
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]')
  if (
    !a ||
    e.defaultPrevented ||
    e.button !== 0 ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey ||
    a.target ||
    a.origin !== location.origin
  )
    return
  const hash = a.hash.slice(1)
  if (hash && !known.has(hash.split('/')[0])) return
  if (!hash && !paths[a.pathname]) return
  e.preventDefault()
  const path = hash ? Object.keys(paths).find(k => paths[k] === hash) : a.pathname
  const url = hash.startsWith('work/') ? '/projects/#' + hash : path || '/#' + hash
  if (url !== location.pathname + location.hash) history.pushState(null, '', url)
  navigate()
})
// Quick Read also serves as the no-script fallback. Upgrade its static links here.
for (const link of $$('#quick a[data-work]')) link.href = '/projects/#work/' + link.dataset.work
window.addEventListener('popstate', navigate)
window.addEventListener('resize', () => {
  if (room === 'projects') arrange()
  if (room === 'journey') trail.scrolled()
  if (room === 'reader') resizeBook()
  fitArt()
})
window.addEventListener('keydown', e => {
  if (
    e.defaultPrevented ||
    document.querySelector('#command-palette[aria-hidden=false],dialog[open]') ||
    e.altKey ||
    e.metaKey ||
    e.ctrlKey ||
    e.target.matches('input,textarea,select,[contenteditable]')
  )
    return
  if (e.key === 'Escape') {
    if (room === 'mangaRoom') closeManga()
    else if ($('header').classList.contains('open')) {
      setMenu(false)
      menu.focus()
    } else if (room === 'projects' && !index.hidden) hideIndex()
    else if (room !== 'home')
      location.hash = fromStory
        ? 'journey'
        : room === 'work'
          ? 'projects'
          : room === 'reader'
            ? 'archive'
            : 'home'
    return
  }
  const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
  if (room === 'projects' && e.key === 'Enter' && e.target === deck) {
    openProject(projects[pos])
    return
  }
  if (!d) return
  if (room === 'reader') turn(d)
  else if (room === 'projects') step(d)
  else if (room === 'work') goWork(d)
  else if (room === 'cities') postcard(cityPos + d)
  else return
  e.preventDefault()
})
show()
