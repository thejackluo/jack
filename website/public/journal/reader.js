// The server sends the table of contents and, on permalink visits, one article.
// Each essay stays in one DOM flow. The viewport shows one typeset column at a time.
const $ = (selector, root = document) => root.querySelector(selector)
const root = document.documentElement
const app = $('#journal'),
  paper = $('#paper'),
  frame = $('#frame')
const index = $('#entries'),
  aperture = $('#window')
const before = $('#prev'),
  after = $('#next'),
  counter = $('#counter')
const tag = $('#tag'),
  year = $('#year'),
  sort = $('#sort'),
  query = $('#search')
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.textContent = open ? 'Close' : 'Menu'
}
const menu = $('#menu'),
  theme = $('#theme'),
  photos = $('#images'),
  viewer = $('#viewer'),
  notice = $('#notice')
const rows = Array.from(index.children, (el) => ({
  el,
  slug: el.dataset.slug,
  label: $('.choice span', el).textContent,
  href: $('.choice', el).getAttribute('href'),
  number: $('.number', el).textContent,
  date: el.dataset.date,
  minutes: Number(el.dataset.minutes),
  tags: el.dataset.tags.split(','),
  summary: $('.excerpt', el).textContent,
}))
const lookup = new Map(rows.map((item) => [item.slug, item]))
const order = {
  new: (a, b) => b.date.localeCompare(a.date),
  old: (a, b) => a.date.localeCompare(b.date),
  az: (a, b) => a.label.localeCompare(b.label),
  za: (a, b) => b.label.localeCompare(a.label),
  short: (a, b) => a.minutes - b.minutes,
  long: (a, b) => b.minutes - a.minutes,
}
const standalone = location.protocol === 'file:'
const baseTitle = 'Writing - Jack Luo'
const initialDescription = 'Jack Luo’s journal of essays, observations, and reflections.'
let view = app.dataset.view,
  active = lookup.get($('#story')?.dataset.slug)
let filtered = rows,
  groups = [],
  group = 0,
  screen = 0,
  screens = 1,
  stride = 1
let anchor = null,
  pending,
  loadingTimer,
  paint = 0
const clamp = (value, max) => Math.max(0, Math.min(value, Math.max(0, max)))
const overlayOpen = () => viewer.open || $('#command-palette')?.getAttribute('aria-hidden') === 'false'
const focusedField = (target) => target.closest('input, select, textarea, [contenteditable=true]')
const ready = () => document.fonts.ready.then(scheduleLayout)

function setPreferences() {
  const on = root.dataset.images !== 'off'
  photos.setAttribute('aria-pressed', String(on))
  $('#image-state').textContent = on ? 'on' : 'off'
  photos.title = on ? 'Hide article images and captions' : 'Show article images and captions'
  const dark = root.dataset.theme === 'dark'
  theme.setAttribute('aria-pressed', String(dark))
  theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
}
function prefer(key, value) {
  root.dataset[key] = value
  try {
    localStorage.setItem('jl.journal.' + key, value)
  } catch {}
  setPreferences()
  if (key === 'images' && view === 'essay') {
    measureStory()
    sync('replace')
    ready()
  }
}

function filterRows() {
  const q = query.value.trim().toLowerCase()
  filtered = rows
    .filter(
      (p) =>
        (!tag.value || p.tags.includes(tag.value)) &&
        p.date.startsWith(year.value) &&
        (!q || [p.label, p.summary, ...p.tags].join(' ').toLowerCase().includes(q)),
    )
    .sort(order[sort.value])
  for (const field of [tag, year, sort]) {
    const label = field.parentElement
    label.classList.toggle('active', field.selectedIndex > 0)
    if (field !== sort) $('span', label).textContent = field.selectedOptions[0].text
    else label.title = 'Sort entries · ' + sort.selectedOptions[0].text
  }
  $('#empty').hidden = !!filtered.length
  $('#summary').hidden = !q && !tag.value && !year.value && !sort.selectedIndex
  $('#summary span').textContent =
    filtered.length +
    (filtered.length === 1 ? ' entry' : ' entries') +
    (sort.selectedIndex ? ' · ' + sort.selectedOptions[0].text : '')
}

