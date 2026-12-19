// A gesture owns the carousel only after horizontal intent is clear.
export function dragCases(deck, arrange, step, reduce) {
  let start,
    drag = false,
    offset = 0,
    velocity = 0,
    suppress = false
  deck.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    start = {
      x: e.clientX,
      y: e.clientY,
      id: e.pointerId,
      stamp: e.timeStamp,
      width: deck.querySelector('.case:not([hidden])').offsetWidth * 0.78,
    }
    velocity = 0
    offset = 0
    suppress = false
  })
  deck.addEventListener('pointermove', e => {
    if (!start || start.id !== e.pointerId) return
    const dx = start.x - e.clientX,
      dy = start.y - e.clientY
    if (!drag) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        start = null
        return
      }
      if (Math.abs(dx) < 8) return
      drag = true
      deck.setPointerCapture(e.pointerId)
      deck.classList.add('dragging')
    }
    const distance = Math.max(-3, Math.min(3, dx / start.width))
    const dt = Math.max(10, e.timeStamp - start.stamp)
    velocity = 0.66 * velocity + (0.34 * (distance - offset)) / dt
    start.stamp = e.timeStamp
    offset = distance
    if (!reduce.matches) arrange(offset)
  })
  function release(e) {
    if (!start || e.pointerId !== start.id) return
    const flick =
      e.timeStamp - start.stamp < 75 && !reduce.matches
        ? Math.max(-0.47, Math.min(0.47, velocity * 67))
        : 0
    start = null
    if (!drag) return
    drag = false
    suppress = true
    deck.classList.remove('dragging')
    const delta = Math.sign(offset) * Math.min(3, Math.max(1, Math.round(Math.abs(offset + flick))))
    if (e.type === 'pointerup' && Math.abs(offset) > 0.055 && Math.abs(offset + flick) > 0.14)
      step(delta)
    else arrange(0)
  }
  deck.addEventListener('pointerup', release)
  deck.addEventListener('pointercancel', release)
  deck.addEventListener('lostpointercapture', release)
  deck.addEventListener(
    'click',
    e => {
      if (suppress && e.detail) {
        e.preventDefault()
        e.stopImmediatePropagation()
        suppress = false
      }
    },
    true
  )
}

const $ = s => document.querySelector(s)
const objects = {
  home: '.lockup .platter',
  music: '.studio .platter',
  projects: '.case[aria-pressed="true"] .caseTurn',
  work: '#work figure button',
  cities: '#cardCity',
  letter: '.correspondence',
  reader: '.reading',
  bike: '#gear',
  press: '#clipping',
  mangaRoom: '#mangaHost',
}
const pageFor = key =>
  ['liminal', 'vivarium'].includes(key)
    ? 'mangaRoom'
    : ['album', 'notes'].includes(key)
      ? 'reader'
      : key
let transition
function artifact(page, other) {
  const selector = ['archive', 'experiments', 'writer'].includes(page)
    ? '#' + page + ' a[href="#' + CSS.escape(other) + '"] :is(.object,.volume)'
    : objects[page]
  const el = selector && $(selector)
  if (!el) return null
  const r = el.getBoundingClientRect()
  return r.top < innerHeight && r.bottom > 0 && r.width ? el : null
}

