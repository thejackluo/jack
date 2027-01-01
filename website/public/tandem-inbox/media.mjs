// Fetch Matrix content through the fixed homeserver only. Never fetch embedded web URLs.
export const maxBytes = 32 * 1024 * 1024
export const imageType = /^image\/(?:png|jpeg|webp|gif|avif|bmp)$/i
export function mediaPath(uri) {
  const match = /^mxc:\/\/([a-z0-9.-]+(?::\d+)?)[/]([\w-]+)$/i.exec(uri)
  if (!match || match[1] === '.' || match[1] === '..') throw Error('Invalid Matrix media')
  return encodeURIComponent(match[1]) + '/' + match[2]
}
export async function upload(file, sdk, request, current, signal) {
  if (!file.size || file.size > maxBytes) throw Error('Choose a nonempty file up to 32 MB.')
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (!current()) throw Error('Cancelled')
  const encrypted = sdk.Attachment.encrypt(bytes)
  let info, body
  try {
    info = JSON.parse(encrypted.mediaEncryptionInfo)
    body = encrypted.encryptedData
  } finally {
    encrypted.free()
  }
  // Avoid SDK browser XHR uploads, which bypass the provider fetch restrictions.
  const response = await request('/media/v3/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body,
    signal,
  })
  if (!response.ok)
    throw Object.assign(Error('Upload failed'), {
      userMessage:
        response.status === 413
          ? 'This file exceeds Beeper’s upload limit. Choose a smaller file.'
          : 'Upload failed. Your attachment is still in the draft.',
    })
  const url = (await response.json()).content_uri
  mediaPath(url)
  const mime = file.type || 'application/octet-stream'
  const msgtype = imageType.test(mime)
    ? 'm.image'
    : mime.startsWith('audio/')
      ? 'm.audio'
      : mime.startsWith('video/')
        ? 'm.video'
        : 'm.file'
  return {
    msgtype,
    body: file.name,
    filename: file.name,
    info: { mimetype: mime, size: file.size },
    file: { ...info, url },
  }
}
export async function download(media, sdk, request, signal) {
  const path = mediaPath(media.url)
  const max = media.avatar ? 5 * 1024 * 1024 : maxBytes
  if (media.size > max) throw Error('File too large')
  let response = await request('/client/v1/media/download/' + path, { signal })
  if ([404, 405, 501].includes(response.status))
    response = await request('/media/v3/download/' + path, { signal })
  if (!response.ok || !response.body) throw Error('Download failed')
  if (Number(response.headers.get('Content-Length')) > max) {
    await response.body.cancel()
    throw Error('File too large')
  }
  const reader = response.body.getReader(),
    chunks = []
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > max) {
      await reader.cancel()
      throw Error('File too large')
    }
    chunks.push(value)
  }
  let bytes = new Uint8Array(await new Blob(chunks).arrayBuffer())
  if (media.file) {
    if (media.file.v !== 'v2' || !media.file.hashes?.sha256) throw Error('Invalid encrypted file')
    const packet = new sdk.EncryptedAttachment(bytes, JSON.stringify(media.file))
    try {
      bytes = sdk.Attachment.decrypt(packet)
    } finally {
      packet.free()
    }
  }
  const mime = (media.mime || response.headers.get('content-type') || '').split(';')[0]
  const type =
    imageType.test(mime) || /^(audio|video)\/[\w.+-]+$/i.test(mime) ? mime : 'application/octet-stream'
  return new Blob([bytes], { type })
}