function pageIndex(target) {
  // Measure actual wrapped rows with the active typeface before grouping them.
  index.replaceChildren(...filtered.map((row) => row.el))
  paper.classList.remove('compact', 'overflowing')
  if (aperture.clientHeight < 178) paper.classList.add('compact')
  const available = aperture.clientHeight
  const heights = filtered.map((row) => row.el.getBoundingClientRect().height)
  groups = [[]]
  let used = 0
  for (const [i, row] of filtered.entries()) {
    if (used && used + heights[i] > available) {
      groups.push([])
      used = 0
    }
    groups.at(-1).push(row)
    used += heights[i]
  }
  const match = groups.findIndex((items) => items.includes(target))
  group = match < 0 ? clamp(group, groups.length - 1) : match
  displayGroup()
}
function displayGroup() {
  index.replaceChildren(...groups[group].map((p) => p.el))
  paper.classList.toggle('overflowing', index.scrollHeight > aperture.clientHeight + 1)
  aperture.scrollTop = 0
  renderControls()
}

// Save a character from the first visible line, so changing the typeface or
// rotating a phone can reflow a long paragraph without losing the passage.
function firstMark() {
  if (!screen) return null
  const edge = frame.getBoundingClientRect()
  const nodes = document.createTreeWalker($('#story'), NodeFilter.SHOW_TEXT)
  const r = document.createRange()
  for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
    if (!node.textContent.trim() || node.parentElement.closest('figure, .photo')) continue
    r.selectNodeContents(node)
    const box = r.getBoundingClientRect()
    if (box.right <= edge.left || box.left >= edge.right) continue
    let low = 0,
      high = node.length - 1
    while (low < high) {
      const mid = (low + high) >> 1
      r.setStart(node, mid)
      r.setEnd(node, mid + 1)
      if (r.getBoundingClientRect().right <= edge.left + 1) low = mid + 1
      else high = mid
    }
    r.setStart(node, low)
    r.setEnd(node, low + 1)
    const rect = r.getBoundingClientRect()
    if (rect.left < edge.right && rect.right > edge.left) return r
  }
  return null
}
function screenOf(rect) {
  return Math.floor((rect.left - frame.getBoundingClientRect().left + frame.scrollLeft + 1) / stride)
}
function measureStory(preserve = true) {
  const flow = $('#story')
  const gap = parseFloat(getComputedStyle(flow).columnGap)
  // Use a whole CSS pixel width for both fragmentation and paging. A
  // projected bounding box changes during a turn and compounds on each leaf.
  const width = frame.clientWidth
  if (!width || !frame.clientHeight) return
  flow.style.setProperty('--column-size', width + 'px')
  stride = width + gap
  // A trailing margin can create an empty overflow column in WebKit.
  // The signature is the last visible content on every sheet.
  const end = $('.signature a', flow).getClientRects()
  screens = end.length ? screenOf(end[end.length - 1]) + 1 : 1
  // Keep the original mark across intermediate font loads and resize events.
  const saved = preserve && anchor?.startContainer.isConnected ? anchor : null
  displayScreen(saved ? screenOf(saved.getBoundingClientRect()) : screen, saved)
}
function displayScreen(next, saved = null) {
  screen = clamp(next, screens - 1)
  frame.scrollLeft = Math.round(screen * stride)
  frame.scrollTop = 0
  anchor = saved || firstMark()
  // Some lazy loaders miss horizontal columns. Request the visible page
  // explicitly as it moves into the reading frame.
  if (root.dataset.images === 'on') {
    for (const image of frame.querySelectorAll('img[loading="lazy"]')) {
      if (screenOf(image.getBoundingClientRect()) === screen) image.loading = 'eager'
    }
  }
  renderControls()
}
function renderControls() {
  const here = filtered.indexOf(active)
  let progress = 0,
    message = ''
  before.disabled = after.disabled = false
  before.textContent = 'Previous'
  after.textContent = 'Next'
  if (view === 'index') {
    if (!group) before.textContent = 'Cover'
    if (group === groups.length - 1) after.textContent = 'Start reading'
    after.disabled = !filtered.length
    counter.textContent = group + 1 + ' / ' + groups.length
    message = 'Contents, page ' + (group + 1) + ' of ' + groups.length
    progress = (group + 1) / groups.length
  } else if (view === 'essay') {
    if (!screen) before.textContent = here > 0 ? 'Previous essay' : 'Contents'
    if (screen === screens - 1)
      after.textContent = here === filtered.length - 1 ? 'Contents' : 'Next essay'
    counter.textContent = screen + 1 + ' / ' + screens
    $('#folio').textContent = active.number
    $('#running-title').textContent = screen ? active.label : ''
    message = active.label + ', page ' + (screen + 1) + ' of ' + screens
    progress = (screen + 1) / screens
  } else message = 'Journal cover'
  paper.style.setProperty('--leaf-position', progress.toFixed(4))
  $('#progress').style.transform = 'scaleX(' + progress + ')'
  $('#announce').textContent = message
  counter.setAttribute('aria-label', message)
}

