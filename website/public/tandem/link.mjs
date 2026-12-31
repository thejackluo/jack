import { Connection, fresh } from './connect.mjs'
import { viewer } from './viewer.mjs'
import { qrcode } from './qr.mjs'
import { isInstagramLink } from './instagram.mjs'
import { prepareReplies, setupReplies } from './instagram/inbox.mjs'
const $ = (id) => document.getElementById(id)
const visible = (id, yes = true) => {
  $(id).hidden = !yes
}
const say = (id, text) => {
  $(id).textContent = text
}
const click = (id, fn) => {
  $(id).onclick = fn
}
function page(id) {
  for (const el of document.querySelectorAll('main>section')) el.hidden = el.id !== id
  document.body.classList.toggle('paired', id === 'room')
  visible('leave', id === 'room')
  visible('mode', !onPhone && id !== 'room')
  visible('help', id !== 'room')
  window.scrollTo(0, 0)
}
const onPhone = location.hash.startsWith('#phone=')
const replies = new URLSearchParams(location.search).get('mode') === 'replies'
const entry = new URL(replies ? './?mode=replies' : './', location.href)
let transfer
const canShow = typeof navigator.mediaDevices?.getDisplayMedia === 'function'
const source = $('source'),
  view = $('view'),
  draft = $('draft'),
  received = $('received')
let session,
  clock,
  preview,
  share,
  lastRemote,
  remoteTrack,
  lastImage = '',
  generation = 0
let scrolling = false,
  invite = '',
  firstVideoAt = 0
let pictures = []
const updateView = viewer((slide) => {
  if (!onPhone && session?.joined && !session.done && lastRemote?.video === 'photo') session.update({ slide })
})
const unsupported = 'Screen sharing isn’t available in this browser. Send a screenshot, text or a link.'
const disclosure =
  'Your computer sees what you share, including visible notifications. If direct video fails, Tandem relays encrypted previews every few seconds. No audio.'
