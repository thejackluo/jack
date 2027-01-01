import { croppedFeed } from './frame.mjs'
import { setupCheck } from './meter.mjs'
import { Steps } from './steps.mjs'
import { paint } from './icons.mjs'
import { Bridge, usage, textKey, clamp } from './bridge.mjs'
import { Actions } from './actions.mjs'
import { makePractice } from './practice.mjs'
import { Visit } from './peer.mjs'

const $ = (id) => document.getElementById(id)
const show = (id, yes = true) => ($(id).hidden = !yes)
const say = (id, s) => ($(id).textContent = s)
const wire = (id, f) => ($(id).onclick = f)
const area = $('screenArea'),
  video = $('video'),
  pair = $('pair')
const guest = location.hash.startsWith('#guest=')
let invitation = guest ? location.hash.slice(7) : ''
if (guest) {
  history.replaceState(null, '', location.href.split('#')[0])
  document.body.classList.add('guest')
}
if (['localhost', '127.0.0.1'].includes(location.hostname) || location.protocol === 'file:')
  $('project').href = 'https://jack-luo.com/projects/#work/tandem'
let mode = 'usb',
  adapter,
  stream,
  preview,
  visit,
  practiceTrack,
  cropFeed
let requestedAt = 0
let page = 'home',
  usingPractice = !guest,
  connecting = false,
  remoteOwns = false,
  trackpad = false,
  padPress = null,
  padPosition = null,
  noticeTimer,
  frCount = 0,
  frameId
