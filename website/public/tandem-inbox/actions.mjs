// The SDK sends annotations as visible Matrix metadata, even in an encrypted room.
// Only the exact palette and a single target are allowed past the send boundary.
export const palette =
  '❤️ 😂 😮 😢 😡 👍 🙌 🔥 😍 🤣 👏 🥹 🫶 🙏 😭 🥰 💯 👀 🤔 🤯 🫡 😅 😆 🤩 🤗 😘 😎 👎 ✅ 🎉 💀 💔 💙 💜 💚 🧡 🩷 🤍 🥲 💪 🥳 🤝 🤞 ✨ 😬 🙃 😴 🫠'.split(
    ' ',
  )
export function annotation(body) {
  try {
    const data = JSON.parse(body),
      rel = data['m.relates_to']
    return (
      Object.keys(data).length === 1 &&
      Object.keys(rel).length === 3 &&
      rel.rel_type === 'm.annotation' &&
      typeof rel.event_id === 'string' &&
      /^\$\S+$/.test(rel.event_id) &&
      palette.includes(rel.key)
    )
  } catch {
    return false
  }
}
export function localReason(error) {
  const code = error?.errcode,
    status = error?.httpStatus
  if (code === 'M_LIMIT_EXCEEDED' || status === 429)
    return 'Beeper is rate limiting sends. Wait before retrying.'
  if (code === 'M_FORBIDDEN' || status === 403) return 'Beeper denied this action. Check chat permissions.'
  if (code === 'M_TOO_LARGE' || status === 413)
    return 'Message too large. Shorten it or choose a smaller file.'
  if (code === 'M_UNKNOWN_TOKEN' || status === 401) return 'Session expired. Reconnect Beeper.'
  if (code === 'M_NOT_FOUND' || status === 404) return 'Beeper could not find this chat or message.'
  if (status >= 500) return 'Beeper is temporarily unavailable.'
  if (status) return 'Beeper rejected the request (HTTP ' + status + ').'
  if (/encrypt|megolm|olm|crypto|key share|device|keys/i.test(error?.name + ' ' + error?.message))
    return 'Encryption failed. Check Verify device in the inbox.'
  if (/connection|fetch|network|timeout|abort/i.test(error?.name + ' ' + error?.message))
    return 'Connection lost. Beeper did not confirm the send.'
  return 'Send unconfirmed. Retry uses the same message ID.'
}
export function bridgeReason(c, network) {
  const reasons = {
    'com.beeper.unsupported_event': 'Unsupported on this network',
    'com.beeper.undecryptable_event': 'Bridge could not decrypt',
    'm.event_too_old': 'The message expired before it could be sent.',
    'm.foreign_network_error': network + ' did not accept the message. Check the connection in Beeper.',
    'm.no_permission': 'You cannot send to this chat. Check permissions in ' + network + '.',
    'm.bridge_unavailable': 'The ' + network + ' bridge is unavailable. Reconnect it in Beeper.',
    'm.event_not_handled': 'Beeper could not forward this message to ' + network + '.',
  }
  // The bridge's message is intended for display. Internal errors may contain private detail.
  const detail =
    typeof c.message === 'string'
      ? c.message
          .replace(/[\u0000-\u001F]/g, ' ')
          .trim()
          .slice(0, 200)
      : ''
  const summary = Object.hasOwn(reasons, c.reason) ? reasons[c.reason] : 'Delivery failed on ' + network
  return detail ? summary + ' · ' + detail : summary
}
export function retryDelay(event, attempts, err) {
  if (attempts > 2 || event.getWireType() !== 'm.room.encrypted') return -1
  const status = err?.httpStatus
  if (err?.errcode === 'M_LIMIT_EXCEEDED' || status === 429) {
    let wait = 2500
    try {
      wait = err.getRetryAfterMs?.() ?? err.data?.retry_after_ms ?? 2500
    } catch {
      return -1
    }
    return wait >= 0 && wait <= 8000 ? Math.max(wait, 500) : -1
  }
  return status === 408 || status >= 500 || err?.name === 'ConnectionError' || err?.name === 'TimeoutError'
    ? attempts === 1
      ? 850
      : 2400
    : -1
}
export function copyPayload(event, retry = false) {
  const c = event.getContent()
  if (
    event.getType() !== 'm.room.message' ||
    event.isRedacted() ||
    event.isDecryptionFailure() ||
    c['com.beeper.view_limited'] ||
    c.items ||
    c['m.relates_to']?.rel_type === 'm.replace'
  )
    throw Error('Unavailable')
  const { msgtype, body, filename, info, file } = c
  if (
    typeof body !== 'string' ||
    (msgtype !== 'm.text' &&
      (!['m.image', 'm.video', 'm.audio', 'm.file'].includes(msgtype) ||
        file?.v !== 'v2' ||
        !file.url?.startsWith('mxc://')))
  )
    throw Error('Unavailable')
  const payload = msgtype === 'm.text' ? { msgtype, body } : { msgtype, body, filename, info, file }
  const reply = c['m.relates_to']?.['m.in_reply_to']?.event_id
  if (reply?.startsWith('$')) payload['m.relates_to'] = { 'm.in_reply_to': { event_id: reply } }
  if (retry) {
    const prior = c['com.beeper.message_send_retry']
    payload['com.beeper.message_send_retry'] = {
      original_event_id: prior?.original_event_id || event.getId(),
      retry_count: (Number(prior?.retry_count) || 0) + 1,
    }
  }
  return payload
}
