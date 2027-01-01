'use strict'
const personal = !!(off || window.LIMINAL_PERSONAL)
const apiPath = '/.netlify/functions/liminal'
// The cue arrays follow precisely the compiled paragraph order, including breaks.
const keyedRows = volumeLines.filter(r => r[1])
const audioForBook = Object.fromEntries(keyedRows.filter(r => r[4].length).map(r => [r[1], r[7]]))
const spotForBook = {
  '01.036': 'obj2',
  '03.022': 'obj9',
  '04.161': 'obj28',
  '05.060': 'obj22',
  '06.016': 'cook',
  '06.129': 'obj12',
  '07.030': 'obj13',
  '07.048': 'cassette',
  '08.021': 'obj3',
  '08.042': 'obj11',
  '08.118': 'obj4',
  '09.021': 'obj7',
  '09.096': 'obj6',
  10.116: 'obj10',
  11.004: 'grip',
  11.042: 'obj5',
  12.078: 'obj8',
  '12.100': 'obj1',
  '13.150': 'obj0',
  14.009: 'cassette',
}
const bookKeys = []
for (const row of volumeLines) {
  if (row[0].startsWith('# ')) bookKeys.push([])
  if (row[1]) bookKeys.at(-1).push(row[1])
}
const header = '# Limbinal\n## Last Orders\n### Volume I · A novel by Jack Luo · Revised draft\n'
const chapterArt = [
  'hand',
  'threshold',
  'double',
  'cover',
  ...['wall', 'lane', 'kitchen', 'road', 'cafe'].flatMap(n => [n, n + '-then']),
  'end',
  'shop',
  'room',
  'park',
  'beach',
  'basement',
  'room-then',
  'basement-then',
  'shop-then',
  'beach-then',
  'park-then',
  'tide',
  'lamp',
  'white',
  'bank',
  'station',
  'hotel',
  'barber',
  'halt',
  'school',
  'cottage',
  'office',
  'studio',
  'flat',
  'suite',
  'central',
  'canal',
  'porch',
]
const chapterMusic = () =>
  ({
    '00': 'table',
    '02': 'street',
    '03': 'salt',
    '04': 'orders',
    '05': 'orders',
    '06': 'orders',
    '08': 'salt',
    '09': 'orders',
    10: 'table',
    11: 'orders',
    13: 'sunday',
    14: 'sunday',
  })[currentBook()[idx]?.id] || 'street'
const pages = $('#pages'),
  page = $('#page')
const textToBook = s =>
  s
    .trim()
    .split(/^# /m)
    .slice(2)
    .map(chunk => {
      const [head, ...lines] = chunk.split('\n'),
        [id, title, image] = head.split(' | ')
      return { id, title, image, body: lines.join('\n').trim() }
    })
const toText = book =>
  header +
  '\n' +
  book
    .map(ch => '# ' + ch.id + ' | ' + ch.title + ' | ' + ch.image + '\n\n' + ch.body.trim() + '\n')
    .join('\n')
const paragraphs = ch =>
  ch.body
    .trim()
    .split(/\n\s*\n/)
    .map(s => s.trim())
const words = s =>
  s
    .trim()
    .split(/\s+/)
    .filter(w => w !== '*' && w).length
// Only the bundled manuscript changed in 4.0. A desk publication has its own
// paragraph order. Wait for the edition before importing any reading positions.
let readingSource = 'pending'
function readingProgress(key, fallback) {
  const current = get(key)
  if (current !== null) return current
  if (personal || readingSource === 'pending') return fallback
  try {
    const prior = JSON.parse(localStorage.getItem('last-orders.3.' + key))
    if (prior == null) return fallback
    const value = readingSource === 'published' ? prior : migrateProgress(key, prior)
    // A network failure can temporarily show the bundle instead of a publication.
    if (readingSource !== 'offline') put(key, value)
    return value
  } catch {
    return fallback
  }
}
const publishedPosition = () => readingProgress('read', { id: '00', p: 0 })
let book = [],
  baseBook = [],
  draft = [],
  idx = 0,
  editIdx = 0,
  origin = 'title',
  revision = 0,
  edits = false,
  preview = false,
  busy = false
let options = get('typeset', { size: 20, paper: 'ivory', sans: false, leading: 1.75 }),
  marks = []
async function api(action, fields = {}, signal) {
  const res = await fetch(apiPath, {
    signal,
    cache: 'no-store',
    credentials: 'same-origin',
    ...(action
      ? {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ action, ...fields }),
        }
      : {}),
  })
  if (
    action === 'codexAsk' &&
    res.ok &&
    res.headers.get('content-type')?.includes('text/event-stream')
  )
    return res
  const data = await res.json().catch(() => ({}))
  if (!res.ok || !('ok' in data))
    throw Error(data.error || 'The author service is unavailable. The book is still readable.')
  return data
}
const loadBook = (async () => {
  const text = off ? off.book : await fetch('./last-orders.md').then(r => r.text())
  baseBook = textToBook(text)
  if (!baseBook.length) throw Error('Missing manuscript')
  book = baseBook
  if (personal) book = get('draft')?.reader || get('myBook') || book
  if (!personal) {
    try {
      if (!navigator.onLine) throw Error('Offline')
      const data = await Promise.race([api(), new Promise((_, no) => setTimeout(no, 4000))])
      readingSource = data.published?.length ? 'published' : 'bundled'
      if (readingSource === 'published') book = data.published
    } catch {
      /* Static hosting and offline copies use the bundled edition. */
      readingSource = 'offline'
    }
  }
  marks = readingProgress('marks', [])
  const saved = publishedPosition()
  if (saved.id !== '00' || saved.p) $('#read span').textContent = 'Continue reading'
  return book
})()
function currentBook() {
  return preview ? draft : book
}
function formatted(text) {
  return esc(text)
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>')
}
function firstVisible() {
  const target = pages.getBoundingClientRect().top + 12
  const p = Array.from(page.querySelectorAll('[data-p]')).find(
    el => el.getBoundingClientRect().bottom >= target
  )
  return p ? +p.dataset.p : 0
}
// Do not attach a performance to reordered or rewritten paragraphs.
const pageTrail = new SoundTrail(sceneAudio)
const soundRows = new Map(
  keyedRows.map(([, k, bed, fx, , layer, delay, v, , echo]) => [
    k,
    { k, bed: bed?.slice(4), fx, layer, delay, v, echo },
  ])
)
let pageListening = false,
  pageLine = -1,
  pageTimer,
  pageNodes = [],
  pageRows = []