const practice = makePractice($('canvas'), (name) => {
  page = name
  $('canvas').setAttribute('aria-label', 'Practice phone, ' + page)
  help()
})
const inputs = new Actions(practice)
const closeCheck = setupCheck({
  video,
  ready: () =>
    !guest && !visit && !!adapter?.active && !!stream && !usingPractice && !inputs.busy && !connecting,
  release: halt,
  send: () => inputs.act({ kind: 'text', text: ' ' }),
})
const stillGuest = () => guest && visit?.steps && visit.live
const connected = () => !!(guest ? visit?.live : adapter?.active)
const locked = () => document.pointerLockElement === area
const active = () => (guest ? !!visit?.control : !remoteOwns && (usingPractice || connected()))
function alertUser(msg) {
  say('toast', msg)
  show('toast')
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => show('toast', false), 3800)
}
function warn(msg = '') {
  say('adapterError', msg)
  show('adapterError', !!msg)
}
function help() {
  if (trackpad && active() && !usingPractice) {
    say('hint', 'Move here to steer. Click or drag from the iPhone cursor. Esc to stop.')
    return
  }
  const hints = {
    home: 'Swipe the sky or open Notes to type.',
    Notes: 'Type here with your keyboard. Swipe up to go home.',
    Timer: 'Click Start or press Space. Swipe up to go home.',
    Calc: 'Click a key or type a calculation.',
    Scenes: 'Choose a landscape for your home screen.',
  }
  say(
    'hint',
    remoteOwns
      ? 'Guest in control. Press Esc to end the session.'
      : guest && !connected()
        ? 'Waiting for the host.'
        : guest && !visit?.control
          ? 'View only. The host controls this screen.'
          : stillGuest()
            ? usingPractice
              ? 'Tap an app, then choose Type to enter text.'
              : 'Use Move, Click, swipe or Type. Wait for the updated snapshot.'
            : usingPractice
              ? guest
                ? 'Click the practice phone to interact.'
                : hints[page]
              : locked()
                ? 'Click to tap. Hold and drag to swipe. Scroll with the wheel.'
                : connected()
                  ? 'Control moves the iPhone pointer. Escape returns to Windows.'
                  : 'Video preview only. Connect an input adapter to control the phone.',
  )
}
function render() {
  const live = !!visit?.live,
    demo = usingPractice && !guest,
    ble = mode === 'ble'
  for (const [k, v] of Object.entries({ attached: connected(), sharing: live, locked: locked(), radio: ble }))
    document.body.classList.toggle(k, v)
  show('mock', demo)
  show('pad', !demo && !stream && !stillGuest())
  show('still', !!stillGuest())
  show('snapTools', !!stillGuest())
  show('video', !!stream)
  show('practicebar', usingPractice && active())
  show('realbar', !usingPractice && active() && !stillGuest())
  show('take', !locked() && !trackpad)
  show('padStart', !locked() && !trackpad)
  area.classList.toggle('steering', trackpad)
  if (!guest) {
    $('pad').querySelector('h2').textContent = trackpad ? 'Trackpad active' : 'Eyes on the phone'
    say(
      'padHelp',
      trackpad
        ? 'Watch your phone while you move the mouse inside this area.'
        : 'Your phone is the display. Start control to move its pointer with your mouse.',
    )
  }
  show('caught', locked() || trackpad)
  show('leave', guest)
  show('live', live)
  show('actions', active() && !demo)
  show('pointerPanel', active() && !stillGuest())
  show('nudge', !usingPractice)
  show('click', !usingPractice)
  show('roundTrip', !!adapter)
  if (guest && !connected()) {
    $('pad').querySelector('h2').textContent = 'Guest desk'
    say('padHelp', 'The phone appears after the host grants access.')
  }
  say(
    'actionHint',
    usingPractice
      ? 'Tap the practice phone or type in Notes.'
      : 'Move the iPhone pointer first. Click or swipe from its current position.',
  )
  say(
    'viewBadge',
    stillGuest()
      ? 'Snapshot'
      : guest && !live
        ? 'Guest desk'
        : usingPractice
          ? 'Practice phone'
          : stream
            ? 'Capture card'
            : 'Phone display',
  )
  area.setAttribute(
    'aria-label',
    usingPractice
      ? 'Practice phone. Select Notes to type.'
      : 'iPhone screen. Use Control iPhone or the phone actions.',
  )
  area.classList.toggle('cropped', !!stream && $('crop').value === 'portrait' && !guest)
  say('badge', connecting ? 'Checking' : adapter ? 'Connected' : 'Offline')
  say('diagramName', ble ? 'Feather' : 'CH9329')
  say(
    'requirement',
    adapter
      ? ble
        ? 'The Feather is linked over Bluetooth. The user button stops input.'
        : 'USB keyboard and mouse ready. Enable AssistiveTouch to see the pointer.'
      : ble
        ? 'Connect a prepared Feather nRF52840 to Windows. Pair Tandem with the iPhone and press the board’s user button.'
        : 'Requires a two-port CH9329 keyboard and mouse adapter. A charging cable alone won’t work.',
  )
  for (const id of ['ble', 'usb']) $(id).setAttribute('aria-pressed', mode === id)
  for (const id of ['ble', 'usb', 'speed']) $(id).disabled = !!adapter || connecting
  show('firmware', ble)
  show('speed', !ble)
  say('portName', ble ? 'Bluetooth HID' : 'Serial speed')
  $('connect').disabled = connecting
  $('connect').querySelector('span').textContent = connecting
    ? 'Checking phone link…'
    : adapter
      ? 'Disconnect adapter'
      : 'Connect adapter'
  $('connect').classList.toggle('dark', !!adapter)
  $('connect').classList.toggle('primary', !adapter)
  $('invite').disabled = !!visit || connecting
  $('checkBtn').disabled = !!visit || connecting || guest
  $('display').disabled = !!visit || connecting
  $('crop').disabled = !!visit
  $('expand').disabled = live
  say('display', stream ? 'Remove video' : 'Add video')
  say(
    'videoDetail',
    stream
      ? isPortrait()
        ? 'A guest will see the center crop only. Audio is off.'
        : 'A guest will see the entire selected video. Audio is off.'
      : 'Optional HDMI capture over USB. You can also look at your phone.',
  )
  show('videoTools', !!stream)
  if (live) {
    if (!$('timeLeft').textContent) say('timeLeft', '10:00')
    say('sessionName', guest ? 'Guest session' : 'Guest connected')
    say('end', guest ? 'Leave session' : 'End session')
    say(
      'scope',
      (visit.steps ? 'Snapshots · ' : '') +
        (usingPractice ? 'Practice phone' : isPortrait() ? 'Portrait crop' : 'Video') +
        ' · ' +
        (visit.control ? 'View and control' : 'View only') +
        ' · Esc to end',
    )
  }
  help()
}
function focusView(yes) {
  document.body.classList.toggle('focus', yes)
  $('expand').querySelector('i').dataset.icon = yes ? 'shrink' : 'expand'
  paint()
}
wire('expand', () => focusView(!document.body.classList.contains('focus')))
wire('guideBtn', () => {
  $('wireHelp').open = mode === 'usb'
  $('bleHelp').open = mode === 'ble'
  $('guide').showModal()
})
document.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => b.closest('dialog').close()))
$('gain').oninput = () => {
  const v = Number($('gain').value)
  $('gain').style.setProperty('--fill', ((v - 0.2) / 2.3) * 100 + '%')
  say('gainLabel', v.toFixed(1) + '×')
}
for (const id of ['usb', 'ble'])
  wire(id, () => {
    mode = id
    warn()
    render()
  })
