// The phone page alternates a five-bar mark, with widths 1:2:1:2:1.
// Detect color runs on multiple scanlines. Keep no images or key history.
export function readPattern({ data, width, height }) {
  let plus = 0,
    minus = 0
  for (let y = 1; y < height; y += 2) {
    let color = 0,
      len = 0,
      skip = 0
    const runs = []
    for (let x = 0; x <= width; x++) {
      const i = 4 * (y * width + x)
      const delta = data[i] - data[i + 1]
      const c = x === width || data[i + 2] < 48 ? 0 : delta > 82 ? 1 : delta < -82 ? -1 : 0
      if (!c && x < width && color && skip++ < 1) continue
      if (c === color) {
        len += 1 + skip
        skip = 0
        continue
      }
      if (color) {
        runs.push(len)
        if (runs.length > 5) runs.shift()
        if (runs.length === 5) {
          const unit = runs.reduce((a, b) => a + b, 0) / 7
          if (unit >= 3 && runs.every((n, j) => Math.abs(n / unit - ((j % 2) + 1)) < 0.49)) {
            if (color === 1) plus++
            else minus++
            break
          }
        }
      } else runs.length = 0
      len = 1
      skip = 0
      color = c
    }
  }
  return plus >= 3 && !minus ? 1 : minus >= 3 && !plus ? -1 : 0
}
export function stats(samples) {
  if (!samples.length) return null
  const v = samples.slice().sort((a, b) => a - b)
  const mid = Math.floor(v.length / 2)
  return { median: (v[mid] + v[Math.floor((v.length - 1) / 2)]) / 2, p95: v[Math.ceil(v.length * 0.95) - 1] }
}
export function setupCheck({ video, ready, release, send }) {
  const $ = (id) => document.getElementById(id)
  const panel = $('testPanel'),
    button = $('testSend'),
    status = $('testStatus')
  const tile = document.createElement('canvas')
  tile.width = 256
  tile.height = 144
  const ctx = tile.getContext('2d', { willReadFrequently: true })
  let id,
    timer,
    previous,
    consecutive,
    start,
    phase,
    fresh,
    last,
    timeout,
    samples = []
  const timings = () => {
    const s = stats(samples)
    $('testCount').textContent = samples.length + ' / 30'
    $('testMedian').textContent = s ? Math.round(s.median) + ' ms' : '—'
    $('testP95').textContent = samples.length >= 20 ? Math.round(s.p95) + ' ms' : '—'
    $('testLast').textContent = samples.length ? Math.round(samples.at(-1)) + ' ms' : '—'
  }
  function update() {
    const valid =
      panel.open &&
      ready() &&
      !document.hidden &&
      performance.now() - fresh < 220 &&
      consecutive >= 3 &&
      previous
    button.disabled = !valid || start != null || samples.length >= 30
    let message = 'Center all five stripes in the video and keep the phone still.'
    if (!ready()) message = 'Connect a keyboard adapter and add video to measure delay.'
    else if (!video.requestVideoFrameCallback) message = 'This browser cannot sample individual video frames.'
    else if (samples.length === 30) message = '30 samples complete. Reset to test another setup.'
    else if (start != null) message = 'Waiting for the stripes to change…'
    else if (valid)
      message =
        (timeout ? 'No change detected. Check keyboard focus. ' : 'Stripes detected. ') +
        'The button sends one space to your phone.'
    if (status.textContent !== message) status.textContent = message
  }
  function frame() {
    if (!panel.open) return
    const now = performance.now()
    try {
      ctx.drawImage(video, 0, 0, tile.width, tile.height)
      const value = readPattern(ctx.getImageData(0, 0, tile.width, tile.height))
      consecutive = value && value === previous && now - fresh < 220 ? consecutive + 1 : 1
      previous = value
      fresh = now
      if (start != null && value === -phase && now - start <= 2500) {
        if (consecutive === 1) last = now
        if (consecutive === 2 && last >= start) {
          samples.push(last - start)
          start = null
          timings()
        }
      }
    } catch {
      previous = 0
      consecutive = 0
    }
    update()
    id = video.requestVideoFrameCallback(frame)
  }
  function clear() {
    samples = []
    start = last = null
    consecutive = fresh = previous = 0
    timeout = false
    timings()
    update()
  }
  function close() {
    if (id != null) video.cancelVideoFrameCallback(id)
    id = undefined
    clearInterval(timer)
    ctx.clearRect(0, 0, tile.width, tile.height)
    if (start != null) release()
    start = null
    if (panel.open) panel.close()
  }
  $('checkBtn').onclick = () => {
    release()
    clear()
    panel.showModal()
    if (ready() && video.requestVideoFrameCallback) {
      id = video.requestVideoFrameCallback(frame)
      timer = setInterval(() => {
        if (start != null && performance.now() - start > 2500) {
          start = null
          timeout = true
        }
        update()
      }, 100)
    }
    update()
  }
  $('testReset').onclick = () => {
    if (start != null) release()
    clear()
  }
  button.onclick = (e) => {
    update()
    if (!e.isTrusted || button.disabled) return
    start = performance.now()
    last = null
    phase = previous
    timeout = false
    update()
    send()
  }
  panel.onclose = close
  return close
}
