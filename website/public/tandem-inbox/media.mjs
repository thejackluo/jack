import { openFloe, wireLimit } from './floe.mjs'
// Fetch Matrix content through the fixed homeserver only. Never fetch embedded web URLs.
export const maxBytes = 32 * 1024 * 1024
export const imageType = /^image\/(?:png|jpeg|webp|gif|avif|bmp)$/i
export function mediaPath(uri) {
  const match = /^mxc:\/\/([a-z0-9.-]+(?::\d+)?)[/]([\w.~-]+={0,2})$/i.exec(uri)
  if (!match || !/^[a-z0-9-]+(?:\.[a-z0-9-]+)*(?::\d+)?$/i.test(match[1]) || /^\.+$/.test(match[2]))
    throw Error('Invalid Matrix media')
  return encodeURIComponent(match[1]) + '/' + encodeURIComponent(match[2])
}
// A bridge may return the homeserver's HTTP rendering of an MXC. Recover only the
// media identity. Never follow a supplied URL, filename, token or query string.
export function avatarUri(value) {
  if (typeof value !== 'string' || value.length > 4096) return ''
  let uri = value.trim()
  const wrapped =
    /^https:\/\/(?:matrix|hs)\.beeper\.com\/_matrix\/(?:client\/v1\/media|media\/(?:r0|v3))\/(?:download|thumbnail)\/([^/?#]+)\/([^/?#]+)(?:[?#].*)?$/i.exec(
      uri,
    )
  try {
    if (wrapped) uri = 'mxc://' + decodeURIComponent(wrapped[1]) + '/' + decodeURIComponent(wrapped[2])
    mediaPath(uri)
    return uri
  } catch {
    return ''
  }
}
export function fileType(file) {
  if (file.type && file.type !== 'application/octet-stream') return file.type
  const types = {
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    webp: 'image/webp',
    avif: 'image/avif',
    heic: 'image/heic',
    heif: 'image/heif',
    mp4: 'video/mp4',
    mov: 'video/quicktime',
    webm: 'video/webm',
    mp3: 'audio/mpeg',
    m4a: 'audio/mp4',
  }
  const ext = file.name.split('.').pop().toLowerCase()
  return Object.hasOwn(types, ext) ? types[ext] : 'application/octet-stream'
}
// An explicit, local conversion for networks that reject large photos or newer formats.
export async function jpegCopy(file) {
  const image = await createImageBitmap(file)
  try {
    const scale = Math.min(1, 2048 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88))
    if (!blob?.size || blob.type !== 'image/jpeg') throw Error('Conversion unavailable')
    return new File([blob], file.name.replace(/\.[^.]*$/, '') + '.jpg', { type: blob.type })
  } finally {
    image.close()
  }
}
export async function upload(file, sdk, request, current, signal, progress = () => {}, remember = () => {}) {
  if (!file.size || file.size > maxBytes) throw Error('Choose a nonempty file up to 32 MB.')
  const mime = fileType(file)
  const info = { mimetype: mime, size: file.size }
  if (imageType.test(mime) && typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file)
      info.w = bitmap.width
      info.h = bitmap.height
      bitmap.close()
    } catch {}
  }
  const bytes = new Uint8Array(await file.arrayBuffer())
  if (!current()) throw Error('Cancelled')
  const encrypted = sdk.Attachment.encrypt(bytes)
  let cryptoInfo, body
  try {
    cryptoInfo = JSON.parse(encrypted.mediaEncryptionInfo)
    body = encrypted.encryptedData
  } finally {
    encrypted.free()
  }
  // Avoid SDK browser XHR uploads, which bypass the provider fetch restrictions.
  progress('Uploading encrypted attachment…')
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
  remember({ ...cryptoInfo, url }, body)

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
    info,
    file: { ...cryptoInfo, url },
  }
}
function isFloe(file) {
  return file?.v === 'com.beeper.floe.v1' || file?.v === 'v3'
}
function metadataError(mediaReason) {
  return Object.assign(Error('Invalid encrypted attachment'), { mediaReason, permanent: true })
}
export async function download(media, sdk, request, signal, saved, interactive = false) {
  const path = mediaPath(media.url)
  const max = media.avatar ? 5 * 1024 * 1024 : maxBytes
  if (media.size > max) throw Error('File too large')
  const file = media.file
  if (file) {
    if (isFloe(file)) {
      if (!file.floe_header || !file.floe_key) throw metadataError('Beeper omitted the FLOE header or key')
    } else if (file.v !== 'v2') throw metadataError('Unsupported attachment format')
    else if (!file.hashes?.sha256 || !file.iv || !file.key?.k)
      throw metadataError('Incomplete Matrix file details')
  }
  if (saved && media.file && saved.byteLength <= max) {
    // Recheck the Matrix file hash even for this browser's own uploads.
    try {
      return await decode(new Response(saved), media, max, sdk, signal)
    } catch {}
  }
  const endpoints = interactive
    ? ['/client/v1/media/download/' + path + '?com.beeper.interactive_download_request=true']
    : ['/client/v1/media/download/' + path, '/media/v3/download/' + path + '?allow_redirect=false']
  if (media.avatar && !media.file) {
    const query = path + '?width=96&height=96&method=crop'
    endpoints.unshift('/client/v1/media/thumbnail/' + query)
    endpoints.push('/media/v3/thumbnail/' + query + '&allow_redirect=false')
  }
  let failure
  for (const endpoint of endpoints) {
    try {
      // A slow thumbnail must not prevent the original from loading.
      const timeout = media.avatar
        ? AbortSignal.timeout(endpoint.includes('/thumbnail/') ? 4000 : 9000)
        : null
      const response = await request(endpoint, {
        signal: timeout ? AbortSignal.any([signal, timeout].filter(Boolean)) : signal,
      })
      if (response.status === 429) throw Object.assign(Error('Rate limited'), { limited: true })
      if (response.status === 404 && !media.avatar && endpoint.startsWith('/client/v1/')) {
        const error = await response.json().catch(() => null)
        if (error?.errcode === 'COM.BEEPER.MEDIA_RELOAD_NEEDED')
          throw Object.assign(Error('Reload required'), {
            fromPhone: true,
            mediaReason: 'File expired on WhatsApp',
          })
      }
      if (!response.ok || !response.body)
        throw Object.assign(Error('Media unavailable'), { code: response.status })
      const blob = await decode(response, media, max, sdk, signal)
      if (media.avatar && typeof Image !== 'undefined') {
        // Use the same decoder as the actual avatar. Some browsers reject valid
        // images in createImageBitmap even though they can display them.
        const image = new Image()
        const src = URL.createObjectURL(blob)
        try {
          image.src = src
          await image.decode()
        } catch {
          throw Object.assign(Error('Invalid photo'), { mediaReason: 'Unreadable image' })
        } finally {
          URL.revokeObjectURL(src)
        }
      }
      return blob
    } catch (err) {
      if (
        signal?.aborted ||
        err.limited ||
        err.fromPhone ||
        err.permanent ||
        (!media.avatar && err.name === 'TimeoutError') ||
        err.message === 'File too large'
      )
        throw err
      // A failure of the older endpoint must not hide a useful error from the authenticated endpoint.
      if (!failure || err.mediaReason || (!failure.mediaReason && !failure.code)) failure = err
    }
  }
  if (failure instanceof TypeError && !failure.mediaReason) failure.mediaReason = 'Cannot reach Beeper media'
  throw failure
}
async function decode(response, media, max, sdk, signal) {
  const limit = isFloe(media.file) ? wireLimit(max) : max
  if (Number(response.headers.get('Content-Length')) > limit) {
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
    if (size > limit) {
      await reader.cancel()
      throw Error('File too large')
    }
    chunks.push(value)
  }
  let bytes = new Uint8Array(await new Blob(chunks).arrayBuffer())
  if (isFloe(media.file)) {
    try {
      bytes = await openFloe(media.file, bytes, max, signal)
    } catch {
      signal?.throwIfAborted()
      throw Object.assign(Error('Verification failed'), { mediaReason: 'Could not verify FLOE attachment' })
    }
  } else if (media.file) {
    const file = media.file
    // Some bridges include padding or omit the optional JWK attributes.
    const unpad = (s) => String(s).replace(/=+$/, '')
    const base64 = (s) => unpad(s).replace(/-/g, '+').replace(/_/g, '/')
    const key = {
      ext: true,
      key_ops: ['encrypt', 'decrypt'],
      kty: 'oct',
      alg: 'A256CTR',
      ...file.key,
      k: unpad(file.key.k).replace(/\+/g, '-').replace(/\//g, '_'),
    }
    const details = { key, v: 'v2', iv: base64(file.iv), hashes: { sha256: base64(file.hashes.sha256) } }
    let packet
    try {
      packet = new sdk.EncryptedAttachment(bytes, JSON.stringify(details))
      bytes = sdk.Attachment.decrypt(packet)
    } catch {
      throw Object.assign(Error('Verification failed'), { mediaReason: 'Could not verify encrypted media' })
    } finally {
      packet?.free()
    }
  }
  if (!bytes.length)
    throw Object.assign(Error('Empty file'), { mediaReason: 'Beeper returned an empty file' })
  let mime = (media.mime || response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
  if (!imageType.test(mime)) {
    const prefix = Array.from(bytes.subarray(0, 12), (n) => String.fromCharCode(n)).join('')
    if (prefix.startsWith('GIF8')) mime = 'image/gif'
    if (prefix.startsWith('\x89PNG')) mime = 'image/png'
    if (prefix.startsWith('\xff\xd8\xff')) mime = 'image/jpeg'
    if (prefix.startsWith('RIFF') && prefix.endsWith('WEBP')) mime = 'image/webp'
  }
  const type =
    imageType.test(mime) || /^(audio|video)\/[\w.+-]+$/i.test(mime) ? mime : 'application/octet-stream'
  return new Blob([bytes], { type })
}