function resetPageSound(stop = true) {
  clearTimeout(pageTimer)
  pageTrail.reset()
  pageLine = -1
  if (stop) {
    pageListening = false
    $('#pageSound').setAttribute('aria-pressed', 'false')
    $('#pageSound').innerHTML = icon('audio') + 'Sound'
  }
}
function seekPage(paragraph) {
  clearTimeout(pageTimer)
  if (
    view !== 'reader' ||
    !pageListening ||
    !enabled ||
    !pageNodes.length ||
    document.hidden ||
    modal.open ||
    preview
  )
    return
  const n = paragraph
    ? pageNodes.indexOf(paragraph)
    : readingLine(
        pageNodes,
        pages.getBoundingClientRect().top,
        pages.clientHeight,
        pages.scrollTop < 18,
        pages.scrollTop + pages.clientHeight >= pages.scrollHeight - 4
      )
  if (n < 0 || (!paragraph && n === pageLine)) return
  pageTrail.move(pageRows, n, pageLine, {
    direct: !!paragraph || pageLine < 0,
    voice: get('japaneseDub', true),
    effects: get('foleyOn', true),
  })
  pageLine = n
}
$('#pageSound').onclick = () => {
  if (pageListening) return resetPageSound()
  if (!pageRows.length || preview) return
  if (!enabled) actions.sound()
  wakeMusic()
  if (!sceneAudio.ctx) return
  pageListening = true
  $('#pageSound').setAttribute('aria-pressed', 'true')
  $('#pageSound').innerHTML = icon('mute') + 'Pause'
  seekPage()
}
function progress() {
  if (view !== 'reader') return
  if (pageListening) {
    clearTimeout(pageTimer)
    pageTimer = setTimeout(seekPage, 145)
  }
  const max = pages.scrollHeight - pages.clientHeight
  const fraction = max ? pages.scrollTop / max : 1
  $('#percent').textContent = Math.round(fraction * 100) + '%'
  $('#scrub').value = 1000 * fraction
  const ch = currentBook()[idx]
  if (!preview) put('read', { id: ch.id, p: pages.scrollTop < 30 ? 0 : firstVisible(), fraction })
  const current = marks.some(m => m.id === ch.id && m.p === firstVisible())
  $('[data-action="mark"]').setAttribute('aria-pressed', String(current))
}
pages.onscroll = progress
$('#scrub').oninput = e =>
  (pages.scrollTop = (e.target.value / 1000) * (pages.scrollHeight - pages.clientHeight))
