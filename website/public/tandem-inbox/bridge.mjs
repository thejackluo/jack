import { annotation, palette, localReason, bridgeReason, retryDelay, copyPayload } from './actions.mjs'
import { avatarInfo, contact, displayName, message, timeline } from './history.mjs'
import { Device } from './device.mjs'
import { avatarUri, upload, download } from './media.mjs'
// This client has one provider, no Tandem message server, and no user-supplied endpoints.
const baseUrl = 'https://matrix.beeper.com'
const noop = () => {}
const logger = {
  trace: noop,
  debug: noop,
  log: noop,
  info: noop,
  warn: noop,
  error: noop,
  getChild() {
    return this
  },
}
const isInstagram = (id) =>
  typeof id === 'string' && /^(?:fi\.mau\.|mautrix[-.])?instagram(?:[-_]?go)?$/i.test(id)
const isWhatsApp = (id) =>
  typeof id === 'string' && /^(?:fi\.mau\.|mautrix[-.])?whatsapp(?:[-_]?go)?$/i.test(id)
function protocol(id) {
  if (isInstagram(id)) return 'Instagram'
  if (isWhatsApp(id)) return 'WhatsApp'
  if (typeof id === 'string' && /^(?:fi\.mau\.|mautrix[-.])?discord(?:[-_]?go)?$/i.test(id)) return 'Discord'
}
function bridgeInfo(room) {
  if (!room || room.getMyMembership() !== 'join') return false
  if (room.currentState.getStateEvents('m.room.create', '')?.getContent?.()?.type === 'm.space') return false
  for (const key of ['m.bridge', 'uk.half-shot.bridge', 'com.beeper.bridge']) {
    for (const event of room.currentState.getStateEvents(key) || []) {
      const data = event.getContent()
      if (event.isRedacted() || !data) continue
      // Only bridge metadata can select a network. Chat names and messages are untrusted.
      // A server channel's network.id can be the guild snowflake, not the protocol.
      const network =
        protocol(data.protocol?.id) ||
        protocol(data.network?.id) ||
        (!data.protocol?.id && !data.network?.id && protocol(data.protocol?.displayname))
      if (!network) continue
      const sender = event.getSender()
      if (!/^@[^:]+:(?:[a-z0-9-]+\.)*beeper\.(?:local|com|net|im)$/i.test(sender)) continue
      if (data.bridgebot && data.bridgebot !== sender) continue
      return {
        network,
        sender,
        channel: data.channel,
        server:
          network === 'Discord' && !protocol(data.network?.id) ? displayName(data.network?.displayname) : '',
        kind: data['com.beeper.room_type.v2'] || data['com.beeper.room_type'],
      }
    }
  }
  return false
}
function thumbnail(data) {
  const info = data?.info
  return { avatar: info?.thumbnail_file?.url || info?.thumbnail_url, avatarFile: info?.thumbnail_file }
}
export const networkOf = (room) => bridgeInfo(room)?.network || false
export const instagramRoom = (room) => networkOf(room) === 'Instagram'
export function secureRoom(room) {
  return (
    !!networkOf(room) &&
    room.currentState.getStateEvents('m.room.encryption', '')?.getContent()?.algorithm ===
      'm.megolm.v1.aes-sha2'
  )
}
export async function probe() {
  const result = await fetch(baseUrl + '/_matrix/client/v3/login', {
    credentials: 'omit',
    cache: 'no-store',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(10000),
  })
  return result.ok && !!(await result.json()).flows?.some((f) => f.type === 'm.login.password')
}
export function providerFetch(input, init = {}) {
  const url = new URL(input instanceof Request ? input.url : input)
  if (url.origin !== baseUrl || !url.pathname.startsWith('/_matrix/') || url.searchParams.has('access_token'))
    throw Error('Unexpected provider')
  // A second boundary protects against sending plaintext if room state changes during encryption.
  const path = decodeURIComponent(url.pathname)
  const reaction = init.method === 'PUT' && /\/send\/m\.reaction\/[^/]+$/.test(path) && annotation(init.body)
  if (/\/rooms\/.*\/send\//.test(path) && !/\/send\/m\.room\.encrypted\/[^/]+$/.test(path) && !reaction)
    throw Error('Refusing a plaintext send')
  return fetch(input, {
    ...init,
    redirect:
      /^\/_matrix\/(client\/v1\/media|media\/v3)\/(download|thumbnail)\//.test(path) && !init.method
        ? 'manual'
        : 'error',
    referrerPolicy: 'no-referrer',
    credentials: 'omit',
    cache: 'no-store',
    keepalive: path.endsWith('/logout'),
  })
}
// The SDK owns the sync cursor and its long-running retry loop. Give a dropped
// incremental GET one short retry on the same cursor before that loop falls
// back to polling /versions. Never replay a send, a login or a file upload here.
export class SyncConnection {
  constructor(request, lifetime) {
    this.request = request
    this.lifetime = lifetime
    this.interrupted = noop
  }
  wake(manual = false) {
    const current = this.current
    if (!current) return false
    if (current.resume) {
      current.resume()
      return true
    }
    // A cold start can legitimately take a long time. Don't keep restarting
    // it on every focus event, or while the body is still making progress.
    if (!current.cold && Date.now() - current.progress >= (manual ? 5000 : 15000)) {
      current.cancel?.()
      return true
    }
    return false
  }
  async poll(input, init) {
    const url = new URL(input)
    // Discover quiet rooms in the existing SDK loop. Keep since, crypto,
    // pending sends and the live timeline. Do not start a parallel /sync.
    const discovery = this.refresh === 'queued'
    if (discovery) {
      this.refresh = 'active'
      url.searchParams.set('full_state', 'true')
      url.searchParams.set('timeout', '0')
    }
    const current = { cold: discovery || !url.searchParams.has('since'), progress: Date.now() }
    const parent = AbortSignal.any([this.lifetime, init.signal].filter(Boolean))
    this.current = current
    const finish = () => {
      if (this.current === current) this.current = null
    }
    for (let attempt = 0; ; attempt++) {
      const controller = new AbortController()
      const signal = AbortSignal.any([parent, controller.signal])
      // Let the SDK keep its longer deadline for cold starts and large
      // catch-up responses. Only shorten a stalled steady-state long poll.
      const timer = current.cold ? null : setTimeout(() => controller.abort(), attempt ? 45000 : 25000)
      current.cancel = () => controller.abort()
      current.progress = Date.now()
      let response
      try {
        response = await this.request(url.href, { ...init, signal, priority: 'high' })
      } catch (error) {
        if (parent.aborted || current.cold || attempt || globalThis.navigator?.onLine === false) {
          finish()
          throw error
        }
      } finally {
        clearTimeout(timer)
      }
      const retryable =
        !response || ([502, 503, 504].includes(response.status) && !response.headers.has('Retry-After'))
      if (!current.cold && !attempt && retryable && !parent.aborted) {
        response?.body?.cancel().catch(noop)
        this.interrupted(
          response
            ? 'Sync returned HTTP ' + response.status
            : controller.signal.aborted
              ? 'Sync request stalled'
              : 'Sync connection dropped',
        )
        await new Promise((resolve) => {
          const resume = () => {
            clearTimeout(wait)
            parent.removeEventListener('abort', resume)
            current.resume = null
            resolve()
          }
          const wait = setTimeout(resume, 800)
          current.resume = resume
          if (parent.aborted) resume()
          else parent.addEventListener('abort', resume, { once: true })
        })
        if (parent.aborted) {
          finish()
          throw parent.reason
        }
        url.searchParams.set('timeout', '0')
        continue
      }
      if (!response?.ok || !response.body) {
        finish()
        if (!response) throw parent.reason || Error('Sync interrupted')
        return response
      }
      // fetch resolves as soon as the headers arrive. Keep tracking the
      // request through the final byte, including a stalled response body.
      const reader = response.body.getReader()
      const body = new ReadableStream({
        async pull(stream) {
          const idle = setTimeout(() => controller.abort(), 20000)
          try {
            const chunk = await reader.read()
            if (chunk.done) {
              finish()
              stream.close()
            } else {
              current.progress = Date.now()
              stream.enqueue(chunk.value)
            }
          } catch (error) {
            finish()
            stream.error(error)
          } finally {
            clearTimeout(idle)
          }
        },
        cancel(reason) {
          finish()
          return reader.cancel(reason)
        },
      })
      return new Response(body, { status: response.status, headers: response.headers })
    }
  }
}

function makeClient(sdk, account = {}) {
  const lifetime = new AbortController()
  const sync = new SyncConnection(providerFetch, lifetime.signal)
  const client = sdk.createClient({
    baseUrl,
    fetchFn: (url, init = {}) => {
      // Cancel delayed scheduler retries as soon as the owner closes this device.
      if (/\/(send|redact)\//.test(String(url)))
        init = {
          ...init,
          priority: 'high',
          signal: AbortSignal.any([lifetime.signal, AbortSignal.timeout(25000), init.signal].filter(Boolean)),
        }
      const path = new URL(url).pathname
      if (path.endsWith('/sync') && init.method === 'GET') return sync.poll(url, init)
      // Don't let a hung startup request block the first authenticated sync.
      if (/\/(versions|pushrules|filter)\/?$/.test(path)) {
        init = {
          ...init,
          priority: 'high',
          signal: AbortSignal.any([lifetime.signal, AbortSignal.timeout(15000), init.signal].filter(Boolean)),
        }
      }
      return providerFetch(url, init)
    },
    useAuthorizationHeader: true,
    store: new sdk.MemoryStore(),
    scheduler: new sdk.MatrixScheduler((event, n, err) =>
      lifetime.signal.aborted ? -1 : retryDelay(event, n, err),
    ),
    logger,
    disableVoip: true,
    verificationMethods: ['m.sas.v1'],
    ...account,
  })
  client.cancelSends = () => lifetime.abort()
  client.syncConnection = sync
  return client
}
export async function prepare() {
  const sdk = await import('./vendor/client.mjs')
  await sdk.preloadRustCrypto()
  return sdk
}
export async function signIn(sdk, user, password, remember = false) {
  const auth = makeClient(sdk)
  const result = await auth.loginRequest({
    type: 'm.login.password',
    identifier: { type: 'm.id.user', user },
    password,
    initial_device_display_name: remember ? 'Tandem web (trusted browser)' : 'Tandem web (temporary)',
  })
  if (!result.access_token || !result.device_id || !result.user_id) throw Error('Incomplete sign-in')
  const account = { accessToken: result.access_token, userId: result.user_id, deviceId: result.device_id }
  if (!remember) return new Inbox(makeClient(sdk, account), sdk.VerificationPhase, sdk)
  try {
    return resume(sdk, await Device.create(account))
  } catch {
    await makeClient(sdk, account).logout(true).catch(noop)
    throw Object.assign(Error('Storage unavailable'), { storage: true })
  }
}
export function resume(sdk, device) {
  const session = new Inbox(
    makeClient(sdk, { ...device.account, store: device.makeStore(sdk, networkOf) }),
    sdk.VerificationPhase,
    sdk,
  )
  session.device = device
  session.failedSends = new Map(device.failedSends)
  session.removed = new Set(device.redacted)
  return session
}
export class Inbox {
  constructor(client, phase, sdk) {
    this.sdk = sdk
    this.stopMedia = new AbortController()
    this.exhausted = new Map()

    this.refreshProfiles = false
    this.directPeers = new Map()
    this.directPictures = new Map()
    this.sent = new Set()
    this.failedSends = new Map()
    this.uploads = new Map()
    this.removed = new Set()
    this.actions = new Set()
    this.avatarQueries = new Map()
    this.client = client
    this.phase = phase
    this.online = false
    this.lastSync = 0
    this.stopped = false
  }
  async start(status, change) {
    const c = this.client
    await c.initRustCrypto(this.device?.cryptoOptions || { useIndexedDB: false })
    if (this.stopped) {
      c.stopClient()
      return
    }
    if (c.syncConnection)
      c.syncConnection.interrupted = (problem) => {
        if (this.stopped) return
        this.online = false
        this.connectionIssue = problem + ' · Retrying'
        status('offline')
      }
    c.on('sync', (state, data, extra) => {
      if (this.stopped) return
      const wasOnline = this.online
      const discovery = c.syncConnection?.refresh === 'active'
      this.online = !extra?.fromCache && ['PREPARED', 'SYNCING'].includes(state)
      if (extra?.fromCache) {
        status('cached')
        change()
        return
      }
      if (discovery && (this.online || ['ERROR', 'RECONNECTING', 'STOPPED'].includes(state))) {
        c.syncConnection.refresh = this.online ? 'done' : 'failed'
        if (this.online && this.device) this.device.hasCatalog = true
        change()
      }
      if (this.online) {
        this.lastSync = Date.now()
        this.connectionIssue = ''
        this.sessionCheck = ''
      } else if (extra?.error)
        this.connectionIssue =
          extra.error.httpStatus === 429
            ? 'Beeper is rate limiting sync'
            : extra.error.httpStatus
              ? 'Beeper sync returned HTTP ' + extra.error.httpStatus
              : extra.error.name === 'SyntaxError'
                ? 'Incomplete sync response'
                : extra.error.name === 'AbortError' || extra.error.name === 'TimeoutError'
                  ? 'Sync timed out · Retrying'
                  : 'Sync connection interrupted · Retrying'
      if (extra?.error?.errcode === 'M_UNKNOWN_TOKEN') return status('expired')
      // A keep-alive or a reachable login service alone is not a successful sync.
      const reconnecting = ['ERROR', 'RECONNECTING', 'CATCHUP'].includes(state)
      status(this.online ? 'live' : reconnecting ? 'offline' : 'loading')
      // Room events below already schedule redraws for changed data. An idle
      // poll should not reparse and sort an entire large inbox.
      if (!wasOnline || !this.online) change()
    })
    c.on('Session.logged_out', () => {
      if (!this.stopped) status('expired')
    })
    c.on('RoomState.events', (ev) => {
      if (!this.online) return
      if (ev.getType() === 'm.room.avatar') this.avatarQueries.delete('room:' + ev.getRoomId())
      if (ev.getType() === 'm.room.member') {
        this.avatarQueries.delete('profile:' + ev.getStateKey())
        this.avatarQueries.delete('full:' + ev.getStateKey())
        this.avatarQueries.delete('joined:' + ev.getRoomId())
        this.avatarQueries.delete(JSON.stringify([ev.getRoomId(), ev.getStateKey()]))
      }
    })
    for (const event of [
      'Room.timeline',
      'Room.redaction',
      'Room.name',
      'Room.accountData',
      'Room.UnreadNotifications',
      'accountData',
      'Room.receipt',
      'Room.localEchoUpdated',
      'Room.myMembership',
      'Event.decrypted',
      'RoomState.events',
    ])
      c.on(event, change)
    await c.startClient({
      initialSyncLimit: 5,
      lazyLoadMembers: true,
      disablePresence: true,
      pollTimeout: 10000,
    })
  }
  get discovery() {
    return this.client.syncConnection?.refresh
  }
  refreshChats() {
    if (!this.online || this.stopped || ['queued', 'active'].includes(this.discovery)) return
    this.client.syncConnection.refresh = 'queued'
  }
  reconnect(manual = false) {
    if (this.stopped) return
    if (this.client.syncConnection?.wake(manual)) return
    if (!this.online && (!this.lastWake || Date.now() - this.lastWake > 1500)) {
      this.lastWake = Date.now()
      this.client.retryImmediately()
    }
  }
  async checkSession() {
    try {
      const response = await this.request('/client/v3/account/whoami', {
        priority: 'high',
        signal: AbortSignal.any([this.stopMedia.signal, AbortSignal.timeout(9000)]),
      })
      if (response.status === 401) return 'Session not accepted'
      if (response.status === 429) return 'Session check rate limited'
      if (!response.ok) return 'Session check returned HTTP ' + response.status
      const info = await response.json()
      return info.user_id === this.client.getUserId() ? 'Session verified' : 'Session could not be verified'
    } catch {
      return 'Session check interrupted'
    }
  }
  rooms() {
    const me = this.client.getUserId()
    this.directPeers.clear()
    this.directPictures.clear()
    const direct = this.client.getAccountData('m.direct')?.getContent()
    for (const [uid, ids] of Object.entries(direct || {})) {
      if (Array.isArray(ids)) for (const id of ids) this.directPeers.set(id, uid)
    }
    return this.client
      .getRooms()
      .map((room) => {
        const info = bridgeInfo(room)
        if (!info) return null
        const events = room.getLiveTimeline().getEvents()
        let last = null
        for (let i = events.length - 1; i >= 0 && !last; i--) last = message(events[i], room, me)
        if (last && this.removed.has(last.id))
          last = { ...last, text: 'Message removed', hidden: true, media: null, card: null }
        const id = room.roomId,
          network = info.network,
          count = room.getUnreadNotificationCount()
        const marked =
          room.getAccountData('m.marked_unread')?.getContent()?.unread ??
          room.getAccountData('com.famedly.marked_unread')?.getContent()?.unread
        const members = room
          .getJoinedMembers()
          .filter((m) => m.userId !== me && m.userId !== info.sender && !/bot:beeper\./.test(m.userId))
          .slice(0, 3)
          .map((m) => contact(room, m.userId))
        const avatarState = room.currentState.getStateEvents('m.room.avatar', '')?.getContent()
        const statePicture = avatarInfo(avatarState),
          channelPicture = avatarInfo(info.channel)
        const isGroup =
          !!info.server || members.length > 1 || info.kind === 'group_dm' || room.getJoinedMemberCount() > 3
        const peer = members[0]?.id || this.directPeers.get(id)
        const person = members[0]?.avatar
          ? members[0]
          : !last?.mine && last?.senderId !== info.sender && (!peer || peer === last?.senderId)
            ? last
            : null
        const picture = statePicture.avatar
          ? statePicture
          : channelPicture.avatar
            ? channelPicture
            : (!isGroup && person) || {}
        const avatar = picture.avatar || ''
        if (
          !isGroup &&
          peer &&
          (info.kind === 'dm' || this.directPeers.get(id) === peer) &&
          avatar &&
          !picture.perMessage
        ) {
          this.directPictures.set(peer, { avatar, avatarFile: picture.avatarFile, network })
        }
        const cursor = this.historyCursor(room)
        const channel = displayName(info.channel?.displayname)
        const label = displayName(room.name)
        const name =
          info.server && channel
            ? '#' + channel.replace(/^#/, '')
            : label || channel || (!isGroup && members[0]?.name) || network + ' conversation'
        return {
          id,
          network,
          name,
          channel,
          server: info.server,
          avatar,
          members,
          avatarFile: picture.avatarFile,
          isRoom: true,
          last,
          secure: secureRoom(room),
          more: !!cursor && this.exhausted.get(id) !== cursor,
          unread: !!marked || count > 0,
          count,
          marked,
        }
      })
      .filter(Boolean)
  }
  joined(id) {
    const room = this.client.getRoom(id)
    if (this.stopped || !networkOf(room)) throw Error('Unavailable')
    return room
  }
  history(id) {
    const room = this.joined(id),
      me = this.client.getUserId()
    const rows = timeline(room, me)
    // Only reconcile server echoes from our account and this room.
    const txns = new Map()
    for (const ev of room.getLiveTimeline().getEvents()) {
      if (ev.getSender() !== me) continue
      const txn = ev.getTxnId?.() || ev.getUnsigned?.().transaction_id
      if (txn) txns.set(txn, ev)
    }
    let restored = false
    for (const [txn, entry] of this.failedSends) {
      if (entry.room !== id) continue
      const ev = txns.get(txn)
      if (ev?.getId()?.startsWith('$')) {
        this.failedSends.delete(txn)
        this.saveFailures()
        continue
      }
      let row = ev && rows.find((r) => r.id === ev.getId())
      if (!row) {
        row = message(
          {
            getType: () => 'm.room.message',
            getContent: () => entry.content,
            getSender: () => me,
            isRedacted: () => false,
            isDecryptionFailure: () => false,
            getTs: () => entry.at,
            getId: () => '~' + id + ':' + txn,
            status: 'not_sent',
          },
          room,
          me,
        )
        if (!row) continue
        rows.push(row)
        restored = true
      }
      row.localTxn = txn
      row.failed = true
      row.delivery = entry.reason
    }
    if (restored) rows.sort((a, b) => a.ts - b.ts)
    for (const row of rows) {
      if (this.removed.has(row.id))
        Object.assign(row, {
          hidden: true,
          text: 'Message removed',
          card: null,
          media: null,
          gallery: [],
          reactions: [],
          replyId: '',
          replies: [],
        })
      row.reactions = row.reactions.filter((g) => {
        if (this.removed.has(g.ownId)) {
          g.people = g.people.filter((p) => p.id !== me)
          delete g.ownId
        }
        return g.people.length
      })
    }
    const byId = new Map(rows.map((row) => [row.id, row]))
    let previous
    const bot = bridgeInfo(room).sender
    const points = new Map()
    const users = new Set(room.getJoinedMembers().map((m) => m.userId))
    for (const ev of room.getLiveTimeline().getEvents()) {
      const row = byId.get(ev.getId())
      if (row && !row.hidden && !row.locked) previous = row
      if (row?.mine && !row.hidden && !row.status && !row.locked) {
        if (this.sent.has(row.id)) row.delivery = 'Accepted by Beeper'
        else if (row.media) row.delivery = 'Delivery unconfirmed'
      }
      if (ev.getType() === 'com.beeper.message_send_status' && !ev.isRedacted() && ev.getSender() === bot) {
        const c = ev.getContent()
        const target = byId.get(c['m.relates_to']?.event_id)
        if (target?.mine && !target.hidden) {
          if (c.status === 'SUCCESS') {
            target.failed = false
            target.delivery =
              Array.isArray(c.delivered_to_users) && c.delivered_to_users.length
                ? 'Delivered'
                : 'Sent to ' + networkOf(room)
          }
          if (c.status === 'PENDING') {
            target.failed = false
            target.delivery = 'Sending to ' + networkOf(room) + '…'
          }
          if (['FAIL_RETRIABLE', 'FAIL_PERMANENT'].includes(c.status)) {
            target.failed = true
            target.delivery = bridgeReason(c, networkOf(room))
            target.retriable = c.status === 'FAIL_RETRIABLE'
          }
        }
      }
      if (!previous) continue
      points.set(ev.getId(), previous)
      for (const receipt of room.getReceiptsForEvent(ev))
        if (receipt.type === 'm.read') users.add(receipt.userId)
    }
    for (const user of users) {
      if (user === me || user === bot || /bot:beeper\./.test(user)) continue
      // Ignore synthetic receipts the SDK creates for a sender's own messages.
      const row = points.get(room.getEventReadUpTo(user, true))
      if (row && row.senderId !== user) (row.seenBy ??= []).push(contact(room, user))
    }
    for (const row of rows)
      if (row.mine && row.retryOf) {
        const original = byId.get(row.retryOf)
        if (original?.failed && !original.localTxn && !row.failed) {
          original.retried = true
          original.delivery = 'Retried · See newer message'
        }
      }
    return rows
  }
  // Cached successful lookups are scoped to this session. A transient failure
  // should not turn into five minutes of missing pictures.
  async avatarLookup(key, path) {
    const current = this.avatarQueries.get(key)
    if (current && Date.now() < current.expires) return current.promise
    const entry = { expires: Date.now() + 300000 }
    entry.promise = (async () => {
      try {
        const res = await this.request(path, {
          priority: 'low',
          signal: AbortSignal.any([this.stopMedia.signal, AbortSignal.timeout(5500)]),
        })
        if (res.ok) return { data: await res.json() }
        if (res.status === 404) return {}
        entry.expires = Date.now() + 15000
        return { issue: 'Profile HTTP ' + res.status }
      } catch {
        entry.expires = Date.now() + 10000
        return { issue: 'Profile lookup interrupted' }
      }
    })()
    this.avatarQueries.set(key, entry)
    return entry.promise
  }
  // With lazy membership a DM may contain just our own membership and the bridge
  // bot. Use the actual m.direct mapping, never a match on a display name.
  photoContext(id, record) {
    const room = this.joined(id),
      info = bridgeInfo(room),
      me = this.client.getUserId()
    const human = (user) => user && user !== me && user !== info.sender && !/bot:beeper\./.test(user)
    const members = room.getJoinedMembers().filter((m) => human(m.userId))
    const group =
      !!info.server || members.length > 1 || info.kind === 'group_dm' || room.getJoinedMemberCount() > 3
    const peer = group ? null : members[0]?.userId || this.directPeers.get(id)
    const user = record.isRoom ? (human(peer) ? peer : null) : record.senderId || record.id
    return { room, info, human, members, group, user, direct: user && user === peer && human(peer) }
  }
  knownPhotos(id, record) {
    const { room, info, user, direct } = this.photoContext(id, record)
    const photos = []
    if (user) {
      const dm = this.directPictures.get(user)
      if (dm?.network === info.network) photos.push(dm)
      photos.push(contact(room, user))
      // Some saved sessions have incomplete SDK user records. They are
      // optional, and cannot veto room or membership photos.
      try {
        photos.push({ avatar: this.client.getUser(user)?.avatarUrl })
      } catch {}
    }
    if (record.isRoom || direct) {
      const state = room.currentState.getStateEvents('m.room.avatar', '')?.getContent()
      photos.push(avatarInfo(state), avatarInfo(info.channel), thumbnail(state))
    }
    return photos
  }
  // Called separately from knownPhotos so a slow profile server cannot hold
  // already synced images or encrypted local thumbnails hostage.
  async photoCandidates(id, record) {
    const { room, info, human, members, group, direct, ...context } = this.photoContext(id, record)
    const root = '/client/v3/rooms/' + encodeURIComponent(id)
    const state = root + '/state/'
    const issues = []
    const lookup = async (key, path) => {
      try {
        const { data, issue } = await this.avatarLookup(key, path)
        if (issue) issues.push(issue)
        return data
      } catch {
        // Keep independent sources usable even when one profile API throws.
        issues.push('Profile lookup interrupted')
      }
    }
    let people = members.slice(0, 3).map((m) => contact(room, m.userId))
    let user = context.user
    const result = []
    let roomFallback = false
    if (this.online) {
      // DMs commonly have a member photo but no room avatar event. Ask for
      // room state only as a fallback in that case, avoiding a 404 per DM.
      const checkRoom = record.isRoom || direct
      const deferRoom =
        checkRoom &&
        !group &&
        (direct || info.kind === 'dm') &&
        !room.currentState.getStateEvents('m.room.avatar', '')
      const freshRoom = checkRoom && !deferRoom ? lookup('room:' + id, state + 'm.room.avatar') : null
      // Only fetch a roster for small conversations. This call is bounded
      // and shared, unlike loading all historical membership events.
      const roster = () => lookup('joined:' + id, root + '/joined_members')
      const small = room.getJoinedMemberCount() <= 10
      if (record.isRoom && small && ((!people.length && !user) || (group && people.length < 2))) {
        const joined = (await roster())?.joined
        if (joined) {
          people = Object.entries(joined)
            .filter(([uid]) => human(uid))
            .slice(0, 3)
            .map(([uid, data]) => ({
              id: uid,
              name: displayName(data.display_name || data.displayname) || displayName(uid, 'Contact'),
              ...avatarInfo(data),
            }))
          if (!group && people.length === 1) user = people[0].id
          if (people.length > 1) user = null
        }
      }
      const eligible =
        user && user !== info.sender && /^@[^:]+:(?:[a-z0-9-]+\.)*beeper\.(?:local|com|net|im)$/i.test(user)
      const who = encodeURIComponent(user)
      const [fresh, profile, member] = await Promise.all([
        freshRoom,
        eligible ? lookup('profile:' + user, '/client/v3/profile/' + who + '/avatar_url') : null,
        eligible && (!record.isRoom || !record.avatar)
          ? lookup(JSON.stringify([id, user]), state + 'm.room.member/' + who)
          : null,
      ])
      const memberPhoto = avatarInfo(member)
      const roomPhoto = avatarInfo(fresh)
      if (record.isRoom && (!direct || roomPhoto.avatar !== record.avatar)) result.push(roomPhoto)
      if (memberPhoto.avatar && memberPhoto.avatar !== record.avatar) result.push(memberPhoto)
      result.push(avatarInfo(profile), memberPhoto, roomPhoto, thumbnail(fresh))
      if (eligible) {
        if (!result.some((p) => avatarUri(p.avatar)) && !issues.includes('Profile HTTP 429')) {
          result.push(avatarInfo(await lookup('full:' + user, '/client/v3/profile/' + who)))
        }
        const person = people.find((p) => p.id === user)
        if (person) result.push(person)
        if (small && !result.some((p) => avatarUri(p.avatar)) && !issues.includes('Profile HTTP 429')) {
          result.push(avatarInfo((await roster())?.joined?.[user]))
        }
      }
      roomFallback = deferRoom && !issues.includes('Profile HTTP 429')
    }
    return {
      result,
      roomFallback,
      group: record.isRoom && people.length > 1 ? people : null,
      issue: issues[0],
    }
  }
  async fallbackRoomPhotos(id) {
    this.joined(id)
    if (!this.online) return []
    const path = '/client/v3/rooms/' + encodeURIComponent(id) + '/state/m.room.avatar'
    const { data } = await this.avatarLookup('room:' + id, path)
    return [avatarInfo(data), thumbnail(data)]
  }
  async members(id) {
    const room = this.joined(id)
    await room.loadMembersIfNeeded()
    return this.joined(id)
      .getJoinedMembers()
      .map((m) => contact(room, m.userId))
  }
  async original(id, eventId) {
    const room = this.joined(id)
    const raw = await this.client.fetchRoomEvent(id, eventId)
    if (raw.event_id !== eventId || (raw.room_id && raw.room_id !== id)) throw Error('Missing reply')
    const ev = this.client.getEventMapper()({ ...raw, room_id: id })
    await this.client.decryptEventIfNeeded(ev)
    return message(ev, room, this.client.getUserId())
  }
  historyCursor(room) {
    const log = room.getLiveTimeline()
    // A state-only incremental sync can reveal an old room without a
    // prev_batch. /messages accepts a sync token as its starting position.
    return (
      log.getPaginationToken('b') ||
      (!log.getEvents().length && !this.exhausted.has(room.roomId) && this.client.store?.getSyncToken())
    )
  }
  async earlier(id) {
    const room = this.joined(id)
    const cursor = this.historyCursor(room)
    if (!this.online || !cursor) throw Error('Unavailable')
    const log = room.getLiveTimeline()
    if (!log.getPaginationToken('b')) log.setPaginationToken(cursor, 'b')
    await this.client.scrollback(room, 30)
    const next = room.getLiveTimeline().getPaginationToken('b')
    if (!next || next === cursor) this.exhausted.set(id, cursor)
  }
  async mark(id, unread, share = false) {
    const room = this.joined(id)
    if (!this.online) throw Error('Unavailable')
    const latest = room
      .getLiveTimeline()
      .getEvents()
      .findLast((e) => e.getId()?.startsWith('$') && !e.status)
    if (!unread && latest) {
      if (!share || !(await this.shareRead(id)))
        await this.client.sendReadReceipt(latest, 'm.read.private', true)
    }
    this.joined(id)
    await this.client.setRoomAccountData(id, 'm.marked_unread', { unread })
  }
  async shareRead(id, expected) {
    const room = this.joined(id)
    if (!this.online) throw Error('Offline')
    const last = room
      .getLiveTimeline()
      .getEvents()
      .findLast(
        (e) =>
          e.getId()?.startsWith('$') &&
          !e.status &&
          ['m.room.message', 'm.sticker', 'm.room.encrypted'].includes(e.getType()),
      )
    if (
      !last ||
      (expected && last.getId() !== expected) ||
      last.getSender() === this.client.getUserId() ||
      last.isDecryptionFailure() ||
      last.getType() === 'm.room.encrypted'
    )
      return
    if (room.getReadReceiptForUserId(this.client.getUserId(), true, 'm.read')?.eventId !== last.getId())
      await this.client.sendReadReceipt(last, 'm.read', true)
    return last.getId()
  }
  request = (path, init) => {
    const token = this.client.getAccessToken()
    if (this.stopped || !token) throw Error('Signed out')
    const signal = AbortSignal.any([
      init.signal,
      AbortSignal.timeout(init.method === 'POST' ? 120000 : 60000),
    ])
    return providerFetch(baseUrl + '/_matrix' + path, {
      priority: path.includes('/thumbnail/') ? 'low' : 'auto',
      ...init,
      signal,
      headers: { ...init.headers, Authorization: 'Bearer ' + token },
    }).then((response) => {
      if (
        response.type !== 'opaqueredirect' ||
        init.method ||
        !/^\/(?:client\/v1\/media|media\/v3)\/(?:download|thumbnail)\//.test(path)
      )
        return response
      return redirectedMedia(path, token, signal)
    })
  }
  rememberUpload(file, bytes) {
    const hash = file.hashes.sha256
    this.uploads.set(hash, bytes)
    let size = 0
    for (const [key, data] of [...this.uploads].reverse()) {
      size += data.byteLength
      if (size > 48 * 1024 * 1024) this.uploads.delete(key)
    }
    this.device?.keepUpload(hash, bytes).catch(noop)
  }
  async media(id, media, interactive = false) {
    const room = this.joined(id)
    if (interactive && (media.avatar || networkOf(room) !== 'WhatsApp')) throw Error('Unavailable')
    const hash = media.file?.hashes?.sha256
    const saved =
      hash && (this.uploads.get(hash) || (await this.device?.cachedUpload(hash).catch(() => null)))
    this.joined(id)
    return download(media, this.sdk, this.request, this.stopMedia.signal, saved, interactive)
  }
  saveFailures() {
    this.device?.save('failedSends', [...this.failedSends].slice(-60))
  }
  async submit(id, content, txn = crypto.randomUUID(), pending) {
    const c = this.client,
      room = this.joined(id)
    if (!this.online || !secureRoom(room)) throw Error('Unavailable')
    try {
      const result = pending
        ? await c.resendEvent(pending, room)
        : await c.sendMessage(id, structuredClone(content), txn)
      if (!result?.event_id) throw Error('Unconfirmed')
      this.sent.add(result.event_id)
      if (this.failedSends.delete(txn)) this.saveFailures()
      return result.event_id
    } catch (error) {
      if (this.stopped) throw error
      const echo = room
        .getLiveTimeline()
        .getEvents()
        .find(
          (ev) =>
            ev.getSender() === c.getUserId() &&
            (ev.getTxnId?.() || ev.getUnsigned?.().transaction_id) === txn,
        )
      if (echo?.getId()?.startsWith('$')) {
        this.failedSends.delete(txn)
        this.saveFailures()
        return echo.getId()
      }
      const reason = localReason(error)
      this.failedSends.set(txn, { room: id, content, reason, at: echo?.getTs() || Date.now() })
      this.saveFailures()
      throw Object.assign(Error('Send unconfirmed'), { retained: true, userMessage: reason })
    }
  }
  async perform(id, row, op, key) {
    const lock = id + '|' + row.id
    if (this.actions.has(lock)) throw Error('Busy')
    this.actions.add(lock)
    try {
      const room = this.joined(id),
        c = this.client,
        me = c.getUserId()
      if (!secureRoom(room)) throw Error('Unavailable')
      const current = this.history(id).find((item) => item.id === row.id)
      if (!current || current.hidden || current.locked) throw Error('Unavailable')
      const ev = room.findEventById(row.id)
      if (current.localTxn) {
        const txn = current.localTxn,
          entry = this.failedSends.get(txn)
        if (!entry || entry.room !== id || !current.mine || (ev && ev.status !== 'not_sent'))
          throw Error('Unavailable')
        if (op === 'delete') {
          if (ev) c.cancelPendingEvent(ev)
          this.failedSends.delete(txn)
          this.saveFailures()
          this.purgeMedia(current)
          return
        }
        if (op !== 'retry' || !this.online) throw Error('Unavailable')
        return await this.submit(id, entry.content, txn, ev)
      }
      if (!this.online || !ev || !row.id.startsWith('$') || ev.isRedacted()) throw Error('Unavailable')
      if (op === 'react') {
        if (!palette.includes(key)) throw Error('Unavailable')
        const own = current.reactions.find((g) => g.key === key)?.ownId
        if (own) {
          const reaction = room.findEventById(own)
          if (
            !own.startsWith('$') ||
            !reaction ||
            reaction.getSender() !== me ||
            reaction.getType() !== 'm.reaction'
          )
            throw Error('Unavailable')
          await this.redact(id, own)
        } else {
          const txn = crypto.randomUUID()
          try {
            await c.sendEvent(
              id,
              'm.reaction',
              { 'm.relates_to': { rel_type: 'm.annotation', event_id: row.id, key } },
              txn,
            )
          } catch (err) {
            this.cancelAction(room, txn)
            throw err
          }
        }
        return
      }
      if (!current.mine || ev.getSender() !== me) throw Error('Unavailable')
      if (op === 'delete') {
        await this.redact(id, row.id)
        this.purgeMedia(current)
        return
      }
      if (op !== 'resend' && !(op === 'retry' && current.failed && !current.retried))
        throw Error('Unavailable')
      if (
        !current.canCopy ||
        !(await c.getCrypto().isEncryptionEnabledInRoom(id)) ||
        ev.isRedacted() ||
        this.removed.has(row.id)
      )
        throw Error('Unavailable')
      return await this.submit(id, copyPayload(ev, op === 'retry'))
    } finally {
      this.actions.delete(lock)
    }
  }
  purgeMedia(row) {
    const hash = row.media?.file?.hashes?.sha256
    if (hash) {
      this.uploads.delete(hash)
      this.device?.dropUpload(hash).catch(noop)
    }
  }
  cancelAction(room, txn) {
    const ev = room
      .getLiveTimeline()
      .getEvents()
      .find((e) => e.getTxnId?.() === txn)
    if (ev?.status === 'not_sent') this.client.cancelPendingEvent(ev)
  }
  async redact(id, target) {
    const txn = crypto.randomUUID(),
      room = this.joined(id)
    try {
      const result = await this.client.redactEvent(id, target, txn)
      if (!result.event_id) throw Error('Unconfirmed')
      this.removed.add(target)
      this.device?.save('redacted', [...this.removed].slice(-256))
    } catch (err) {
      this.cancelAction(room, txn)
      throw err
    }
  }
  async send(id, text, current, { file, replyId, progress = noop } = {}) {
    const c = this.client
    const safe = () => !this.stopped && this.online && current() && secureRoom(c.getRoom(id))
    const check = async () => {
      if (!safe())
        throw Object.assign(Error('Unavailable'), {
          userMessage: 'Send paused. Check the chat and connection before sending.',
        })
      if (!(await c.getCrypto().isEncryptionEnabledInRoom(id)))
        throw Object.assign(Error('Unavailable'), {
          userMessage: 'Encryption is not ready. Check Verify device and try again.',
        })
      if (!safe())
        throw Object.assign(Error('Unavailable'), {
          userMessage: 'Send paused. Check the chat and connection before sending.',
        })
    }
    if ((!text.trim() && !file) || text.length > 4000) throw Error('Unavailable')
    await check()
    let content = { msgtype: 'm.text', body: text }
    if (file) {
      progress('Encrypting attachment…')
      try {
        content = await upload(
          file,
          this.sdk,
          this.request,
          safe,
          this.stopMedia.signal,
          progress,
          (file, bytes) => this.rememberUpload(file, bytes),
        )
      } catch (err) {
        if (!err.userMessage)
          err.userMessage = safe()
            ? 'Attachment upload failed. The draft is still here.'
            : 'Upload interrupted. Review this draft before sending.'
        throw err
      }
      progress('File uploaded · Sending encrypted message…')
      if (text) content.body = text
      await check()
    }
    if (!safe()) throw Error('Unavailable')
    if (replyId) {
      if (!replyId.startsWith('$') || !this.joined(id).findEventById(replyId))
        throw Error('Reply unavailable')
      content['m.relates_to'] = { 'm.in_reply_to': { event_id: replyId } }
    }
    return this.submit(id, content)
  }
  stop() {
    this.stopped = true
    this.stopMedia.abort()
    this.client.cancelSends?.()
    this.uploads.clear()
    this.failedSends.clear()
    this.online = false
    this.client.removeAllListeners()
    this.client.stopClient()
    this.device?.close()
  }
  async close() {
    if (this.stopped) return
    this.stop()
    await this.client.logout(true)
  }
  verify(update) {
    const phases = this.phase
    let request,
      ended = false,
      started = false,
      callbacks
    const cancel = () => {
      if (ended) return
      ended = true
      if (request) request.cancel().catch(noop)
    }
    const finish = (ok) => {
      if (ended) return
      ended = true
      update(ok ? 'done' : 'failed')
    }
    const show = (data) => {
      if (!ended) {
        callbacks = data
        update('symbols', data.sas)
      }
    }
    const advance = async () => {
      if (ended) return
      if (request.phase === phases.Done) return finish(true)
      if (request.phase === phases.Cancelled) return finish(false)
      if (started || ![phases.Ready, phases.Started].includes(request.phase)) return
      started = true
      try {
        const verifier = request.verifier || (await request.startVerification('m.sas.v1'))
        if (ended) return
        verifier.on('show_sas', show)
        const pending = verifier.getShowSasCallbacks?.()
        if (pending) show(pending)
        await verifier.verify()
        finish(true)
      } catch {
        finish(false)
      }
    }
    this.client
      .getCrypto()
      .requestOwnUserVerification()
      .then((req) => {
        request = req
        if (ended) {
          req.cancel().catch(noop)
          return
        }
        req.on('change', advance)
        advance()
      })
      .catch(() => finish(false))
    return {
      cancel,
      confirm: async () => {
        if (!callbacks || ended) return
        const data = callbacks
        callbacks = null
        try {
          await data.confirm()
        } catch {
          finish(false)
        }
      },
    }
  }
}

// A browser may receive a signed object-store redirect instead of the original bytes.
// Only an actual homeserver redirect can enter this path, never a URL from a message.
function redirectedMedia(path, token, signal) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../tandem-media/redirect.mjs', import.meta.url), { type: 'module' })
    const stop = () => {
      worker.terminate()
      signal.removeEventListener('abort', fail)
    }
    const fail = (data) => {
      stop()
      if (signal.aborted) return reject(signal.reason)
      if (data?.status === 429) return reject(Object.assign(Error('Rate limited'), { limited: true }))
      const reasons = {
        policy: 'Tandem blocked the media host',
        address: 'Unsupported media address',
        network: 'Media download interrupted',
        timeout: 'Media download timed out',
      }
      const mediaReason =
        data?.reason === 'http'
          ? 'Media download HTTP ' + data.status
          : reasons[data?.reason] || 'Media downloader failed to start'
      reject(Object.assign(Error('Redirect failed'), { mediaReason }))
    }
    if (signal.aborted) return fail()
    signal.addEventListener('abort', fail, { once: true })
    worker.onerror = fail
    worker.onmessageerror = fail
    worker.onmessage = ({ data }) => {
      if (data.failed) return fail(data)
      const reader = data.body.getReader()
      const headers = new Headers()
      if (data.type) headers.set('Content-Type', data.type)
      if (data.length) headers.set('Content-Length', data.length)
      resolve(
        new Response(
          new ReadableStream({
            async pull(controller) {
              try {
                const { done, value } = await reader.read()
                if (done) {
                  controller.close()
                  stop()
                } else controller.enqueue(value)
              } catch (e) {
                controller.error(e)
                stop()
              }
            },
            cancel() {
              reader.cancel().catch(noop)
              stop()
            },
          }),
          { headers },
        ),
      )
    }
    worker.postMessage({ path, token })
  })
}