export function moveBetween(from, target, render, reduce) {
  if (
    !document.startViewTransition ||
    reduce.matches ||
    target === 'main' ||
    from === pageFor(target)
  ) {
    render()
    return
  }
  transition?.skipTransition()
  document
    .querySelectorAll('[style*="view-transition-name: keepsake"]')
    .forEach(el => (el.style.viewTransitionName = ''))
  const next = pageFor(target)
  const opening = ['projects', 'home', 'archive', 'experiments', 'writer', 'journey'].includes(from)
  const before = artifact(from, target)
  const token = 'keepsake'
  const shared =
    (from === 'home' && next === 'music') ||
    (from === 'music' && next === 'home') ||
    (from === 'projects' && next === 'work') ||
    (from === 'work' && next === 'projects') ||
    ['archive', 'experiments', 'writer'].includes(from) ||
    ['archive', 'experiments', 'writer'].includes(next)
  let after
  if (shared && before) before.style.viewTransitionName = token
  document.documentElement.dataset.turn = opening ? 'open' : 'close'
  if ((from === 'home' && next === 'music') || (from === 'music' && next === 'home'))
    document.documentElement.dataset.vinyl = '1'
  else delete document.documentElement.dataset.vinyl
  const current = document.startViewTransition(() => {
    if (before) before.style.viewTransitionName = ''
    render()
    if (shared) {
      const source =
        from === 'reader'
          ? $('#bookTitle').textContent === 'Photographs'
            ? 'album'
            : 'notes'
          : from
      after = artifact(next, source)
      if (after) after.style.viewTransitionName = token
    }
  })
  transition = current
  current.ready.catch(() => {})
  current.finished.finally(() => {
    if (transition !== current) return
    transition = null
    if (after) after.style.viewTransitionName = ''
    delete document.documentElement.dataset.turn
    delete document.documentElement.dataset.vinyl
  })
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const horizon = $('.harbor picture')
const paper = $('.correspondence')
let pending = false
function onScroll() {
  pending = false
  if (reduced.matches) return
  const room = document.body.dataset.room
  if (room === 'home' && scrollY < innerHeight * 1.5) {
    horizon.style.translate = '0 ' + scrollY * 0.12 + 'px'
  } else if (room === 'letter' || room === 'journey') {
    const sheet = room === 'letter' ? paper : $('.thread')
    const amount = Math.min(
      1,
      scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)
    )
    sheet.style.setProperty('--read', amount.toFixed(3))
  }
}
window.addEventListener(
  'scroll',
  () => {
    if (!pending) {
      pending = true
      requestAnimationFrame(onScroll)
    }
  },
  { passive: true }
)
const appear =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        entries => {
          for (const { target, isIntersecting } of entries)
            if (isIntersecting) {
              appear.unobserve(target)
              if (!reduced.matches)
                target.animate(
                  [
                    { opacity: 0, translate: '0 22px', rotate: '1.5deg' },
                    { opacity: 1, translate: '0 0', rotate: '0deg' },
                  ],
                  { duration: 560, easing: 'cubic-bezier(.17,.72,.29,1)' }
                )
            }
        },
        { threshold: 0.08 }
      )
    : null
document.querySelectorAll('.relic,.passage,.thing,.portraitPrint').forEach(x => appear?.observe(x))
export function setAtmosphere(room) {
  onScroll()
  if (reduced.matches) return
  const screen = $('#' + room)
  if (!screen) return
  if (room === 'projects') {
    screen.querySelectorAll('.case[aria-hidden=false] .caseTurn').forEach(el => {
      const box = el.getBoundingClientRect()
      const d = (box.left + box.width / 2 - innerWidth / 2) / innerWidth
      el.animate(
        [
          { opacity: 0.18, translate: -d * 125 + 'px 10px', scale: '.95' },
          { opacity: 1, translate: '0 0', scale: '1' },
        ],
        {
          duration: 480,
          delay: Math.min(Math.abs(d) * 135, 100),
          fill: 'backwards',
          easing: 'cubic-bezier(.16,.8,.2,1)',
        }
      )
    })
  }
  screen
    .querySelectorAll(
      '.lockup,.intro,.moment:first-child .momentBody,#choice,.trackbook,.writerGrid,.mix,.correspondence'
    )
    .forEach((el, i) => {
      if (el.classList.contains('lockup') && document.documentElement.dataset.vinyl) return
      el.animate(
        [
          { opacity: 0, translate: '0 14px' },
          { opacity: 1, translate: '0 0' },
        ],
        {
          duration: 520,
          delay: Math.min(i * 80, 160),
          fill: 'backwards',
          easing: 'cubic-bezier(.2,.71,.19,1)',
        }
      )
    })
}