function goTo(p = 0, match = false) {
  if (!p && !match) {
    pages.scrollTop = 0
    progress()
    return
  }
  const el = page.querySelector('[data-p="' + p + '"]')
  if (el) {
    pages.scrollTop += el.getBoundingClientRect().top - pages.getBoundingClientRect().top - 9
    if (match) {
      el.classList.add('flash')
      setTimeout(() => el.classList.remove('flash'), 2350)
    }
  } else pages.scrollTop = 0
  progress()
}
function stylePage() {
  const r = $('#reader')
  r.dataset.paper = options.paper
  r.style.setProperty('--fontsize', options.size + 'px')
  r.style.setProperty('--leading', options.leading)
  r.style.setProperty('--pagefont', options.sans ? 'var(--ui)' : 'var(--serif)')
}
function renderChapter(i = 0, p = 0, match = false) {
  dismiss()
  const b = currentBook()
  idx = clamp(i, 0, b.length - 1)
  const ch = b[idx]
  stylePage()
  if (get('readingMusic', false)) changeTrack(chapterMusic())
  $('#list span').textContent = preview ? 'Preview · ' + ch.id : ch.id + '　' + ch.title
  $('#backChapter').disabled = !idx
  $('#nextChapter').disabled = idx === b.length - 1
  $('#reader [data-action="edit"]').title = preview ? 'Return to editor' : 'Author desk'
  page.innerHTML = `<div class="chapterHead"><div class="small">${ch.id === '00' ? 'Volume I　/　Prologue' : 'Chapter ' + esc(ch.id)}　·　${Math.max(1, Math.round(words(ch.body) / 215))} min</div>
  <h1>${esc(ch.title)}</h1></div>
  <img id="frontispiece" alt="" src="${sceneArt(ch.image)}">
  <div id="prose">${paragraphs(ch)
    .map((text, j, lines) =>
      text === '* * *'
        ? '<div class="break" role="separator">✧</div>'
        : `${paragraphArt.has(text) && paragraphArt.get(text) !== paragraphArt.get(lines[j - 1]) ? `<img class="readerInsert" data-still="${paragraphArt.get(text)}" alt="" loading="lazy" src="${art(paragraphArt.get(text))}">` : ''}<p data-p="${j}">${formatted(text)}</p>`
    )
    .join('')}</div>
  <div class="after"><button id="onward">${idx === b.length - 1 ? 'Return to title' : 'Next　·　' + esc(b[idx + 1].title)} ${icon('right')}</button></div>`
  $('#onward').onclick = () => (idx === b.length - 1 ? actions.home() : renderChapter(idx + 1))
  stopNote()
  // A desk publication can reorder or rewrite chapters. Never attach a stale
  // performance to new prose on the strength of its paragraph number alone.
  const bundled = baseBook.findIndex(base => base.id === ch.id && base.body === ch.body)
  const available = !preview && bundled >= 0
  resetPageSound(!available)
  $('#pageSound').hidden = !available
  pageNodes = available ? Array.from(page.querySelectorAll('p[data-p]')) : []
  pageRows = []
  for (const p of pageNodes) {
    const u = bookKeys[bundled][+p.dataset.p]
    pageRows.push(soundRows.get(u))
    if (audioForBook[u]) {
      p.dataset.say = audioForBook[u]
      p.title = 'Tap for Japanese dialogue'
      p.tabIndex = 0
      p.onkeydown = e => {
        if (e.target === p && e.key === 'Enter') p.click()
      }
    }
    if (bookPlates[u]) {
      const [name, alt, still] = bookPlates[u],
        cut = new Image()
      cut.dataset.art = name
      if (still) cut.classList.add('stillStreet')
      cut.src = sceneArt(name)
      cut.alt = alt
      cut.classList.add('readerInsert')
      p.after(cut)
    }
    if (spotForBook[u]) {
      const cut = new Image()
      cut.src = art(spotForBook[u])
      cut.className = 'readerProp'
      cut.alt = ''
      p.after(cut)
    }
  }
  for (const cut of page.querySelectorAll('img[data-still]')) {
    cut.alt = insertDescriptions[cut.dataset.still] || ''
  }
  goTo(p, match)
  observeText(ch)
}
portraitCover.addEventListener('change', () => {
  if (view === 'reader' && $('#frontispiece')) {
    const anchor = firstVisible()
    $('#frontispiece').src = sceneArt(currentBook()[idx].image)
    for (const plate of page.querySelectorAll('.readerInsert[data-art]'))
      plate.src = sceneArt(plate.dataset.art)
    if (anchor > 0) requestAnimationFrame(() => goTo(anchor))
  }
})
async function openBook(id) {
  try {
    await loadBook
  } catch {
    toast('Couldn’t load the manuscript. Please reopen this copy.')
    return
  }
  const saved = publishedPosition()
  preview = false
  show('reader')
  if (!get('readingMusic', false)) ctx?.suspend()
  else wakeMusic()
  renderChapter(
    book.findIndex(c => c.id === (id || saved.id)),
    id ? 0 : saved.p
  )
}
$('#read').onclick = () => openBook()
$('#backChapter').onclick = () => renderChapter(idx - 1)
$('#nextChapter').onclick = () => renderChapter(idx + 1)
const homePage = actions.home
actions.home = () => {
  if (view === 'reader' && preview) {
    preview = false
    show('writer')
    return
  }
  if (view === 'reader') $('#read span').textContent = 'Continue reading'
  homePage()
  if (started && enabled) wakeMusic()
}
actions.mark = () => {
  if (preview) {
    toast('Bookmarks belong to the reading edition.')
    return
  }
  const id = book[idx].id,
    p = firstVisible(),
    i = marks.findIndex(m => m.id === id && m.p === p)
  if (i >= 0) marks.splice(i, 1)
  else marks.push({ id, p, quote: paragraphs(book[idx])[p]?.slice(0, 84) || book[idx].title })
  const ok = put('marks', marks)
  toast(
    ok
      ? i < 0
        ? 'Passage bookmarked'
        : 'Bookmark removed'
      : 'Bookmarks last for this session only.'
  )
  progress()
}
actions.contents = () => {
  const b = currentBook()
  panel(
    'Contents',
    (preview || personal
      ? ''
      : `<a class="row" href="./reader/">${icon('audio')}<span>Read with sound<small>After Rain · Recorded edition</small></span></a>` +
        epubLink()) +
      b
        .map(
          (c, i) =>
            `<button class="row ${idx === i ? 'chosen' : ''}" data-index="${i}"><small>${c.id === '00' ? '•' : esc(c.id)}</small><span>${esc(c.title)}</span><small>${Math.max(1, Math.round(words(c.body) / 215))} min</small></button>`
        )
        .join('') +
      (!preview && marks.length
        ? '<h3 class="sectionLabel">Bookmarks</h3>' +
          marks
            .map(
              (m, i) =>
                `<button class="row" data-bm="${i}">${icon('mark')}<span>${esc(m.quote)}…<small>${esc(b.find(c => c.id === m.id)?.title || 'Earlier edition')}</small></span></button>`
            )
            .join('')
        : '')
  )
  $$('[data-index]').forEach(el => (el.onclick = () => renderChapter(+el.dataset.index)))
  $$('[data-bm]').forEach(
    el =>
      (el.onclick = () => {
        const m = marks[el.dataset.bm],
          i = b.findIndex(c => c.id === m.id)
        if (i < 0) return
        const exact = paragraphs(b[i]).findIndex(s => s.startsWith(m.quote))
        renderChapter(i, exact < 0 ? m.p : exact, true)
      })
  )
}
actions.find = () => {
  panel(
    'Find a passage',
    '<input id="query" type="search" aria-label="Search book" placeholder="Search the whole book"><div id="hits"></div>'
  )
  $('#query').focus()
  $('#query').oninput = e => {
    const term = e.target.value.trim().toLowerCase(),
      hits = []
    if (term)
      currentBook().forEach((ch, i) =>
        paragraphs(ch).forEach((s, j) => {
          const pos = s.toLowerCase().indexOf(term)
          if (pos !== -1)
            hits.push(
              `<button class="row" data-result="${i}/${j}"><span>${pos > 32 ? '…' : ''}${esc(s.slice(Math.max(0, pos - 32), pos + 85))}<small>${esc(ch.title)}</small></span></button>`
            )
        })
      )
    $('#hits').innerHTML = term
      ? `<p class="muted">${hits.length} passages${hits.length > 100 ? ' · First 100 shown' : ''}</p>` +
        hits.slice(0, 100).join('')
      : ''
    $$('[data-result]').forEach(
      b => (b.onclick = () => renderChapter(...b.dataset.result.split('/').map(Number), true))
    )
  }
}
actions.typeset = () => {
  panel(
    'Reading settings',
    `<div class="line"><span>Text size</span><button class="soft" data-size="-2">A−</button><span id="size">${options.size}</span><button class="soft" data-size="2">A+</button></div>
  <div class="line">${['ivory', 'white', 'night'].map(v => `<button class="soft" data-paper-set="${v}">${v}</button>`).join('')}</div>
  <div class="line"><button class="soft" id="type">${options.sans ? 'Use serif' : 'Use sans serif'}</button><button class="soft" id="leading">${options.leading > 1.8 ? 'Standard spacing' : 'Loose spacing'}</button></div>
  <div class="line"><button class="soft" id="readingMusic">${icon('music')}${get('readingMusic', false) ? 'Music on' : 'Music off'}</button><button class="ink" data-action="dismiss">Done</button></div>`
  )
  function apply() {
    const p = firstVisible()
    const top = pages.scrollTop < 10
    stylePage()
    goTo(top ? 0 : p)
    put('typeset', options)
    actions.typeset()
  }
  $$('[data-size]').forEach(
    b =>
      (b.onclick = () => {
        options.size = clamp(options.size + +b.dataset.size, 16, 32)
        apply()
      })
  )
  $$('[data-paper-set]').forEach(
    b =>
      (b.onclick = () => {
        options.paper = b.dataset.paperSet
        apply()
      })
  )
  $('#type').onclick = () => {
    options.sans = !options.sans
    apply()
  }
  $('#leading').onclick = () => {
    options.leading = options.leading > 1.8 ? 1.75 : 2
    apply()
  }
  $('#readingMusic').onclick = () => {
    const on = !get('readingMusic', false)
    put('readingMusic', on)
    if (on) {
      enabled = true
      put('sound', true)
      audioButtons()
      wakeMusic()
      changeTrack(chapterMusic())
    } else mix()
    actions.typeset()
  }
}
document.addEventListener('keydown', e => {
  if (
    view !== 'reader' ||
    modal.open ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.matches('input,textarea')
  )
    return
  if (e.key === 'Escape') actions.home()
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    const forward = e.key === 'ArrowRight'
    if (forward && pages.scrollTop + pages.clientHeight >= pages.scrollHeight - 4)
      $('#nextChapter').click()
    else if (!forward && pages.scrollTop < 3) $('#backChapter').click()
    else
      pages.scrollBy({
        top: (forward ? 1 : -1) * pages.clientHeight * 0.86,
        behavior: reduce.matches ? 'instant' : 'smooth',
      })
  }
})