function drawQR(text) {
  const code = qrcode(0, 'M')
  code.addData(text)
  code.make()
  const canvas = $('qr'),
    ctx = canvas.getContext('2d')
  const n = code.getModuleCount()
  canvas.height = canvas.width = (n + 8) * 10
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#111b27'
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) if (code.isDark(y, x)) ctx.fillRect((x + 4) * 10, (y + 4) * 10, 10, 10)
}
function eraseTicket() {
  invite = ''
  $('url').value = ''
  $('qr').width = 1
  say('match', '')
  say('confirm', '')
}
function countdown() {
  const secs = Math.max(0, Math.ceil((session.until - Date.now()) / 1000))
  const time = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0')
  if (session.joined) say('minutes', time + ' left')
  else say('timer', 'Expires in ' + time)
}
function errorText(e) {
  if (e.status === 409) return 'This code has already been used. Create a new one on the computer.'
  if ([403, 410].includes(e.status))
    return 'The invitation is invalid or expired. Scan a fresh code on the computer.'
  return 'Couldn’t reach the pairing service. Check your connection and try again.'
}
async function host() {
  page('opening')
  for (let n = 0; n < 4; n++) {
    try {
      const secret = fresh()
      session = new Connection(false, notify, replies)
      say('match', await session.prepare(secret))
      await session.start()
      if (session.done) return
      invite = entry.href + '#phone=' + secret
      drawQR(invite)
      countdown()
      clock = setInterval(countdown, 1000)
      page('start')
      return
    } catch (e) {
      if (e.status === 409 && n < 3) continue
      session?.end(errorText(e))
      return
    }
  }
}
async function phone(secret) {
  session = new Connection(true, notify, replies)
  try {
    say('confirm', await session.prepare(secret))
  } catch {
    return session.end('This link is incomplete. Scan a fresh code on the computer.')
  }
  document.body.classList.add('phone')
  if (canShow) {
    visible('joinLive')
    $('join').className = 'outline'
    say('join', 'Connect without sharing')
  }
  if (replies) {
    $('join').className = 'primary'
    $('joinLive').className = 'outline'
    $('join').parentElement.prepend($('join'))
    say('join', 'Pair for replies')
  }
  say(
    'consent',
    canShow
      ? disclosure
      : replies
        ? 'Only text and pictures you choose to share will appear on the computer.'
        : unsupported,
  )
  page('accept')
}
async function join(withScreen) {
  $('join').disabled = $('joinLive').disabled = true
  say('issue', '')
  if (withScreen && !(await capture())) {
    $('join').disabled = $('joinLive').disabled = false
    return
  }
  if (session.done) return
  try {
    await session.start()
  } catch (e) {
    session.end(errorText(e))
  }
}
function route(direct) {
  say('route', direct ? 'Direct connection' : 'Encrypted relay')
  if (onPhone) {
    if (share && direct && session.state.video === 'preview') session.update({ video: 'live', image: '' })
    sender()
  } else renderScreen()
}
function notify(kind, value) {
  if (kind === 'end') {
    transfer?.close()
    transfer = null
    clearInterval(clock)
    clearInterval(preview)
    eraseTicket()
    generation++
    release()
    updateView(null)
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    view.srcObject = null
    remoteTrack = null
    lastImage = ''
    lastRemote = null
    $('photo').removeAttribute('src')
    $('file').value = draft.value = received.textContent = ''
    $('open').removeAttribute('href')
    say('open', 'Open link ↗')
    say('reason', value + (onPhone ? ' Scan a new code to reconnect.' : ''))
    if (!session?.joined) say('bye', onPhone ? 'Unable to pair' : 'Start again')
    visible('again', !onPhone)
    say('privacy', 'One-time link · No installation')
    page('ended')
    return
  }
  if (session.done) return
  if (kind === 'paired') {
    eraseTicket()
    visible('sender', onPhone)
    visible('screen', !onPhone)
    say('session', onPhone ? 'Computer paired' : 'Phone paired')
    say('privacy', 'Encrypted session')
    if (onPhone) {
      say('from', 'From computer')
      say('to', 'To computer')
      say('draftHint', 'Sent to the computer as you type.')
      clock = setInterval(countdown, 1000)
      preview = setInterval(sendPreview, 2300)
    }
    if (replies) transfer = setupReplies(session)
    countdown()
    page('room')
    route(false)
    if (share) syncTrack()
  } else if (kind === 'route') route(value)
  else if (kind === 'retry') say('route', 'Reconnecting…')
  else if (kind === 'track' && !onPhone) {
    remoteTrack = value
    view.srcObject = new MediaStream([value])
    value.onmute = value.onunmute = value.onended = renderScreen
    view.onplaying = () => visible('play', false)
    view.play().catch(() => {
      if (!view.hidden) visible('play')
    })
    renderScreen()
  } else if (kind === 'state') {
    if (typeof value.text !== 'string' || value.text.length > 4000) return
    receiveText(value)
    transfer?.receive(value)
    if (onPhone && value.slide && session.state.video === 'photo') {
      const { id, index } = value.slide
      const current = session.state.album
      if (
        current &&
        current.id === id &&
        Number.isInteger(index) &&
        index >= 0 &&
        index < pictures.length &&
        index !== current.index
      ) {
        session.update({ image: pictures[index], album: { ...current, index } })
        sender()
      }
    }
    lastRemote = value
    if (!onPhone) renderScreen()
  } else if (kind === 'image' && !onPhone) {
    lastImage =
      typeof value === 'string' &&
      value.length <= 56000 &&
      /^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(value)
        ? value
        : ''
    renderScreen()
  }
}
function renderScreen() {
  const status = lastRemote?.video
  const live = status === 'live' && remoteTrack && !remoteTrack.muted && remoteTrack.readyState === 'live'
  const still = ['photo', 'preview'].includes(status) && !!lastImage
  if (still && $('photo').getAttribute('src') !== lastImage) $('photo').src = lastImage
  if (!still) $('photo').removeAttribute('src')
  visible('empty', !live && !still)
  visible('view', !!live)
  visible('photo', still)
  updateView(live ? view : still ? $('photo') : null, status === 'photo' ? lastRemote?.album : null)
  visible('expand', (live || still) && !!document.fullscreenEnabled)
  if (!live) visible('play', false)
  else if (view.paused) view.play().catch(() => visible('play'))
  $('screen').classList.toggle('active', !!(live || still))
  const labels = {
    paused: 'Sharing paused by the phone',
    preview: 'Encrypted screen previews',
    photo: 'Screenshot',
    live: live ? 'Live · View only' : 'Waiting for video…',
  }
  say('videoState', Object.hasOwn(labels, status) ? labels[status] : 'Screen off')
  if (replies) {
    const showing = Object.hasOwn(labels, status)
    visible('screen', showing)
    visible('contextGuide', !showing)
    $('room').classList.toggle('viewing', showing)
  }
  if (!live && !still && document.fullscreenElement) document.exitFullscreen().catch(() => {})
}
function sender() {
  const photo = session.state.video === 'photo'
  const status = share?.muted
    ? 'Screen paused'
    : session.state.video === 'preview'
      ? 'Sharing screen previews'
      : share
        ? 'Sharing your screen'
        : photo
          ? pictures.length > 1
            ? 'Sharing image ' + (session.state.album.index + 1) + ' of ' + pictures.length
            : 'Screenshot shared'
          : 'Screen off'
  say('sending', status)
  say(
    'shareHint',
    share
      ? 'Stop sharing to remove your screen from the computer. iOS may pause the video when you switch apps.'
      : photo
        ? pictures.length > 1
          ? 'Keep this tab open. The computer can switch between your selected images.'
          : 'The other browser can see this image.'
        : canShow
          ? disclosure
          : replies
            ? 'Only share images you want visible on the computer.'
            : unsupported,
  )
  visible('show', canShow && !share && !photo)
  visible('stop', !!share || photo)
  say('stop', photo ? (pictures.length > 1 ? 'Remove all images' : 'Remove image') : 'Stop sharing')
  visible('pickerNote', !share && !photo)
  visible('pick', !share && !photo)
}
function release() {
  pictures = []
  if (share) {
    share.onended = share.onmute = share.onunmute = null
    share.stop()
  }
  share = null
  source.srcObject = null
}
function stop() {
  generation++
  release()
  session.setTrack(null)
  session.update({ video: 'off', image: '', album: null })
  say('mediaError', '')
  sender()
}
function syncTrack() {
  if (!session.joined || !share || session.done) return
  if (share.readyState === 'ended') return stop()
  session.setTrack(share)
  session.update({ video: share.muted ? 'paused' : 'live', image: '' })
  sender()
}
async function capture() {
  const token = ++generation
  const error = session.joined ? 'mediaError' : 'issue'
  say(error, '')
  try {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false })
    const [track] = stream.getVideoTracks()
    for (const t of stream.getTracks()) if (t !== track || token !== generation || session.done) t.stop()
    if (token !== generation || session.done) return false
    if (!track || track.readyState !== 'live') throw Error()
    share = track
    share.onended = stop
    share.onmute = share.onunmute = syncTrack
    firstVideoAt = Date.now()
    source.srcObject = new MediaStream([share])
    source.play().catch(() => {})
    syncTrack()
    return true
  } catch {
    release()
    say(
      error,
      session.joined
        ? 'Screen sharing didn’t start. You can still send a screenshot.'
        : 'Screen sharing didn’t start. Try again or connect without sharing.',
    )
    return false
  }
}
function jpeg(media) {
  const w = media.videoWidth || media.naturalWidth,
    h = media.videoHeight || media.naturalHeight
  if (!w || !h) return ''
  const canvas = document.createElement('canvas')
  for (const size of [1200, 960, 740, 560, 400]) {
    const scale = Math.min(1, size / Math.max(w, h))
    canvas.width = Math.max(1, Math.round(w * scale))
    canvas.height = Math.max(1, Math.round(h * scale))
    canvas.getContext('2d').drawImage(media, 0, 0, canvas.width, canvas.height)
    const url = canvas.toDataURL('image/jpeg', 0.69)
    if (url.length <= 56000 && url.startsWith('data:image/jpeg;base64,')) return url
  }
  return ''
}
function sendPreview() {
  if (
    !share ||
    session.direct ||
    session.done ||
    share.muted ||
    share.readyState !== 'live' ||
    Date.now() - firstVideoAt < 6500
  )
    return
  try {
    const image = jpeg(source)
    if (!image) throw Error()
    session.update({ video: 'preview', image })
    say('mediaError', '')
    sender()
  } catch {
    say(
      'mediaError',
      'Waiting for video. If Safari paused capture, return to this page or send a screenshot.',
    )
  }
}
async function pickPhoto() {
  const files = Array.from($('file').files || [])
  $('file').value = ''
  if (!files.length || share || session.done || pictures.length) return
  if (files.length > 12) return say('mediaError', 'Choose up to 12 images at once.')
  const token = ++generation,
    chosen = []
  $('pick').disabled = true
  $('show').disabled = true
  try {
    for (const file of files) {
      say('mediaError', 'Preparing image ' + (chosen.length + 1) + ' of ' + files.length + '…')
      if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.size > 24000000)
        throw Error()
      const img = new Image()
      img.src = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })
      await img.decode()
      if (token !== generation || session.done) return
      const image = jpeg(img)
      img.removeAttribute('src')
      if (!image) throw Error()
      chosen.push(image)
    }
    pictures = chosen
    session.update({ video: 'photo', image: chosen[0], album: { id: token, index: 0, size: chosen.length } })
    say('mediaError', '')
    sender()
  } catch {
    say('mediaError', 'Couldn’t prepare all the images. Try smaller screenshots or JPEGs.')
  } finally {
    $('pick').disabled = false
    $('show').disabled = false
  }
}
function receiveText(value) {
  if (typeof value.text !== 'string' || value.text.length > 4000) return
  const text = value.text
  if (text !== received.textContent) {
    received.textContent = text
    $('copy').disabled = !text
    // Drafts stay plain text in reply mode. General pairing never creates
    // an Instagram navigation on the computer from a received message.
    let url
    if (!replies) {
      try {
        const u = new URL(text)
        if (
          /^https:\/\/\S+$/i.test(text) &&
          u.protocol === 'https:' &&
          !u.username &&
          !u.password &&
          (onPhone || !isInstagramLink(u))
        )
          url = u.href
      } catch {}
    }
    say('open', 'Open link ↗')
    $('open').removeAttribute('href')
    if (url) $('open').href = url
    visible('open', !!url)
    visible('shareText', !replies && !!navigator.share)
    visible('useText', !replies && !!(text && (url || navigator.share)))
  }
  if (Number.isFinite(value.position) && value.position !== lastRemote?.position)
    received.scrollTop =
      (received.scrollHeight - received.clientHeight) * Math.min(1, Math.max(0, value.position))
}
function pushDraft() {
  const position = draft.scrollTop / Math.max(1, draft.scrollHeight - draft.clientHeight)
  session.update({ text: draft.value, position })
}
if (!replies) {
  draft.oninput = pushDraft
  draft.onscroll = () => {
    if (!scrolling) {
      scrolling = true
      requestAnimationFrame(() => {
        scrolling = false
        pushDraft()
      })
    }
  }
  draft.addEventListener('input', () => {
    $('clear').disabled = !draft.value
  })
  click('clear', () => {
    draft.value = ''
    $('clear').disabled = true
    pushDraft()
    draft.focus()
  })
}
click('shareText', () => navigator.share({ text: received.textContent }).catch(() => {}))
async function copy(id, text) {
  const label = $(id).querySelector('span'),
    before = label.textContent
  try {
    await navigator.clipboard.writeText(text)
    label.textContent = 'Copied'
    setTimeout(() => {
      label.textContent = before
    }, 1700)
  } catch {
    if (id === 'invite' && !session.joined && !session.done) {
      $('url').value = invite
      visible('url')
      $('url').select()
    } else {
      const range = document.createRange()
      range.selectNodeContents(id === 'copy' ? received : label)
      getSelection().removeAllRanges()
      getSelection().addRange(range)
    }
  }
}
click('help', () => $('guide').showModal())
click('dismiss', () => $('guide').close())
click('copy', () => copy('copy', received.textContent))
click('invite', () => copy('invite', invite))
click('address', () => copy('address', replies ? new URL('./instagram/', location.href).href : entry.href))
click('desktop', host)
click('joinLive', () => join(true))
click('join', () => join(false))
click('show', async () => {
  $('show').disabled = true
  await capture()
  $('show').disabled = false
})
click('stop', stop)
click('pick', () => $('file').click())
$('file').onchange = pickPhoto
click('expand', () => view.parentElement.requestFullscreen().catch(() => {}))
click('play', () => view.play().catch(() => {}))
click('leave', () => session.end())
// A new QR can reopen the old Safari tab, changing only the fragment.
// Restart the invitation screen and require fresh pairing consent.
window.addEventListener('hashchange', () => {
  if (/^#phone=[A-Za-z0-9_-]{43}$/.test(location.hash)) location.reload()
})
window.addEventListener('pagehide', () => session?.end())
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && session?.open && !session.done) {
    if (Date.now() >= session.until) session.end('This session expired.')
    else session.schedule(0)
  }
})
async function boot() {
  if (location.hash.startsWith('#guest=')) return location.replace('./desk.html' + location.hash)
  const fragment = location.hash
  if (fragment) history.replaceState(null, '', entry.href)
  if (replies) prepareReplies(onPhone)
  if (!window.crypto?.subtle) return notify('end', 'Use HTTPS in a current browser to open Tandem.')
  if (onPhone) return phone(fragment.slice(7))
  if (/iPhone|iPod|iPad|Android/i.test(navigator.userAgent)) return page('mobile')
  await host()
}
boot().catch(() => notify('end', 'Tandem couldn’t start. Open a new code in a current browser.'))
