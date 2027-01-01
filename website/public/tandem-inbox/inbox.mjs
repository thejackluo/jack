import { testChats } from './sample.mjs'
import { imageType, maxBytes } from './media.mjs'
import { webLink, linkPattern, preview } from './history.mjs'
import { probe, prepare, signIn } from './bridge.mjs'
const $ = (id) => document.getElementById(id)
const hide = (id, hidden = true) => {
  $(id).hidden = hidden
}
const say = (id, t) => {
  $(id).textContent = t
}
const on = (id, fn) => {
  $(id).onclick = fn
}
const make = (tag, cls = '', text = '') => {
  const el = document.createElement(tag)
  el.className = cls
  el.textContent = text
  return el
}
const clock = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })
const day = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
const today = (ts) => day.format(ts) === day.format(Date.now())
const at = (ts) =>
  today(ts)
    ? clock.format(ts)
    : new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
const drafts = new Map(),
  sending = new Set(),
  receipts = new Map()
const input = $('compose'),
  scroll = $('scroll')
let generation = 0,
  live = null,
  sample = null,
  selected = '',
  rooms = [],
  state = '',
  redraw,
  verification,
  idle,
  sdk
const room = () => rooms.find((r) => r.id === selected)
const ready = () => !!(sample || live?.online)
function screen(id) {
  for (const name of ['workspace', 'welcome', 'credentials']) hide(name, id !== name)
  const active = id === 'workspace'
  document.body.classList.toggle('active', active)
  hide('signout', !active)
  hide('foot', active)
  window.scrollTo(0, 0)
}
function status(next) {
  if (next === 'expired') return exit('Beeper signed this session out.')
  state = next
  const labels = {
    sample: 'Sample inbox',
    live: 'Beeper',
    loading: 'Syncing with Beeper…',
    offline: 'Reconnecting…',
  }
  say('connection', labels[state])
  $('signal').classList.toggle('live', state === 'live')
  hide('refresh', state !== 'offline')
  hide('verify', state !== 'live')
  updateComposer()
}
const files = new Map(),
  replies = new Map(),
  marks = new Map(),
  loading = new Set(),
  marking = new Set()
const downloads = new Map(),
  sampleUrls = new Set(),
  originals = new Map()
let filter = 'All',
  unreadOnly = false,
  lastRender = '',
  lastList = '',
  selection = 0,
  panelVersion = 0,
  limit = 60
const icon = (name) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#' + name)
  svg.append(use)
  return svg
}
function action(label, cls, fn, glyph) {
  const btn = make('button', cls, glyph ? '' : label)
  btn.title = label
  btn.setAttribute('aria-label', label)
  btn.onclick = fn
  if (glyph) btn.append(icon(glyph))
  return btn
}
function noChats() {
  if (state === 'offline') return 'Check your connection to Beeper.'
  if (state === 'loading')
    return 'Loading up to five events per room. Older messages load when you open a chat.'
  return 'No matching rooms. Check that the account uses Beeper Cloud. On-device conversations stay on your device.'
}
function showPanel(title, ...nodes) {
  say('title', title)
  $('content').replaceChildren(...nodes)
  if (!$('panel').open) $('panel').showModal()
  return ++panelVersion
}
on('dismiss', () => $('panel').close())
$('panel').onclose = () => {
  panelVersion++
  say('content', '')
  say('title', '')
}
function personRow(person) {
  const row = make('div', 'row member')
  const body = make('div', 'who', person.name)
  if (!sample) body.append(make('span', 'sub', person.id))
  row.append(face(make('span'), person), body)
  return row
}
async function profile() {
  const r = room()
  if (!r) return
  const header = make('div', 'profileCard')
  header.append(
    face(make('span'), r),
    make('strong', '', r.name),
    make('small', 'sub', r.network + ' · ' + (sample ? 'Sample' : r.secure ? 'Encrypted room' : 'Read only')),
  )
  const list = make('div', 'members', 'Loading participants…')
  const version = showPanel('Conversation', header, list)
  try {
    const people = sample ? r.members : await live.members(r.id)
    if (version !== panelVersion) return
    list.replaceChildren(make('h3', '', people.length + ' participants'), ...people.map(personRow))
  } catch {
    if (version === panelVersion) list.textContent = 'Participants unavailable.'
  }
}
on('profile', profile)
on('details', profile)
on('guide', () => $('instructions').showModal())
function previewScene() {
  const el = make('div', 'scene')
  el.role = 'img'
  el.setAttribute('aria-label', 'A coastal train at sunset')
  return el
}
// Only visible tiles request authenticated media. Cache blobs in this tab, never in storage.
const queue = [],
  deferred = new WeakMap()