// The standalone author's copy only writes on this device. Hosted editing always
// requires a server session. No password, credential or hosted draft is cached.
const deskChats = new Map()
let deskRows = [],
  sceneNumber = 1,
  outlines = [],
  makeNotes
async function getDeskData() {
  const data = personal
    ? JSON.parse(localStorage.getItem('limbinal.codex.v1') || '{}')
    : await api('codexOpen')
  return data
}
async function loadMargin(active) {
  try {
    const module = window.LimbinalTools || (await import('./codex.mjs'))
    const data = await getDeskData()
    if (active !== draft || view !== 'writer' || !draft.length) return
    makeNotes = module.writingNotes
    deskRows = data.rows || []
    outlines = makeNotes(draft, volumeLines, lexicon, data.rows)
    refreshMargin()
  } catch {
    /* Writing remains available independently of optional notes. */
  }
}
const deskChapter = id => (+id ? 'Chapter ' + Number(id) : 'Prologue')
function sceneStarts(text) {
  return [
    0,
    ...Array.from(
      text.matchAll(/^\* \* \*[ \t]*$/gm),
      m => m.index + m[0].length + text.slice(m.index + m[0].length).match(/^\s*/)[0].length
    ),
  ]
}
function moveCursor(start, end = start) {
  const copy = $('#copy')
  copy.focus()
  copy.setSelectionRange(start, end)
  const mirror = copy.cloneNode()
  mirror.removeAttribute('id')
  mirror.style.cssText =
    'position:fixed;left:-200vw;top:0;height:0;min-height:0;width:' +
    copy.offsetWidth +
    'px;visibility:hidden;overflow:auto;'
  for (const prop of [
    'font',
    'letterSpacing',
    'lineHeight',
    'padding',
    'border',
    'boxSizing',
    'scrollbarGutter',
  ])
    mirror.style[prop] = getComputedStyle(copy)[prop]
  mirror.value = copy.value.slice(0, start)
  copy.after(mirror)
  copy.scrollTop = Math.max(0, mirror.scrollHeight - copy.clientHeight / 3)
  mirror.remove()
  refreshMargin()
}
function refreshMargin() {
  const c = draft[editIdx]
  if (!c || view !== 'writer') return
  const text = c.body,
    starts = sceneStarts(text)
  sceneNumber = starts.filter(start => start <= $('#copy').selectionStart).length
  $('#sceneNav').innerHTML = starts
    .map((start, i) => {
      const block = text
        .slice(start, starts[i + 1])
        .replace(/\* \* \*\s*$/, '')
        .trim()
      const note =
        deskRows.find(
          a =>
            a.type === 'Scene note' && a.from === c.id && Number(a.fields['Scene number']) === i + 1
        ) || outlines.find(s => s.chapter === c.id && s.number === i + 1)
      return `<button data-offset="${start}" aria-current="${sceneNumber === i + 1}"><b>Scene ${i + 1}</b><small>${words(block).toLocaleString()} words</small><span>${esc((note?.title || block || 'New scene').slice(0, 125))}</span></button>`
    })
    .join('')
  const note = deskRows.find(
    a =>
      a.type === 'Scene note' && a.from === c.id && Number(a.fields['Scene number']) === sceneNumber
  )
  const outline = outlines.find(s => s.chapter === c.id && s.number === sceneNumber)
  $('#sceneMemo').textContent = note
    ? [note.body, note.fields.Objective, note.fields.Choice].filter(Boolean).join('\n\n')
    : [outline?.body, outline?.people?.join(' · ')].filter(Boolean).join('\n\n')
}
$('#sceneNav').onclick = e => {
  const b = e.target.closest('button')
  if (b) moveCursor(Number(b.dataset.offset))
}
$('#quiet').onclick = () => {
  const on = $('#writer').classList.toggle('quiet')
  $('#quiet').setAttribute('aria-pressed', String(on))
  $('#quiet').textContent = on ? 'Show notes' : 'Focus'
  $('#copy').focus()
}
$('#writingMode').onclick = () => $('#copy').focus()
$('#splitScene').onclick = () => {
  const copy = $('#copy'),
    at = copy.selectionEnd
  copy.setRangeText('\n\n* * *\n\n', at, at, 'end')
  copy.dispatchEvent(new Event('input', { bubbles: true }))
  moveCursor(copy.selectionEnd)
}
for (const type of ['click', 'keyup', 'select']) $('#copy').addEventListener(type, refreshMargin)
for (const el of document.querySelectorAll('#writer [data-space]'))
  el.onclick = () => loadDesk(el.dataset.space)

