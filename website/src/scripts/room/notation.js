// The score is a vertical strip of equal-height systems, engraved from the PDF source.
// [time in ms, x in 1/10000ths] marks noteheads and rests on silent downbeats.
export function notation(seekTo, reduce) {
  const panel = document.querySelector('#sheetView')
  const line = panel.querySelector('.sheetLine')
  const image = panel.querySelector('#engraving')
  const marker = panel.querySelector('i')
  const count = panel.querySelector('#barCount')
  const back = panel.querySelector('#barBack')
  const next = panel.querySelector('#barNext')
  let scoreUrl = '',
    systems = [],
    bars = [],
    current = -1,
    row = -1,
    at = 0

  function load(id, data, revision = '') {
    systems = data.systems
    bars = data.bars || data.beats.slice(0, -1).filter((_, i) => i % 4 === 0)
    current = row = -1
    if (systems.length) {
      scoreUrl = '/assets/audio/scores/' + id + '.svg' + revision
      image.style.height = 100 * systems.length + '%'
    }
  }
  function follow(ms) {
    if (!systems.length || panel.hidden) return
    if (image.getAttribute('src') !== scoreUrl) image.src = scoreUrl
    at = ms
    // Audio seeks can land just short of an attack. Keep the note, measure and
    // system in sync even when reduced motion disables cursor interpolation.
    const cueTime = ms + 10
    const bar = Math.max(
      0,
      bars.findLastIndex(time => time <= cueTime)
    )
    if (bar !== current) {
      current = bar
      count.textContent = 'Measure ' + (bar + 1) + ' of ' + bars.length
      back.disabled = !bar
      next.disabled = bar === bars.length - 1
    }
    const index = Math.max(
      0,
      systems.findLastIndex(s => s[0][0] <= cueTime)
    )
    const notes = systems[index]
    if (index !== row) {
      const advance = row >= 0 && index === row + 1 && !reduce.matches
      image.style.transition = advance ? 'transform 180ms ease-out' : 'none'
      image.style.transform = 'translateY(' + (-100 * index) / systems.length + '%)'
      row = index
    }
    const i = Math.max(
      0,
      notes.findLastIndex(([time]) => time <= cueTime)
    )
    const [start, x] = notes[i]
    const [end, to] = notes[i + 1] || [systems[index + 1]?.[0][0] || start + 1, x]
    const t = reduce.matches ? 0 : Math.max(0, Math.min(1, (ms - start) / (end - start)))
    const pos = (x + (to - x) * t) / 10000
    marker.style.left = 100 * pos + '%'
    // Keep a full-size staff on narrow phones, moving only within the clipped window.
    const width = line.clientWidth,
      available = panel.clientWidth
    const pan = Math.max(0, Math.min(width - available, pos * width - available / 2))
    line.style.transform = 'translateX(' + -pan + 'px)'
  }
  new ResizeObserver(() => follow(at)).observe(panel)
  back.onclick = () => current > 0 && seekTo(current === 1 ? 0 : bars[current - 1] / 1000)
  next.onclick = () => current >= 0 && current + 1 < bars.length && seekTo(bars[current + 1] / 1000)
  return { load, follow }
}
