// One saved Matrix device per browser profile. No password, recovery key or token in localStorage.
// A browser key resists accidental plaintext disclosure, not code running on this same origin.
const name = 'tandem-inbox-v1'
const marker = 'tandem.remember.v1'
const encoder = new TextEncoder()
const decoder = new TextDecoder()
export function remembered() {
  try {
    return localStorage.getItem(marker) === 'yes'
  } catch {
    return false
  }
}
export async function acquire() {
  if (!navigator.locks || !crypto.subtle || !window.indexedDB) throw Error('Storage unavailable')
  return new Promise((resolve, reject) => {
    navigator.locks
      .request(name, { ifAvailable: true }, (lock) => {
        if (!lock) {
          reject(Object.assign(Error('Another inbox is open'), { busy: true }))
          return
        }
        return new Promise((release) => resolve(release))
      })
      .catch(reject)
  })
}
function connect() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name, 1)
    req.onupgradeneeded = () => req.result.createObjectStore('records')
    req.onerror = () => reject(req.error)
    req.onsuccess = () => {
      req.result.onversionchange = () => req.result.close()
      resolve(req.result)
    }
  })
}
function transaction(db, mode, run) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('records', mode)
    const req = run(tx.objectStore('records'))
    tx.oncomplete = () => resolve(req?.result)
    tx.onabort = () => reject(tx.error)
  })
}
function removeDB(id) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase(id)
    // A closing SDK database can briefly block deletion. The request stays
    // pending and may still succeed once its final transaction completes.
    let blocked
    req.onsuccess = () => {
      clearTimeout(blocked)
      resolve()
    }
    req.onerror = () => {
      clearTimeout(blocked)
      reject(req.error)
    }
    req.onblocked = () => {
      blocked ??= setTimeout(() => reject(Error('Database busy')), 5000)
    }
  })
}
export async function forget() {
  localStorage.removeItem(marker)
  await Promise.all([name, name + '::matrix-sdk-crypto', name + '::matrix-sdk-crypto-meta'].map(removeDB))
}
export class Device {
  static async create(account) {
    if (remembered()) throw Error('Another device already exists')
    await forget()
    const d = new Device()
    try {
      d.db = await connect()
      d.key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
      const session = await d.seal('session', {
        account,
        storageKey: Array.from(crypto.getRandomValues(new Uint8Array(32))),
      })
      await transaction(d.db, 'readwrite', (s) => {
        s.put(d.key, 'key')
        s.put(session, 'session')
      })
      localStorage.setItem(marker, 'yes')
      await d.read()
      return d
    } catch (err) {
      d.close()
      await forget()
      throw err
    }
  }
  static async restore() {
    const d = new Device()
    try {
      d.db = await connect()
      d.key = await d.get('key')
      await d.read()
      return d
    } catch (err) {
      d.close()
      throw err
    }
  }
  async read() {
    const { account, storageKey } = await this.load('session')
    if (!account?.userId || !account.accessToken || !account.deviceId || storageKey.length !== 32)
      throw Error('Invalid session')
    this.account = account
    this.settings = (await this.load('settings')) || {}
    this.redacted = (await this.load('redacted')) || []
    this.failedSends = (await this.load('failedSends')) || []
    this.cryptoOptions = {
      useIndexedDB: true,
      cryptoDatabasePrefix: name,
      storageKey: new Uint8Array(storageKey),
    }
    this.sync = await this.load('sync')
    this.savedAt = this.sync?.savedAt
  }
  get(id) {
    return transaction(this.db, 'readonly', (s) => s.get(id))
  }
  async seal(id, data) {
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const bytes = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData: encoder.encode(id) },
      this.key,
      encoder.encode(JSON.stringify(data)),
    )
    return { iv, bytes }
  }
  async load(id) {
    const value = await this.get(id)
    if (!value) return
    const bytes = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: value.iv, additionalData: encoder.encode(id) },
      this.key,
      value.bytes,
    )
    return JSON.parse(decoder.decode(bytes))
  }
  versions = new Map()
  async save(id, data) {
    if (this.closed) return
    const stamp = Symbol()
    this.versions.set(id, stamp)
    try {
      const packet = await this.seal(id, data)
      if (this.closed || this.versions.get(id) !== stamp) return
      await transaction(this.db, 'readwrite', (s) => s.put(packet, id))
      if (id === 'sync') this.savedAt = data.savedAt
      if (!this.closed) this.update?.()
    } catch {
      if (!this.closed) {
        this.failed = true
        this.update?.()
      }
    }
  }
  photoEpoch = 0
  async photoKey(identity) {
    const bytes = await crypto.subtle.digest('SHA-256', encoder.encode(identity))
    return 'photo:' + Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('')
  }
  async photo(identity) {
    const id = await this.photoKey(identity)
    const p = await this.get(id)
    if (!p || Date.now() - p.at > 24 * 3600000) return
    const bytes = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: p.iv, additionalData: encoder.encode(id) },
      this.key,
      p.bytes,
    )
    return new Blob([bytes], { type: p.type })
  }
  async keepPhoto(identity, blob) {
    if (blob.size > 200 * 1024) return
    const epoch = this.photoEpoch
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const id = await this.photoKey(identity)
    const bytes = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData: encoder.encode(id) },
      this.key,
      await blob.arrayBuffer(),
    )
    if (this.closed || epoch !== this.photoEpoch) return
    await transaction(this.db, 'readwrite', (s) => {
      s.put({ iv, bytes, type: blob.type, at: Date.now() }, id)
      const keys = s.getAllKeys(IDBKeyRange.bound('photo:', 'photo;'))
      keys.onsuccess = () => {
        if (keys.result.length > 200) s.delete(keys.result.find((key) => key !== id))
      }
    })
  }
  async clearPhotos() {
    this.photoEpoch++
    await transaction(this.db, 'readwrite', (s) => s.delete(IDBKeyRange.bound('photo:', 'photo;')))
  }
  // The key stays in the sealed timeline. Only the already encrypted Matrix bytes go here.
  async cachedUpload(hash) {
    const value = await this.get('upload:' + hash)
    if (value && Date.now() - value.at < 7 * 86400000) return value.bytes
  }
  async keepUpload(hash, bytes) {
    if (this.closed) return
    await transaction(this.db, 'readwrite', (s) => {
      const key = 'upload:' + hash
      s.put({ at: Date.now(), bytes }, key)
      s.put({ at: Date.now(), size: bytes.byteLength, id: key }, 'size:' + hash)
      const records = s.getAll(IDBKeyRange.bound('size:', 'size;'))
      records.onsuccess = () => {
        let total = 0
        for (const row of records.result.sort((a, b) => b.at - a.at)) {
          total += row.size
          if (total > 48 * 1024 * 1024 || Date.now() - row.at >= 7 * 86400000) {
            s.delete(row.id)
            s.delete(row.id.replace('upload:', 'size:'))
          }
        }
      }
    })
  }
  async dropUpload(hash) {
    if (!this.closed)
      await transaction(this.db, 'readwrite', (s) => {
        s.delete('upload:' + hash)
        s.delete('size:' + hash)
      })
  }
  makeStore(sdk, supported) {
    const store = new sdk.MemoryStore()
    const accumulator = new sdk.SyncAccumulator({ maxTimelineEntries: 100 })
    const start = this.sync
    // Older checkpoints deliberately omitted Discord and some group rooms.
    this.hasCatalog = !start || start.catalog === 1
    const pages = new Map(start?.pages || [])
    const applyPages = (snapshot) => {
      for (const [id, page] of pages) {
        const log = snapshot.roomsData.join?.[id]?.timeline
        if (!log || log.events[0]?.event_id !== page.before || log.events.length + page.events.length > 100) {
          pages.delete(id)
          continue
        }
        log.events.unshift(...page.events)
        log.prev_batch = page.cursor
      }
      return snapshot
    }
    const checkpoint = async () => {
      const snapshot = accumulator.getJSON(true)
      for (const [id, page] of pages) {
        const events = snapshot.roomsData.join?.[id]?.timeline?.events
        if (!events || events[0]?.event_id !== page.before || events.length + page.events.length > 100)
          pages.delete(id)
      }
      snapshot.catalog = this.hasCatalog ? 1 : 0
      snapshot.pages = [...pages]
      snapshot.savedAt = Date.now()
      await this.save('sync', snapshot)
    }
    // Don't block the next authenticated poll on encrypting and writing the
    // whole saved inbox. Keep one writer, coalesce bursts and snapshot the
    // cursor and its room data together. On restart the last completed
    // checkpoint naturally replays any deltas still waiting to be written.
    let dirty = false,
      writing = false,
      lastWrite = 0
    const schedule = () => {
      if (this.closed) return
      dirty = true
      if (writing || this.checkpointTimer) return
      this.checkpointTimer = setTimeout(
        async () => {
          this.checkpointTimer = null
          if (this.closed) return
          dirty = false
          writing = true
          lastWrite = Date.now()
          try {
            await checkpoint()
          } catch {
            if (!this.closed) {
              this.failed = true
              this.update?.()
            }
          } finally {
            writing = false
            if (dirty) schedule()
          }
        },
        Math.max(0, lastWrite + 1500 - Date.now()),
      )
    }
    // Keep a contiguous backfill with its own cursor. Discard it when a limited sync
    // introduces a gap or the accumulated window outgrows the local history limit.
    store.storeEvents = (room, events, cursor, backward) => {
      if (this.closed || !backward || !events.length || !supported(room)) return
      const log = accumulator.getJSON(true).roomsData.join?.[room.roomId]?.timeline
      const before = log?.events[0]?.event_id
      if (!before) return
      const current = room.getLiveTimeline().getEvents()
      const at = current.findIndex((e) => e.getId() === before)
      if (at < 1 || at + log.events.length > 100) return
      const older = current
        .slice(0, at)
        .filter((e) => e.getId()?.startsWith('$') && !e.status)
        .map((e) => e.event)
      pages.set(room.roomId, { before, cursor, events: older })
      schedule()
    }

    this.sync = null
    if (start) {
      accumulator.accumulate(
        { next_batch: start.nextBatch, rooms: start.roomsData, account_data: { events: start.accountData } },
        true,
      )
      store.getSavedSync = async () => JSON.parse(JSON.stringify(applyPages(accumulator.getJSON())))
      store.getSavedSyncToken = async () => start.nextBatch
    }
    // The SDK updates the in-memory rooms before calling setSyncData. Persist each
    // checkpoint atomically with its matching token; a failed write leaves the previous pair intact.
    store.setSyncData = async (data) => {
      if (this.closed) return
      try {
        const join = {},
          leave = { ...data.rooms?.leave }
        for (const [id, delta] of Object.entries(data.rooms?.join || {})) {
          if (supported(store.getRoom(id))) join[id] = delta
          else leave[id] = {}
        }
        accumulator.accumulate({ rooms: { join, leave }, next_batch: data.next_batch })
        if (
          !this.savedAt ||
          Object.keys(join).length ||
          Object.keys(leave).length ||
          Date.now() - this.savedAt > 300000
        ) {
          schedule()
        }
      } catch {
        this.failed = true
        this.update?.()
      }
    }
    return store
  }
  close() {
    this.closed = true
    clearTimeout(this.checkpointTimer)
    this.db?.close()
    this.versions.clear()
    this.cryptoOptions?.storageKey.fill(0)
    this.redacted = this.failedSends = null
    this.account = this.key = this.settings = this.sync = this.update = null
  }
}
