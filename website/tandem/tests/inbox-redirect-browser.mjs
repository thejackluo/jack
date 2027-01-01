// Exercise a real HTTPS redirect and both CSPs. Chrome talks only to loopback.
// Playwright's route.fulfill cannot stand in for the browser's redirect handling.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash, X509Certificate } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:https'
import { createServer as createFixture } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { serve } from '../serve.mjs'

const domain = 's3.us-west-1.wasabisys.com'
const provider = 'matrix.beeper.com'
const denied = 'other.example.org'
const pixel = Buffer.from('R0lGODlhAQABAPAAAAAA/wAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==', 'base64')
const dir = mkdtempSync(join(tmpdir(), 'tandem-fixture-'))
let tls
try {
  execFileSync(
    'openssl',
    [
      'req',
      '-x509',
      '-newkey',
      'rsa:2048',
      '-nodes',
      '-days',
      '1',
      '-subj',
      '/CN=localhost',
      '-keyout',
      join(dir, 'key'),
      '-out',
      join(dir, 'cert'),
    ],
    { stdio: 'ignore' },
  )
  tls = { key: readFileSync(join(dir, 'key')), cert: readFileSync(join(dir, 'cert')) }
} finally {
  rmSync(dir, { recursive: true, force: true })
}
const pin = createHash('sha256')
  .update(new X509Certificate(tls.cert).publicKey.export({ type: 'spki', format: 'der' }))
  .digest('base64')
const requests = []
const fixture = createServer(tls, (req, res) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Authorization',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
  }
  if (req.method === 'OPTIONS') return res.writeHead(204, headers).end()
  const { host, authorization, cookie, referer } = req.headers
  requests.push({ host, authorization, cookie, referer })
  if (host === provider) {
    const id = req.url.split('?')[0].split('/').pop()
    const to = id === 'blocked' ? denied : domain
    return res.writeHead(307, { ...headers, Location: 'https://' + to + '/' + id + '?fixture=private' }).end()
  }
  if (req.url.startsWith('/missing')) return res.writeHead(404, headers).end()
  res.writeHead(200, { ...headers, 'Content-Type': 'image/gif' }).end(pixel)
})
// Terminate all CONNECTs locally. Nothing is ever forwarded to the Internet.
const local = createFixture()
local.on('connect', (req, socket) => {
  if (![provider, domain, denied].includes(req.url.split(':')[0])) return socket.destroy()
  socket.write('HTTP/1.1 200 Connection Established\r\n\r\n')
  fixture.emit('connection', socket)
})
await new Promise((resolve) => local.listen(0, '127.0.0.1', resolve))
const server = await serve(new URL('../../public/', import.meta.url), 0)
let browser
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: [
      '--proxy-server=http://127.0.0.1:' + local.address().port,
      '--ignore-certificate-errors-spki-list=' + pin,
    ],
  })
  const page = await browser.newPage()
  const response = await page.goto('http://127.0.0.1:' + server.address().port + '/tandem-inbox/')
  assert.ok(!response.headers()['content-security-policy'].includes(domain))
  const result = await page.evaluate(async () => {
    const { Inbox } = await import('./bridge.mjs')
    const { download } = await import('./media.mjs')
    const inbox = new Inbox({ getAccessToken: () => 'fixture-only' })
    const blob = await download(
      { url: 'mxc://beeper.com/person', avatar: true },
      null,
      inbox.request,
      inbox.stopMedia.signal,
    )
    const img = new Image()
    img.src = URL.createObjectURL(blob)
    await img.decode()
    URL.revokeObjectURL(img.src)
    const failure = (id) =>
      inbox
        .request('/client/v1/media/download/beeper.com/' + id, {
          signal: AbortSignal.timeout(6000),
        })
        .then(
          () => 'unexpected success',
          (err) => err.mediaReason,
        )
    return [img.naturalWidth, await failure('blocked'), await failure('missing')]
  })
  assert.deepEqual(result, [1, 'Tandem blocked the media host', 'Media download HTTP 404'])
  assert.equal(requests.filter((r) => r.host === domain).length, 2)
  for (const { host, authorization, cookie, referer } of requests) {
    assert.ok(host === provider || host === domain)
    assert.equal(authorization, host === provider ? 'Bearer fixture-only' : undefined)
    assert.equal(cookie, undefined)
    assert.equal(referer, undefined)
  }
  console.log('PASS profile redirects, image decoding, credential isolation and rejection of other hosts')
} finally {
  await browser?.close()
  server.close()
  local.close()
}