// Stop observing discarded off-screen rows even if they never intersected.
new MutationObserver((records) => {
  for (const record of records)
    for (const el of record.removedNodes) {
      if (el.nodeType !== 1 || el.isConnected) continue
      observer.unobserve(el)
      for (const child of el.querySelectorAll('.avatar,.attachment,.quote')) observer.unobserve(child)
    }
}).observe(document.body, { subtree: true, childList: true })
let pinned = true
const resize = new ResizeObserver(() => {
  if (pinned && !loading.has(selected) && selected) latest()
})
resize.observe($('messages'))
resize.observe(scroll)
let active = 0
const observer = new IntersectionObserver(
  (entries) => {
    for (const item of entries) {
      if (!item.isIntersecting) continue
      observer.unobserve(item.target)
      const job = deferred.get(item.target)
      if (job) queue.push([item.target, job])
      deferred.delete(item.target)
    }
    drain()
  },
  { rootMargin: '100px' },
)
function drain() {
  while (queue.length && active < 5) {
    const [el, job] = queue.shift()
    if (!el.isConnected) continue
    active++
    job().finally(() => {
      active--
      drain()
    })
  }
}
function lazy(el, job) {
  deferred.set(el, job)
  observer.observe(el)
}
function prune() {
  let bytes = 0
  for (const [key, record] of Array.from(downloads).reverse()) {
    if (!record.src) continue
    bytes += record.size
    if (
      bytes < 64 * 1024 * 1024 ||
      document.querySelector('[src="' + record.src + '"],[href="' + record.src + '"]')
    )
      continue
    URL.revokeObjectURL(record.src)
    downloads.delete(key)
  }
}
async function source(id, media) {
  if (media.local) return media.local
  const key = JSON.stringify([media.url, media.file, media.mime, media.avatar])
  const cached = downloads.get(key)
  if (cached) {
    downloads.delete(key)
    downloads.set(key, cached)
    return cached.promise
  }
  const epoch = generation,
    record = {}
  record.promise = live
    .media(id, media)
    .then((blob) => {
      if (epoch !== generation) throw Error('Closed')
      record.src = URL.createObjectURL(blob)
      record.size = blob.size
      setTimeout(prune, 100)
      return record.src
    })
    .catch((err) => {
      if (epoch === generation) downloads.delete(key)
      throw err
    })
  downloads.set(key, record)
  return record.promise
}
function face(el, r, id = selected) {
  const name = r.name || r.sender || 'Contact'
  const index = [...name].reduce((acc, x) => acc + x.codePointAt(0), 0) % 5
  el.className = 'avatar shade' + index
  delete el.dataset.avatar
  el.textContent = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => [...s][0] || '')
    .join('')
    .toUpperCase()
    .slice(0, 4)
  if (Number.isInteger(r.photo)) {
    el.className = 'avatar photo p' + r.photo
    el.textContent = ''
  } else if (!r.avatar && r.members?.length > 1) {
    el.className = 'avatar stack'
    el.replaceChildren(...r.members.slice(0, 3).map((p) => face(make('span'), p, id)))
  } else if (r.avatar && live) {
    const uri = r.avatar,
      file = r.avatarFile
    el.dataset.avatar = uri
    lazy(el, async () => {
      try {
        const src = await source(id, { url: uri, avatar: true, file })
        if (!el.isConnected || !live || el.dataset.avatar !== uri) return
        const img = make('img')
        img.alt = ''
        img.onerror = () => img.remove()
        img.src = src
        el.append(img)
      } catch {}
    })
  }
  return el
}
function badge(network) {
  const ig = network === 'Instagram'
  const el = make('i', ig ? 'network ig' : 'network wa')
  el.title = network
  el.append(icon(ig ? 'ig' : 'wa'))
  return el
}
function renderList() {
  const q = $('search').value.toLocaleLowerCase().trim()
  const list = rooms.filter(
    (r) =>
      (filter === 'All' || r.network === filter) &&
      (!unreadOnly || r.unread) &&
      (r.name.toLocaleLowerCase().includes(q) ||
        r.members?.some((person) => person.name.toLocaleLowerCase().includes(q))),
  )
  const first = list.find((r) => r.network === 'Instagram') || list[0]
  hide('recent', !first)
  if (first) {
    say('recent', 'Open ' + first.name)
    on('recent', () => openChat(first.id))
  }
  const visible = list.slice(0, limit)
  say('number', String(list.length))
  hide('emptyThreads', !!list.length)
  say('emptyThreads', rooms.length ? 'No conversations match these filters.' : noChats())
  say(
    'blankHeading',
    rooms.length
      ? 'Choose a conversation'
      : state === 'loading'
        ? 'Syncing conversations…'
        : 'No conversations yet',
  )
  say(
    'blankText',
    first
      ? 'Choose a chat or jump to your most recent ' + first.network + ' conversation.'
      : rooms.length
        ? 'Adjust the filters to see more conversations.'
        : noChats(),
  )
  const signature = JSON.stringify([
    selected,
    list.length,
    visible.map((r) => [
      r.id,
      r.name,
      r.network,
      r.avatar,
      r.members,
      r.last?.ts,
      r.last?.text,
      r.last?.sender,
      r.unread,
      r.count,
      drafts.get(r.id),
      files.get(r.id)?.file.name,
    ]),
  ])
  if (signature === lastList) return
  lastList = signature
  const nodes = visible.map((r) => {
    const b = make('button', 'contact'),
      desc = make('span', 'summary'),
      ts = make('span', 'at', r.last ? at(r.last.ts) : '')
    b.setAttribute('aria-current', String(r.id === selected))
    b.dataset.id = r.id
    b.onclick = () => openChat(r.id)
    const draft = drafts.get(r.id) || files.get(r.id)?.file.name
    const preview = draft
      ? 'Draft · ' + draft
      : r.last
        ? (r.last.mine
            ? 'You: '
            : r.last.sender && r.last.sender !== r.name
              ? r.last.sender.split(' ')[0] + ': '
              : '') + r.last.text
        : 'View conversation'
    desc.append(make('b', '', r.name), make('small', draft ? 'draft' : '', preview.slice(0, 180)))
    if (r.unread) {
      b.classList.add('unread')
      ts.append(make('i', r.count ? 'count' : 'dot', r.count > 99 ? '99+' : r.count || ''))
    }
    const tile = make('span', 'tile')
    tile.append(face(make('span'), r, r.id), badge(r.network))
    b.append(tile, desc, ts)
    return b
  })
  if (list.length > limit)
    nodes.push(
      action('Show more', 'more', () => {
        limit += 60
        renderList()
      }),
    )
  const focus = document.activeElement?.dataset?.id
  $('threads').replaceChildren(...nodes)
  if (focus) nodes.find((n) => n.dataset.id === focus)?.focus({ preventScroll: true })
}
function filters() {
  $('onlyUnread').setAttribute('aria-pressed', String(unreadOnly))
  for (const btn of $('filters').children)
    btn.setAttribute('aria-pressed', String(filter === btn.textContent.trim()))
  limit = 60
  $('threads').scrollTop = 0
  renderList()
}
for (const btn of $('filters').children)
  btn.onclick = () => {
    filter = btn.textContent.trim()
    filters()
  }
