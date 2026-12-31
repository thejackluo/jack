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
  receipts = new Map(),
  seen = new Map()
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
    sample: 'Sample inbox · Only visible in this tab',
    live: 'Connected to Beeper',
    loading: 'Syncing with Beeper…',
    offline: 'Beeper disconnected. Trying again…',
  }
  say('connection', labels[state])
  $('signal').classList.toggle('live', state === 'live')
  hide('refresh', state !== 'offline')
  hide('verify', state !== 'live')
  updateComposer()
}
function noChats() {
  return state === 'offline'
    ? 'Check your connection to Beeper.'
    : state === 'loading'
      ? 'Waiting for your first sync…'
      : 'No Instagram chats were identified. Check that Instagram is connected through Beeper Cloud. On-device chats and unsupported room types will not appear.'
}
function testChats() {
  const now = Date.now()
  return [
    [
      'Mira',
      [
        [false, 'Should we meet at the station?'],
        [true, 'Yes, by the main entrance at 6.'],
        [false, 'Perfect. See you then!'],
      ],
    ],
    [
      'Aaron Chen',
      [
        [false, 'I found the original prints in a drawer.'],
        [false, 'Want me to bring them to the studio?'],
      ],
    ],
    [
      'Nina Patel',
      [
        [true, 'Did your train make it on time?'],
        [false, 'With three minutes to spare!'],
      ],
    ],
    [
      'Weekend plans',
      [
        [false, 'I booked a table outside.'],
        [true, 'See you on Saturday.'],
      ],
    ],
  ].map(([name, entries], i) => ({
    name,
    id: 'sample' + i,
    secure: true,
    unread: i === 1,
    rows: entries.map(([mine, text], j) => ({
      mine,
      text,
      sender: name,
      ts: now - (i * 42 + (entries.length - j) * 3) * 60000,
    })),
  }))
}
function face(el, r) {
  const index = [...r.name].reduce((acc, x) => acc + x.codePointAt(0), 0) % 5
  el.className = 'avatar shade' + index
  el.textContent = r.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => [...s][0] || '')
    .join('')
    .toUpperCase()
    .slice(0, 4)
  return el
}
function renderList() {
  const q = $('search').value.toLocaleLowerCase().trim()
  const list = rooms.filter((r) => r.name.toLocaleLowerCase().includes(q))
  const nodes = list.map((r) => {
    const b = make('button', 'contact'),
      desc = make('span', 'summary'),
      ts = make('span', 'at', r.last ? at(r.last.ts) : '')
    b.setAttribute('aria-current', String(r.id === selected))
    b.dataset.id = r.id
    b.onclick = () => openChat(r.id)
    const preview = drafts.has(r.id)
      ? 'Draft · ' + drafts.get(r.id)
      : r.last
        ? (r.last.mine ? 'You · ' : '') + r.last.text
        : 'View conversation'
    desc.append(make('b', '', r.name), make('small', '', preview.slice(0, 180)))
    if (r.unread && r.id !== selected && (!seen.has(r.id) || seen.get(r.id) !== r.last?.ts))
      ts.append(make('i'))
    b.append(face(make('span'), r), desc, ts)
    return b
  })
  const focus = document.activeElement?.dataset?.id
  $('threads').replaceChildren(...nodes)
  if (focus) nodes.find((n) => n.dataset.id === focus)?.focus({ preventScroll: true })
  say('number', String(rooms.length))
  hide('emptyThreads', !!list.length)
  say('emptyThreads', rooms.length ? 'No chats match your search.' : noChats())
  say(
    'blankHeading',
    rooms.length
      ? 'Choose a conversation'
      : state === 'loading'
        ? 'Loading conversations…'
        : 'No conversations yet',
  )
  say('blankText', rooms.length ? 'Open a chat to read messages and reply.' : noChats())
}
function updateComposer() {
  const r = room()
  const allowed = !!r && ready() && r.secure && !sending.has(selected)
  input.disabled = !r || !r.secure || sending.has(selected)
  $('send').disabled = !allowed || !input.value.trim()
  say('receipt', receipts.get(selected) || (sample ? 'Practice only' : ''))
}
let lastRender = ''
function renderThread(force = false) {
  const r = room()
  hide('intro', !!r)
  hide('thread', !r)
  if (!r) {
    selected = ''
    $('workspace').classList.remove('opened')
    input.value = ''
    $('messages').replaceChildren()
    lastRender = ''
    return
  }
  seen.set(selected, r.last?.ts)
  face($('avatar'), r)
  say('person', r.name)
  say('detail', sample ? 'Sample conversation' : r.secure ? 'Instagram via Beeper · Text only' : 'Read only')
  hide('earlier', !r.more)
  $('earlier').disabled = !ready()
  const entries = sample ? r.rows : live.history(selected)
  const locked = entries.some((e) => e.locked)
  const warning = !r.secure
    ? 'Sending disabled. This room does not report supported encryption.'
    : locked
      ? 'Some messages are locked. Try Verify device. Older history may be unavailable.'
      : ''
  hide('warning', !warning)
  say('warning', warning)
  updateComposer()
  const signature = JSON.stringify([r.id, entries])
  if (!force && signature === lastRender) return
  lastRender = signature
  const bottom = scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop < 64
  const fragment = document.createDocumentFragment()
  let date = ''
  for (const entry of entries) {
    if (date !== day.format(entry.ts)) {
      date = day.format(entry.ts)
      fragment.append(make('div', 'divider', today(entry.ts) ? 'Today' : date))
    }
    const bubble = make('div', 'bubble' + (entry.mine ? ' mine' : '') + (entry.locked ? ' locked' : ''))
    if (!entry.mine && entry.sender !== r.name) bubble.append(make('b', '', entry.sender))
    bubble.append(document.createTextNode(entry.text))
    const time = make('time', '', clock.format(entry.ts) + (entry.status ? ' · ' + entry.status : ''))
    time.dateTime = new Date(entry.ts).toISOString()
    bubble.append(time)
    fragment.append(bubble)
  }
  if (!entries.length) fragment.append(make('p', 'helper', 'No text messages loaded.'))
  $('messages').replaceChildren(fragment)
  if (bottom || force) latest()
}
function latest() {
  scroll.scrollTop = scroll.scrollHeight
}
function render() {
  if (!live && !sample) return
  rooms = (sample ? sample.map((r) => ({ ...r, last: r.rows.at(-1) })) : live.rooms()).sort(
    (a, b) => (b.last?.ts || 0) - (a.last?.ts || 0),
  )
  renderThread()
  renderList()
}
function openChat(id) {
  if (!rooms.some((r) => r.id === id)) return
  selected = id
  input.value = drafts.get(id) || ''
  $('workspace').classList.add('opened')
  renderThread(true)
  renderList()
  if (!matchMedia('(max-width:810px)').matches) input.focus()
}
function backList() {
  selected = ''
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
async function send() {
  if ($('send').disabled || !ready() || !room()?.secure || sending.has(selected)) return
  const id = selected,
    value = input.value.trim(),
    epoch = generation
  if (!value) return
  sending.add(id)
  receipts.set(id, 'Sending…')
  updateComposer()
  try {
    if (sample) {
      room().rows.push({ mine: true, text: value, ts: Date.now() })
    } else await live.send(id, value, () => epoch === generation && id === selected)
    if (epoch !== generation) return
    receipts.set(id, sample ? 'Sample only · Nothing sent' : 'Accepted by Beeper · Delivery unconfirmed')
    drafts.delete(id)
    if (selected === id) input.value = ''
  } catch {
    if (epoch === generation) receipts.set(id, 'Send unconfirmed. Check the chat before retrying.')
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
  if (e.key === 'Escape') backList()
})
on('earlier', async () => {
  const id = selected,
    epoch = generation
  const gap = scroll.scrollHeight - scroll.scrollTop
  $('earlier').disabled = true
  try {
    await live.earlier(id)
    if (epoch !== generation || id !== selected) return
    render()
    scroll.scrollTop = scroll.scrollHeight - gap
  } catch {
    if (epoch === generation && id === selected) {
      receipts.set(id, 'Could not load older messages.')
      renderThread()
    }
  }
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
  for (const cache of [drafts, receipts, seen, sending]) cache.clear()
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
