// One octave, beginning on C. A held key is identified by the pointer or
// physical key that owns it, so chords and sliding between notes both work.
const names = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B', 'C']
const bindings = 'AWSEDFTGYHUJK'
const $ = s => document.querySelector(s)

function pianoVoice(context, bus, midi) {
  const t = context.currentTime
  const pitch = 440 * Math.pow(2, (midi - 69) / 12)
  const voice = context.createGain()
  voice.connect(bus)
  // A bright attack dies away faster than the two slightly detuned strings.
  // Higher pitches ring for less time. Cap the sustain even if keyup is lost.
  const length = Math.max(0.65, Math.min(3, 440 / pitch))
  const oscillators = []
  for (const [multiple, level, decay] of [
    [1, 0.72, 1],
    [1.0019, 0.29, 0.87],
    [2.002, 0.36, 0.36],
    [3.006, 0.14, 0.23],
    [4.012, 0.09, 0.13],
    [6.03, 0.045, 0.055],
  ]) {
    if (pitch * multiple > context.sampleRate * 0.45) continue
    const osc = context.createOscillator()
    const envelope = context.createGain()
    osc.frequency.value = pitch * multiple
    envelope.gain.setValueAtTime(0, t)
    envelope.gain.linearRampToValueAtTime(level, t + 0.005)
    envelope.gain.setTargetAtTime(0.00001, t + 0.006, decay * length * 0.46)
    osc.connect(envelope).connect(voice)
    osc.start(t)
    osc.stop(t + length * 3.7)
    oscillators.push(osc)
  }
  return () => {
    const now = context.currentTime
    voice.gain.setTargetAtTime(0, now, 0.065)
    for (const osc of oscillators) osc.stop(now + 0.38)
  }
}

export function instrument(draw) {
  const panel = $('#duet'),
    board = $('#keys'),
    control = $('#playAlong')
  const lower = $('#lower'),
    higher = $('#higher')
  const down = new Map(),
    sounding = new Set()
  let context,
    bus,
    octave = 4
  const active = () => !panel.hidden && $('#concert').open
  const buttons = names.map((name, i) => {
    const key = document.createElement('button')
    key.type = 'button'
    key.className = name.endsWith('♯') ? 'accidental' : 'natural'
    key.dataset.step = i
    key.dataset.note = name
    key.setAttribute('aria-keyshortcuts', bindings[i])
    key.innerHTML = '<span>' + bindings[i] + '</span>'
    key.addEventListener('click', e => {
      if (e.detail || e.pointerType) return
      const owner = Symbol()
      start(owner, i)
      setTimeout(() => end(owner), 360)
    })
    board.append(key)
    return key
  })
  let whites = 0
  for (const key of buttons) {
    if (key.classList.contains('accidental')) key.style.left = whites * 12.5 + '%'
    else whites++
  }
  function retune(delta) {
    silence()
    octave = Math.min(6, Math.max(2, octave + delta))
    lower.disabled = octave === 2
    higher.disabled = octave === 6
    $('#octave').textContent = 'C' + octave + ' – C' + (octave + 1)
    buttons.forEach((b, i) => {
      b.setAttribute('aria-label', names[i].replace('♯', ' sharp ') + (octave + Number(i === 12)))
      b.title = b.getAttribute('aria-label') + ' (' + bindings[i] + ')'
    })
  }
  function start(owner, i) {
    if (!active() || !buttons[i] || down.get(owner)?.i === i) return
    end(owner)
    try {
      if (!context) {
        context = new AudioContext()
        bus = context.createGain()
        bus.gain.value = 0.105
        const limit = context.createDynamicsCompressor()
        limit.threshold.value = -12
        bus.connect(limit).connect(context.destination)
      }
      if (context.state !== 'running') context.resume().catch(unavailable)
      const midi = (octave + 1) * 12 + i
      down.set(owner, { i, midi, stop: pianoVoice(context, bus, midi) })
      sounding.add(midi)
      buttons[i].classList.add('pressed')
      draw()
    } catch {
      unavailable()
    }
  }
  function unavailable() {
    $('#octave').textContent = 'Keyboard sound unavailable'
  }
  function end(owner) {
    const entry = down.get(owner)
    if (!entry) return
    entry.stop()
    down.delete(owner)
    if (![...down.values()].some(n => n.i === entry.i)) {
      buttons[entry.i].classList.remove('pressed')
      sounding.delete(entry.midi)
    }
    draw()
  }
  function silence() {
    for (const owner of down.keys()) end(owner)
  }
  function close() {
    panel.hidden = true
    silence()
    if (context) {
      context.close().catch(() => {})
      bus = context = null
    }
    control.setAttribute('aria-expanded', 'false')
    $('#concert').classList.remove('duetOpen')
    control.querySelector('span').textContent = 'Play along'
  }
  control.onclick = () => {
    if (!panel.hidden) return close()
    control.setAttribute('aria-expanded', 'true')
    control.querySelector('span').textContent = 'Hide keys'
    panel.hidden = false
    $('#concert').classList.add('duetOpen')
    retune(0)
  }
  lower.onclick = () => retune(-1)
  higher.onclick = () => retune(1)
  board.onpointerdown = e => {
    const key = e.target.closest('[data-step]')
    if (!key || e.button !== 0) return
    e.preventDefault()
    board.setPointerCapture(e.pointerId)
    start(e.pointerId, +key.dataset.step)
  }
  board.onpointermove = e => {
    if (!board.hasPointerCapture(e.pointerId)) return
    const key = document.elementFromPoint(e.clientX, e.clientY)?.closest('#keys [data-step]')
    if (key) start(e.pointerId, +key.dataset.step)
    else end(e.pointerId)
  }
  board.onpointerup = board.onpointercancel = board.onlostpointercapture = e => end(e.pointerId)
  $('#concert').addEventListener('keydown', e => {
    if (!active() || e.metaKey || e.ctrlKey || e.altKey || !e.code.startsWith('Key')) return
    const i = bindings.indexOf(e.code.slice(3))
    if (i < 0) return
    e.preventDefault()
    if (!e.repeat) start(e.code, i)
  })
  window.addEventListener('keyup', e => end(e.code))
  window.addEventListener('blur', silence)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) silence()
  })
  $('#concert').addEventListener('close', close)
  return { sounding }
}