on('onlyUnread', () => {
  unreadOnly = !unreadOnly
  filters()
})
on('mark', async () => {
  const r = room(),
    epoch = generation
  if (!r || marking.has(r.id)) return
  const unread = !r.unread
  marking.add(r.id)
  $('mark').disabled = true
  try {
    if (!sample) await live.mark(r.id, unread)
    if (epoch !== generation) return
    marks.set(r.id, { unread, last: r.last?.id })
    receipts.set(r.id, unread ? 'Marked unread' : 'Marked read')
  } catch {
    if (epoch === generation) receipts.set(r.id, 'Could not update read status. Try again.')
  } finally {
    if (epoch === generation) {
      marking.delete(r.id)
      render()
    }
  }
})
function updateComposer() {
  const r = room(),
    busy = sending.has(selected),
    disabled = !r?.secure || busy
  for (const control of [input, $('attach'), $('photo'), $('gif'), $('emoji')]) control.disabled = disabled
  $('send').disabled = disabled || !ready() || (!input.value.trim() && !files.has(selected))
  say('receipt', receipts.get(selected) || (sample ? 'Sample inbox · Nothing leaves this tab' : ''))
}
function link(url, cls, label) {
  const a = make('a', cls, label)
  a.href = url.href
  a.rel = 'noopener noreferrer'
  a.target = '_blank'
  a.referrerPolicy = 'no-referrer'
  return a
}
function appendText(el, text) {
  let start = 0
  for (const match of text.matchAll(linkPattern)) {
    const raw = match[0].replace(/[.,!?;)]+$/, '')
    const url = webLink(raw)
    if (!url) continue
    el.append(text.slice(start, match.index), link(url, '', raw))
    start = match.index + raw.length
  }
  el.append(text.slice(start))
}
function lightbox(src, name) {
  const img = make('img', 'large')
  img.alt = name
  img.src = src
  showPanel(name, img, saveLink(src, name))
}
function saveLink(src, name) {
  const save = make('a', 'save', 'Download ' + name)
  save.href = src
  save.download = name
  return save
}
function attachment(media, card = false) {
  const id = selected,
    epoch = generation
  const box = make('div', 'attachment')
  const visual = card || media.kind === 'Photo' || media.kind === 'Sticker'
  async function load() {
    try {
      box.textContent = 'Loading…'
      const src = await source(id, media)
      if (!box.isConnected || generation !== epoch || selected !== id) return
      if (visual) {
        const img = make('img', 'inlinePhoto')
        img.alt = media.name
        img.onerror = () => box.replaceChildren(card ? make('span') : saveLink(src, media.name))
        img.src = src
        if (card) box.replaceChildren(img)
        else {
          const open = action('View ' + media.name, 'view', () => lightbox(src, media.name))
          open.replaceChildren(img)
          box.replaceChildren(open)
        }
      } else {
        const save = saveLink(src, media.name)
        box.replaceChildren(save)
        if (['Audio', 'Video'].includes(media.kind)) {
          const player = make(media.kind.toLowerCase())
          player.controls = true
          player.src = src
          player.preload = 'metadata'
          box.prepend(player)
        }
      }
    } catch {
      if (card) box.hidden = true
      else box.replaceChildren(action('Media unavailable · Retry', 'retry', load))
    }
  }
  if (media.size > maxBytes) {
    if (media.thumbnail) box.append(attachment(media.thumbnail, true))
    box.append('Over 32 MB · Open in Beeper')
  } else if (visual) {
    box.textContent = 'Loading photo…'
    lazy(box, load)
  } else {
    if (media.thumbnail) box.append(attachment(media.thumbnail, true))
    box.append(
      action(
        'Load ' + media.name + (media.size ? ' · ' + Math.ceil(media.size / 1024) + ' KB' : ''),
        'load',
        load,
      ),
    )
  }
  return box
}
function cardView(card) {
  const url = webLink(card.href)
  if (!url) return make('span')
  const a = link(url, 'card', '')
  if (card.media) a.append(attachment(card.media, true))
  a.append(make('small', '', url.hostname), make('strong', '', card.title))
  if (card.description) a.append(make('span', '', card.description))
  return a
}
function jump(id) {
  const target = Array.from($('messages').children).find((el) => el.dataset.event === id)
  if (!target) return false
  target.scrollIntoView({ block: 'center' })
  target.classList.remove('flash')
  void target.offsetWidth
  target.classList.add('flash')
  return true
}
function quote(row, index) {
  const id = selected,
    epoch = generation
  const b = action('Show original message', 'quote', async () => {
    if (jump(row.replyId)) return
    const prior = originals.get(id)?.get(row.replyId)
    if (prior)
      showPanel(
        prior.mine ? 'You' : prior.sender,
        make('p', '', prior.text),
        ...(prior.media ? [attachment(prior.media)] : []),
      )
    else if (room()?.more) await earlier()
  })
  function fill(original) {
    b.replaceChildren(
      make('b', '', original ? (original.mine ? 'You' : original.sender) : 'Earlier message'),
      make('span', '', original?.text || row.fallback || 'Load earlier messages'),
    )
  }
  const prior = index.get(row.replyId) || originals.get(id)?.get(row.replyId)
  fill(prior)
  if (!prior && live && row.replyId.startsWith('$')) {
    lazy(b, async () => {
      try {
        const original = await live.original(id, row.replyId)
        if (epoch !== generation || !original) return
        if (!original.locked) {
          if (!originals.has(id)) originals.set(id, new Map())
          originals.get(id).set(original.id, original)
        }
        fill(original)
      } catch {}
    })
  }
  return b
}
function renderEntry(row, index, grouped, end) {
  const line = make('div', 'line' + (row.mine ? ' own' : '') + (grouped ? ' grouped' : ''))
  line.dataset.event = row.id
  if (!row.mine) {
    const who = action(row.sender, 'sender', () =>
      showPanel(
        'Profile',
        personRow({
          name: row.sender,
          id: row.senderId,
          avatar: row.avatar,
          avatarFile: row.avatarFile,
          photo: row.photo,
        }),
      ),
    )
    if (end) who.replaceChildren(face(make('span'), row))
    else {
      who.disabled = true
      who.textContent = ''
    }
    line.append(who)
  }
  const stack = make('div', 'stacked')
  if (row.replyId) stack.append(quote(row, index))
  const bubble = make('div', 'bubble' + (row.mine ? ' mine' : '') + (row.locked ? ' locked' : ''))
  if (!row.mine && !grouped && row.sender !== room().name)
    bubble.append(
      make('b', 'by color' + ([...row.sender].reduce((n, c) => n * 31 + c.charCodeAt(0), 0) % 5), row.sender),
    )
  if (row.scene) {
    const open = action('View coastal train photo', 'view', () => showPanel('Kamakura', previewScene()))
    open.replaceChildren(previewScene())
    bubble.append(open)
  }
  if (row.media) bubble.append(attachment(row.media))
  for (const item of row.gallery || []) bubble.append(attachment(item))
  if (!row.scene && (!row.media || row.text !== row.media.kind)) appendText(bubble, row.text)
  if (row.card) bubble.append(cardView(row.card))
  const time = make('time', '', clock.format(row.ts) + (row.status ? ' · ' + row.status : ''))
  time.dateTime = new Date(row.ts).toISOString()
  bubble.append(time)
  stack.append(bubble)
  if (row.reactions.length) {
    const bar = make('div', 'reactions')
    for (const g of row.reactions) {
      const button = action(g.key + ' · ' + g.people.map((p) => p.name).join(', '), 'reaction', () =>
        showPanel(g.key + ' Reactions', ...g.people.map(personRow)),
      )
      button.replaceChildren(
        make('span', '', g.key),
        ...g.people.slice(0, 2).map((p) => face(make('span'), p)),
      )
      if (g.people.length > 2) button.append('+' + (g.people.length - 2))
      bar.append(button)
    }
    stack.append(bar)
  }
  if (row.replies.length) {
    const count = row.replies.length
    stack.append(
      action(count + (count === 1 ? ' reply' : ' replies'), 'replyCount', () => {
        if (count === 1) return jump(row.replies[0])
        showPanel(
          'Replies',
          ...row.replies.map((id) => {
            const other = index.get(id)
            return action((other.mine ? 'You' : other.sender) + ' · ' + other.text, 'replyOption', () => {
              $('panel').close()
              jump(id)
            })
          }),
        )
      }),
    )
  }
  line.append(stack)
  if (!row.hidden && !row.locked && !row.status && room().secure)
    line.append(
      action(
        'Reply',
        'icon reply',
        () => {
          if (sending.has(selected)) return
          replies.set(selected, { id: row.id, sender: row.mine ? 'yourself' : row.sender, text: row.text })
          extras()
          input.focus()
        },
        'reply',
      ),
    )
  return line
}
function nearEnd() {
  return scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop < 65
}
function renderThread(force = false) {
  const r = room()
  hide('intro', !!r)
  hide('thread', !r)
  if (!r) {
    emojis(false)
    selected = ''
    $('workspace').classList.remove('opened')
    input.value = ''
    $('messages').replaceChildren()
    lastRender = ''
    hide('extras')
    return
  }
  const headerKey = JSON.stringify([r.id, r.name, r.avatar, r.members])
  if ($('avatar').dataset.header !== headerKey) {
    face($('avatar'), r)
    $('avatar').dataset.header = headerKey
  }
  say('person', r.name)
  say('detail', r.network + (sample ? ' · Sample' : r.secure ? ' via Beeper' : ' · Read only'))
  input.placeholder = placeholder(r)
  const label = r.unread ? 'Mark as read' : 'Mark as unread'
  $('mark').lastElementChild.textContent = label
  $('mark').setAttribute('aria-label', label)
  $('mark').title = label
  $('mark').disabled = !ready() || marking.has(selected)
  hide('earlier', !r.more)
  $('earlier').disabled = !ready() || loading.has(selected)
  say('earlier', loading.has(selected) ? 'Loading…' : 'Load earlier messages')
  const entries = sample ? r.rows.slice(r.start) : live.history(selected)
  const warning = !r.secure
    ? 'Sending disabled. Unsupported encryption.'
    : entries.some((e) => e.locked)
      ? 'Some messages are locked. Try Verify device in the inbox.'
      : ''
  hide('warning', !warning)
  say('warning', warning)
  updateComposer()
  const readers = !sample && entries.length ? live.readers(selected, entries.at(-1).id) : []
  const signature = JSON.stringify([r.id, r.name, r.secure, readers, entries])
  if (!force && signature === lastRender) return
  lastRender = signature
  const bottom = nearEnd()
  const container = $('messages')
  const existing = new Map(
    Array.from(container.children)
      .filter((el) => el.dataset.event)
      .map((el) => [el.dataset.event, el]),
  )
  const nodes = [],
    index = new Map(entries.map((e) => [e.id, e]))
  const together = (a, b) =>
    a &&
    b &&
    a.senderId === b.senderId &&
    !b.replyId &&
    b.ts - a.ts < 300000 &&
    day.format(a.ts) === day.format(b.ts)
  for (const [i, row] of entries.entries()) {
    const prev = entries[i - 1]
    if (!prev || day.format(row.ts) !== day.format(prev.ts))
      nodes.push(make('div', 'divider', today(row.ts) ? 'Today' : day.format(row.ts)))
    const grouped = !!together(prev, row),
      end = !together(row, entries[i + 1])
    const key = JSON.stringify([
      r.id,
      r.secure,
      r.name,
      row,
      grouped,
      end,
      index.get(row.replyId)?.text,
      row.replies.map((id) => index.get(id)?.text),
    ])
    let line = existing.get(row.id)
    if (line?.snapshot !== key) {
      line = renderEntry(row, index, grouped, end)
      line.snapshot = key
    }
    nodes.push(line)
  }
  if (!entries.length) nodes.push(make('p', 'helper', 'No messages loaded yet.'))
  if (!sample && entries.length) {
    if (readers.length)
      nodes.push(
        make(
          'small',
          'seen',
          'Seen by ' +
            readers.slice(0, 3).join(', ') +
            (readers.length > 3 ? ' and ' + (readers.length - 3) + ' more' : ''),
        ),
      )
  }
  // Leave unchanged media players connected when the timeline grows.
  const keep = new Set(nodes)
  for (const child of Array.from(container.children)) if (!keep.has(child)) child.remove()
  nodes.forEach((node, i) => {
    if (container.children[i] !== node) container.insertBefore(node, container.children[i] || null)
  })
  if ((bottom && !loading.has(selected)) || force) latest()
}
function latest() {
  pinned = true
  scroll.scrollTop = scroll.scrollHeight
  hide('latest')
}
function render() {
  if (!live && !sample) return
  rooms = (
    sample ? sample.map((r) => ({ ...r, last: r.rows.at(-1), more: r.start > 0 })) : live.rooms()
  ).sort((a, b) => (b.last?.ts || 0) - (a.last?.ts || 0))
  for (const r of rooms) {
    const override = marks.get(r.id)
    if (override) {
      if (
        override.last !== r.last?.id ||
        (!sample && r.marked === override.unread && r.unread === override.unread)
      )
        marks.delete(r.id)
      else {
        r.unread = override.unread
        r.count = 0
      }
    }
  }
  renderThread()
  renderList()
}
function openChat(id) {
  if (!rooms.some((r) => r.id === id)) return
  selection++
  selected = id
  input.value = drafts.get(id) || ''
  $('workspace').classList.add('opened')
  emojis(false)
  extras()
  renderThread(true)
  renderList()
  if (!matchMedia('(max-width:810px)').matches) input.focus()
}
function backList() {
  selection++
  selected = ''
  emojis(false)
  renderThread()
  renderList()
  $('search').focus()
}
input.oninput = () => {
  if (!selected) return
  if (input.value) drafts.set(selected, input.value)
  else drafts.delete(selected)
  receipts.delete(selected)
  renderList()
  updateComposer()
}
function release(id) {
  const item = files.get(id)
  if (item?.src && !sampleUrls.has(item.src)) URL.revokeObjectURL(item.src)
  files.delete(id)
}
function placeholder(r) {
  if (matchMedia('(max-width:500px)').matches) return files.has(selected) ? 'Caption…' : 'Message…'
  return files.has(selected) ? 'Add a caption…' : 'Message ' + (r?.name || '') + '…'
}
function extras() {
  const item = files.get(selected),
    reply = replies.get(selected)
  const box = $('extras')
  box.replaceChildren()
  function add(label, fn, src) {
    const row = make('div', 'row pending')
    if (src) {
      const img = make('img')
      img.src = src
      img.alt = ''
      row.append(img)
    }
    row.append(
      make('span', '', label),
      action(
        'Remove',
        'icon',
        () => {
          if (!sending.has(selected)) {
            fn()
            extras()
            renderList()
            updateComposer()
          }
        },
        'close',
      ),
    )
    box.append(row)
  }
  if (reply) add('Replying to ' + reply.sender + ' · ' + reply.text, () => replies.delete(selected))
  if (item)
    add(
      item.file.name + ' · ' + Math.ceil(item.file.size / 1024) + ' KB',
      () => release(selected),
      imageType.test(item.file.type) ? item.src : null,
    )
  input.placeholder = placeholder(room())
  hide('extras', !item && !reply)
}
function attach(list) {
  if (!list?.length || input.disabled || !room()) return
  const file = list[0]
  if (!file.size || file.size > maxBytes || list.length > 1) {
    receipts.set(selected, 'Choose one nonempty file up to 32 MB.')
    updateComposer()
    return
  }
  release(selected)
  const safeFile =
    imageType.test(file.type) || /^(video|audio)\//.test(file.type)
      ? file
      : new Blob([file], { type: 'application/octet-stream' })
  files.set(selected, { file, src: URL.createObjectURL(safeFile) })
  receipts.delete(selected)
  extras()
  updateComposer()
  renderList()
  input.focus()
}
for (const [btn, id] of [
  ['attach', 'file'],
  ['photo', 'image'],
  ['gif', 'gifFile'],
]) {
  on(btn, () => {
    emojis(false)
    $(id).click()
  })
  $(id).onchange = () => {
    attach($(id).files)
    $(id).value = ''
  }
}
input.onpaste = (e) => {
  if (e.clipboardData.files.length) {
    e.preventDefault()
    attach(e.clipboardData.files)
  }
}
$('thread').ondragover = (e) => {
  e.preventDefault()
  if (!input.disabled && e.dataTransfer.types.includes('Files')) $('thread').classList.add('dragging')
}
$('thread').ondragleave = (e) => {
  if (!$('thread').contains(e.relatedTarget)) $('thread').classList.remove('dragging')
}
$('thread').ondrop = (e) => {
  e.preventDefault()
  $('thread').classList.remove('dragging')
  attach(e.dataTransfer.files)
}
function emojis(open) {
  hide('emojiPanel', !open)
  $('emoji').setAttribute('aria-expanded', String(open))
}
for (const glyph of '😀 😃 😄 😁 😆 😅 😂 🤣 😊 🙂 😉 😍 🥰 😘 😋 😎 🤩 🥳 🙃 🫠 🥹 🥲 😭 😢 😬 🤔 🙄 😴 🤯 🤫 🤭 🫡 👍 👎 👏 🙌 🤝 🫶 🙏 👀 💀 ❤️ 💛 💚 💙 💜 💔 💯 🔥 🎉 ✨ 🎁 🌸 ☀️ 🌙 🐈 🍜 🍣 ☕ 🚃 ✈️ 📸 🏔️ ✅'.split(
  ' ',
)) {
  $('emojiPanel').append(
    action(glyph, 'glyph', () => {
      if (!input.disabled && input.value.length + glyph.length <= input.maxLength) {
        input.setRangeText(glyph, input.selectionStart, input.selectionEnd, 'end')
        input.oninput()
        input.focus()
      }
      emojis(false)
    }),
  )
}
on('emoji', () => emojis($('emojiPanel').hidden))
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('#emoji,#emojiPanel')) emojis(false)
})
async function send() {
  if ($('send').disabled || !ready() || !room()?.secure || sending.has(selected)) return
  const id = selected,
    value = input.value.trim(),
    epoch = generation,
    ticket = selection
  const item = files.get(id),
    replyId = replies.get(id)?.id
  if (!value && !item) return
  sending.add(id)
  emojis(false)
  receipts.set(id, item ? 'Preparing attachment…' : 'Sending…')
  updateComposer()
  try {
    if (sample) {
      const r = room(),
        file = item?.file
      const kind = file
        ? imageType.test(file.type)
          ? 'Photo'
          : file.type.startsWith('video/')
            ? 'Video'
            : file.type.startsWith('audio/')
              ? 'Audio'
              : 'File'
        : null
      const row = {
        id: crypto.randomUUID(),
        mine: true,
        sender: 'You',
        senderId: 'self',
        text: value || kind,
        ts: Date.now(),
        replyId,
        reactions: [],
        replies: [],
      }
      row.card = preview({}, value)
      if (item) {
        sampleUrls.add(item.src)
        row.media = { local: item.src, kind, name: file.name, size: file.size }
      }
      r.rows.find((e) => e.id === replyId)?.replies.push(row.id)
      r.rows.push(row)
    } else
      await live.send(id, value, () => epoch === generation && id === selected && ticket === selection, {
        file: item?.file,
        replyId,
      })
    if (epoch !== generation) return
    receipts.set(id, sample ? 'Sample only · Nothing sent' : 'Accepted by Beeper · Delivery unconfirmed')
    drafts.delete(id)
    replies.delete(id)
    release(id)
    if (selected === id) {
      input.value = ''
      extras()
    }
  } catch (error) {
    if (epoch === generation)
      receipts.set(id, error?.userMessage || 'Send unconfirmed. Check the chat before retrying.')
  } finally {
    if (epoch === generation) {
      sending.delete(id)
      render()
      if (selected === id) {
        latest()
        input.focus()
      }
    }
  }
}
async function earlier() {
  const id = selected,
    epoch = generation,
    ticket = selection
  if (!room()?.more || loading.has(id) || !ready()) return
  const gap = scroll.scrollHeight - scroll.scrollTop
  loading.add(id)
  $('earlier').disabled = true
  say('earlier', 'Loading…')
  try {
    if (sample) sample.find((r) => r.id === id).start = 0
    else await live.earlier(id)
    if (epoch !== generation || id !== selected || ticket !== selection) return
    render()
    scroll.scrollTop = scroll.scrollHeight - gap
  } catch {
    if (epoch === generation && id === selected) receipts.set(id, 'Could not load older messages.')
  } finally {
    if (epoch === generation) {
      loading.delete(id)
      render()
    }
  }
}
on('earlier', earlier)
scroll.onscroll = () => {
  pinned = nearEnd()
  hide('latest', pinned)
  if (scroll.scrollTop < 45 && scroll.scrollHeight > scroll.clientHeight + 80 && !nearEnd()) earlier()
}
on('send', send)
input.onkeydown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
    e.preventDefault()
    if (!e.repeat) send()
  }
}
on('list', backList)
on('latest', latest)
$('search').oninput = renderList
$('search').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    $('threads').firstElementChild?.click()
  }
}
document.addEventListener('keydown', (e) => {
  if ($('workspace').hidden || document.querySelector('dialog[open]')) return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    backList()
    $('search').select()
  }
  if (e.key === 'Escape') $('emojiPanel').hidden ? backList() : emojis(false)
})
function resetIdle() {
  if (!live) return
  clearTimeout(idle)
  idle = setTimeout(() => exit('Signed out after 15 minutes of inactivity.'), 15 * 60 * 1000)
}
for (const event of ['pointerdown', 'keydown', 'wheel', 'touchstart'])
  document.addEventListener(event, resetIdle, { passive: true })
