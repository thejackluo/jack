// Only the music player adds this recording to its list, once the listener earns it.
export const encore = {
  id: 'chaos-and-abyss-movement-4',
  title: 'Chaos and Abyss, Movement 4',
  duration: 106,
  art: 'chaos-and-abyss-movement-4',
  transcription: true,
}

const storageKey = 'jack-music-listens-v1'
const required = 3
const seconds = 3

export function listenForEncore(tracks, reveal) {
  const eligible = new Set(tracks.map(track => track.id))
  const heard = new Set()
  const progress = new Map()
  let previous
  let unlocked = false

  function restore() {
    try {
      const ids = JSON.parse(localStorage.getItem(storageKey) || '[]')
      if (Array.isArray(ids)) for (const id of ids) if (eligible.has(id)) heard.add(id)
    } catch {
      // Private browsing can still unlock the piece for this visit.
    }
  }

  function check(announce) {
    if (unlocked || heard.size < required) return
    unlocked = true
    reveal(announce)
  }

  restore()
  check(false)
  window.addEventListener('storage', event => {
    if (event.key === storageKey) {
      restore()
      check(false)
    }
  })

  return (track, player) => {
    if (unlocked || heard.has(track.id) || !eligible.has(track.id)) return
    if (player.paused || player.seeking || player.streamPending) {
      previous = null
      return
    }
    const now = performance.now()
    const time = player.currentTime
    const last = previous
    previous = { track, now, time }
    if (last?.track !== track) return
    // Skip scrub jumps and stalls. Count only real playback, across both players.
    const delta = time - last.time
    const elapsed = (now - last.now) / 1000
    if (delta <= 0 || delta > elapsed * (player.playbackRate || 1) + 0.18) return
    const total = (progress.get(track.id) || 0) + Math.min(delta, elapsed)
    progress.set(track.id, total)
    if (total < seconds) return
    restore()
    heard.add(track.id)
    try {
      localStorage.setItem(storageKey, JSON.stringify([...heard]))
    } catch {}
    check(true)
  }
}
