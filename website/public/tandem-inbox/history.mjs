// Plain records for the inbox and other consumers. Never expose live SDK objects.
const string = (value) => (typeof value === 'string' ? value : '')
const kinds = {
  'm.image': 'Photo',
  'm.video': 'Video',
  'm.file': 'File',
  'm.audio': 'Audio',
  'm.location': 'Location',
  'm.sticker': 'Sticker',
}
// Both room state and membership can carry an encrypted avatar independently of messages.
export function avatarInfo(data) {
  const avatarFile =
    data?.['org.matrix.msc3414.file'] || data?.avatar_file || data?.['com.beeper.avatar_file'] || data?.file
  const avatar = string(avatarFile?.url) || string(data?.avatar_url) || string(data?.url)
  return { avatar, avatarFile }
}
export function contact(room, id) {
  const member = room.getMember(id)
  const data = member?.events?.member?.getContent?.()
  const { avatar, avatarFile } = avatarInfo(data)
  return {
    id,
    name: member?.name || id?.split(':')[0]?.replace(/^@/, '') || 'Contact',
    avatar: avatar || member?.getMxcAvatarUrl?.() || member?.user?.avatarUrl || '',
    avatarFile,
  }
}
export function webLink(value) {
  try {
    const u = new URL(value)
    if (/^https?:$/.test(u.protocol) && !u.username && !u.password) return u
  } catch {}
}
export const linkPattern = /https?:\/\/[^\s<>"\u0000-\u001f]+/gi
export function preview(content, text) {
  const cards =
    content['m.url_previews'] ||
    content['com.beeper.linkpreviews'] ||
    content['org.matrix.msc4095.link_previews'] ||
    content['m.link_previews']
  const card = Array.isArray(cards) ? cards[0] : null
  const first = text.match(linkPattern)?.[0]?.replace(/[.,!?;)]+$/, '')
  const url = webLink(first || card?.['matrix:matched_url'] || card?.['matched_url'] || card?.['og:url'])
  if (!url) return
  const image =
    card?.['beeper:image:encryption'] ||
    card?.['com.beeper.image.encryption'] ||
    card?.['matrix:image:encryption']
  const src = string(image?.url || card?.['og:image'])
  return {
    href: url.href,
    host: url.hostname,
    title: string(card?.['og:title']).slice(0, 200) || decodePath(url),
    description: string(card?.['og:description']).slice(0, 280),
    media: src.startsWith('mxc://')
      ? { url: src, file: image, mime: string(card?.['og:image:type']), kind: 'Photo', name: 'Link preview' }
      : null,
  }
}
function decodePath(url) {
  if (/(^|\.)instagram\.com$/i.test(url.hostname))
    return /^\/reel(s)?\//.test(url.pathname) ? 'Instagram reel' : 'Instagram post'
  try {
    return decodeURIComponent(url.pathname.slice(1)) || url.hostname
  } catch {
    return url.hostname
  }
}
function attachmentInfo(c, kind) {
  if (!c || c['com.beeper.view_limited']) return null
  kind = kind || (Object.hasOwn(kinds, c.msgtype) ? kinds[c.msgtype] : null)
  if (!kind || kind === 'Location' || !(c.file || c.url)) return null
  const thumb = c.info?.thumbnail_file
  const thumbUrl = string(thumb?.url || c.info?.thumbnail_url)
  return {
    kind,
    url: string(c.file?.url || c.url),
    file: c.file,
    mime: string(c.info?.mimetype),
    name: string(c.filename) || string(c.body) || kind,
    size: Number(c.info?.size) || 0,
    thumbnail: thumbUrl.startsWith('mxc://')
      ? {
          url: thumbUrl,
          file: thumb,
          mime: string(c.info?.thumbnail_info?.mimetype),
          kind: 'Photo',
          name: 'Thumbnail',
        }
      : null,
  }
}
export function message(ev, room, me) {
  const type = ev.getType()
  if (!['m.room.message', 'm.room.encrypted', 'm.sticker'].includes(type)) return null
  const c = ev.getContent() || {}
  const hidden = ev.isRedacted()
  const locked =
    !hidden && (type === 'm.room.encrypted' || ev.isDecryptionFailure() || c.msgtype === 'm.bad.encrypted')
  const relation = c['m.relates_to']
  if (!hidden && !locked && relation?.rel_type === 'm.replace') return null
  const replyId = !hidden && !locked ? string(relation?.['m.in_reply_to']?.event_id) : ''
  const kind = type === 'm.sticker' ? 'Sticker' : Object.hasOwn(kinds, c.msgtype) ? kinds[c.msgtype] : null
  const body = string(c.body)
  const plain = ['m.text', 'm.notice', 'm.emote'].includes(c.msgtype)

  let text = hidden
    ? 'Message removed'
    : locked
      ? 'Locked message'
      : plain
        ? body
        : kind
          ? c.filename && body && body !== c.filename
            ? body
            : kind
          : 'Unsupported message'
  let fallback = ''
  if (replyId && text.startsWith('> ')) {
    const match = /^((?:>[^\n]*\n)+)\n/.exec(text)
    if (match) {
      fallback = match[1].replace(/^> ?/gm, '').trim()
      text = text.slice(match[0].length)
    }
  }
  const person = contact(room, ev.getSender())
  const profile = !hidden && !locked && c['com.beeper.per_message_profile']
  if (profile) {
    person.name = string(profile.displayname) || person.name
    const override = avatarInfo(profile)
    if (override.avatar) Object.assign(person, override)
  }
  const restricted = !!c['com.beeper.view_limited']
  if (restricted && !hidden && !locked) text = 'Limited-view media · Open in the original app'

  const readable = !restricted && !hidden && !locked
  const media = readable ? attachmentInfo(c, kind) : null
  const gallery =
    readable && Array.isArray(c.items)
      ? c.items
          .slice(0, 30)
          .map((item) => attachmentInfo(item))
          .filter(Boolean)
      : []
  if (gallery.length) text = body || 'Gallery'
  return {
    id: ev.getId(),
    canCopy: readable && !gallery.length && (c.msgtype === 'm.text' || !!media?.file?.url),
    retryOf: readable ? string(c['com.beeper.message_send_retry']?.original_event_id) : '',
    senderId: person.id,
    sender: person.name,
    perMessage: !!avatarInfo(profile).avatar,
    avatar: person.avatar,
    avatarFile: person.avatarFile,
    mine: person.id === me,
    ts: ev.getTs(),
    text,
    locked,
    hidden,
    replyId,
    fallback,
    media,
    gallery,
    card: !restricted && !hidden && !locked ? preview(c, text) : null,
    reactions: [],
    replies: [],
    status: ev.status === 'not_sent' ? 'Failed' : ev.status && ev.status !== 'sent' ? 'Pending' : '',
  }
}
export function timeline(room, me) {
  const rows = [],
    index = new Map(),
    annotations = []
  for (const event of room.getLiveTimeline().getEvents()) {
    if (event.getType() === 'm.reaction' && event.status !== 'not_sent' && !event.isRedacted()) {
      annotations.push(event)
      continue
    }
    const row = message(event, room, me)
    if (!row || index.has(row.id)) continue
    rows.push(row)
    index.set(row.id, row)
  }
  for (const row of rows) index.get(row.replyId)?.replies.push(row.id)
  for (const ev of annotations) {
    const rel = ev.getContent()?.['m.relates_to']
    const parent = index.get(rel?.event_id)
    const key = string(rel?.key)
    if (
      !parent ||
      parent.hidden ||
      parent.locked ||
      rel.rel_type !== 'm.annotation' ||
      !key ||
      key.length > 64
    )
      continue
    let group = parent.reactions.find((g) => g.key === key)
    if (!group) {
      group = { key, people: [] }
      parent.reactions.push(group)
    }
    if (ev.getSender() === me) group.ownId = ev.getId()
    if (!group.people.some((p) => p.id === ev.getSender())) group.people.push(contact(room, ev.getSender()))
  }
  return rows
}