function clearVerification() {
  verification?.cancel()
  verification = null
  $('verifyDialog').close()
  $('symbols').replaceChildren()
  hide('confirm')
}
function exit(message = '') {
  generation++
  clearTimeout(idle)
  clearTimeout(redraw)
  redraw = null
  const old = live
  clearVerification()
  $('instructions').close()
  live = sample = null
  state = selected = lastRender = ''
  rooms = []
  observer.disconnect()
  queue.length = 0
  for (const item of downloads.values()) if (item.src) URL.revokeObjectURL(item.src)
  for (const id of files.keys()) release(id)
  for (const src of sampleUrls) URL.revokeObjectURL(src)
  for (const cache of [
    drafts,
    receipts,
    sending,
    downloads,
    sampleUrls,
    originals,
    marks,
    marking,
    replies,
    loading,
  ])
    cache.clear()
  $('panel').close()
  panelVersion++
  emojis(false)
  delete $('avatar').dataset.header
  delete $('avatar').dataset.avatar
  $('recent').onclick = null
  $('thread').classList.remove('dragging')

  filter = 'All'
  unreadOnly = false
  lastList = ''
  selection++
  $('search').value = ''
  filters()
  for (const id of ['content', 'title', 'extras', 'recent']) say(id, '')
  input.placeholder = 'Message…'

  for (const id of [
    'person',
    'avatar',
    'messages',
    'threads',
    'receipt',
    'connection',
    'detail',
    'warning',
    'number',
  ])
    say(id, '')
  input.value = $('search').value = ''
  $('login').reset()
  $('workspace').classList.remove('opened')
  screen('welcome')
  say(
    'result',
    message || (old ? 'Signing out…' : 'No Windows installation. Use only on an approved computer.'),
  )
  const epoch = generation
  if (old)
    old
      .close()
      .then(() => {
        if (epoch === generation && !message) say('result', 'Signed out. This tab has cleared your chats.')
      })
      .catch(() => {
        if (epoch === generation)
          say(
            'result',
            'This tab cleared your chats. Sign-out was unconfirmed. Remove the Tandem session from your Beeper account.',
          )
      })
}
on('signout', () => exit())
window.addEventListener('pagehide', () => exit())
on('back', () => exit())
on('help', () => $('instructions').showModal())
on('done', () => $('instructions').close())
on('refresh', () => live?.client.retryImmediately())
on('demo', () => {
  generation++
  sample = testChats()
  screen('workspace')
  say('signout', 'Exit sample')
  status('sample')
  render()
  if (!matchMedia('(max-width:810px)').matches) openChat(sample[0].id)
})
function lockSignIn(yes) {
  for (const id of ['user', 'pass', 'permit', 'signin']) $(id).disabled = yes
}
on('connect', async () => {
  const epoch = ++generation
  screen('credentials')
  lockSignIn(true)
  say('check', 'Checking Beeper compatibility…')
  try {
    if (!(await probe()) || epoch !== generation) throw Error()
    say('check', 'Loading the Matrix client…')
    sdk = await prepare()
    if (epoch !== generation) return
    say('check', 'Beeper offers Matrix sign-in. Chat access depends on your account.')
    lockSignIn(false)
    $('user').focus()
  } catch {
    if (epoch === generation)
      say(
        'check',
        'Could not prepare the Beeper connection. Check access to Beeper and WebAssembly in this browser, then go back and try again.',
      )
  }
})
$('login').onsubmit = async (e) => {
  e.preventDefault()
  const user = $('user').value.trim()
  if ($('signin').disabled || !$('permit').checked || !$('pass').value) return
  if (!/^(?:[\w.+=\/-]+|@[\w.+=\/-]+:(?:matrix\.)?beeper\.com)$/i.test(user)) {
    say('check', 'Use your Beeper username or full Matrix ID. Email sign-in is unavailable here.')
    return
  }
  lockSignIn(true)
  say('check', 'Signing in directly with Beeper…')
  const epoch = ++generation
  try {
    const pending = signIn(sdk, user, $('pass').value)
    $('pass').value = ''
    const account = await pending
    if (epoch !== generation) {
      account.close().catch(() => {})
      return
    }
    live = account
    $('login').reset()
    screen('workspace')
    say('signout', 'Sign out')
    status('loading')
    render()
    resetIdle()
    await account.start(
      (next) => {
        if (epoch === generation) status(next)
      },
      () => {
        if (epoch !== generation || redraw) return
        redraw = setTimeout(() => {
          redraw = null
          if (epoch === generation) render()
        }, 60)
      },
    )
  } catch (error) {
    if (epoch !== generation) return
    if (live) return exit('Could not start the encrypted session. Check Beeper on your personal device.')
    lockSignIn(false)
    $('pass').value = ''
    say(
      'check',
      error?.httpStatus === 429
        ? 'Beeper asked you to wait before signing in again.'
        : 'Could not sign in. Check your Beeper Matrix ID and separate Matrix password on a personal device.',
    )
  }
}
on('verify', () => {
  if (!live?.online || verification) return
  $('verifyDialog').showModal()
  hide('confirm')
  say('cancel', 'Cancel')
  say(
    'verifyMessage',
    'Accept the verification request on a trusted Matrix device. If your Beeper app cannot verify another device, cancel here. Older history may stay locked.',
  )
  const epoch = generation
  try {
    const task = live.verify((stage, sas) => {
      if (epoch !== generation || verification !== task) return
      if (stage === 'symbols') {
        const values = sas.emoji || sas.decimal?.map((n) => [String(n), ''])
        if (!values?.length) return clearVerification()
        say('verifyMessage', 'Check every symbol in order on both devices. Cancel if even one is different.')
        $('symbols').replaceChildren(
          ...values.map(([glyph, label]) => {
            const el = make('span', '', glyph)
            el.append(make('small', '', label))
            return el
          }),
        )
        hide('confirm', false)
      } else {
        hide('confirm')
        $('symbols').replaceChildren()
        say('cancel', 'Close')
        say(
          'verifyMessage',
          stage === 'done'
            ? 'Device verified. Messages will unlock if keys become available.'
            : 'Verification could not finish. Your other client may not support this request.',
        )
        render()
      }
    })
    verification = task
  } catch {
    say('verifyMessage', 'Verification is unavailable on this account.')
  }
})
on('confirm', () => {
  hide('confirm')
  say('verifyMessage', 'Waiting for the other device…')
  verification?.confirm()
})
on('cancel', clearVerification)
$('verifyDialog').oncancel = (e) => {
  e.preventDefault()
  clearVerification()
}
$('login').reset()