function disconnect(msg = '') {
  closeCheck()
  halt()
  visit?.stop('Adapter changed. Session ended.')
  const old = adapter
  adapter = null
  inputs.bind(null)
  usingPractice = !stream
  old?.close()
  warn(msg)
  render()
}
wire('connect', async () => {
  if (guest) return
  if (adapter) return disconnect()
  if (!navigator.serial || !isSecureContext)
    return warn('Web Serial unavailable. Use Chrome or Edge on an approved PC over HTTPS or localhost.')
  if (visit) return alertUser('End the guest session before switching devices.')
  halt()
  warn()
  connecting = true
  render()
  try {
    const port = await navigator.serial.requestPort()
    let last = 0
    const device = new Bridge(
      port,
      mode,
      (msg) => {
        if (adapter === device) disconnect(msg)
      },
      (ms) => {
        if (performance.now() - last > 300) {
          say('latency', ms.toFixed(1) + ' ms')
          last = performance.now()
        }
      },
    )
    await device.open(mode === 'usb' ? Number($('speed').value) : 115200)
    if (!device.active || document.hidden) {
      await device.close()
      return
    }
    adapter = device
    usingPractice = false
    inputs.bind(adapter)
    practice.act({ kind: 'reset' })
    alertUser('Adapter ready. Click Control iPhone when you want to switch.')
  } catch (e) {
    warn(
      e.name === 'NotFoundError'
        ? 'No port selected. Check your adapter and try again.'
        : e.name === 'SecurityError'
          ? 'Serial access restricted on this computer.'
          : e.message,
    )
  } finally {
    connecting = false
    render()
  }
})

