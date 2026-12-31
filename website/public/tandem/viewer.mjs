// Viewer coordinates stay on the desk. The phone can receive only an index into its selected photos.
const $ = (id) => document.getElementById(id)
const clamp = (v, max) => Math.max(-max, Math.min(v, max))
export function validAlbum(a) {
  return (
    a &&
    Number.isSafeInteger(a.id) &&
    a.id > 0 &&
    Number.isInteger(a.size) &&
    a.size >= 1 &&
    a.size <= 12 &&
    Number.isInteger(a.index) &&
    a.index >= 0 &&
    a.index < a.size
  )
}
export function viewer(request) {
  const box = $('view').parentElement
  let scale = 1,
    x = 0,
    y = 0,
    drag,
    media,
    album
  function apply() {
    if (!media) return
    const w = media.videoWidth || media.naturalWidth,
      h = media.videoHeight || media.naturalHeight
    const fit = Math.min(box.clientWidth / w, box.clientHeight / h)
    if (w && h) {
      x = clamp(x, Math.max(0, (w * fit * scale - box.clientWidth) / 2))
      y = clamp(y, Math.max(0, (h * fit * scale - box.clientHeight) / 2))
    }
    media.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')'
    $('fit').textContent = Math.round(scale * 100) + '%'
    $('smaller').disabled = scale <= 1
    $('larger').disabled = scale >= 5
    box.classList.toggle('zoomed', scale > 1)
  }
  function zoom(target, fx = 0, fy = 0) {
    const next = Math.max(1, Math.min(5, target))
    x = fx + ((x - fx) * next) / scale
    y = fy + ((y - fy) * next) / scale
    scale = next
    if (scale === 1) x = y = 0
    apply()
  }
  function step(delta) {
    if (!album) return
    const index = album.index + delta
    if (index >= 0 && index < album.size) request({ id: album.id, index })
  }
  $('fit').onclick = () => zoom(1)
  $('larger').onclick = () => zoom(scale + 0.5)
  $('smaller').onclick = () => zoom(scale - 0.5)
  $('previous').onclick = () => step(-1)
  $('next').onclick = () => step(1)
  box.addEventListener('keydown', (e) => {
    if (!media || e.ctrlKey || e.metaKey || e.altKey) return
    const k = e.key
    if (k === '0') zoom(1)
    else if (k === '+' || k === '=') zoom(scale + 0.5)
    else if (k === '-') zoom(scale - 0.5)
    else if (k === 'ArrowRight' || k === 'ArrowLeft') {
      const d = k === 'ArrowRight' ? 1 : -1
      if (scale > 1) {
        x -= d * 65
        apply()
      } else step(d)
    } else if (k === 'ArrowUp' || k === 'ArrowDown') {
      if (scale === 1) return
      y += k === 'ArrowUp' ? 65 : -65
      apply()
    } else return
    e.preventDefault()
  })
  box.addEventListener(
    'wheel',
    (e) => {
      if (
        !media ||
        e.ctrlKey ||
        e.metaKey ||
        (!box.contains(document.activeElement) && document.fullscreenElement !== box)
      )
        return
      e.preventDefault()
      const r = box.getBoundingClientRect()
      zoom(
        scale - Math.sign(e.deltaY) * 0.25,
        e.clientX - r.left - r.width / 2,
        e.clientY - r.top - r.height / 2,
      )
    },
    { passive: false },
  )
  box.onpointerdown = (e) => {
    if (!media || !e.isPrimary || e.button !== 0 || e.target.closest('button,#viewTools')) return
    box.focus({ preventScroll: true })
    box.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, startX: e.clientX, startY: e.clientY, x, y }
    if (scale > 1) box.classList.add('dragging')
  }
  box.onpointermove = (e) => {
    if (drag?.id !== e.pointerId || scale === 1) return
    x = drag.x + e.clientX - drag.startX
    y = drag.y + e.clientY - drag.startY
    apply()
  }
  box.onpointerup = (e) => {
    if (drag?.id !== e.pointerId) return
    const dx = e.clientX - drag.startX
    if (scale === 1 && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - drag.startY))
      step(-Math.sign(dx))
  }
  box.onlostpointercapture = () => {
    drag = null
    box.classList.remove('dragging')
  }
  box.ondblclick = (e) => {
    if (media && !e.target.closest('button,#viewTools')) zoom(scale === 1 ? 2 : 1)
  }
  new ResizeObserver(apply).observe(box)
  $('photo').onload = apply
  $('view').addEventListener('resize', apply)
  return (el, selection) => {
    const next = validAlbum(selection) ? selection : null
    if (media !== el || next?.id !== album?.id || next?.index !== album?.index) {
      if (media) media.style.removeProperty('transform')
      scale = 1
      x = y = 0
      drag = null
      box.classList.remove('zoomed', 'dragging')
    }
    album = next
    media = el
    $('viewTools').hidden = !el
    $('pages').hidden = !el || !album || album.size === 1
    if (!el) {
      box.removeAttribute('tabindex')
      return
    }
    box.tabIndex = 0
    if (album) {
      $('pageNumber').textContent = album.index + 1 + ' / ' + album.size
      $('previous').disabled = album.index === 0
      $('next').disabled = album.index === album.size - 1
    }
    apply()
  }
}
