// The phone needs no connection back to the desk. Only the five colored bars
// are read by the PC, through the operator's selected video input.
const el = (id) => document.getElementById(id)
const target = el('target')
let origin,
  clicks = 0,
  swipes = 0,
  letters = 0,
  spaces = 0
function count(id, value) {
  el(id).textContent = value
  el(id).classList.add('ok')
}
target.onpointerdown = (e) => {
  if (!e.isPrimary || e.button !== 0) return
  origin = { x: e.clientX, y: e.clientY, id: e.pointerId }
  target.setPointerCapture(e.pointerId)
}
target.onlostpointercapture = target.onpointercancel = (e) => {
  if (origin?.id === e.pointerId) origin = null
}
target.onpointerup = (e) => {
  if (origin?.id !== e.pointerId) return
  const x = e.clientX - origin.x,
    y = e.clientY - origin.y
  origin = null
  if (Math.hypot(x, y) > 24) {
    const dir = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up'
    count('swipes', ++swipes)
    el('last').textContent = 'Swipe ' + dir + ' detected'
  } else {
    count('clicks', ++clicks)
    el('last').textContent = 'Click detected'
  }
}
window.addEventListener('keydown', (e) => {
  if (e.repeat || e.metaKey || e.altKey || e.ctrlKey || e.isComposing) return
  if (e.key === ' ' || e.code === 'Space') {
    e.preventDefault()
    el('pattern').classList.toggle('flip')
    el('last').textContent = 'Space received · ' + ++spaces
  } else if (letters < 4 && e.key.length === 1) {
    const key = e.key.toUpperCase()
    letters = key === 'TEST'[letters] ? letters + 1 : key === 'T' ? 1 : 0
    el('letters').textContent = letters + ' / 4'
    el('last').textContent = letters === 4 ? 'Keyboard verified' : 'Type TEST to complete the check'
    if (letters === 4) el('letters').classList.add('ok')
  }
})