function stopVideo(s) {
  s?.getTracks().forEach((t) => t.stop())
}
function setVideo(s) {
  if (video.cancelVideoFrameCallback && frameId != null) video.cancelVideoFrameCallback(frameId)
  stream = s
  video.srcObject = s || null
  frCount = 0
  if (s) {
    video.play().catch(() => {})
    if (video.requestVideoFrameCallback) {
      const frame = () => {
        frCount++
        frameId = video.requestVideoFrameCallback(frame)
      }
      frameId = video.requestVideoFrameCallback(frame)
    }
  }
  render()
}
function removeVideo() {
  closeCheck()
  halt()
  visit?.stop('Screen disconnected.')
  stopVideo(stream)
  usingPractice = !adapter
  setVideo(null)
}
let camRequest = 0
function clearPreview() {
  ++camRequest
  stopVideo(preview)
  preview = null
  $('preview').srcObject = null
  show('preview', false)
  show('applyVideo', false)
  say('videoError', '')
}
wire('display', () => {
  if (guest) return
  if (visit) return alertUser('End the guest session before changing screens.')
  if (stream) return removeVideo()
  clearPreview()
  show('videoList', false)
  $('listVideo').disabled = false
  $('camera').showModal()
})
$('camera').onclose = clearPreview
wire('listVideo', async () => {
  clearPreview()
  const req = camRequest
  $('listVideo').disabled = true
  show('videoList', false)
  try {
    const permission = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
    let devices
    try {
      devices = await navigator.mediaDevices.enumerateDevices()
    } finally {
      stopVideo(permission)
    }
    if (req !== camRequest) return
    const list = $('videoList')
    list.replaceChildren(new Option('Select a capture device', ''))
    for (const d of devices.filter((d) => d.kind === 'videoinput'))
      list.add(new Option(d.label || 'Video ' + list.length, d.deviceId))
    show('videoList')
  } catch {
    say(
      'videoError',
      'No camera access. Check that your capture card is connected and camera access is allowed.',
    )
  } finally {
    $('listVideo').disabled = false
  }
})
$('videoList').onchange = async () => {
  clearPreview()
  const req = camRequest,
    id = $('videoList').value
  if (!id) return
  try {
    const s = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        deviceId: { exact: id },
        width: { ideal: 1920 },
        height: { ideal: 1080 },
        frameRate: { ideal: 60 },
      },
    })
    if (req !== camRequest) {
      stopVideo(s)
      return
    }
    preview = s
    $('preview').srcObject = s
    await $('preview').play()
    if (req === camRequest) {
      show('preview')
      show('applyVideo')
    }
  } catch {
    if (req === camRequest) {
      clearPreview()
      say('videoError', 'Video unavailable. Choose another device.')
    }
  }
}
wire('applyVideo', () => {
  if (guest || !preview || preview.getVideoTracks()[0].readyState !== 'live')
    return say('videoError', 'Choose a working video input.')
  const s = preview
  preview = null
  s.getVideoTracks()[0].onended = () => {
    if (s === stream) removeVideo()
  }
  $('camera').close()
  halt()
  usingPractice = false
  setVideo(s)
})
$('crop').onchange = render
video.addEventListener('resize', () => {
  if (!guest && visit && !usingPractice && (visit.live || visit.source || visit.track))
    visit.stop('Video size changed. Recheck your feed before sharing.')
})
setInterval(() => {
  if (stream && !guest) {
    say('frames', video.requestVideoFrameCallback ? frCount + ' fps' : '')
    frCount = 0
  }
  if (visit?.live) {
    const s = Math.max(0, Math.ceil((visit.limit - Date.now()) / 1000))
    say('timeLeft', Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'))
  }
}, 1000)

let gesture,
  rx = 0,
  ry = 0,
  lastWheel = 0
function act(a) {
  if (!active() || (stillGuest() && visit.busy)) return
  if (guest) visit.act(a)
  else inputs.act(a)
}
function release() {
  if (padPress !== null && area.hasPointerCapture(padPress)) area.releasePointerCapture(padPress)
  padPress = padPosition = null
  rx = ry = 0
  gesture = null
  if (guest) visit?.act({ kind: 'release' })
  else inputs.release()
}
function stopPad() {
  if (!trackpad) return
  trackpad = false
  render()
}
function halt() {
  stopPad()
  if (locked()) document.exitPointerLock()
  if (document.activeElement === area) area.blur()
  release()
}
wire('padStart', () => {
  if (!active() || usingPractice || stillGuest() || locked()) return
  trackpad = true
  padPosition = null
  area.focus({ preventScroll: true })
  render()
})
wire('take', async () => {
  if (!active()) return
  area.focus({ preventScroll: true })
  try {
    await area.requestPointerLock()
  } catch {
    alertUser('Pointer capture unavailable. Choose Use trackpad.')
  }
})
document.addEventListener('pointerlockchange', () => {
  if (!locked()) {
    release()
    area.blur()
  }
  render()
})
document.addEventListener('pointerlockerror', () => alertUser('Try Use trackpad to move the pointer.'))
window.addEventListener('blur', () => {
  if (!remoteOwns) halt()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    closeCheck()
    halt()
    if (visit?.live || visit?.track || visit?.source) visit.stop('Session ended when the tab was hidden.')
  }
})
window.addEventListener('pagehide', () => {
  closeCheck()
  halt()
  visit?.stop()
  adapter?.close()
  stopVideo(stream)
  stopVideo(preview)
})
function key(e, down) {
  if ($('testPanel').open) {
    if (e.repeat && (e.key === ' ' || e.key === 'Enter')) e.preventDefault()
    return
  }
  if (e.code === 'Escape') {
    if (down) {
      if ($('typing').open || $('camera').open || $('guide').open || $('testPanel').open) return
      halt()
      visit?.stop()
      focusView(false)
    }
    return
  }
  if (
    !active() ||
    stillGuest() ||
    !(locked() || ((usingPractice || trackpad || guest) && document.activeElement === area)) ||
    !usage(e.code)
  )
    return
  if (
    (e.metaKey || e.ctrlKey || e.altKey) &&
    ['Tab', 'KeyW', 'KeyT', 'KeyL', 'KeyR', 'F4'].includes(e.code)
  ) {
    release()
    return
  }
  e.preventDefault()
  if (e.repeat && !usingPractice) return
  const char = e.key === 'Enter' ? '\n' : e.key === 'Backspace' ? '\b' : e.key.length === 1 ? e.key : ''
  act({ kind: 'key', code: e.code, char, down })
}
window.addEventListener('keydown', (e) => key(e, true))
window.addEventListener('keyup', (e) => key(e, false))
area.onblur = () => {
  stopPad()
  if (!remoteOwns) release()
}
function relative(e, dx, dy, wheel = 0) {
  const gain = Number($('gain').value)
  rx += dx * gain
  ry += dy * gain
  const x = clamp(Math.round(rx), -500, 500),
    y = clamp(Math.round(ry), -500, 500)
  rx = Math.abs(rx) > 500 ? 0 : rx - x
  ry = Math.abs(ry) > 500 ? 0 : ry - y
  act({ kind: 'pointer', dx: x, dy: y, buttons: e.buttons & 7, wheel })
}
function coords(e) {
  const b = (stillGuest() ? $('still') : guest ? video : $('canvas')).getBoundingClientRect()
  const scale = Math.min(b.width / 390, b.height / 844)
  return {
    x: (e.clientX - b.left - b.width / 2) / (390 * scale) + 0.5,
    y: (e.clientY - b.top - b.height / 2) / (844 * scale) + 0.5,
  }
}
area.onpointerdown = (e) => {
  if (!active() || locked() || (!usingPractice && ((!trackpad && !guest) || stillGuest()))) return
  area.focus({ preventScroll: true })
  if (!usingPractice) {
    if (!e.isPrimary || (padPress !== null && padPress !== e.pointerId)) return
    padPress = e.pointerId
    padPosition = { x: e.clientX, y: e.clientY }
    area.setPointerCapture(e.pointerId)
    relative(e, 0, 0)
    return
  }
  const p = coords(e)
  if (p.x < 0 || p.y < 0 || p.x > 1 || p.y > 1) return
  gesture = p
  area.setPointerCapture(e.pointerId)
}
area.onpointerenter = area.onpointerleave = () => {
  if (padPress === null) padPosition = null
}
area.onpointermove = (e) => {
  if (
    !(trackpad || guest) ||
    stillGuest() ||
    !active() ||
    usingPractice ||
    locked() ||
    document.activeElement !== area ||
    !e.isPrimary
  )
    return
  if (e.buttons && padPress !== e.pointerId) return
  const old = padPosition
  padPosition = { x: e.clientX, y: e.clientY }
  if (old) relative(e, e.clientX - old.x, e.clientY - old.y)
}
area.onpointerup = (e) => {
  if (!active() || locked()) return
  if (!usingPractice) {
    if ((trackpad || guest) && !stillGuest() && padPress === e.pointerId) {
      padPress = null
      padPosition = null
      relative(e, 0, 0)
    }
    return
  }
  if (!gesture) return
  const p = coords(e)
  const dx = clamp(Math.round((p.x - gesture.x) * 390), -500, 500),
    dy = clamp(Math.round((p.y - gesture.y) * 844), -500, 500)
  act(
    Math.hypot(dx, dy) * Number($('gain').value) > 20
      ? { kind: 'swipe', dx, dy }
      : { kind: 'tap', ...gesture },
  )
  gesture = null
}
area.onlostpointercapture = (e) => {
  if (padPress === e.pointerId && !remoteOwns) release()
}
area.onpointercancel = () => {
  if (!remoteOwns) release()
}
area.oncontextmenu = (e) => {
  if (locked() || trackpad || guest) e.preventDefault()
}
for (const type of ['mousedown', 'mousemove', 'mouseup'])
  area.addEventListener(type, (e) => {
    if (!locked() || !active()) return
    e.preventDefault()
    relative(e, e.movementX, e.movementY)
  })