function layout() {
  if (view === 'index') pageIndex(groups[group]?.[0])
  if (view === 'essay') measureStory()
}
function scheduleLayout() {
  cancelAnimationFrame(paint)
  paint = requestAnimationFrame(layout)
}
function params() {
  const p = new URLSearchParams()
  if (tag.value) p.set('tag', tag.value)
  if (year.value) p.set('year', year.value)
  if (sort.selectedIndex) p.set('sort', sort.value)
  if (query.value.trim()) p.set('q', query.value.trim())
  return p
}
function sync(mode) {
  if (!mode || standalone) return
  const p = params()
  let href = view === 'essay' ? active.href : '/writing/'
  if (view !== 'cover' && p.size) href += '?' + p
  if (view === 'index') href += '#contents'
  const state = { journal: true, group, screen }
  history[mode + 'State'](state, '', href)
}
function model(next) {
  if (viewer.open) viewer.close()
  view = next
  app.dataset.view = next
  setMenu(false)
  document.title = next === 'essay' ? active.label + ' - Jack Luo' : baseTitle
  $('meta[name=description]').content = next === 'essay' ? active.summary : initialDescription
  if (next !== 'index') paper.classList.remove('compact', 'overflowing')
  if (next !== 'essay') {
    anchor = null
    frame.replaceChildren()
  }
}
function focusView() {
  const title = view === 'cover' ? $('#journal-title') : view === 'index' ? $('#contents-title') : frame
  title.focus({ preventScroll: true })
}
// Animate the sheet outside the text columns. The text measurement and the
// saved reading anchor stay in the same coordinate system during a turn.
let sheetAnimation, lightAnimation
function motion(direction) {
  if (!direction || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  sheetAnimation?.cancel()
  lightAnimation?.cancel()
  const forward = direction > 0
  const timing = {duration: 410, easing: 'cubic-bezier(.18,.68,.28,1)'}
  sheetAnimation = paper.animate?.([
    {opacity: .84},
    {opacity: 1}
  ], timing)
  if (view === 'cover') return
  // A narrow highlight follows the moving edge in the direction of travel.
  const light = document.createElement('span')
  light.className = 'leaf-light'
  light.setAttribute('aria-hidden','true')
  paper.append(light)
  const from = 'translateX(-2%)'
  const to = 'translateX(184%)'
  lightAnimation = light.animate([
    {transform: forward ? to : from, opacity: 0},
    {opacity: .8, offset: .32},
    {transform: forward ? from : to, opacity: 0}
  ], timing)
  lightAnimation.oncancel = lightAnimation.onfinish = () => light.remove()
}
function cancelLoad() {
  pending?.abort()
  pending = undefined
  clearTimeout(loadingTimer)
  notice.hidden = true
  app.removeAttribute('aria-busy')
}
function cover(mode = 'push') {
  cancelLoad()
  model('cover')
  renderControls()
  sync(mode)
  if (mode) focusView()
  motion(-1)
}
function contents(target, mode = 'push', focus = true) {
  cancelLoad()
  model('index')
  pageIndex(target)
  sync(mode)
  if (focus) {
    focusView()
    motion(1)
  }
  ready()
}

// Native links work independently. Enhanced navigation only requests the chosen
// permalink, and imports its article into the existing sheet.
async function loadStory(row, signal) {
  const response = await fetch(row.href, { signal })
  if (!response.ok) throw Error('Article unavailable')
  const template = document.createElement('template')
  template.innerHTML = await response.text()
  const story = template.content.querySelector('#story')
  if (!story || story.dataset.slug !== row.slug) throw Error('Unexpected article')
  return story
}
async function read(row, page = 0, mode = 'push', direction = 1, hash = '') {
  if (!row) return
  cancelLoad()
  const controller = new AbortController()
  pending = controller
  const signal = controller.signal
  app.setAttribute('aria-busy', 'true')
  loadingTimer = setTimeout(() => {
    notice.textContent = 'Opening essay…'
    notice.hidden = false
  }, 250)
  try {
    const rendered = $('#story')
    if (rendered?.dataset.slug !== row.slug) {
      const story = await loadStory(row, signal)
      if (signal.aborted) return
      frame.replaceChildren(story)
    }
    active = row
    anchor = null
    screen = page
    model('essay')
    measureStory(false)
    // Allow immediate turns in fallback fonts, then reflow around the reading mark.
    ready()
    const section = hash && document.getElementById(hash)
    if (section && frame.contains(section)) displayScreen(screenOf(section.getBoundingClientRect()))
    cancelLoad()
    sync(mode)
    if (mode) focusView()
    motion(direction)
  } catch (error) {
    if (signal.aborted) return
    cancelLoad()
    notice.textContent = 'Couldn’t load the essay. Try again.'
    notice.hidden = false
    loadingTimer = setTimeout(() => {
      notice.hidden = true
    }, 3200)
    if (!mode && !standalone) location.reload()
  }
}

function turn(delta) {
  if (pending || overlayOpen() || menu.getAttribute('aria-expanded') === 'true') return
  if (view === 'cover') {
    if (delta > 0) {
      group = 0
      contents()
    }
    return
  }
  if (view === 'index') {
    if (group + delta < 0) return cover()
    if (group + delta >= groups.length) return read(filtered[0])
    group += delta
    displayGroup()
  } else {
    if (screen + delta < 0 || screen + delta >= screens) {
      const adjacent = filtered[filtered.indexOf(active) + delta]
      if (!adjacent) return contents(active)
      return read(adjacent, delta < 0 ? Infinity : 0, 'push', delta)
    }
    displayScreen(screen + delta)
  }
  sync('replace')
  motion(delta)
}
function searchBox(open) {
  $('#query').hidden = !open
  $('#find').setAttribute('aria-expanded', String(open))
  if (!open) query.value = ''
}
function changeFilters() {
  group = 0
  filterRows()
  contents(null, 'replace', false)
}
function topicFilter(value) {
  searchBox(false)
  tag.value = value
  year.value = ''
  sort.value = 'new'
  group = 0
  filterRows()
  contents(null)
}
function find(open) {
  searchBox(open)
  if (view === 'index') changeFilters()
  else {
    group = 0
    contents(null, 'push', false)
  }
  ;(open ? query : $('#find')).focus({ preventScroll: true })
}
function restore() {
  cancelLoad()
  const p = new URLSearchParams(location.search)
  tag.value = p.get('tag') || ''
  year.value = p.get('year') || ''
  sort.value = p.get('sort') || 'new'
  for (const field of [tag, year, sort]) if (field.selectedIndex < 0) field.selectedIndex = 0
  query.value = p.get('q') || ''
  searchBox(!!query.value)
  filterRows()
  const state = history.state?.journal ? history.state : {}
  group = state.group || 0
  const slug = location.pathname.split('/').filter(Boolean).at(-1)
  const direct = lookup.get(slug) || (standalone && lookup.get($('#story')?.dataset.slug))
  if (direct) {
    if (!filtered.includes(direct)) {
      tag.value = year.value = query.value = ''
      searchBox(false)
      filterRows()
    }
    read(direct, state.screen || 0, null, 0, location.hash.slice(1))
  } else if (location.hash === '#contents' || params().size) contents(null, null, false)
  else cover(null)
}

app.addEventListener('click', (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return
  const el = event.target.closest('a,button')
  if (el !== menu) setMenu(false)
  if (!el && view === 'cover' && paper.contains(event.target) && getSelection().isCollapsed) {
    turn(1)
    return
  }
  if (!el) return
  const d = el.dataset
  if (el.matches('.choice')) {
    event.preventDefault()
    read(lookup.get(el.closest('li').dataset.slug))
    return
  }
  if ('cover' in d) {
    event.preventDefault()
    cover()
    return
  }
  if ('index' in d) {
    event.preventDefault()
    if (view === 'cover') group = 0
    contents(view === 'essay' ? active : null)
    return
  }
  if (d.topic) {
    event.preventDefault()
    topicFilter(d.topic)
    return
  }
  if (el.matches('.photo') && viewer.showModal) {
    event.preventDefault()
    const image = $('img', el)
    const preview = $('img', viewer)
    preview.alt = image.alt
    preview.src = image.currentSrc || image.src
    const caption = $('p', viewer)
    caption.textContent = el.closest('figure')?.querySelector('figcaption')?.textContent || ''
    caption.hidden = !caption.textContent
    viewer.showModal()
    return
  }
  switch (el.id) {
    case 'prev':
      turn(-1)
      break
    case 'next':
      turn(1)
      break
    case 'images':
      prefer('images', root.dataset.images === 'off' ? 'on' : 'off')
      break
    case 'theme':
      prefer('theme', root.dataset.theme === 'dark' ? 'light' : 'dark')
      break
    case 'searchRoom':
      $('#command-palette-fab').click()
      break
    case 'menu':
      setMenu(menu.getAttribute('aria-expanded') !== 'true')
      break
    case 'find':
      find($('#query').hidden)
      break
    case 'cancel':
      find(false)
      break
    case 'clear':
      searchBox(false)
      tag.value = year.value = ''
      sort.value = 'new'
      changeFilters()
      $('#contents-title').focus()
      break
  }
})
query.addEventListener('input', changeFilters)
for (const select of [tag, year, sort]) select.addEventListener('change', changeFilters)

// One trackpad gesture includes a long tail of inertial events. Wait for a pause
// before accepting another turn. Never intercept zoom or the site's palette.
let lastWheel = 0,
  accumulated = 0,
  latched = false
window.addEventListener(
  'wheel',
  (event) => {
    if (
      event.ctrlKey ||
      event.metaKey ||
      overlayOpen() ||
      focusedField(event.target) ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
      !event.deltaY
    )
      return
    if (paper.classList.contains('overflowing') && aperture.contains(event.target)) return
    event.preventDefault()
    const t = performance.now()
    const dy = event.deltaY * (event.deltaMode ? 30 : 1)
    if (t - lastWheel > 150 || (Math.sign(dy) !== Math.sign(accumulated) && Math.abs(dy) >= 16)) {
      accumulated = 0
      latched = false
    }
    lastWheel = t
    accumulated += dy
    if (!latched && Math.abs(accumulated) >= 22) {
      latched = true
      turn(Math.sign(accumulated))
    }
  },
  { passive: false },
)

let start
paper.addEventListener(
  'touchstart',
  (e) => {
    start =
      e.touches.length === 1 && !focusedField(e.target) && !paper.classList.contains('overflowing')
        ? e.touches[0]
        : null
  },
  { passive: true },
)
paper.addEventListener('touchcancel', () => {
  start = null
})
paper.addEventListener(
  'touchend',
  (e) => {
    if (!start || e.touches.length || !getSelection().isCollapsed) return
    const dx = start.clientX - e.changedTouches[0].clientX,
      dy = start.clientY - e.changedTouches[0].clientY
    start = null
    if (Math.abs(dy) >= 36 && Math.abs(dy) > Math.abs(dx)) turn(Math.sign(dy))
  },
  { passive: true },
)

document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || overlayOpen()) return
  if (e.key === 'Escape') {
    if (menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false)
      menu.focus()
    } else if (view === 'index' && !$('#query').hidden) find(false)
    else if (view === 'essay') contents(active)
    else if (view === 'index') cover()
    return
  }
  if (focusedField(e.target)) return
  if (e.key === '/') {
    e.preventDefault()
    find(true)
    return
  }
  if (e.key === ' ' && e.target.closest('button,a')) return
  const down = ['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)
  if (down || ['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) {
    e.preventDefault()
    if (!e.repeat) turn(down && !e.shiftKey ? 1 : -1)
  }
})
frame.addEventListener('focusin', (e) => {
  if (e.target === frame || view !== 'essay') return
  const i = screenOf(e.target.getBoundingClientRect())
  if (i !== screen) {
    displayScreen(i)
    sync('replace')
  }
})
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close()
})
viewer.addEventListener('close', () => $('img', viewer).removeAttribute('src'))

