import { encore, listenForEncore } from './encore'
import { notation } from './notation'
import { loadRoll, drawPiano, drawHalo, drawPhrases, palette } from './piano'
import { instrument } from './duet'
import { stream } from './stream'

const $ = selector => document.querySelector(selector)
const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
const numbered = t => /^\d+$/.test(t.id)
const label = t => (numbered(t) ? t.id + ' · ' + t.title : t.title)

// A score, a MIDI, and a locally hosted recording can be available independently.
const hasScore = t => t.score || t.transcription
const hasMidi = t => t.midi || t.transcription
const revision = t => (t.version ? '?v=' + t.version : '')
const mp3 = t => '/assets/audio/' + (t.id === '013' ? '013-flow' : t.id) + '.mp3' + revision(t)

export function listening(tracks, remember, reduce) {
  const audio = $('#flow'),
    roll = $('#score'),
    halo = $('#halo'),
    seek = $('#seek')
  const studio = $('#concert'),
    grand = $('#grand'),
    scrub = $('#concertSeek')
  const sound = $('#sound'),
    list = $('#tracks'),
    plate = $('.studio .portrait')
  const local = tracks.filter(t => !t.cloud)
  const ordered = [...local, ...tracks.filter(t => t.cloud)]
  const room = () => document.body.dataset.room
  let track = tracks.find(t => t.id === '013'),
    player = audio
  const featured = local.find(t => t.featured) || local[0]
  const modes = document.querySelectorAll('.listeningModes button')
  const sheet = notation(seekTo, reduce)
  const sheetButton = $('[data-view="sheet"]')
  const sheetView = $('#sheetView')
  const keys = document.querySelectorAll('.handKey')
  let audioOnly = false,
    readingScore = false
  try {
    audioOnly = localStorage.getItem('jack-room-view') === 'audio'
  } catch {}
  let notes = [],
    pedal = [],
    beats = [],
    bars,
    frame = 0,
    inView = true,
    loading = null,
    leaving = false
  let started = false
  const buttons = new Map()
  const duet = instrument(draw)
  const phrases = $('#phrases')
  let chartFor
  function scoreStrip() {
    if (!studio.open || chartFor === notes) return
    chartFor = notes
    drawPhrases(phrases, notes, track.duration * 1000, track.id)
  }

  function showView() {
    const view = audioOnly ? 'audio' : readingScore ? 'sheet' : 'piano'
    $('#music').classList.toggle('audioOnly', audioOnly)
    $('#music').classList.toggle('readingScore', readingScore)
    for (const button of modes)
      button.setAttribute('aria-pressed', String(button.dataset.view === view))
    sheetButton.hidden = !hasScore(track) || $('#watchPiano').disabled
    sheetView.hidden = !readingScore
    $('#openPiano').hidden = view !== 'piano' || $('#watchPiano').disabled
    $('#watchPiano').hidden = view !== 'piano'
    const [left, right] = palette(track.id)
    for (const key of keys) {
      key.hidden = !notes[0]?.[4] || (!studio.contains(key) && view !== 'piano')
      key.style.setProperty('--left-hand', left)
      key.style.setProperty('--right-hand', right)
    }
  }
  for (const button of modes) {
    button.onclick = () => {
      audioOnly = button.dataset.view === 'audio'
      readingScore = button.dataset.view === 'sheet'
      try {
        localStorage.setItem('jack-room-view', audioOnly ? 'audio' : 'piano')
      } catch {}
      showView()
      if (!audioOnly) {
        inView = true
        prepare()
      }
      draw()
    }
  }

  function draw() {
    cancelAnimationFrame(frame)
    if (document.hidden || (!inView && !studio.open)) return
    const at = player.currentTime * 1000
    if (studio.open) {
      scoreStrip()
      drawPiano(grand, notes, at, reduce.matches, track.id, pedal, true, duet.sounding, beats, bars)
    } else if (room() === 'music' && readingScore) sheet.follow(at)
    else if (room() === 'music' && !audioOnly)
      drawPiano(roll, notes, at, reduce.matches, track.id, pedal, false, undefined, beats, bars)
    else if (room() === 'home' && !player.paused && !reduce.matches)
      drawHalo(halo, notes, at, track.id)
    else return
    if (!player.paused && !reduce.matches) frame = requestAnimationFrame(draw)
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const surface = room() === 'home' ? halo : readingScore ? sheetView : roll
      for (const e of entries)
        if (e.target === surface) {
          inView = e.isIntersecting
          draw()
        }
    })
    observer.observe(halo)
    observer.observe(roll)
    observer.observe(sheetView)
  }
  document.addEventListener('visibilitychange', draw)
  reduce.addEventListener('change', draw)

  function describe() {
    if (track.edition) return track.edition
    if (track.originalAudio) return 'Original recording · Piano score'
    if (track.transcription) return 'Solo piano · Transcription'
    return track.piano
      ? 'Piano render from my FL Studio project'
      : track.estimate
        ? 'Pitches estimated from the recording'
        : 'Original piano score'
  }
  async function prepare() {
    if (loading === track || notes.length || (audioOnly && room() === 'music' && !studio.open))
      return
    const requested = track
    loading = requested
    try {
      const data = await loadRoll(requested.id, revision(requested))
      if (requested !== track) return
      notes = data.notes
      pedal = data.pedal
      $('#trackByline').textContent = 'Jack Luo · ' + describe()
      beats = data.beats
      bars = data.bars
      sheet.load(track.id, data, revision(requested))
      $('#watchPiano').disabled = false
      showView()
    } catch {
      if (requested !== track) return
      $('#watchPiano').disabled = true
      readingScore = false
      showView()
      $('#trackByline').textContent = 'Piano unavailable. You can still listen.'
    } finally {
      if (loading === requested) loading = null
      draw()
    }
  }

  function showDuration() {
    const total = clock(Math.round(track.duration))
    $('#duration').textContent = $('#length').textContent = total
    buttons.get(track).querySelector('time').textContent = total
    seek.max = scrub.max = track.duration
  }

  // The catalog is a fallback until the selected player knows its actual length.
  function setDuration(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0 || seconds === track.duration) return
    track.duration = seconds
    chartFor = null
    showDuration()
    tick()
    draw()
  }

  function readDuration() {
    if (player === audio && audio.readyState >= 1 && audio.currentSrc === audio.src)
      setDuration(audio.duration)
  }

  function tick() {
    countListen(track, player)
    const time = player.currentTime || 0,
      duration = track.duration
    seek.value = scrub.value = time
    if (track.transcription)
      seek.parentElement.style.setProperty(
        '--progress',
        Math.min(100, (100 * time) / duration) + '%'
      )
    const elapsed = clock(player.ended ? Math.round(duration) : time)
    const spoken = elapsed + ' of ' + clock(Math.round(duration))
    scrub.setAttribute('aria-valuetext', spoken)
    seek.setAttribute('aria-valuetext', spoken)
    $('#current').textContent = $('#elapsed').textContent = elapsed
    buttons.get(track).style.setProperty('--played', String(Math.min(1, time / duration)))
    if (reduce.matches || player.paused) draw()
  }
  function sync() {
    const playing = !player.paused,
      action = playing ? 'Pause' : 'Play'
    document.body.classList.toggle('playing', playing)
    if (playing) started = true
    sound.hidden = !started
    sound.setAttribute('aria-label', action + ' ' + label(track))
    sound.title = action + ' ' + label(track)
    const reading = $('#readWithMusic')
    reading.title = action + ' ' + label(track) + ' while reading'
    reading.querySelector('.listeningLabel').textContent = action + ' ' + track.title
    sound.querySelector('b').textContent = numbered(track) ? track.id : '♫'
    sound.querySelector('i').textContent = track.title
    document
      .querySelectorAll('.platter[data-spin],#journey [data-spin]')
      .forEach(b => b.setAttribute('aria-label', action + ' ' + label(track) + ' by Jack Luo'))
    $('#play').textContent = player.streamPending ? 'Cancel' : action
    $('#concertPlay').setAttribute('aria-label', action)
    for (const [t, b] of buttons) {
      const chosen = t === track
      b.setAttribute('aria-pressed', String(chosen && playing))
      b.classList.toggle('selected', chosen)
      b.querySelector('.trackAction').textContent = chosen
        ? player.streamPending
          ? 'Cancel'
          : action
        : 'Play'
    }
    draw()
  }
  async function toggle() {
    if (!player.paused || player.streamPending) {
      player.pause()
      return
    }
    prepare()
    const source = player
    try {
      await source.play()
    } catch (error) {
      if (error.name === 'AbortError' || player !== source) return
      if (room() !== 'music') location.hash = 'music/' + track.id
      $('#play').textContent = 'Retry'
      audio.controls = true
      $('#music .mix').append(audio)
    }
  }
  function offset(step) {
    return ordered[(ordered.indexOf(track) + ordered.length + step) % ordered.length]
  }
  function finish() {
    const next = ordered[ordered.indexOf(track) + 1]
    // SoundCloud never loads because a local record finished.
    if (next && !!track.cloud === !!next.cloud) select(next, true)
    else sync()
  }
  function seekTo(seconds) {
    const target = () => Math.max(0, Math.min(track.duration, seconds))
    if (track.cloud) player.seek(target())
    else if (audio.readyState === 0) {
      audio.onloadedmetadata = () => {
        audio.onloadedmetadata = null
        readDuration()
        audio.currentTime = target()
        tick()
      }
      audio.preload = 'metadata'
    } else audio.currentTime = target()
    tick()
    draw()
  }
  function changeLabel() {
    const next = track.art ? '/gallery/shelf/albums/' + track.art + '.webp' : '/media/original.jpg'
    plate.src = next
    plate.alt = track.art ? track.title + ' cover' : 'Jack in a garden'
    if (reduce.matches) return
    plate.animate(
      [
        { scale: '.73', opacity: 0 },
        { scale: '1', opacity: 1 },
      ],
      { duration: 390, easing: 'cubic-bezier(.18,.7,.16,1)' }
    )
    const title = studio.open ? $('#concertTitle') : $('#trackTitle')
    title.animate(
      [
        { opacity: 0.12, translate: '0 .28em' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 340, easing: 'ease-out' }
    )
  }
  function select(next, autoplay = false) {
    if (!next) return
    const changed = next !== track
    if (changed) {
      if (track.cloud) player.remove()
      else audio.pause()
      audio.onloadedmetadata = null
      audio.controls = false
      track = next
      notes = []
      pedal = []
      beats = []
      bars = undefined
      readingScore = false
      sheet.load(track.id, { beats: [], systems: [] })
      $('#watchPiano').disabled = false
      loading = null
      if (track.cloud) {
        player = stream(track, $('#stream'), sync, tick, finish, setDuration)
      } else {
        player = audio
        audio.preload = 'metadata'
        audio.src = mp3(track)
        audio.load()
      }
    }
    const title = label(track)
    $('#trackTitle').textContent = title
    $('#trackByline').textContent = 'Jack Luo · ' + describe()
    $('#concertTitle').textContent = track.title
    $('#concertArtist').textContent =
      'Jack Luo' + (numbered(track) ? ' · ' + track.id : '') + (track.cloud ? ' · SoundCloud' : '')
    $('#liner').hidden = track.id !== '013'
    $('#specialNote').hidden = track !== encore
    const base = '/assets/audio/' + track.id
    const download = (selector, enabled, path) => {
      const link = $(selector)
      link.hidden = !enabled
      if (enabled) link.href = path
      else link.removeAttribute('href')
    }
    $('#trackFiles').hidden = !hasMidi(track)
    $('#pianoCredit').hidden = !track.transcription || !!track.originalAudio
    $('#uprightCredit').hidden = !['008', '010'].includes(track.id)
    download('#downloadAudio', hasMidi(track) && !track.cloud, mp3(track))
    download('#downloadMidi', hasMidi(track), base + '.mid')
    $('#downloadMidi').textContent = track.ensemble ? 'Piano MIDI' : 'MIDI'
    download('#downloadEnsemble', track.ensemble, base + '-ensemble.mid')
    download('#downloadScore', hasScore(track), base + '.pdf')
    download(
      '#downloadOriginal',
      track.originalTake,
      '/assets/audio/originals/' + track.id + '.mp3'
    )
    $('#downloadOriginal').textContent = track.id === '004' ? 'Original take' : 'Original sketch'
    if (track.transcription) seek.parentElement.style.setProperty('--wave', 'url(' + base + '.svg)')
    else seek.parentElement.style.removeProperty('--wave')
    seek.parentElement.classList.toggle('hasWave', !!track.transcription)
    showView()
    showDuration()
    roll.setAttribute('aria-label', 'Piano roll for ' + title)
    grand.setAttribute('aria-label', 'Full piano roll for ' + title)
    if (plate.dataset.record !== track.id) {
      changeLabel()
      plate.dataset.record = track.id
    }
    if (room() === 'music') {
      remember('music/' + track.id, track.title)
      const url = '/music/#music/' + track.id
      if (location.pathname + location.hash !== url) history.replaceState(history.state, '', url)
    }
    if (room() === 'music' || autoplay) prepare()
    tick()
    sync()
    if (autoplay && player.paused && !player.streamPending) toggle()
  }

  function addTrack(t) {
    const i = tracks.indexOf(t)
    if (t.cloud && !list.querySelector('h3')) {
      const heading = document.createElement('h3')
      heading.textContent = 'On SoundCloud'
      list.append(heading)
    }
    const b = document.createElement('button')
    b.className = 'track'
    b.dataset.track = String(i)
    b.innerHTML = '<span></span><b></b><span class="trackAction">Play</span><time></time>'
    b.firstChild.textContent = numbered(t) ? t.id : '♫'
    b.querySelector('b').textContent = t.title
    b.querySelector('time').textContent = clock(Math.round(t.duration))
    buttons.set(t, b)
    if (t === encore) {
      b.firstChild.textContent = '✦'
      b.classList.add('encoreTrack')
      list.insertBefore(b, list.querySelector('h3'))
    } else list.append(b)
    b.onclick = () => {
      if (t === track) toggle()
      else select(t, true)
      const mix = $('#music .mix')
      if (mix.getBoundingClientRect().top < 0 || mix.getBoundingClientRect().bottom > innerHeight) {
        mix.scrollIntoView({ block: 'center', behavior: reduce.matches ? 'instant' : 'smooth' })
        $('#play').focus({ preventScroll: true })
      }
    }
  }
  ordered.forEach(addTrack)
  const gift = $('#encoreGift')
  const countListen = listenForEncore(tracks, announce => {
    tracks.push(encore)
    ordered.splice(local.length, 0, encore)
    addTrack(encore)
    if (!announce) return
    $('#encoreTitle').textContent = encore.title
    $('#encoreArt').src = '/gallery/shelf/albums/' + encore.art + '.webp'
    gift.showModal()
  })
  $('#encorePlay').onclick = () => {
    gift.close()
    if (room() !== 'music') location.hash = 'music/' + encore.id
    select(encore, true)
    if (!studio.open) {
      $('#music .mix').scrollIntoView({
        block: 'center',
        behavior: reduce.matches ? 'instant' : 'smooth',
      })
      $('#play').focus({ preventScroll: true })
    }
  }
  $('#playAll').onclick = () => {
    select(local[0])
    if (audio.readyState) audio.currentTime = 0
    if (audio.paused) toggle()
    $('#music .mix').scrollIntoView({
      block: 'center',
      behavior: reduce.matches ? 'instant' : 'smooth',
    })
  }
  $('#backTrack').onclick = $('#concertPrev').onclick = () => select(offset(-1), true)
  $('#nextTrack').onclick = $('#concertNext').onclick = () => select(offset(1), true)
  document.querySelectorAll('[data-spin],#sound,#concertPlay').forEach(b => (b.onclick = toggle))
  for (const slider of [seek, scrub]) slider.oninput = () => seekTo(Number(slider.value))
  window.addEventListener('pageshow', readDuration)
  for (const [event, fn] of Object.entries({
    loadedmetadata: readDuration,
    durationchange: readDuration,
    play: sync,
    pause: sync,
    ended: finish,
    timeupdate: tick,
    seeked: draw,
    loadeddata: draw,
  })) {
    audio.addEventListener(event, () => {
      if (player === audio) fn()
    })
  }

  const opener = $('#openPiano')
  function resize() {
    if (!studio.open) return
    const ratio = Math.min(devicePixelRatio || 1, 2, 2048 / Math.max(1, grand.clientWidth))
    grand.width = Math.round(grand.clientWidth * ratio)
    grand.height = Math.round(grand.clientHeight * ratio)
    draw()
  }
  new ResizeObserver(resize).observe(grand)
  function zoom(reverse) {
    if (reduce.matches) return
    const r = opener.getBoundingClientRect()
    const dx = r.x + r.width / 2 - innerWidth / 2,
      dy = r.y + r.height / 2 - innerHeight / 2
    return studio.animate(
      [
        {
          transform:
            'translate(' +
            dx +
            'px,' +
            dy +
            'px) scale(' +
            r.width / innerWidth +
            ',' +
            r.height / innerHeight +
            ')',
          opacity: 0.25,
        },
        { transform: 'none', opacity: 1 },
      ],
      {
        duration: reverse ? 270 : 465,
        direction: reverse ? 'reverse' : 'normal',
        easing: reverse ? 'cubic-bezier(.51,0,.84,.4)' : 'cubic-bezier(.19,.79,.21,1)',
      }
    )
  }
  function close() {
    if (leaving || !studio.open) return
    leaving = true
    const done = () => {
      leaving = false
      studio.close()
      draw()
    }
    const animation = zoom(true)
    if (animation) animation.finished.then(done, done)
    else done()
  }
  opener.onclick = $('#watchPiano').onclick = () => {
    if (!studio.open) {
      studio.showModal()
      resize()
      zoom(false)
      if (player.paused && !player.streamPending) toggle()
    }
  }
  $('#leavePiano').onclick = close
  grand.onclick = toggle
  studio.oncancel = e => {
    e.preventDefault()
    close()
  }
  studio.onkeydown = e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
      return
    }
    if (e.code === 'Space' && e.target !== scrub && !e.target.closest('#duet,#playAlong')) {
      e.preventDefault()
      if (!e.repeat) toggle()
    }
    if (e.target === scrub) return
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      seekTo(player.currentTime + (e.key === 'ArrowLeft' ? -5 : 5))
    }
  }
  return {
    pause: () => player.pause(),
    enter(id) {
      // Keep bookmarks from the first edition behind the same five-listen unlock.
      if (id === 'chaos-6-3-astra') id = encore.id
      inView = true
      const chosen = tracks.find(t => t.id === id)
      select(
        chosen || (!player.currentTime && player.paused && !player.streamPending ? featured : track)
      )
    },
    leave() {
      if (studio.open) studio.close()
      if (room() === 'home' && !player.paused) prepare()
      inView = true
      draw()
    },
  }
}