window.addEventListener(
  'wheel',
  (e) => {
    if (!active() || stillGuest() || (!locked() && !area.contains(e.target))) return
    if (!usingPractice && (locked() || ((trackpad || guest) && document.activeElement === area))) {
      e.preventDefault()
      relative(e, 0, 0, -Math.sign(e.deltaY) * clamp(Math.round(Math.abs(e.deltaY) / 100), 1, 5))
    } else if (usingPractice && document.activeElement === area) {
      e.preventDefault()
      if (performance.now() - lastWheel > 350) act({ kind: 'swipe', dx: 0, dy: -Math.sign(e.deltaY) * 160 })
      lastWheel = performance.now()
    }
  },
  { passive: false },
)
wire('home', () => act({ kind: 'home' }))
wire('reset', () => {
  if (!guest && usingPractice && !remoteOwns) practice.act({ kind: 'reset' })
})
wire('click', () => act({ kind: 'click' }))
wire('move', () =>
  act({ kind: 'pointer', dx: Number($('dx').value), dy: Number($('dy').value), buttons: 0, wheel: 0 }),
)
for (const b of document.querySelectorAll('[data-step]'))
  b.onclick = () => {
    const stride = Number($('stride').value)
    const [dx, dy] = { up: [0, -stride], down: [0, stride], left: [-stride, 0], right: [stride, 0] }[
      b.dataset.step
    ]
    act({ kind: 'pointer', dx, dy, buttons: 0, wheel: 0 })
  }