let versions = []
const cloneBook = b => b.map(ch => ({ ...ch }))
function draftStats() {
  refreshMargin()
  $('#editStats').textContent =
    words($('#copy').value).toLocaleString() +
    ' words · ' +
    sceneStarts($('#copy').value).length +
    ' scenes'
  $('#saveState').textContent = busy ? 'Saving…' : edits ? 'Unsaved changes' : 'Up to date'
}
function selectDraft(i) {
  editIdx = clamp(i, 0, draft.length - 1)
  $('#bookSelect').innerHTML = draft
    .map((c, j) => `<option value="${j}">${esc(deskChapter(c.id) + ' · ' + c.title)}</option>`)
    .join('')
  $('#bookSelect').value = String(editIdx)
  $('#plate').value = draft[editIdx].image
  $('#chapterTitle').value = draft[editIdx].title
  $('#copy').value = draft[editIdx].body
  $('#copy').setSelectionRange(0, 0)
  $('#copy').scrollTop = 0
  draftStats()
}
function editor(data) {
  deskRows = []
  outlines = []
  deskChats.clear()
  draft = cloneBook(data.draft || book)
  versions = data.versions || []
  revision = data.revision || 0
  edits = false
  show('writer')
  $('#editMode').textContent = personal
    ? 'Private copy · Saves here. Export to back up or move drafts.'
    : 'Website draft · Only Publish changes the public book.'
  $('#publish').textContent = personal ? 'Use in reader' : 'Publish'
  $('#logout').hidden = !!personal
  $('#password').hidden = personal || !data.changeable
  selectDraft(origin === 'reader' ? idx : 0)
  if (openCodexOnEntry) {
    openCodexOnEntry = false
    loadDesk(location.hash === '#studio' ? 'Studio' : 'Articles')
  } else loadDesk('Plan')
}
actions.password = () => {
  if (busy || personal) return
  panel(
    'Change password',
    `<form id="changePass"><p>This signs out other author sessions. Save the new password in your password manager.</p>
    <label>Current password<input id="oldPassword" type="password" autocomplete="current-password" required></label>
    <label>New password · 14 to 256 characters<input id="newPassword" type="password" autocomplete="new-password" minlength="14" maxlength="256" required></label>
    <label>Confirm new password<input id="repeatPassword" type="password" autocomplete="new-password" required></label>
    <p role="alert" id="passError"></p>
    <button class="ink" type="submit">Change password</button></form>`
  )
  $('#oldPassword').focus()
  const form = $('#changePass'),
    msg = $('#passError'),
    submit = form.querySelector('button')
  form.onsubmit = async e => {
    e.preventDefault()
    if (submit.disabled) return
    const next = $('#newPassword').value,
      secret = $('#oldPassword').value
    if (next !== $('#repeatPassword').value) {
      msg.textContent = 'The two new passwords differ.'
      return
    }
    submit.disabled = true
    try {
      await api('password', { secret, next })
      if (form.isConnected) dismiss()
      toast('Password changed. Other author sessions have expired.')
    } catch (err) {
      msg.textContent = err.message
    } finally {
      submit.disabled = false
      form.reset()
    }
  }
}
function login(resume = false) {
  panel(
    'Author access',
    `<p>Drafts stay private until you publish.</p>
    <form id="login">
      <label for="secret">Editor password</label>
      <div class="credential"><input type="password" id="secret" autocomplete="current-password" aria-describedby="bad" required><button type="button" id="visibility">Show</button></div>
      <p class="muted" id="bad" role="alert"></p>
      <button class="ink" type="submit">Unlock author desk</button>
    </form>`
  )
  const field = $('#secret')
  field.focus()
  $('#visibility').onclick = e => {
    const hidden = field.type === 'password'
    field.type = hidden ? 'text' : 'password'
    e.currentTarget.textContent = hidden ? 'Hide' : 'Show'
    field.focus()
  }
  $('#login').onsubmit = async e => {
    e.preventDefault()
    const secret = $('#secret').value
    const form = e.currentTarget
    if (form.querySelector('[type=submit]').disabled) return
    form.querySelector('[type=submit]').disabled = true
    field.value = ''
    field.type = 'password'
    $('#visibility').textContent = 'Show'
    try {
      const data = await api('login', { secret })
      if (!form.isConnected || !modal.open) return
      if (resume) {
        dismiss()
        toast('Signed in. Your unsaved text is still here.')
      } else editor(data)
    } catch (err) {
      if (form.isConnected) $('#bad').textContent = err.message
    } finally {
      form.querySelector('[type=submit]').disabled = false
    }
  }
}
actions.edit = async () => {
  if (preview) {
    preview = false
    show('writer')
    return
  }
  origin = view
  await loadBook
  if (personal) {
    editor(get('draft', { draft: book }))
    return
  }
  try {
    editor(await api('open'))
  } catch {
    login()
  }
}
$('#plate').innerHTML = chapterArt
  .map(k => '<option value="' + k + '">' + k.replace('-then', ' · past') + '</option>')
  .join('')
