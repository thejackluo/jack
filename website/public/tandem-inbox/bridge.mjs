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
export function instagramRoom(room) {
  if (!room || room.getMyMembership() !== 'join') return false
  for (const key of ['m.bridge', 'uk.half-shot.bridge', 'com.beeper.bridge']) {
    for (const event of room.currentState.getStateEvents(key) || []) {
      const data = event.getContent()
      if (event.isRedacted() || !data) continue
      // Only bridge metadata can select a network. Chat names and messages are untrusted.
      const id = data.network?.id || data.protocol?.id || data.protocol?.displayname
      if (!isInstagram(id)) continue
      const sender = event.getSender()
      if (!/^@[^:]+:(?:[a-z0-9-]+\.)*beeper\.(?:local|com|net|im)$/i.test(sender)) continue
      if (data.bridgebot && data.bridgebot !== sender) continue
      return true
    }
  }
  return false
}
export function secureRoom(room) {
  return (
    instagramRoom(room) &&
    room.currentState.getStateEvents('m.room.encryption', '')?.getContent()?.algorithm ===
      'm.megolm.v1.aes-sha2'
  )
}
function eventText(ev, room, me) {
  const type = ev.getType()
  if (type !== 'm.room.message' && type !== 'm.room.encrypted' && type !== 'm.sticker') return null
  const c = ev.getContent()
  const hidden = ev.isRedacted()
  const locked =
    !hidden && (type === 'm.room.encrypted' || ev.isDecryptionFailure() || c.msgtype === 'm.bad.encrypted')
  if (!hidden && !locked && c['m.relates_to']?.rel_type === 'm.replace') return null
  const kinds = {
    'm.image': 'Photo',
    'm.video': 'Video',
    'm.file': 'File',
    'm.audio': 'Audio',
    'm.location': 'Location',
  }
  const plain = ['m.text', 'm.notice', 'm.emote'].includes(c.msgtype) && typeof c.body === 'string'
  const text = hidden
    ? 'Message removed'
    : locked
      ? 'Locked message'
      : type === 'm.sticker'
        ? 'Sticker'
        : plain
          ? c.body
          : Object.hasOwn(kinds, c.msgtype)
            ? kinds[c.msgtype]
            : 'Unsupported message'
  return {
    text,
    locked,
    mine: ev.getSender() === me,
    ts: ev.getTs(),
    sender: room.getMember(ev.getSender())?.name || 'Contact',
    status: ev.status === 'not_sent' ? 'Failed' : ev.status && ev.status !== 'sent' ? 'Pending' : '',
  }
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
export async function signIn(sdk, user, password) {
  const auth = makeClient(sdk)
  const result = await auth.loginRequest({
    type: 'm.login.password',
    identifier: { type: 'm.id.user', user },
    password,
    initial_device_display_name: 'Tandem web (temporary)',
  })
  if (!result.access_token || !result.device_id || !result.user_id) throw Error('Incomplete sign-in')
  return new Inbox(
    makeClient(sdk, { accessToken: result.access_token, userId: result.user_id, deviceId: result.device_id }),
    sdk.VerificationPhase,
  )
}
export class Inbox {
  constructor(client, phase) {
    this.client = client
    this.phase = phase
    this.online = false
    this.stopped = false
  }
  async start(status, change) {
    const c = this.client
    await c.initRustCrypto({ useIndexedDB: false })
    if (this.stopped) {
      c.stopClient()
      return
    }
    c.on('sync', (state, data, extra) => {
      if (this.stopped) return
      this.online = ['PREPARED', 'SYNCING'].includes(state)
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
      'Room.localEchoUpdated',
      'Room.myMembership',
      'Event.decrypted',
      'RoomState.events',
    ])
      c.on(event, change)
    await c.startClient({ initialSyncLimit: 32, disablePresence: true, pollTimeout: 20000 })
  }
  rooms() {
    const me = this.client.getUserId()
    return this.client
      .getRooms()
      .filter(instagramRoom)
      .map((room) => {
        const events = room.getLiveTimeline().getEvents()
        let last = null
        for (let i = events.length - 1; i >= 0 && !last; i--) last = eventText(events[i], room, me)
        const id = room.roomId
        return {
          id,
          name: room.name || 'Instagram conversation',
          last,
          secure: secureRoom(room),
          more: !!room.getLiveTimeline().getPaginationToken('b'),
          unread: room.getUnreadNotificationCount() > 0,
        }
      })
  }
  history(id) {
    const room = this.client.getRoom(id)
    if (!instagramRoom(room)) return []
    return room
      .getLiveTimeline()
      .getEvents()
      .map((e) => eventText(e, room, this.client.getUserId()))
      .filter(Boolean)
  }
  async earlier(id) {
    const room = this.client.getRoom(id)
    if (!this.online || !instagramRoom(room)) throw Error('Unavailable')
    await this.client.scrollback(room, 32)
  }
  async send(id, text, current) {
    const c = this.client
    if (
      !text.trim() ||
      text.length > 4000 ||
      !this.online ||
      !secureRoom(c.getRoom(id)) ||
      !(await c.getCrypto().isEncryptionEnabledInRoom(id)) ||
      this.stopped ||
      !this.online ||
      !current() ||
      !secureRoom(c.getRoom(id))
    )
      throw Error('Unavailable')
    try {
      const result = await c.sendTextMessage(id, text)
      if (!result?.event_id) throw Error('Unconfirmed')
    } catch (error) {
      // Clear the failed local echo. The UI keeps the draft for manual review.
      if (error?.event?.status === 'not_sent') c.cancelPendingEvent(error.event)
      throw error
    }
  }
  async close() {
    if (this.stopped) return
    this.stopped = true
    this.online = false
    try {
      await this.client.logout(true)
    } finally {
      this.client.removeAllListeners()
      this.client.stopClient()
    }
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
