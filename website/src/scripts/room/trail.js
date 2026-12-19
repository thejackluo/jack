import { illustration } from './prints'

// Name a story explicitly. Several entries were written in the same month.
export function readingTrail({ remember, projects }) {
  const items = [...document.querySelectorAll('#journey [data-story]')]
  const byName = new Map(items.map(el => [el.dataset.story, el]))
  const onPage = () => document.body.dataset.room === 'journey'
  const linkIcon =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m9 15 6-6M7 11l-2.2 2.2A4.25 4.25 0 0 0 11 19l2-2M17 13l2-2a4.25 4.25 0 0 0-6-6l-2 2"/></svg>'
  let active,
    timer,
    ready = false,
    entering = 0

  function bookmark(item) {
    const link = document.createElement('a')
    const title = item.querySelector('h3').textContent.trim()
    link.href = '/journey/#journey/' + item.dataset.story
    link.innerHTML = linkIcon
    link.title = 'Copy link to this story'
    link.className = 'storyLink'
    link.setAttribute('aria-label', 'Copy link to ' + title)
    const feedback = document.createElement('span')
    feedback.setAttribute('role', 'status')
    link.append(feedback)
    link.onclick = async e => {
      if (e.button || e.shiftKey || e.metaKey || e.altKey || e.ctrlKey) return
      e.preventDefault()
      try {
        await navigator.clipboard.writeText(link.href)
        feedback.textContent = 'Copied'
      } catch {
        // A normal, shareable URL is still useful when the clipboard is unavailable.
        history.replaceState(history.state, '', link.href)
        feedback.textContent = 'Link in address bar'
      }
      setTimeout(() => (feedback.textContent = ''), 2300)
    }
    item.querySelector('time').append(link)
  }

  function setup() {
    if (ready) return
    ready = true
    for (const item of items) {
      bookmark(item)
      const key = item.dataset.story
      if (!['t-run', 'jackputer', 'rolo', 'arkos', 'calendai'].includes(key)) continue
      const project = projects.find(p => p.id === key)
      const frame = item.querySelector('.printItem figure')
      if (!project || !frame) continue
      frame.classList.add('edition')
      frame.style.setProperty('--cover', project.color)
      const sleeve = document.createElement('span')
      sleeve.className = 'art'
      sleeve.setAttribute('aria-hidden', 'true')
      sleeve.innerHTML =
        '<strong>' +
        project.short +
        '</strong>' +
        illustration(key) +
        '<span class="year">' +
        project.year +
        ' · ' +
        (project.major ? 'Major project' : 'Experiment') +
        '</span>'
      frame.append(sleeve)
    }
  }

  // Do one measurement after scrolling settles. Never add a history entry on scroll.
  function current() {
    let lo = 0,
      hi = items.length
    const line = innerHeight * 0.41
    while (lo < hi) {
      const mid = (lo + hi) >>> 1
      if (items[mid].getBoundingClientRect().top <= line) lo = mid + 1
      else hi = mid
    }
    return items[Math.max(0, lo - 1)]
  }
  function save() {
    if (!onPage()) return
    const story = current()
    if (active !== story) {
      active?.classList.remove('nowReading')
      active = story
      story.classList.add('nowReading')
    }
    const slug = story.dataset.story
    const top = story.getBoundingClientRect().top
    const marker = { slug, top, y: scrollY, width: innerWidth }
    try {
      history.replaceState({ ...history.state, reading: marker }, '')
    } catch {}
    if (scrollY > 160) remember('journey/' + slug, story.querySelector('h3').textContent.trim())
    else remember('journey', 'Journey')
  }
  function scrolled() {
    clearTimeout(timer)
    timer = setTimeout(save, 130)
  }
  function position(slug, previous, initial) {
    const mark = history.state?.reading
    const saved = byName.get(mark?.slug)
    const target = saved || byName.get(slug)
    if (!target) return previous || 0
    const offset = saved && mark.width === innerWidth ? mark.top : Math.max(68, innerHeight * 0.16)
    const measure = () =>
      saved && mark.y === 0 ? 0 : Math.max(0, scrollY + target.getBoundingClientRect().top - offset)
    const y = measure()
    // Arrival from a shared link may precede the self-hosted body fonts.
    if (initial) {
      const token = ++entering
      document.fonts.ready.then(() => {
        if (entering === token && onPage() && Math.abs(scrollY - y) < 6)
          window.scrollTo(0, measure())
      })
    }
    return y
  }
  function leave() {
    entering++
    clearTimeout(timer)
  }
  function reset() {
    active?.classList.remove('nowReading')
    active = null
  }
  window.addEventListener('pagehide', save)
  return { setup, scrolled, position, leave, reset }
}