$('#plate').onchange = e => {
  draft[editIdx].image = e.target.value
  edits = true
  draftStats()
}
$('#bookSelect').onchange = e => selectDraft(+e.target.value)
$('#chapterTitle').oninput = e => {
  draft[editIdx].title = e.target.value
  $('#bookSelect').selectedOptions[0].textContent =
    deskChapter(draft[editIdx].id) + ' · ' + e.target.value
  edits = true
  draftStats()
}
$('#copy').oninput = e => {
  draft[editIdx].body = e.target.value
  if (
    sceneStarts(e.target.value).length !==
    outlines.filter(s => s.chapter === draft[editIdx].id).length
  )
    outlines = outlines.filter(s => s.chapter !== draft[editIdx].id)
  edits = true
  draftStats()
}
actions.add = () => {
  if (draft.length >= 80) {
    toast('Maximum 80 sections in this edition.')
    return
  }
  draft.push({
    id: String(Number(draft.at(-1).id) + 1),
    image: 'cover',
    title: 'New chapter',
    body: '',
  })
  edits = true
  selectDraft(draft.length - 1)
  $('#chapterTitle').select()
}
actions.export = () => {
  const link = document.createElement('a')
  link.download = 'Limbinal-Volume-I-Draft.md'
  link.href = URL.createObjectURL(
    new Blob([toText(draft)], { type: 'text/markdown;charset=utf-8' })
  )
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 4000)
}
function valid(quiet = false) {
  const issue = draft.find(
    ch =>
      !chapterArt.includes(ch.image) ||
      (!quiet && (!ch.title.trim() || !ch.body.trim())) ||
      ch.title.includes('|') ||
      /^# /m.test(ch.body) ||
      ch.body.length > 75000
  )
  if (issue) {
    if (!quiet)
      toast(
        'Section ' +
          issue.id +
          ' needs text and a title. Avoid vertical bars in titles and # headings in the body. Limit each chapter to 75,000 characters.'
      )
    return false
  }
  if (toText(draft).length > 350000) {
    if (!quiet) toast('This edition has a 350,000 character limit. Export to keep the full text.')
    return false
  }
  return true
}
actions.proof = () => {
  if (!valid()) return
  preview = true
  show('reader')
  renderChapter(editIdx)
  toast('Draft preview · Back returns to editing')
}
async function storeDraft(publish, quiet = false) {
  if (busy || !valid(quiet)) {
    if (quiet) throw Error('Check chapter length and remove # headings or title bars.')
    return
  }
  const snapshot = cloneBook(draft)
  busy = true
  draftStats()
  try {
    if (personal) {
      const previous = get('draft')
      if ((previous?.revision || 0) !== revision)
        throw Error(
          'A newer draft is saved on this device. Export this copy and reopen the author desk.'
        )
      const before = previous?.draft || book
      const nextVersions = [{ when: Date.now(), book: before }, ...versions].slice(0, 5)
      if (
        !put('draft', {
          draft: snapshot,
          revision: revision + 1,
          versions: nextVersions,
          reader: publish ? snapshot : previous?.reader || book,
        })
      )
        throw Error('Storage full. Use Export to keep your changes.')
      revision++
      versions = nextVersions
    } else {
      const data = await api(publish ? 'publish' : 'save', { revision, book: snapshot })
      revision = data.revision
      versions = data.versions
    }
    if (publish) book = snapshot
    edits = JSON.stringify(snapshot) !== JSON.stringify(draft)
    if (!quiet)
      toast(
        publish
          ? personal
            ? 'Your reader now uses this edition.'
            : 'Published to the website.'
          : 'Draft saved.'
      )
  } catch (err) {
    if (quiet) throw err
    if (err.message === 'Sign in again.') login(true)
    else
      panel(
        'Changes are still open',
        `<p>${esc(err.message)}</p><p>Export a copy before closing. A newer draft will never be overwritten automatically.</p><button class="ink" data-action="export">Export manuscript</button>`
      )
  } finally {
    busy = false
    draftStats()
  }
}
actions.save = () => storeDraft(false)
actions.publish = () => {
  if (!valid() || busy) return
  panel(
    personal ? 'Update this reader?' : 'Publish this edition?',
    `<p>${personal ? 'This changes the reading copy in this browser only.' : 'The complete draft will replace the text visible to every reader.'} The visual novel script stays separate.</p><div class="line"><button class="soft" data-action="dismiss">Cancel</button><button class="ink" id="confirmPub">${personal ? 'Update reader' : 'Publish all chapters'}</button></div>`
  )
  $('#confirmPub').onclick = () => {
    dismiss()
    storeDraft(true)
  }
}
function previousEdition() {
  if (!personal) return null
  try {
    const prior = JSON.parse(localStorage.getItem('last-orders.2.draft'))
    if (prior?.draft || prior?.reader) return prior.draft || prior.reader
    const data = JSON.parse(localStorage.getItem('last-orders.1.draft'))
    return data?.draft || data?.reader || JSON.parse(localStorage.getItem('last-orders.1.myBook'))
  } catch {
    return null
  }
}
actions.versions = () => {
  if (busy) return
  panel(
    'Earlier drafts',
    `<p class="muted">Choose a copy to bring into the editor. This replaces any unsaved text. Save or publish separately.</p>` +
      versions
        .map(
          (v, i) =>
            `<button class="row" data-rev="${i}">${icon('history')} ${new Date(v.when).toLocaleString()}</button>`
        )
        .join('') +
      (previousEdition()?.length
        ? '<button id="legacy" class="row">Export an earlier Last Orders draft · Original browser copy</button>'
        : '') +
      '<button id="importDraft"  class="row">Import an exported manuscript</button><input id="upload" type="file" accept=".md,.txt" hidden><p id="fileStatus" role="alert"></p><button class="row" data-rev="-1">Original edition</button><button class="row" data-rev="-2">Current reading copy</button>'
  )
  if ($('#legacy'))
    $('#legacy').onclick = () => {
      const link = document.createElement('a')
      link.download = 'Limbinal-Legacy-Backup.md'
      link.href = URL.createObjectURL(
        new Blob([toText(previousEdition())], { type: 'text/markdown;charset=utf-8' })
      )
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 4000)
    }
  $('#importDraft').onclick = () => $('#upload').click()
  $('#upload').onchange = async e => {
    const f = e.target.files[0],
      msg = $('#fileStatus')
    if (!f) return
    try {
      if (f.size > 1500000) throw Error()
      const text = (await f.text()).replace(/\r\n?/g, '\n').trim()
      if (!/^# Limb?inal\n/.test(text) || text.length > 350000) throw Error()
      const restored = textToBook(text)
      if (
        !restored.length ||
        restored.length > 80 ||
        new Set(restored.map(c => c.id)).size !== restored.length ||
        !restored.every(
          c =>
            /^\d{2,3}$/.test(c.id) &&
            chapterArt.includes(c.image) &&
            c.title?.trim() &&
            !c.title.includes('|') &&
            c.title.length <= 120 &&
            c.body.trim() &&
            c.body.length <= 75000
        )
      )
        throw Error()
      if (!msg.isConnected || !modal.open) return
      panel(
        'Load this manuscript?',
        '<p>' +
          restored.length +
          ' sections from ' +
          esc(f.name) +
          '. This replaces open text. Save or update the reader separately.</p><div class="line"><button class="soft" data-action="dismiss">Cancel</button><button class="ink" id="allowImport">Load into editor</button></div>'
      )
      $('#allowImport').onclick = () => {
        deskChats.clear()
        outlines = []
        draft = restored
        loadMargin(draft)
        edits = true
        selectDraft(0)
        dismiss()
      }
    } catch {
      msg.textContent =
        'Choose a Limbinal Markdown export with its original section headers. The open text is unchanged.'
    }
  }
  $$('[data-rev]').forEach(
    b =>
      (b.onclick = () => {
        const i = +b.dataset.rev
        draft = cloneBook(i === -2 ? book : i === -1 ? baseBook : versions[i].book)
        edits = true
        deskChats.clear()
        outlines = []
        loadMargin(draft)
        selectDraft(editIdx)
        dismiss()
      })
  )
}
function leaveDesk(signOut) {
  if (busy) return
  const go = async () => {
    if (signOut) {
      try {
        await api('logout')
      } catch {
        toast('Could not sign out. Please try again.')
        return
      }
    }
    draft = []
    deskRows = []
    outlines = []
    deskChats.clear()
    $('#sceneNav').replaceChildren()
    $('#sceneMemo').textContent = ''
    versions = []
    edits = false
    $('#copy').value = ''
    $('#chapterTitle').value = ''
    $('#bookSelect').replaceChildren()
    if (origin === 'reader') openBook()
    else actions.home()
  }
  if (!edits) {
    go()
    return
  }
  panel(
    'Discard unsaved changes?',
    `<div class="line"><button class="soft" data-action="dismiss">Keep editing</button><button class="ink" id="discard">Discard and close</button></div>`
  )
  $('#discard').onclick = go
}
actions.closeEditor = () => leaveDesk(false)
actions.logout = () => leaveDesk(true)
window.addEventListener('beforeunload', e => {
  if (edits || busy) {
    e.preventDefault()
    e.returnValue = true
  }
})