for (const b of document.querySelectorAll('[data-dir]'))
  b.onclick = () => {
    const [dx, dy] = { up: [0, -170], down: [0, 170], left: [-130, 0], right: [130, 0] }[b.dataset.dir]
    act({ kind: 'swipe', dx, dy })
  }
function promptText() {
  if (!active() || (stillGuest() && visit.busy)) return
  say('typeError', '')
  $('typing').showModal()
  $('content').focus()
}
wire('type', promptText)
wire('openKeys', promptText)
$('typing').onclose = () => {
  $('content').value = ''
}
wire('return', () => act({ kind: 'text', text: '\n' }))
wire('backspace', () => act({ kind: 'text', text: '\b' }))
wire('send', () => {
  const text = $('content').value
  if (!text || ![...text].every((c) => textKey(c)))
    return say('typeError', 'Enter text that a US keyboard can type.')
  $('typing').close()
  area.focus({ preventScroll: true })
  act({ kind: 'text', text })
})
function phase(title, body, parts = []) {
  $('brief').value = ''
  $('agentHelp').open = false
  show('agentHelp', false)
  say('pairTitle', title)
  say('pairText', body)
  for (const name of ['pairStart', 'payload', 'paste', 'request', 'code', 'grant'])
    show(name, parts.includes(name))
  say('pairError', '')
  if (!pair.open) pair.showModal()
}
function isPortrait() {
  return !!stream && !guest && $('crop').value === 'portrait'
}
function targetName() {
  return usingPractice
    ? 'the practice phone'
    : isPortrait()
      ? 'the center crop of the video'
      : 'the entire selected video'
}
wire('refresh', () => {
  if (stillGuest()) visit.act({ kind: 'refresh' })
})
function agentBrief(url) {
  const controls = usingPractice
    ? 'If approved for practice control, tap Notes on the simulated phone, choose Type, enter “Tandem test”, select Send text and verify the result. Swipe up to return home. Stop there.'
    : 'Wait for my specific task after approval. On a real phone, use Move pointer in steps to steer the visible cursor, then Click. Swipe from the current cursor position. Use Type only when the intended field is focused. Stop if the pointer is missing or the destination is uncertain.'
  return [
    'Open the private Tandem link below in your browser within two minutes. Select Request access, tell me the six digits privately and wait for my approval. Keep the tab visible.',
    'If the host grants view only, do not try to control the device.',
    controls,
    visit.steps
      ? 'Wait for the image number to advance after each action. Never repeat an uncertain action.'
      : 'Check the screen after each action. If WebRTC cannot connect, ask me for a snapshot invitation.',
    'Do not enter secrets or send, purchase or delete anything. Leave the session when done.',
    url,
  ].join('\n\n')
}
function sessionEvent(state, data) {
  if (['pending', 'frame', 'end'].includes(state)) {
    const waiting = state === 'pending'
    for (const b of document.querySelectorAll(
      '#actions button,#practicebar button,#typing button:not([data-close]),#refresh',
    ))
      b.disabled = waiting
    area.setAttribute('aria-busy', String(waiting))
  }
  if (state === 'pending') {
    requestedAt = performance.now()
    say('snapStatus', 'Waiting for the next image…')
    return
  }
  if (state === 'frame') {
    $('still').src = data
    $('refresh').disabled = false
    const elapsed = requestedAt
      ? ' · ' + ((performance.now() - requestedAt) / 1000).toFixed(1) + ' s round trip'
      : ''
    requestedAt = 0
    say(
      'snapStatus',
      'Image ' +
        visit.seq +
        ' · ' +
        new Date().toLocaleTimeString() +
        elapsed +
        '. Refresh after changes on the phone.',
    )
    return
  }
  if (state === 'end') {
    visit = null
    requestedAt = 0
    $('brief').value = ''
    remoteOwns = false
    invitation = ''
    if (pair.open) pair.close()
    if ($('typing').open) $('typing').close()
    say('code', '')
    say('timeLeft', '')
    $('ticket').value = ''
    $('response').value = ''
    practiceTrack?.stop()
    practiceTrack = null
    cropFeed?.stop()
    cropFeed = null
    $('still').removeAttribute('src')
    say('snapStatus', '')
    if (guest) setVideo(null)
    halt()
    render()
    if (guest) say('padHelp', 'Session ended. Ask for a new invitation.')
    alertUser(data)
    return
  }
  if (state === 'invite') {
    phase(
      'Send the private link',
      'Open this link in one trusted browser within two minutes. Return here to approve.' +
        (data.manual ? ' Paste the guest response below.' : ''),
      data.manual ? ['payload', 'paste'] : ['payload'],
    )
    $('ticket').value = data.url
    say('copy', 'Copy link')
    if (!data.manual) {
      $('brief').value = agentBrief(data.url)
      say('copyBrief', 'Copy agent instructions')
      show('agentHelp')
    }
  }
  if (state === 'answer') {
    phase('Return this response', 'Give the response to the host. Return here for the code.', ['payload'])
    $('ticket').value = data
    say('copy', 'Copy response')
  }
  if (state === 'connecting') phase('Connecting', 'Establishing a direct link between the two browsers…')
  if (state === 'verify') {
    phase(
      'Check the code',
      guest
        ? 'Read these six digits back to the host. Wait here for permission.'
        : 'Confirm the same digits with your guest before sharing ' +
            targetName() +
            (visit.steps ? '. Netlify will relay encrypted snapshots and actions.' : '.') +
            ' Keep both windows visible.',
      guest ? ['code'] : ['code', 'grant'],
    )
    say('code', data)
    $('confirm').checked = false
    $('confirm').onchange()
    show('control', usingPractice || connected())
    say('control', usingPractice ? 'Share practice controls' : 'Allow iPhone control')
  }
  if (state === 'live') {
    pair.close()
    focusView(false)
    $('ticket').value = ''
    $('response').value = ''
    if (document.hidden) {
      visit.stop('Keep both tabs visible when sharing.')
      return
    }
    if (guest) {
      usingPractice = data.practice
      if (!visit.steps) setVideo(data.stream)
    } else {
      remoteOwns = visit.control
      inputs.release()
      if (usingPractice) practice.draw()
    }
    render()
  }
}
function begin(snapshot = false) {
  const Mode = snapshot ? Steps : Visit
  const p = new Mode(!guest, sessionEvent, (a) => {
    if (p === visit && remoteOwns && !document.hidden) return inputs.act(a)
  })
  visit = p
  render()
  return p
}
function fail(p, e) {
  if (p !== visit) return
  const detail = e.name === 'OperationError' ? 'Could not verify the pairing data.' : e.message
  p.stop(detail)
  if (!guest) {
    phase('Invite a guest', 'Share ' + targetName() + '.', ['pairStart'])
    say('pairError', detail)
  }
}
wire('invite', () => {
  if (guest || visit) return
  if (!usingPractice && !stream) return alertUser('Add a video input to show the phone to a guest.')
  halt()
  phase(
    'Invite a guest',
    usingPractice
      ? 'Sharing the practice phone exposes only its simulated screen.'
      : 'Your guest will see ' +
          targetName() +
          '. Check the framing and hide private notifications.' +
          (!connected() ? ' View only until you connect an adapter.' : ''),
    ['pairStart'],
  )
})
for (const id of ['create', 'manual', 'steps'])
  wire(id, async () => {
    if (guest || visit) return
    const p = begin(id === 'steps')
    phase(
      'Preparing link',
      p.steps ? 'Preparing a private snapshot session…' : 'Gathering direct connection options…',
    )
    try {
      await p.invite(id === 'manual')
    } catch (e) {
      fail(p, e)
    }
  })
