import { palette, localReason } from './actions.mjs'
import { testChats } from './sample.mjs'
import { avatarUri, imageType, maxBytes, fileType, jpegCopy } from './media.mjs'
import { webLink, linkPattern, preview, matchesChat, searchKey } from './history.mjs'
import { acquire, remembered, Device, forget } from './device.mjs'
import { probe, prepare, signIn, resume } from './bridge.mjs'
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
  if (next === 'expired') return exit('Beeper signed this session out. Please reconnect.')
  const was = state
  state = next
  const labels = {
    sample: 'Sample inbox',
    live: 'Beeper',
    cached: 'Local copy',
    loading: 'Syncing with Beeper…',
    offline: 'Reconnecting…',
  }
  say('connection', labels[state])
  $('signal').classList.toggle('live', state === 'live')
  hide('refresh', !['offline', 'cached'].includes(state))
  if (state === 'live') {
    if (filter === 'Discord' && live?.device && !live.device.hasCatalog && !live.discovery)
      live.refreshChats()
    say('refresh', 'Reconnect')
    $('refresh').disabled = false
  }
  hide('verify', state !== 'live')
  if (was !== 'live' && state === 'live') {
    lastList = lastRender = ''
    delete $('avatar').headerKey
    live.sessionCheck = ''
    live.avatarQueries.clear()

    for (const [key, item] of downloads) if (item.failed) downloads.delete(key)
    // Rebuild previously unavailable sender photos and attachments after reconnect.
    refreshVersion++
  }
  savedState()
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
  if (!sample && person.id) {
    const identity = make('details', 'sub')
    identity.append(make('summary', '', 'Matrix ID'), make('span', '', person.id))
    body.append(identity)
  }
  row.append(face(make('span'), person), body)
  return row
}
async function profile() {
  const r = room()
  if (!r) return
  const header = make('div', 'profileCard')
  header.append(
    face(make('span'), r),
    make('strong', '', r.name + (r.server ? ' · ' + r.server : '')),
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
// Only visible tiles request media. Trusted devices can retain encrypted profile thumbnails.
function loader(limit) {
  let active = 0
  const items = []
  function drain() {
    while (items.length && active < limit) {
      const [el, job] = items.shift()
      if (!el.isConnected) continue
      active++
      job().finally(() => {
        active--
        drain()
      })
    }
  }
  return {
    push(el, job) {
      items.push([el, job])
      drain()
    },
    clear() {
      items.length = 0
    },
  }
}
const queue = loader(5),
  thumbnails = loader(4),
  profiles = loader(3),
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
const observer = new IntersectionObserver(
  (entries) => {
    for (const item of entries) {
      if (!item.isIntersecting) continue
      observer.unobserve(item.target)
      const job = deferred.get(item.target)
      if (job) job.loader.push(item.target, job.run)
      deferred.delete(item.target)
    }
  },
  { rootMargin: '100px' },
)
function lazy(el, job, loader = queue) {
  deferred.set(el, { loader, run: job })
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
function downloadKey(media) {
  return JSON.stringify([media.url, media.file, media.mime, media.avatar])
}
async function source(id, media, interactive = false) {
  if (media.local) return media.local
  const key = downloadKey(media)
  const cached = downloads.get(key)
  if (cached && (!cached.failed || Date.now() < cached.failed)) {
    downloads.delete(key)
    downloads.set(key, cached)
    return cached.promise
  }
  const epoch = generation,
    record = {}
  record.avatar = media.avatar
  const version = photoVersion
  record.promise = live
    .media(id, media, interactive)
    .then((blob) => {
      if (epoch !== generation) throw Error('Closed')
      if (media.avatar && version !== photoVersion) throw Error('Refresh')
      if (media.avatar && live.device) {
        record.blob = blob
        record.saved = new Set()
      }
      record.src = URL.createObjectURL(blob)
      record.size = blob.size
      setTimeout(prune, 100)
      return record.src
    })
    .catch((err) => {
      if (epoch === generation && downloads.get(key) === record) {
        if (media.avatar) {
          record.failed = Date.now() + (err.limited ? 30000 : 10000)
          setTimeout(
            () => {
              if (downloads.get(key) === record) downloads.delete(key)
            },
            err.limited ? 30000 : 10000,
          )
        } else downloads.delete(key)
      }
      throw err
    })
  downloads.set(key, record)
  return record.promise
}
let photoVersion = 0,
  refreshVersion = 0
const photoBindings = new WeakMap()
function photoError(err) {
  if (err.limited) return 'Photo HTTP 429'
  if (err.mediaReason) return err.mediaReason
  if (err.code && typeof err.code === 'number') return 'Photo HTTP ' + err.code
  if (err.name === 'TimeoutError') return 'Photo request timed out'
  if (err.message === 'File too large') return 'Photo exceeds 5 MB'
  return 'Photo download interrupted'
}
function face(el, r, id = selected, keep = false) {
  const name = r.name || r.sender || 'Contact'
  if (!keep || !el.querySelector(':scope > img')) {
    const index = [...name].reduce((acc, x) => acc + x.codePointAt(0), 0) % 5
    el.className = 'avatar shade' + index
    el.removeAttribute('title')
    el.textContent = name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => [...s][0] || '')
      .join('')
      .toUpperCase()
      .slice(0, 4)
  }
  const version = photoVersion,
    account = live
  const binding = { id, r }
  photoBindings.set(el, binding)
  const valid = () =>
    el.isConnected && account === live && binding === photoBindings.get(el) && version === photoVersion
  function stack(members) {
    el.className = 'avatar stack'
    el.replaceChildren(...members.slice(0, 3).map((p) => face(make('span'), p, id)))
  }
  if (Number.isInteger(r.photo)) {
    el.className = 'avatar photo p' + r.photo
    el.textContent = ''
  } else if (!live && !r.avatar && r.members?.length > 1) stack(r.members)
  else if (live) {
    binding.identity = JSON.stringify([
      id,
      r.isRoom ? 'room' : r.senderId || r.id,
      r.perMessage ? r.avatar : '',
    ])
    lazy(
      el,
      async () => {
        if (!valid()) return
        const { identity } = binding
        let shown = !!el.querySelector(':scope > img'),
          reason = '',
          synced = false
        binding.status = 'Loading'
        updatePhotoSummary()
        const tried = new Set()
        function status(label) {
          if (!valid()) return
          binding.status = label
          el.title = label === 'Loaded' ? '' : label
          updatePhotoSummary()
        }
        async function show(src) {
          const img = make('img')
          img.alt = ''
          img.src = src
          await img.decode()
          if (!valid()) return
          el.replaceChildren(img)
          el.removeAttribute('title')
          shown = true
        }
        async function attempt(photos) {
          for (const { avatar, avatarFile: file } of photos) {
            if (!valid()) return
            if (!avatar) continue
            const url = avatarUri(avatar)
            if (!url) {
              reason ||= String(avatar).startsWith('localmxc://')
                ? 'Only available in Beeper on this device'
                : 'Unsupported photo address'
              continue
            }
            const media = { url, avatar: true, file }
            const key = downloadKey(media)
            if (tried.has(key)) continue
            tried.add(key)
            try {
              const src = await source(id, media)
              if (!valid()) return
              await show(src)
              if (!valid()) return
              const record = downloads.get(key)
              if (account.device?.keepPhoto && record?.blob && !record.saved.has(identity)) {
                record.saved.add(identity)
                Promise.resolve()
                  .then(() => account.device.keepPhoto(identity, record.blob))
                  .catch(() => record.saved.delete(identity))
              }
              synced = true
              status('Loaded')
              return
            } catch (err) {
              reason = photoError(err)
              if (err.limited) return
            }
          }
        }
        try {
          if (!shown && account.device) {
            let cached
            // A missing method on an older device snapshot or a synchronous
            // storage error must not prevent a network attempt.
            try {
              cached = await account.device.photo?.(identity)
            } catch {}
            if (!valid()) return
            if (cached) {
              const src = URL.createObjectURL(cached)
              try {
                await show(src)
                status('Saved photo')
              } catch {
              } finally {
                URL.revokeObjectURL(src)
              }
            }
          }
          if (!valid()) return
          if (!account.online && shown) return
          // A synced record is sufficient. Never require the optional SDK
          // member/profile helpers to succeed before displaying its photo.
          if (account.online) {
            await attempt([r])
            if (!synced && valid()) {
              try {
                await attempt(account.knownPhotos(id, r))
              } catch {
                reason ||= 'Room profile lookup failed'
              }
            }
          }
          if (!valid() || (synced && (r.perMessage || !account.refreshProfiles))) return
          // Profile refreshes and slow or missing members cannot starve the
          // thumbnail queue or the message attachment queue.
          profiles.push(el, async () => {
            if (!valid()) return
            try {
              const { result, roomFallback, group, issue } = await account.photoCandidates(id, r)
              if (!valid()) return
              // Once an already displayed candidate is confirmed, do not
              // replace it with a lower-priority image on refresh.
              for (const candidate of result) {
                if (!valid()) return
                const url = avatarUri(candidate.avatar)
                if (!url) {
                  if (candidate.avatar) reason ||= 'Unsupported photo address'
                  continue
                }
                if (synced && tried.has(downloadKey({ url, file: candidate.avatarFile, avatar: true }))) break
                await attempt([candidate])
                if (synced) break
              }
              if (!valid() || synced) return
              if (roomFallback) {
                await attempt(await account.fallbackRoomPhotos(id))
                if (!valid() || synced) return
              }
              if (group && !shown) {
                binding.status = ''
                stack(group)
                updatePhotoSummary()
                return
              }
              reason ||= issue
            } catch {
              reason ||= 'Beeper profile lookup failed'
            }
            if (synced) return
            status(
              shown
                ? 'Saved photo'
                : reason || (account.online ? 'No picture supplied' : 'Waiting for Beeper'),
            )
          })
        } catch {
          if (!synced) status(shown ? 'Saved photo' : reason || 'Photo display failed')
        }
      },
      thumbnails,
    )
  }
  return el
}
// Only aggregate fixed labels for currently rendered contacts. Keep this on
// the device and never surface a raw provider error, identifier, or URL.
function updatePhotoSummary() {
  const output = $('photoSummary')
  if (!output) return
  const counts = new Map(),
    seen = new Set()
  for (const el of document.querySelectorAll('.avatar')) {
    const binding = photoBindings.get(el)
    if (!binding?.status || seen.has(binding.identity)) continue
    seen.add(binding.identity)
    counts.set(binding.status, (counts.get(binding.status) || 0) + 1)
  }
  output.textContent =
    Array.from(counts, ([label, n]) => label + ' · ' + n).join('   /   ') ||
    'Open a chat to check its pictures.'
}
let lastPhotos = Date.now()
function revalidatePhotos(manual = false) {
  if (!live?.online || document.hidden || (!manual && Date.now() - lastPhotos < 300000)) return
  lastPhotos = Date.now()
  live.avatarQueries.clear()
  live.refreshProfiles = true
  photoVersion++
  for (const [key, record] of downloads)
    if (record.avatar) {
      downloads.delete(key)
      if (record.src) URL.revokeObjectURL(record.src)
    }
  for (const el of document.querySelectorAll('.avatar')) {
    const binding = photoBindings.get(el)
    if (binding && el.isConnected) face(el, binding.r, binding.id, true)
  }
}
setInterval(revalidatePhotos, 60000)
document.addEventListener('visibilitychange', () => revalidatePhotos())
function badge(network) {
  const glyph = network === 'Discord' ? 'dc' : network === 'Instagram' ? 'ig' : 'wa'
  const el = make('i', 'network ' + glyph)
  el.title = network
  el.append(icon(glyph))
  return el
}
function renderList() {
  const q = $('search').value.toLowerCase().trim(),
    compact = searchKey(q)
  const list = rooms.filter(
    (r) =>
      (filter === 'All' || r.network === filter) && (!unreadOnly || r.unread) && matchesChat(r, q, compact),
  )
  const another =
    q &&
    (filter !== 'All' || unreadOnly) &&
    rooms.some(
      (r) =>
        ((filter !== 'All' && r.network !== filter) || (unreadOnly && !r.unread)) &&
        matchesChat(r, q, compact),
    )
  const pending = ['queued', 'active'].includes(live?.discovery)
  const discover = live && (q || !list.length || filter === 'Discord' || pending)
  hide('findChats', !another && !discover)
  hide('findAll', !another)
  hide('syncRooms', !discover || pending)
  $('syncRooms').disabled = !live?.online
  say(
    'findStatus',
    pending
      ? 'Refreshing joined chats…'
      : live?.discovery === 'failed'
        ? 'Refresh interrupted'
        : another
          ? 'More matches'
          : live?.discovery === 'done'
            ? 'Chat list refreshed'
            : 'Missing a chat?',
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
  say(
    'emptyThreads',
    pending
      ? 'Checking Beeper for chats…'
      : filter === 'Discord' && !q && !unreadOnly
        ? 'Connect Discord in Beeper and choose which servers to sync in your Discord account settings.'
        : rooms.length
          ? 'No conversations match these filters.'
          : noChats(),
  )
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
      r.server,
      r.avatar,
      r.avatarFile,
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
  // Keep the same photo elements while typing, sorting or changing unread
  // counts. A list redraw must not restart every visible profile download.
  const tiles = new Map(
    Array.from($('threads').querySelectorAll('.contact'), (el) => [el.dataset.id, el.querySelector('.tile')]),
  )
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
    const title = make('b', '', r.name)
    if (r.server) title.append(make('span', 'server', ' · ' + r.server))
    desc.append(title, make('small', draft ? 'draft' : '', preview.slice(0, 180)))
    if (r.unread) {
      b.classList.add('unread')
      ts.append(make('i', r.count ? 'count' : 'dot', r.count > 99 ? '99+' : r.count || ''))
    }
    const key = JSON.stringify([r.network, r.name, r.avatar, r.avatarFile, r.members, refreshVersion])
    let tile = tiles.get(r.id)
    if (!tile || tile.snapshot !== key) {
      tile = make('span', 'tile')
      tile.snapshot = key
      tile.append(face(make('span'), r, r.id), badge(r.network))
    }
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
    if (filter === 'Discord' && live?.device && !live.device.hasCatalog) live.refreshChats()
    filters()
  }
on('findAll', () => {
  filter = 'All'
  unreadOnly = false
  filters()
})
on('syncRooms', () => {
  live?.refreshChats()
  renderList()
})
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
    if (!sample) await live.mark(r.id, unread, share)
    if (share && !unread && epoch === generation) reported.set(r.id, r.last?.id)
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
  async function load(interactive = false) {
    try {
      box.textContent = interactive === true ? 'Requesting from your phone…' : 'Loading…'
      const src = await source(id, media, interactive === true)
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
    } catch (error) {
      if (card) box.hidden = true
      else {
        const reason =
          error.mediaReason ||
          (error.limited
            ? 'Beeper rate limit'
            : error.code === 404
              ? 'File not found'
              : error.code === 403 || error.code === 401
                ? 'Access denied'
                : error.name === 'TimeoutError'
                  ? 'Download timed out'
                  : error.message === 'Invalid Matrix media'
                    ? 'Unavailable through Matrix'
                    : error.message === 'File too large'
                      ? 'Over download limit'
                      : 'Download failed')
        if (error.permanent) box.replaceChildren(make('span', 'helper', reason + ' · Open in Beeper'))
        else if (error.fromPhone && room()?.network === 'WhatsApp')
          box.replaceChildren(action('Request from your phone', 'retry', () => load(true)))
        else box.replaceChildren(action(reason + ' · Retry download', 'retry', load))
        if (media.thumbnail) box.prepend(attachment(media.thumbnail, true))
      }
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
const busyActions = new Set()
function simulateAction(r, row, op, key) {
  if (op === 'delete') {
    Object.assign(row, {
      hidden: true,
      text: 'Message removed',
      card: null,
      media: null,
      scene: false,
      reactions: [],
      replyId: '',
    })
  } else if (op === 'react') {
    let g = row.reactions.find((item) => item.key === key)
    if (!g) {
      g = { key, people: [] }
      row.reactions.push(g)
    }
    if (g.ownId) {
      delete g.ownId
      g.people = g.people.filter((p) => p.id !== 'self')
    } else {
      g.ownId = 'demo'
      g.people.push({ id: 'self', name: 'You' })
    }
    row.reactions = row.reactions.filter((item) => item.people.length)
  } else if (op === 'resend') {
    r.rows.push({ ...row, id: crypto.randomUUID(), reactions: [], replies: [], ts: Date.now() })
  }
}
async function act(row, op, key) {
  const id = selected,
    epoch = generation,
    r = room()
  if (!r || busyActions.has(row.id) || sending.has(id)) return
  if (!ready() && !(op === 'delete' && row.localTxn)) {
    receipts.set(id, 'Waiting for Beeper. Reconnect before trying again.')
    updateComposer()
    return
  }
  if (
    op === 'delete' &&
    !confirm(
      row.localTxn
        ? 'Remove this failed send from this device? This cannot recall a copy already delivered.'
        : sample
          ? 'Delete this sample message?'
          : 'Delete this message? Tandem will ask Beeper to remove it. Other people may still have a copy.',
    )
  )
    return
  if (op === 'resend' && !confirm('Send a new copy of this message to ' + r.name + '?')) return
  busyActions.add(row.id)
  $('panel').close()
  receipts.set(
    id,
    op === 'delete'
      ? 'Deleting…'
      : op === 'react'
        ? 'Updating reaction…'
        : op === 'retry'
          ? 'Retrying…'
          : 'Sending again…',
  )
  updateComposer()
  try {
    if (sample) simulateAction(r, row, op, key)
    else {
      const result = await live.perform(id, row, op, key)
      if (epoch !== generation) return
      if (result) outgoing.set(id, result)
    }
    if (op === 'delete') {
      originals.get(id)?.delete(row.id)
      if (replies.get(id)?.id === row.id) {
        replies.delete(id)
        if (id === selected) extras()
      }
      if (row.media) {
        const cacheKey = downloadKey(row.media)
        const stored = downloads.get(cacheKey)
        if (stored?.src) URL.revokeObjectURL(stored.src)
        downloads.delete(cacheKey)
      }
    }
    if (op === 'react' || sample) receipts.delete(id)
    else
      receipts.set(
        id,
        op === 'delete'
          ? row.localTxn
            ? 'Failed send removed'
            : 'Deletion requested from Beeper'
          : 'Accepted by Beeper · Delivery unconfirmed',
      )
  } catch (e) {
    if (epoch === generation)
      receipts.set(
        id,
        e.userMessage ||
          (op === 'react' ? 'Reaction failed. ' : op === 'delete' ? 'Delete failed. ' : 'Could not send. ') +
            localReason(e),
      )
  } finally {
    if (epoch === generation) {
      busyActions.delete(row.id)
      render()
      updateComposer()
    }
  }
}
function messageActions(row) {
  const box = make('div', 'messageActions')
  const replyHere = () => {
    $('panel').close()
    startReply(row)
  }
  if (!row.localTxn && !row.failed) {
    const grid = make('div', 'reactionGrid')
    for (const emoji of palette) {
      const mine = row.reactions.some((g) => g.key === emoji && g.ownId)
      const btn = action((mine ? 'Remove ' : 'React with ') + emoji, 'choice', () => act(row, 'react', emoji))
      btn.textContent = emoji
      btn.setAttribute('aria-pressed', String(mine))
      grid.append(btn)
    }
    box.append(
      grid,
      make('p', 'helper', 'Choose an emoji to react. Choose your highlighted reaction again to remove it.'),
    )
    if (!sample) box.append(make('p', 'helper', 'Beeper can see the emoji and which message it belongs to.'))
    box.append(action('Reply', 'menuItem', replyHere, 'reply'))
    box.lastChild.append('Reply')
  }
  if (row.mine) {
    if (row.failed && !row.retried && (row.canCopy || row.localTxn))
      box.append(action('Retry send', 'menuItem', () => act(row, 'retry')))
    if (!row.localTxn && (sample || row.canCopy))
      box.append(action('Send again', 'menuItem', () => act(row, 'resend')))
    box.append(
      action(row.localTxn ? 'Delete failed message' : 'Delete message', 'menuItem danger', () =>
        act(row, 'delete'),
      ),
    )
  }
  showPanel(row.failed ? 'Failed message' : 'Message actions', box)
}
function startReply(row) {
  if (sending.has(selected)) return
  replies.set(selected, { id: row.id, sender: row.mine ? 'yourself' : row.sender, text: row.text })
  extras()
  input.focus()
}

function renderEntry(row, index, grouped, end, showDelivery) {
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
      const button = action(g.key + ' · ' + g.people.map((p) => p.name).join(', '), 'reaction', () => {
        const nodes = g.people.map(personRow)
        if (!row.status && room()?.secure && palette.includes(g.key))
          nodes.push(
            action(g.ownId ? 'Remove my reaction' : 'React with ' + g.key, 'menuItem', () =>
              act(row, 'react', g.key),
            ),
          )
        showPanel(g.key + ' Reactions', ...nodes)
      })
      button.classList.toggle('mineReaction', !!g.ownId)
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
  if (row.failed && row.media && !row.retried && !row.localTxn) {
    const id = selected,
      epoch = generation
    stack.append(
      action('Restore attachment to draft', 'replyCount', async () => {
        if (files.has(id) || input.value || sending.has(id)) {
          receipts.set(id, 'Finish your current draft first.')
          updateComposer()
          return
        }
        try {
          const blob = await live.media(id, row.media)
          if (epoch !== generation || id !== selected || files.has(id) || input.value || sending.has(id))
            return
          attach([new File([blob], row.media.name, { type: blob.type })])
          if (row.text !== row.media.kind) {
            input.value = row.text
            input.oninput()
          }
        } catch {
          if (epoch === generation && id === selected) {
            receipts.set(id, 'File unavailable. Choose the original file to retry.')
            updateComposer()
          }
        }
      }),
    )
  }
  if (row.seenBy?.length && !row.failed) {
    const labels = row.seenBy.map((p) => p.name)
    stack.append(
      action(
        'Seen by ' + labels.slice(0, 2).join(', ') + (labels.length > 2 ? ' +' + (labels.length - 2) : ''),
        'seen',
        () => showPanel('Seen by', ...row.seenBy.map(personRow)),
      ),
    )
  } else if (showDelivery)
    stack.append(make('small', row.failed ? 'delivery failed' : 'delivery', row.delivery))
  line.append(stack)
  if (row.failed && !row.retried && !row.hidden && !row.locked) {
    const fixes = make('div', 'fixes')
    if (row.canCopy || row.localTxn) fixes.append(action('Retry send', 'retrySend', () => act(row, 'retry')))
    fixes.append(
      action(row.localTxn ? 'Delete failed message' : 'Delete message', 'discard', () => act(row, 'delete')),
    )
    fixes.lastChild.textContent = 'Delete'
    stack.append(fixes)
  }
  if (!row.hidden && !row.locked && (!row.status || row.localTxn) && room().secure) {
    const tools = make('div', 'lineTools')
    if (!row.failed) tools.append(action('Reply', 'icon reply', () => startReply(row), 'reply'))
    tools.append(
      action(
        row.failed ? 'Failed message actions' : 'React or manage message',
        'icon moreActions',
        () => messageActions(row),
        row.failed ? 'dots' : 'smile',
      ),
    )

    line.append(tools)
  }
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
  const headerKey = JSON.stringify([r.id, r.name, r.avatar, r.avatarFile, r.members])
  if ($('avatar').headerKey !== headerKey) {
    face($('avatar'), r)
    $('avatar').headerKey = headerKey
  }
  say('person', r.name)
  say(
    'detail',
    (r.server ? r.server + ' · ' : '') +
      r.network +
      (sample ? ' · Sample' : r.secure ? ' via Beeper' : ' · Read only'),
  )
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
  const sent = entries.find((row) => row.id === outgoing.get(r.id))
  if (
    sent &&
    receipts.get(r.id)?.startsWith('Accepted') &&
    (sent.seenBy || (sent.delivery && sent.delivery !== 'Accepted by Beeper'))
  ) {
    receipts.delete(r.id)
    updateComposer()
  }
  const signature = JSON.stringify([r.id, r.name, r.secure, entries])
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
  const lastOutgoing = entries.findLast((row) => row.mine && !row.hidden && !row.locked)
  for (const [i, row] of entries.entries()) {
    const showDelivery =
      !!row.delivery &&
      !row.hidden &&
      !row.locked &&
      (row === lastOutgoing || row.failed || row.delivery.startsWith('Sending to '))
    const prev = entries[i - 1]
    if (!prev || day.format(row.ts) !== day.format(prev.ts))
      nodes.push(make('div', 'divider', today(row.ts) ? 'Today' : day.format(row.ts)))
    const grouped = !!together(prev, row),
      end = !together(row, entries[i + 1])
    const key = JSON.stringify([
      r.id,
      r.secure,
      r.name,
      refreshVersion,
      row,
      grouped,
      end,
      showDelivery,
      index.get(row.replyId)?.text,
      row.replies.map((id) => index.get(id)?.text),
    ])
    let line = existing.get(row.id)
    if (line?.snapshot !== key) {
      line = renderEntry(row, index, grouped, end, showDelivery)
      line.snapshot = key
    }
    nodes.push(line)
  }
  if (!entries.length) nodes.push(make('p', 'helper', 'No messages loaded yet.'))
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
  if (resumeRoom && rooms.some((r) => r.id === resumeRoom)) {
    const id = resumeRoom
    resumeRoom = ''
    openChat(id)
    return
  }
  renderThread()
  renderList()
  considerRead()
}
function openChat(id) {
  if (!rooms.some((r) => r.id === id)) return
  selection++
  selected = id
  resumeRoom = ''
  savePreferences()
  input.value = drafts.get(id) || ''
  $('workspace').classList.add('opened')
  emojis(false)
  extras()
  renderThread(true)
  if (!sample && !room()?.last && room()?.more && ready()) earlier()
  renderList()
  considerRead()
  if (!matchMedia('(max-width:810px)').matches) input.focus()
}
function backList() {
  selection++
  selected = ''
  resumeRoom = ''
  savePreferences()
  emojis(false)
  renderThread()
  renderList()
  $('search').focus()
}
input.oninput = () => {
  if (!selected) return
  if (input.value) drafts.set(selected, input.value)
  else drafts.delete(selected)
  savePreferences()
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
    return row
  }
  if (reply) add('Replying to ' + reply.sender + ' · ' + reply.text, () => replies.delete(selected))
  if (item) {
    const row = add(
      item.file.name + ' · ' + Math.ceil(item.file.size / 1024) + ' KB',
      () => release(selected),
      imageType.test(item.file.type) ? item.src : null,
    )
    if (/^image\/(?:png|webp|heic|heif|avif|bmp|jpeg)$/i.test(fileType(item.file)) && !item.converted) {
      const convert = action('Make JPEG', 'convert', async () => {
        const id = selected,
          epoch = generation
        if (sending.has(id)) return
        convert.disabled = true
        convert.textContent = 'Converting…'
        const current = () =>
          epoch === generation && selected === id && item === files.get(id) && !sending.has(id)
        try {
          const jpeg = await jpegCopy(item.file)
          if (!current()) return
          attach([jpeg], true)
        } catch {
          if (current()) {
            receipts.set(id, 'This browser cannot convert that photo. Try a JPEG from your device.')
            updateComposer()
          }
        } finally {
          convert.disabled = false
          convert.textContent = 'Make JPEG'
        }
      })
      convert.title = 'Replace this draft with a smaller, still JPEG up to 2048 pixels wide or tall'
      row.insertBefore(convert, row.lastElementChild)
    }
  }
  input.placeholder = placeholder(room())
  hide('extras', !item && !reply)
}
function attach(list, converted = false) {
  if (!list?.length || input.disabled || !room()) return
  let file = list[0]
  if (!file.size || file.size > maxBytes || list.length > 1) {
    receipts.set(selected, 'Choose one nonempty file up to 32 MB.')
    updateComposer()
    return
  }
  release(selected)
  const mime = fileType(file)
  if (mime !== file.type) file = new File([file], file.name, { type: mime })
  const safeFile =
    imageType.test(file.type) || /^(video|audio)\//.test(file.type)
      ? file
      : new Blob([file], { type: 'application/octet-stream' })
  files.set(selected, { file, converted, src: URL.createObjectURL(safeFile) })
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
    } else {
      const eventId = await live.send(
        id,
        value,
        () => epoch === generation && id === selected && ticket === selection,
        {
          file: item?.file,
          progress: (label) => {
            if (epoch === generation) {
              receipts.set(id, label)
              updateComposer()
            }
          },
          replyId,
        },
      )
      if (epoch === generation) outgoing.set(id, eventId)
    }
    if (epoch !== generation) return
    receipts.set(id, sample ? 'Sample only · Nothing sent' : 'Accepted by Beeper · Delivery unconfirmed')
    drafts.delete(id)
    savePreferences()
    replies.delete(id)
    release(id)
    if (selected === id) {
      input.value = ''
      extras()
    }
  } catch (error) {
    if (epoch === generation) {
      // A retained SDK echo owns this failed send. Do not leave a second sendable draft.
      if (error.retained) {
        drafts.delete(id)
        replies.delete(id)
        release(id)
        savePreferences()
        if (selected === id) {
          input.value = ''
          extras()
        }
      }
      receipts.set(id, error.userMessage || localReason(error))
    }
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
  considerRead()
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
$('search').oninput = () => {
  $('threads').scrollTop = 0
  limit = 60
  renderList()
}
$('search').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault()
    if (!$('threads').firstElementChild && !$('findAll').hidden) $('findAll').click()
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
let releaseLock,
  resumeRoom = '',
  share = false,
  readTimer,
  shellReady = false
const reported = new Map(),
  outgoing = new Map()
function releaseDevice() {
  const done = releaseLock
  releaseLock = null
  done?.()
}
function savePreferences() {
  if (!live?.device || live.device.closed) return
  const settings = { share, selected, drafts: [...drafts].slice(-60) }
  live.device.settings = settings
  live.device.save('settings', settings)
}
function savedState() {
  const d = live?.device
  hide('deviceSettings', !live)
  if (!live) return
  say(
    'saveState',
    d
      ? d.failed
        ? 'Local save failed'
        : d.savedAt
          ? 'Saved on this device'
          : 'Saving locally…'
      : 'Temporary session',
  )
  const warning = d?.failed
    ? 'Local storage unavailable. Recent changes may be lost.'
    : state === 'cached' || state === 'offline'
      ? navigator.onLine === false
        ? 'You’re offline · Your draft stays here'
        : [
            live.sessionCheck,
            live.connectionIssue || 'Waiting for Beeper sync',
            d?.savedAt ? 'Saved chats available' : 'Sending paused',
          ]
            .filter(Boolean)
            .join(' · ')
      : ''
  hide('syncNotice', !warning)
  say('syncNotice', warning)
  if (['offline', 'cached'].includes(state)) {
    const retry = action($('refresh').textContent, 'syncNow', () => reconnect(true))
    retry.disabled = $('refresh').disabled
    $('syncNotice').append(retry)
  }
  if ($('lastSync'))
    $('lastSync').textContent = live.lastSync
      ? 'Last successful Beeper sync · ' + new Date(live.lastSync).toLocaleTimeString()
      : 'Waiting for the first live sync in this tab'
}
function options() {
  if (!live) return
  const d = live.device
  const box = make('div', 'settings')
  box.append(
    make(
      'p',
      '',
      d
        ? 'This browser reopens your saved inbox automatically. Sign out to erase this session, messages, profile photos and text drafts.'
        : 'Temporary session. Your data clears when this tab closes or after 15 minutes of inactivity. Select “Keep me signed in” next time to save chats.',
    ),
  )
  if (d) {
    const time = d.savedAt ? new Date(d.savedAt).toLocaleString() : 'Waiting for the first sync'
    box.append(
      make(
        'p',
        'helper',
        d.failed ? 'Local storage failed. Check available disk space.' : 'Latest local sync · ' + time,
      ),
      make('p', 'helper', shellReady ? 'Offline reader ready' : 'Offline reader not ready'),
    )
  }
  const syncTime = make('p', 'helper')
  syncTime.id = 'lastSync'
  box.append(syncTime)
  const label = make('label', 'row option')
  const check = make('input')
  check.type = 'checkbox'
  check.id = 'shareRead'
  check.checked = share
  check.onchange = () => {
    share = check.checked
    savePreferences()
    considerRead()
  }
  label.append(check, make('span', '', 'Share read receipts'))
  box.append(
    label,
    make(
      'p',
      'helper',
      'When this is on, Tandem sends a read receipt after you reach the newest message in an active chat. The network decides whether others see it. Marking unread cannot undo a shared receipt.',
    ),
  )
  const summary = make('p', 'helper')
  summary.id = 'photoSummary'
  summary.setAttribute('role', 'status')
  box.append(make('strong', '', 'Profile pictures'), summary)
  const refresh = action('Refresh profile pictures', 'frame', () => {
    $('panel').close()
    revalidatePhotos(true)
  })
  refresh.disabled = !live.online
  const buttons = make('div', 'buttons')
  buttons.append(
    refresh,
    action(d ? 'Sign out and erase' : 'Sign out', 'frame', () => exit()),
  )
  box.append(buttons)
  showPanel('Inbox settings', box)
  savedState()
  updatePhotoSummary()
}
on('deviceSettings', options)
let pendingRead
function considerRead() {
  const r = room()
  if (
    pendingRead &&
    r &&
    share &&
    live?.online &&
    r.id === pendingRead.room &&
    r.last?.id === pendingRead.event &&
    nearEnd() &&
    !document.hidden &&
    document.hasFocus() &&
    !document.querySelector('dialog[open]') &&
    !marks.get(r.id)?.unread &&
    !r.marked
  )
    return
  clearTimeout(readTimer)
  pendingRead = null
  if (
    !share ||
    !live?.online ||
    !r ||
    !r.last ||
    r.last.mine ||
    r.last.locked ||
    r.last.hidden ||
    !nearEnd() ||
    document.hidden ||
    !document.hasFocus() ||
    document.querySelector('dialog[open]')
  )
    return
  if (reported.get(r.id) === r.last.id || marks.get(r.id)?.unread || r.marked) return
  const account = live
  pendingRead = { room: r.id, event: r.last.id }
  readTimer = setTimeout(async () => {
    pendingRead = null
    if (
      !share ||
      live !== account ||
      !account.online ||
      marks.get(r.id)?.unread ||
      room()?.marked ||
      selected !== r.id ||
      room()?.last?.id !== r.last.id ||
      !nearEnd() ||
      document.hidden ||
      !document.hasFocus() ||
      document.querySelector('dialog[open]')
    )
      return
    reported.set(r.id, r.last.id)
    try {
      const sent = await account.shareRead(r.id, r.last.id)
      if (live !== account) return
      if (sent && !marks.get(r.id)?.unread) {
        marks.set(r.id, { unread: false, last: sent })
        render()
      }
    } catch {
      if (live === account) {
        reported.delete(r.id)
        receipts.set(r.id, 'Could not share read receipt.')
        updateComposer()
      }
    }
  }, 800)
}
document.addEventListener('visibilitychange', considerRead)
window.addEventListener('focus', considerRead)
$('panel').addEventListener('close', considerRead)
async function offlineReader(account) {
  if (!('serviceWorker' in navigator)) return
  try {
    const reg = await navigator.serviceWorker.register('./offline.mjs', {
      scope: './',
      updateViaCache: 'none',
    })
    await navigator.serviceWorker.ready
    if (live === account && reg.active) shellReady = true
  } catch {}
}
function savedPrompt(message) {
  hide('retrySaved', false)
  hide('forgetSaved', false)
  hide('connect')
  hide('demo')
  say('result', message)
}
function regularPrompt() {
  hide('retrySaved')
  hide('forgetSaved')
  hide('connect', false)
  hide('demo', false)
}
on('retrySaved', () => location.reload())
on('forgetSaved', async () => {
  if (
    !confirm(
      'Remove the saved inbox and device keys from this browser? You may need to remove the device in Beeper as well.',
    )
  )
    return
  let unlock
  try {
    unlock = await acquire()
    await forget()
    regularPrompt()
    say('result', 'Saved data erased. Remove the old session in Beeper if needed.')
  } catch (err) {
    savedPrompt(
      err.busy ? 'Close the other Tandem tab first.' : 'Could not clear storage. Check site permissions.',
    )
  } finally {
    unlock?.()
  }
})
async function runAccount(account, epoch) {
  live = account
  $('refresh').disabled = false
  say('refresh', 'Reconnect')
  $('login').reset()
  if (account.device) {
    const settings = account.device.settings
    share = settings.share === true
    for (const [id, value] of settings.drafts || []) drafts.set(id, value)
    resumeRoom = settings.selected || ''
    account.device.update = savedState
    offlineReader(account)
  }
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
}
async function restore() {
  if (!remembered()) return
  const epoch = ++generation
  hide('connect')
  hide('demo')
  say('result', 'Opening saved inbox…')
  let device
  try {
    releaseLock = await acquire()
    if (!remembered()) {
      releaseDevice()
      regularPrompt()
      return
    }
    device = await Device.restore()
    sdk = await prepare()
    if (epoch !== generation) {
      device.close()
      releaseDevice()
      return
    }
    await runAccount(resume(sdk, device), epoch)
  } catch (err) {
    if (epoch !== generation) return
    if (live) exit('', true)
    else {
      device?.close()
      releaseDevice()
    }
    savedPrompt(
      err.busy
        ? 'Your saved inbox is open in another tab. Close it and retry here.'
        : 'Could not reopen this device. Retry before erasing saved messages.',
    )
  }
}
function resetIdle() {
  if (!live || live.device) return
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
function exit(message = '', preserve = false) {
  clearTimeout(readTimer)
  pendingRead = null
  reported.clear()
  outgoing.clear()
  share = false
  resumeRoom = ''
  shellReady = false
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
  photoVersion++
  observer.disconnect()
  queue.clear()
  thumbnails.clear()
  profiles.clear()
  for (const item of downloads.values()) if (item.src) URL.revokeObjectURL(item.src)
  for (const id of files.keys()) release(id)
  for (const src of sampleUrls) URL.revokeObjectURL(src)
  for (const cache of [
    drafts,
    receipts,
    sending,
    busyActions,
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
  delete $('avatar').headerKey
  delete $('avatar').dataset.avatar
  photoBindings.delete($('avatar'))
  $('avatar').removeAttribute('title')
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
    message || (old ? 'Signing out…' : 'Try the sample without an account. No installation needed.'),
  )
  const epoch = generation
  if (old?.device && preserve) {
    old.stop()
    releaseDevice()
    return
  }
  regularPrompt()
  if (old?.device) {
    $('connect').disabled = true
    const signedOut = old.close().catch(() => false)
    forget()
      .then(async () => {
        const res = await Promise.race([
          signedOut,
          new Promise((resolve) => setTimeout(() => resolve(false), 7000)),
        ])
        if (epoch === generation)
          say(
            'result',
            message ||
              (res === false
                ? 'Local data erased. Remove the session in Beeper to finish signing out.'
                : 'Signed out. Saved chats and keys were erased.'),
          )
      })
      .catch(() => {
        if (epoch === generation)
          savedPrompt('Could not confirm removal. Clear the saved data before leaving.')
      })
      .finally(() => {
        $('connect').disabled = false
        releaseDevice()
      })
    return
  }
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
window.addEventListener('pagehide', () => exit('', true))
window.addEventListener('pageshow', (e) => {
  if (e.persisted && remembered()) location.reload()
})
on('back', () => exit())
on('help', () => $('instructions').showModal())
on('done', () => $('instructions').close())
async function reconnect(manual = false) {
  const account = live
  if (!account || account.stopped) return
  // A tab can resume with an apparently healthy but stale long poll.
  // Wake it in place. Never reload the page or silently retry a failed send.
  account.reconnect(manual)
  if (!manual || account.online || account.checkingSession) return
  account.checkingSession = true
  const checkpoint = account.lastSync
  $('refresh').disabled = true
  say('refresh', 'Checking…')
  savedState()
  const check = await account.checkSession()
  account.checkingSession = false
  if (live !== account) return
  $('refresh').disabled = false
  say('refresh', 'Reconnect')
  if (!account.online && checkpoint === account.lastSync) {
    account.sessionCheck = check
    account.reconnect()
  }
  savedState()
}
on('refresh', () => reconnect(true))
window.addEventListener('online', () => reconnect(true))
window.addEventListener('offline', () => {
  if (live) {
    live.online = false
    live.connectionIssue = ''
    live.sessionCheck = ''
    status('offline')
  }
})
window.addEventListener('focus', () => reconnect())
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) reconnect()
})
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
  for (const id of ['user', 'pass', 'permit', 'signin', 'remember']) $(id).disabled = yes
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
  $('back').disabled = true
  try {
    const remember = $('remember').checked
    if (remember) {
      try {
        releaseLock = await acquire()
      } catch {
        throw Object.assign(Error(), { storage: true })
      }
      if (remembered() || epoch !== generation) {
        releaseDevice()
        throw Object.assign(Error(), { storage: true })
      }
    }
    const pending = signIn(sdk, user, $('pass').value, remember)
    $('pass').value = ''
    const account = await pending
    if (epoch !== generation) {
      if (account.device) account.stop()
      else account.close().catch(() => {})
      releaseDevice()
      return
    }
    $('back').disabled = false
    await runAccount(account, epoch)
  } catch (error) {
    if (epoch !== generation) return
    $('back').disabled = false
    if (live) return exit('Could not start the encrypted session. Check Beeper on your personal device.')
    releaseDevice()
    lockSignIn(false)
    $('pass').value = ''
    if (error.storage)
      return say(
        'check',
        'Cannot save a new device. Close other Tandem tabs and check browser storage permissions, or use a temporary session.',
      )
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

restore()
