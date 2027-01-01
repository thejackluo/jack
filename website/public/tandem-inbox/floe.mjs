// Receive-only MSC4571, the 4 KiB FLOE profile used by Beeper direct media.
// https://github.com/matrix-org/matrix-spec-proposals/pull/4571
// The header is in the event, never prepended to the downloaded ciphertext.
const params = Uint8Array.of(0, 0, 0, 0, 16, 0, 0, 0, 0, 32)
const segment = 4096,
  overhead = 32
const hmac = { name: 'HMAC', hash: 'SHA-384' }
const text = new TextEncoder()
function requireValid(value) {
  if (!value) throw Error('Invalid FLOE attachment')
}
function field(encoded, length) {
  requireValid(typeof encoded === 'string' && encoded.length <= 4 * Math.ceil(length / 3))
  const value = Uint8Array.from(atob(encoded.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
  requireValid(value.length === length)
  return value
}
// Use Web Crypto's MAC verification for a fixed-length, timing-safe comparison.
async function matches(a, b) {
  const check = await crypto.subtle.generateKey(hmac, false, ['sign', 'verify'])
  const tag = await crypto.subtle.sign('HMAC', check, a)
  return crypto.subtle.verify('HMAC', check, tag, b)
}
export const wireLimit = (max) => max + Math.ceil(max / (segment - overhead)) * overhead
export async function openFloe(file, body, max, signal) {
  const header = field(file.floe_header, 74)
  const key = field(file.floe_key, 32)
  requireValid(params.every((v, i) => header[i] === v))
  requireValid(body.length >= overhead && body.length <= wireLimit(max))
  // RFC 5869 Expand only, without Extract. All outputs fit in one SHA-384 block.
  const expand = async (secret, label, size) => {
    const h = await crypto.subtle.importKey('raw', secret, hmac, false, ['sign'])
    const info = Uint8Array.of(...header.subarray(0, 42), ...text.encode(label), 1)
    return new Uint8Array(await crypto.subtle.sign('HMAC', h, info), 0, size)
  }
  requireValid(await matches(await expand(key, 'HEADER_TAG:', 32), header.subarray(42)))
  if (file.hashes?.sha256 !== undefined) {
    requireValid(await matches(field(file.hashes.sha256, 32), await crypto.subtle.digest('SHA-256', body)))
  }
  const count = Math.ceil(body.length / segment)
  const length = body.length - overhead * count
  // The key rotation interval is 2^20 segments, well above the 32 MiB download cap.
  requireValid(count <= 2 ** 20 && length >= 0 && length <= max)
  const base = await expand(key, 'MESSAGE_KEY:', 48)
  const dek = await expand(base, 'DEK:' + '\0'.repeat(8), 32)
  const aes = await crypto.subtle.importKey('raw', dek, 'AES-GCM', false, ['decrypt'])
  const result = new Uint8Array(length)
  async function part(i) {
    const offset = i * segment
    const chunk = body.subarray(offset, offset + segment)
    const last = i === count - 1
    requireValid(chunk.length >= overhead)
    requireValid(
      new DataView(chunk.buffer, chunk.byteOffset, 4).getUint32(0) === (last ? chunk.length : 0xffffffff),
    )
    const aad = new Uint8Array(9)
    new DataView(aad.buffer).setBigUint64(0, BigInt(i))
    aad[8] = Number(last)
    const clear = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: chunk.subarray(4, 16),
        additionalData: aad,
        tagLength: 128,
      },
      aes,
      chunk.subarray(16),
    )
    result.set(new Uint8Array(clear), i * (segment - overhead))
  }
  // Limit outstanding browser operations. No bytes are exposed until every tag passes.
  for (let i = 0; i < count; i += 16) {
    signal?.throwIfAborted()
    await Promise.all(Array.from({ length: Math.min(count - i, 16) }, (_, n) => part(i + n)))
  }
  signal?.throwIfAborted()
  return result
}