wire('accept', async () => {
  const p = visit
  if (guest || !p) return
  try {
    await p.accept($('response').value.trim())
  } catch (e) {
    fail(p, e)
  }
})
wire('request', async () => {
  if (visit || !guest) return
  const p = begin(invitation.startsWith('steps.'))
  phase('Requesting access', 'Preparing the connection. Keep this tab visible.')
  try {
    await p.join(invitation)
    invitation = ''
  } catch (e) {
    fail(p, e)
  }
})
wire('copyBrief', async () => {
  if (guest || !visit || !$('brief').value || !pair.open) return
  try {
    await navigator.clipboard.writeText($('brief').value)
    say('copyBrief', 'Instructions copied')
  } catch {
    $('brief').select()
    say('copyBrief', 'Press Ctrl+C to copy')
  }
})
wire('copy', async () => {
  try {
    await navigator.clipboard.writeText($('ticket').value)
    say('copy', 'Copied')
  } catch {
    $('ticket').select()
    say('copy', 'Press Ctrl+C to copy')
  }
})
$('confirm').onchange = () => {
  $('view').disabled = $('control').disabled = !$('confirm').checked
}
for (const id of ['view', 'control'])
  wire(id, async () => {
    const p = visit
    if (
      guest ||
      !p ||
      !$('confirm').checked ||
      document.hidden ||
      (id === 'control' && !usingPractice && !connected())
    )
      return
    $('view').disabled = $('control').disabled = true
    try {
      if (isPortrait()) cropFeed = croppedFeed(video, !p.steps, (msg) => p.stop(msg))
      if (p.steps) {
        await p.approve(
          usingPractice ? $('canvas') : cropFeed?.draw || video,
          id === 'control',
          usingPractice,
        )
        return
      }
      const surface = usingPractice ? $('canvas') : cropFeed?.canvas
      if (surface) practiceTrack = surface.captureStream(30).getVideoTracks()[0]
      const track = surface ? practiceTrack : stream.getVideoTracks()[0]
      await p.approve(track, id === 'control', usingPractice)
    } catch (e) {
      fail(p, e)
    }
  })