// Lazy author workspace. Capture current text, including unsaved edits, without publishing it.
$('#openCodex').onclick = () => loadDesk('Articles')
let openingDesk = false
async function loadDesk(initialTab) {
  if (busy || !draft.length || openingDesk) return
  openingDesk = true
  $('#openCodex').disabled = true
  const active = draft
  try {
    const { openCodex, writingNotes } = window.LimbinalTools || (await import('./codex.mjs'))
    const data = await getDeskData()
    if (view !== 'writer' || active !== draft) return
    const copy = $('#copy')
    const cards = {}
    for (const [id, value] of Object.entries(fieldCards)) {
      const wrap = document.createElement('div')
      wrap.innerHTML = value.html
      cards[id] = [...wrap.querySelectorAll('div')]
        .map(el => el.querySelector('dt').textContent + ' · ' + el.querySelector('dd').textContent)
        .join('\n')
    }
    makeNotes = writingNotes
    outlines = makeNotes(draft, volumeLines, lexicon, data.rows)
    deskRows = data.rows || []
    refreshMargin()
    openCodex({
      initialTab,
      sceneNumber,
      conversations: deskChats,
      book: draft,
      markDraft: () => {
        edits = true
      },
      saveBook: () => storeDraft(false, true),
      exportBook: actions.export,
      guide: lexicon,
      lines: volumeLines,
      cards,
      data,
      art,
      chapter: draft[editIdx].id,
      selection: copy.value.slice(copy.selectionStart, copy.selectionEnd),
      ask: data.ai ? (prompt, signal) => api('codexAsk', { prompt, stream: true }, signal) : null,
      saveChat: personal ? null : (chat, remove) => api('chatSave', { chat, remove }),
      save: async (rows, revision) => {
        if (!personal) {
          const result = await api('codexSave', { rows, revision })
          deskRows = rows
          outlines = makeNotes(draft, volumeLines, lexicon, rows)
          refreshMargin()
          return result
        }
        const prev = JSON.parse(localStorage.getItem('limbinal.codex.v1') || '{}')
        if ((prev.revision || 0) !== revision)
          throw Error('Another tab saved first. Export before reopening.')
        const next = { rows, revision: revision + 1 }
        localStorage.setItem('limbinal.codex.v1', JSON.stringify(next))
        deskRows = rows
        outlines = makeNotes(draft, volumeLines, lexicon, rows)
        refreshMargin()
        return next
      },
      jump: (id, text, number) => {
        selectDraft(draft.findIndex(c => c.id === id))
        if (!text) return moveCursor(0)
        const block = [...copy.value.matchAll(/(?:^|\n\s*\n)(\S[\s\S]*?)(?=\n\s*\n|$)/g)][number]
        const start =
          block && block[1].trim() === text
            ? block.index + block[0].indexOf(block[1])
            : copy.value.indexOf(text)
        if (start >= 0) moveCursor(start, start + text.length)
      },
    })
  } catch (error) {
    toast(error.message)
  } finally {
    openingDesk = false
    $('#openCodex').disabled = false
  }
}

// A direct author link still goes through the normal server session and login.
let openCodexOnEntry = !personal && ['#codex', '#studio'].includes(location.hash)
if (openCodexOnEntry || (!personal && location.hash === '#plan'))
  actions.edit().catch(() => toast('Could not load the manuscript. Reopen the author desk.'))
