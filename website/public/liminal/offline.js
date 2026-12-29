// Both covers share the same saved web edition, including the game, gallery,
// sound reader and opening film. Downloadable EPUBs are independent snapshots.
;(() => {
  const trigger = document.getElementById('offlineButton')
  if (!trigger || window.LIMINAL_EMBEDDED || window.LIMINAL_PERSONAL) return
  const root = new URL('./', document.currentScript.src)
  const path = name => new URL('offline/' + name, root).href
  const block = pack => pack.sha + '.bin'
  const marker = 'current'
  const name = 'limbinal-offline-v1'
  const worker = new URL('offline-worker.js', root).href
  const disk = navigator.storage
  const mb = n => (n / 1000000).toFixed(n < 10000000 ? 1 : 0) + ' MB'
  const dialog = document.createElement('dialog')
  dialog.id = 'offlinePanel'
  dialog.setAttribute('aria-labelledby', 'offlineHeading')
  dialog.innerHTML = [
    '<button class="offlineClose" aria-label="Close offline options" autofocus>×</button>',
    '<div class="offlineKicker">Limbinal　/　Volume I</div>',
    '<h2 id="offlineHeading">Save offline</h2>',
    '<p id="offlineStatus" role="status"></p>',
    '<progress aria-label="Download progress" hidden></progress>',
    '<small id="offlineCount"></small>',
    '<div class="offlineActions">',
    '<button id="offlineStart"></button>',
    '<button id="offlineVerify">Check files</button>',
    '<button id="offlineRemove">Remove download</button></div>',
    '<p class="offlineTip" hidden>On iPhone, add this page to your Home Screen in Safari first. Open the new icon and save there. You can also save in Safari and return in the same browser.</p>',
    '<div class="offlineBooks"><strong>Download to a book app</strong>',
    '<a download href="' + root.href + 'Limbinal.epub">Illustrated EPUB <span>25 MB ↓</span></a>',
    '<a download href="' + root.href + 'Limbinal-Sound.epub">Sound EPUB <span>122 MB ↓</span></a>',
    '<small>Both downloads are edition 4.0. Audio needs a reader with media overlay support.</small></div>',
  ].join('')
  document.body.append(dialog)
  const el = query => dialog.querySelector(query)
  const start = el('#offlineStart'), verify = el('#offlineVerify'), remove = el('#offlineRemove')
  const status = el('#offlineStatus'), count = el('#offlineCount'), bar = el('progress')
  const ios = /iPhone|iPod|iPad/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  el('.offlineTip').hidden = !ios || navigator.standalone || matchMedia('(display-mode: standalone)').matches
  let cache, current, latest, busy, partial = 0, incomplete = false, checking = true, textReady = false
  let failure = '', notice = '', confirming = false
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel(name) : null

  function render() {
    const saved = current && !incomplete
    const update = saved && latest && current.version !== latest.version
    const active = !!busy
    const deleting = busy?.remove
    const title = deleting ? 'Removing download' : active ? (busy.check ? 'Checking files' : 'Saving offline')
      : confirming ? 'Remove download?' : update ? 'Update available'
      : saved ? 'Ready offline' : incomplete ? 'Repair download' : 'Save offline'
    const label = active ? (deleting ? 'Removing…' : busy.check ? 'Checking…' : 'Saving…') : update ? 'Update offline' : saved ? 'Ready offline'
      : incomplete ? 'Repair offline' : partial ? 'Resume save' : 'Save offline'
    trigger.querySelector('span').textContent = label
    trigger.dataset.saved = saved ? 'yes' : 'no'
    trigger.setAttribute('aria-label', label)
    el('#offlineHeading').textContent = title
    status.textContent = deleting ? 'Your progress will stay on this device.'
      : active ? (busy.check ? 'Checking the saved book, artwork and audio on this device.'
        : 'Keep this page open until it says Ready offline. You can resume an interrupted download.')
      : confirming ? 'The small text copy, bookmarks and game progress will stay on this device.'
      : failure || notice || (checking ? 'Checking this device…'
      : update ? 'Your saved edition still works. Download the new files to update it.'
      : saved ? 'Open this page in the same browser or Home Screen app. The book, game, illustrations, voices, music and effects are saved here.'
      : incomplete ? 'Some saved files are missing. Reconnect to restore them before travelling.'
      : latest ? (textReady ? 'Text is already saved. ' : '') +
        'Download the illustrated book, sound reader, visual novel, gallery and opening film for this device.'
      : 'Connect to the internet to download the web edition.')
    bar.hidden = !active || deleting
    if (!active) count.textContent = confirming || (!latest && !saved) ? '' :
      saved && !update ? mb(current.bytes) + ' on this device · Manga and author tools require internet.' :
      latest ? mb(latest.bytes) + ' total' + (partial ? ' · ' + mb(partial) + ' here' : '') +
        ' · Use Wi-Fi if possible.' : ''
    start.hidden = !!deleting
    start.disabled = checking && !active
    start.textContent = active ? 'Pause' : confirming ? 'Keep download' :
      saved && !update ? 'Done' : !latest ? 'Try again' :
      incomplete ? 'Repair files' : update ? 'Update download' : partial ? 'Resume download' : 'Download'
    verify.hidden = active || !saved || confirming
    remove.hidden = active || (!current && !partial)
    remove.textContent = confirming ? 'Remove files' : 'Remove download'
  }
  async function sha(bytes) {
    const digest = await crypto.subtle.digest('SHA-256', bytes)
    return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('')
  }
  async function fetchFile(url, signal) {
    const controller = new AbortController()
    const stop = () => controller.abort()
    signal?.addEventListener('abort', stop, { once: true })
    const timer = setTimeout(stop, signal ? 90000 : 10000)
    try {
      const res = await fetch(url, { cache: 'no-store', credentials: 'omit', signal: controller.signal })
      if (res.status !== 200 || res.redirected) throw Error('Download unavailable')
      return await res.arrayBuffer()
    } finally {
      signal?.removeEventListener('abort', stop)
      clearTimeout(timer)
    }
  }
  async function inspect() {
    current = await cache.get(marker)
    const keys = new Set(await cache.keys())
    incomplete = current?.packs.some(pack => !keys.has(block(pack))) || false
    partial = latest?.packs.reduce((n, p) => n + (keys.has(block(p)) ? p.bytes : 0), 0) || 0
  }
  async function register() {
    const sw = navigator.serviceWorker
    if (sw.controller?.scriptURL === worker) return
    // Netlify also grants the slashless /liminal entry. A plain static server
    // can still serve the canonical /liminal/ using the default directory scope.
    try {
      await sw.register(worker, { scope: root.pathname.slice(0, -1), updateViaCache: 'none' })
    } catch {
      await sw.register(worker, { scope: root.pathname, updateViaCache: 'none' })
    }
    if (sw.controller?.scriptURL === worker) return
    await new Promise((resolve, reject) => {
      const done = () => {
        if (sw.controller?.scriptURL !== worker) return
        clearTimeout(timer)
        sw.removeEventListener('controllerchange', done)
        resolve()
      }
      const timer = setTimeout(() => {
        sw.removeEventListener('controllerchange', done)
        reject(Error('Reload to finish setup'))
      }, 12000)
      sw.addEventListener('controllerchange', done)
      done()
    })
  }
  async function refresh() {
    if (busy) return
    checking = true
    failure = notice = ''
    render()
    try {
      if (!window.isSecureContext || !navigator.serviceWorker || !window.indexedDB || !crypto.subtle)
        throw Error('Unsupported')
      await register()
      cache = limbinalDownloads
      await inspect()
      checking = (!current || incomplete) && navigator.onLine
      render()
      if (!navigator.onLine) return
      const data = JSON.parse(new TextDecoder().decode(await fetchFile(path('index.json'))))
      if (data.format !== 1 || !data.packs?.length || data.version !==
          await sha(new TextEncoder().encode(JSON.stringify(data.packs)))) throw Error('Missing version')
      if (busy) return
      latest = data
      checking = false
      await inspect()
      render()
      // Fetch only a small text fallback until the reader chooses a full save.
      let bytes = (await cache.get('text'))?.bytes
      if (!bytes || await sha(bytes) !== data.text) {
        bytes = await fetchFile(path('text.txt'))
        if (await sha(bytes) !== data.text) return
        await cache.put('text', { bytes })
        bytes = (await cache.get('text'))?.bytes
        if (!bytes || await sha(bytes) !== data.text) return
      }
      textReady = true
    } catch {
      if (!cache) failure = 'Open the site in a regular browser with storage enabled, or download an EPUB below.'
      else if (!current && !latest) failure = 'Could not reach the download. Check your connection and try again.'
    } finally {
      checking = false
      render()
    }
  }
  async function removeOld(keep = []) {
    const urls = new Set(keep.map(block))
    for (const request of await cache.keys()) {
      if (request.endsWith('.bin') && !urls.has(request)) await cache.delete(request)
    }
  }
  async function run(task) {
    const job = { remove: task === 'remove', check: task === 'verify', stop: new AbortController() }
    const signal = job.stop.signal
    busy = job
    confirming = false
    failure = notice = ''
    bar.value = 0
    count.textContent = ''
    render()
    const execute = async lock => {
      if (!lock) throw Error('Locked')
      await inspect()
      if (task === 'remove') {
        await cache.delete(marker)
        await removeOld()
        notice = 'Download removed. Your reading and game progress are unchanged.'
        return
      }
      const target = job.check ? current : latest
      if (!target) throw Error('Unavailable')
      bar.max = target.bytes
      let done = 0
      for (const pack of target.packs) {
        if (signal.aborted) throw Error('Paused')
        const url = block(pack)
        let bytes = await cache.get(url)
        if (!bytes || bytes.byteLength !== pack.bytes || await sha(bytes) !== pack.sha) {
          if (bytes) await cache.delete(url)
          if (job.check) throw Error('Damaged')
          if (signal.aborted) throw Error('Paused')
          bytes = await fetchFile(path(url), signal)
          if (signal.aborted) throw Error('Paused')
          if (bytes.byteLength !== pack.bytes || await sha(bytes) !== pack.sha) throw Error('Damaged')
          await cache.put(url, bytes)
          const stored = await cache.get(url)
          if (!stored || await sha(stored) !== pack.sha) {
            await cache.delete(url)
            throw Error('Storage')
          }
        }
        done += pack.bytes
        bar.value = done
        count.textContent = mb(done) + ' / ' + mb(target.bytes) + '　·　' + Math.floor(100 * done / target.bytes) + '%'
      }
      if (signal.aborted) throw Error('Paused')
      if (job.check) {
        notice = 'All saved files passed the check. Reopen this page in the same browser or Home Screen app.'
        return
      }
      // Do not switch a working installation to a partial or mixed revision.
      const updated = current && current.version !== target.version
      await cache.put(marker, target)
      if ((await cache.get(marker))?.version !== target.version) throw Error('Storage')
      await removeOld(target.packs)
      if (updated) notice = 'Update saved. Reopen the book to read the new edition.'
    }
    try {
      if (navigator.locks) await navigator.locks.request(name, { ifAvailable: true }, execute)
      else await execute(true)
    } catch (e) {
      failure = signal.aborted ? 'Paused. Completed files are saved. Resume when you’re ready.'
        : e.message === 'Locked' ? 'A download is running in another tab. Finish it there first.'
        : e.name === 'QuotaExceededError' || e.message === 'Storage' ?
          'Your browser couldn’t store the book. Free up space and resume, or download the illustrated EPUB.'
        : e.message === 'Damaged' ? 'A file did not pass verification. Reconnect and retry to repair it.'
        : 'Download interrupted. Reconnect and resume to finish saving.'
    } finally {
      await inspect().catch(() => { incomplete = true })
      busy = null
      render()
      channel?.postMessage('changed')
    }
  }

  trigger.hidden = false
  trigger.onclick = () => {
    confirming = false
    render()
    dialog.showModal()
    if (!busy && !checking && !latest && navigator.onLine) refresh()
    else if (cache && !busy && !checking) inspect().then(render).catch(() => {
      incomplete = true
      render()
    })
  }
  el('.offlineClose').onclick = () => dialog.close()
  start.onclick = () => {
    if (busy) busy.stop.abort()
    else if (confirming) { confirming = false; render() }
    else if (current && !incomplete && (!latest || latest.version === current.version)) dialog.close()
    else if (!latest) refresh()
    else {
      disk?.persist?.().catch(() => {})
      run('save')
    }
  }
  verify.onclick = () => run('verify')
  remove.onclick = () => {
    if (confirming) run('remove')
    else { confirming = true; render() }
  }
  if (channel) channel.onmessage = () => {
    if (cache && !busy) inspect().then(render).catch(() => {})
  }
  window.addEventListener('online', () => { if (!busy && !checking) refresh() })
  window.addEventListener('pageshow', event => { if (event.persisted) refresh() })
  refresh()
})()
