// Older recordings stay on SoundCloud. Mount its visible player only when selected.
// The official widget reports time in ms. Interpolate briefly between progress events.
let api
function loadAPI() {
  if (window.SC?.Widget) return Promise.resolve(window.SC.Widget)
  if (!api)
    api = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://w.soundcloud.com/player/api.js'
      script.onload = () => (window.SC?.Widget ? resolve(window.SC.Widget) : reject())
      script.onerror = reject
      document.head.append(script)
    }).catch(() => {
      api = null
      throw new Error('SoundCloud unavailable')
    })
  return api
}

export function stream(track, container, sync, tick, done, setDuration) {
  let playing = false,
    stamp = 0,
    position = 0,
    ready = false,
    closed = false,
    intent = false,
    cue = null,
    widget
  const link = document.createElement('a')
  link.href = 'https://soundcloud.com/thejackluo/' + track.source
  link.textContent = 'Open on SoundCloud'
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  const status = document.createElement('span')
  status.textContent = 'Loading SoundCloud… '
  const frame = document.createElement('iframe')
  frame.title = track.title + ' by Jack Luo on SoundCloud'
  frame.allow = 'autoplay'
  frame.src =
    'https://w.soundcloud.com/player/?url=' +
    encodeURIComponent('https://api.soundcloud.com/tracks/' + track.cloud) +
    '&auto_play=false&visual=false&show_related=false&show_comments=false&color=%23772340'
  container.hidden = false
  container.replaceChildren(frame, status, link)
  const error = () => {
    if (closed) return
    status.textContent = 'If playback is blocked, use the original player. '
    playing = intent = false
    sync()
  }
  const setTime = ms => {
    position = ms / 1000
    stamp = performance.now()
    tick()
  }
  const timer = setTimeout(() => {
    if (!ready) status.textContent = 'Still connecting. '
  }, 11500)
  loadAPI()
    .then(Widget => {
      if (closed) return
      widget = Widget(frame)
      const bind = (event, fn) =>
        widget.bind(Widget.Events[event], ev => {
          if (!closed) fn(ev)
        })
      bind('READY', () => {
        ready = true
        status.textContent = ''
        widget.getDuration?.(ms => {
          if (!closed) setDuration(ms / 1000)
        })
        if (cue !== null) widget.seekTo(cue)
        if (intent) widget.play()
        sync()
      })
      bind('PLAY', () => {
        playing = intent = true
        status.textContent = ''
        stamp = performance.now()
        sync()
      })
      bind('PAUSE', () => {
        playing = intent = false
        sync()
      })
      bind('SEEK', e => setTime(e.currentPosition))
      bind('PLAY_PROGRESS', e => setTime(e.currentPosition))
      bind('FINISH', () => {
        playing = intent = false
        setTime(0)
        done()
      })
      bind('ERROR', error)
    })
    .catch(error)
  return {
    get currentTime() {
      return Math.min(
        track.duration,
        position + (playing ? Math.min(0.38, (performance.now() - stamp) / 1000) : 0)
      )
    },
    get paused() {
      return !playing
    },
    get streamPending() {
      return intent && !playing
    },
    play() {
      intent = true
      if (ready) widget.play()
      sync()
    },
    pause() {
      intent = false
      if (ready) widget.pause()
      sync()
    },
    seek(sec) {
      cue = sec * 1000
      setTime(cue)
      if (ready) widget.seekTo(cue)
    },
    remove() {
      closed = true
      clearTimeout(timer)
      container.replaceChildren()
      container.hidden = true
    },
  }
}
