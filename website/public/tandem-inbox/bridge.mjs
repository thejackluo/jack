import { contact, message, timeline } from './history.mjs'
import { Device } from './device.mjs'
import { upload, download } from './media.mjs'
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
function bridgeInfo(room) {
  if (!room || room.getMyMembership() !== 'join') return false
  for (const key of ['m.bridge', 'uk.half-shot.bridge', 'com.beeper.bridge']) {
    for (const event of room.currentState.getStateEvents(key) || []) {
      const data = event.getContent()
      if (event.isRedacted() || !data) continue
      // Only bridge metadata can select a network. Chat names and messages are untrusted.
      const id = data.network?.id || data.protocol?.id || data.protocol?.displayname
      const network = isInstagram(id) ? 'Instagram' : isWhatsApp(id) ? 'WhatsApp' : null
      if (!network) continue
      const sender = event.getSender()
      if (!/^@[^:]+:(?:[a-z0-9-]+\.)*beeper\.(?:local|com|net|im)$/i.test(sender)) continue
      if (data.bridgebot && data.bridgebot !== sender) continue
      return { network, sender, avatar: data.channel?.avatar_url }
    }
  }
  return false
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
  if (/\/rooms\/.*\/send\//.test(path) && !/\/send\/m\.room\.encrypted\/[^/]+$/.test(path))
    throw Error('Refusing a plaintext send')
  return fetch(input, {
    ...init,
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    credentials: 'omit',
    cache: 'no-store',
    keepalive: path.endsWith('/logout'),
  })
}
function makeClient(sdk, account = {}) {
  return sdk.createClient({
    baseUrl,
    fetchFn: providerFetch,
    useAuthorizationHeader: true,
    store: new sdk.MemoryStore(),
    scheduler: new sdk.MatrixScheduler(() => -1),
    logger,
    disableVoip: true,
    verificationMethods: ['m.sas.v1'],
    ...account,
  })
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
  return session
}
export class Inbox {
  constructor(client, phase, sdk) {
    this.sdk = sdk
    this.stopMedia = new AbortController()
    this.exhausted = new Map()
    this.profiles = new Map()
    this.memberLoads = new Map()
    this.sent = new Set()
    this.client = client
    this.phase = phase
    this.online = false
    this.stopped = false
  }
  async start(status, change) {
    const c = this.client
    await c.initRustCrypto(this.device?.cryptoOptions || { useIndexedDB: false })
    if (this.stopped) {
      c.stopClient()
      return
    }
    c.on('sync', (state, data, extra) => {
      if (this.stopped) return
      this.online = !extra?.fromCache && ['PREPARED', 'SYNCING'].includes(state)
      if (extra?.fromCache) {
        status('cached')
        change()
        return
      }
      if (extra?.error?.errcode === 'M_UNKNOWN_TOKEN') return status('expired')
      status(this.online ? 'live' : state === 'ERROR' || state === 'RECONNECTING' ? 'offline' : 'loading')
      change()
    })
    c.on('Session.logged_out', () => {
      if (!this.stopped) status('expired')
    })
    for (const event of [
      'Room.timeline',
      'Room.redaction',
      'Room.name',
      'Room.accountData',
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
      pollTimeout: 20000,
    })
  }
  rooms() {
    const me = this.client.getUserId()
    return this.client
      .getRooms()
      .filter(networkOf)
      .map((room) => {
        const events = room.getLiveTimeline().getEvents()
        let last = null
        for (let i = events.length - 1; i >= 0 && !last; i--) last = message(events[i], room, me)
        const id = room.roomId,
          network = networkOf(room),
          count = room.getUnreadNotificationCount()
        const marked =
          room.getAccountData('m.marked_unread')?.getContent()?.unread ??
          room.getAccountData('com.famedly.marked_unread')?.getContent()?.unread
        const info = bridgeInfo(room)
        const members = room
          .getJoinedMembers()
          .filter((m) => m.userId !== me && m.userId !== info.sender && !/bot:beeper\./.test(m.userId))
          .slice(0, 3)
          .map((m) => contact(room, m.userId))
        const avatarState = room.currentState.getStateEvents('m.room.avatar', '')?.getContent()
        const avatarFile = avatarState?.file || avatarState?.['com.beeper.avatar_file']
        const roomAvatar = avatarFile?.url || room.getMxcAvatarUrl() || info.avatar
        const avatar =
          roomAvatar || (members.length < 2 && (members[0]?.avatar || (!last?.mine && last?.avatar))) || ''
        const cursor = room.getLiveTimeline().getPaginationToken('b')
        return {
          id,
          network,
          name: room.name || network + ' conversation',
          avatar,
          members,
          avatarFile: avatarFile || (!roomAvatar ? members[0]?.avatarFile || last?.avatarFile : undefined),
          isRoom: true,
          last,
          secure: secureRoom(room),
          more: !!cursor && this.exhausted.get(id) !== cursor,
          unread: !!marked || count > 0,
          count,
          marked,
        }
      })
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
            target.delivery =
              c.reason === 'com.beeper.unsupported_event'
                ? 'Unsupported on this network'
                : c.reason === 'com.beeper.undecryptable_event'
                  ? 'Bridge could not decrypt'
                  : 'Delivery failed'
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
    return rows
  }
  async photoCandidates(id, record) {
    const room = this.joined(id),
      info = bridgeInfo(room)
    const me = this.client.getUserId()
    const eligible = (user) => user && user !== me && user !== info.sender && !/bot:beeper\./.test(user)
    const others = () => room.getJoinedMembers().filter((m) => eligible(m.userId))
    const result = []
    const add = (url, file) => {
      if (
        typeof url === 'string' &&
        url.startsWith('mxc://') &&
        url !== record.avatar &&
        !result.some((c) => c.url === url)
      )
        result.push({ url, file })
    }
    if (record.isRoom) {
      add(info.avatar)
      const group = others()
      if (group.length > 1) return { result, group: group.slice(0, 3).map((m) => contact(room, m.userId)) }
    }
    let user = record.isRoom
      ? others()[0]?.userId || room.getAvatarFallbackMember()?.userId || room.guessDMUserId()
      : record.senderId || record.id
    if (!eligible(user) && record.isRoom) user = null
    if ((!user || !room.getMember(user)) && room.getJoinedMemberCount() <= 10 && this.online) {
      if (!this.memberLoads.has(id))
        this.memberLoads.set(
          id,
          room.loadMembersIfNeeded().catch(() => {}),
        )
      await this.memberLoads.get(id)
      if (record.isRoom) {
        const group = others()
        if (group.length > 1) return { result, group: group.slice(0, 3).map((m) => contact(room, m.userId)) }
        user = group[0]?.userId || user
      }
    }
    if (!user) return { result }
    const person = contact(room, user)
    add(person.avatar, person.avatarFile)
    add(this.client.getUser(user)?.avatarUrl)
    if (!record.isRoom && others().length === 1 && others()[0].userId === user) {
      add(room.getMxcAvatarUrl())
      add(info.avatar)
    }
    if (
      this.online &&
      room.getMember(user) &&
      /^@[^:]+:(?:[a-z0-9-]+\.)*beeper\.(?:local|com|net|im)$/i.test(user)
    ) {
      if (!this.profiles.has(user))
        this.profiles.set(
          user,
          this.client.getProfileInfo(user, 'avatar_url').catch(() => null),
        )
      add((await this.profiles.get(user))?.avatar_url)
    }
    return { result }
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
  async earlier(id) {
    const room = this.joined(id)
    const cursor = room.getLiveTimeline().getPaginationToken('b')
    if (!this.online || !cursor) throw Error('Unavailable')
    await this.client.scrollback(room, 30)
    if (room.getLiveTimeline().getPaginationToken('b') === cursor) this.exhausted.set(id, cursor)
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
      ...init,
      signal,
      headers: { ...init.headers, Authorization: 'Bearer ' + token },
    })
  }
  media(id, media) {
    this.joined(id)
    return download(media, this.sdk, this.request, this.stopMedia.signal)
  }
  async send(id, text, current, { file, replyId, progress = noop } = {}) {
    const c = this.client
    const safe = () => !this.stopped && this.online && current() && secureRoom(c.getRoom(id))
    const check = async () => {
      if (!safe() || !(await c.getCrypto().isEncryptionEnabledInRoom(id)) || !safe())
        throw Error('Unavailable')
    }
    if ((!text.trim() && !file) || text.length > 4000) throw Error('Unavailable')
    await check()
    let content = { msgtype: 'm.text', body: text }
    if (file) {
      progress('Encrypting attachment…')
      try {
        content = await upload(file, this.sdk, this.request, safe, this.stopMedia.signal, progress)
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
    try {
      const result = await c.sendMessage(id, content)
      if (!result?.event_id) throw Error('Unconfirmed')
      this.sent.add(result.event_id)
      return result.event_id
    } catch (error) {
      if (error?.event?.status === 'not_sent') c.cancelPendingEvent(error.event)
      throw error
    }
  }
  stop() {
    this.stopped = true
    this.stopMedia.abort()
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