// Prefer the same-origin copy. A network error while building the site should
// not make an otherwise available photo disappear.
function missingImage(image) {
  const photo = image.closest('.photo')
  if (image.dataset.original && image.src !== image.dataset.original) {
    image.src = image.dataset.original
    if (photo) photo.href = image.src
    return
  }
  const link = document.createElement('a')
  link.className = 'missing-photo'
  link.href = image.dataset.original || image.src
  link.textContent = image.alt || 'View original image'
  const broken = photo || image
  broken.replaceWith(link)
  scheduleLayout()
}
frame.addEventListener(
  'error',
  (e) => {
    if (e.target instanceof HTMLImageElement) missingImage(e.target)
  },
  true,
)
for (const image of frame.querySelectorAll('img')) {
  if (image.complete && !image.naturalWidth && image.getAttribute('src')) missingImage(image)
}
window.addEventListener('popstate', restore)
window.addEventListener('resize', scheduleLayout)
// Browser chrome and the running header can change the available reading
// area without changing the window size.
if ('ResizeObserver' in window) {
  new ResizeObserver(() => {
    if (view === 'essay') scheduleLayout()
  }).observe(frame)
}
document.fonts.addEventListener('loadingdone', scheduleLayout)
setPreferences()
root.classList.add('ready')
restore()
