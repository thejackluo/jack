// Center crop for an iPhone in portrait, exactly 6:13. Only the new canvas
// may be passed to a guest in this mode. Never fall back to the camera track.
export function portraitRect(width, height) {
  const ratio = Math.min(width / 6, height / 13)
  return [(width - 6 * ratio) / 2, (height - 13 * ratio) / 2, 6 * ratio, 13 * ratio]
}
export function croppedFeed(video, live, fail) {
  const { videoWidth: w, videoHeight: h } = video
  const rect = portraitRect(w, h)
  const unit = Math.min(112, Math.floor(rect[2] / 12) * 2)
  if (!unit || video.readyState < 2) throw Error('Wait for video before sharing.')
  const canvas = document.createElement('canvas')
  canvas.width = unit * 6
  canvas.height = unit * 13
  const ctx = canvas.getContext('2d', { alpha: false })
  let id,
    stopped = false
  function draw() {
    if (stopped || video.videoWidth !== w || video.videoHeight !== h || video.readyState < 2)
      throw Error('Video changed. Check the framing and start a new session.')
    ctx.drawImage(video, ...rect, 0, 0, canvas.width, canvas.height)
    return canvas
  }
  draw()
  function update() {
    if (stopped) return
    try {
      draw()
      id = video.requestVideoFrameCallback(update)
    } catch (e) {
      fail(e.message)
    }
  }
  if (live) {
    if (!video.requestVideoFrameCallback || !canvas.captureStream)
      throw Error('This browser cannot share a live crop. Try snapshot mode.')
    update()
  }
  return {
    canvas,
    draw,
    stop() {
      stopped = true
      if (id != null) video.cancelVideoFrameCallback(id)
      canvas.width = canvas.height = 0
    },
  }
}