function end() {
  if (visit) visit.stop()
  else if (pair.open) pair.close()
  if (guest && !visit) say('padHelp', 'This invitation is closed. Ask the host for a new one.')
}
wire('end', end)
wire('leave', end)
wire('cancel', end)
pair.oncancel = (e) => {
  e.preventDefault()
  end()
}
wire('joinLocal', () => {
  if (guest || visit || adapter || stream)
    return alertUser('Disconnect your devices before joining as a guest.')
  const text = prompt('Paste a private manual invitation link from the host.')
  if (!text) return
  const token = text.trim().split('#guest=')[1]
  if (!token || !/^[A-Za-z0-9_-]{43}\.[A-Za-z0-9_-]{45,24000}$/.test(token))
    return alertUser('Use a manual pairing link.')
  location.hash = 'guest=' + token
  location.reload()
})
if (guest)
  phase(
    'Join Tandem',
    invitation.startsWith('steps.')
      ? 'Request access to a snapshot session. After approval, Netlify relays encrypted still images and one action at a time. No access to this computer’s devices.'
      : 'This invite requests access to a shared phone. The host must approve. Your camera, microphone and serial ports stay private. The host may learn your network address through WebRTC.',
    ['request'],
  )
if (!guest && !navigator.serial)
  warn('Practice works here. To connect hardware, open in desktop Chrome or Edge with serial access.')
paint()
render()
