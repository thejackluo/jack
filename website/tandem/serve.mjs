import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
const mime = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  mjs: 'text/javascript',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  woff2: 'font/woff2',
  wasm: 'application/wasm',
  zip: 'application/zip',
  txt: 'text/plain',
}
export async function serve(root, port = 8792, signaling) {
  const allPolicies = await readFile(new URL('_headers', root), 'utf8')
  function policyFor(route) {
    const headers = {}
    const policy = allPolicies.split('/' + route + '/*').at(-1)
    for (const line of policy.trimEnd().split('\n')) {
      if (line.startsWith('/')) break
      const i = line.indexOf(':')
      if (i > 0) headers[line.slice(0, i).trim()] = line.slice(i + 1).trim()
    }
    return headers
  }
  const policies = {
    'tandem-media': policyFor('tandem-media'),
    tandem: policyFor('tandem'),
    'tandem-inbox': policyFor('tandem-inbox'),
  }
  const server = createServer(async (req, res) => {
    try {
      if (req.headers.host !== '127.0.0.1:' + server.address().port) throw Error()
      if (['/tandem-pair', '/tandem-steps', '/tandem-link'].includes(req.url) && signaling) {
        const result = await signaling(
          new Request('http://' + req.headers.host + req.url, {
            method: req.method,
            headers: req.headers,
            body: req,
            duplex: 'half',
          }),
        )
        res.writeHead(result.status, Object.fromEntries(result.headers))
        return res.end(await result.text())
      }
      if (req.url === '/' || req.url === '/tandem') {
        res.writeHead(302, { Location: '/tandem/' })
        return res.end()
      }
      const route =
        req.url === '/tandem-media/redirect.mjs'
          ? 'tandem-media'
          : req.url.startsWith('/tandem-inbox/')
            ? 'tandem-inbox'
            : 'tandem'
      const name =
        route === 'tandem-media'
          ? 'redirect.mjs'
          : route === 'tandem-inbox'
            ? /^\/tandem-inbox\/(index\.html|inbox\.(?:css|mjs)|(?:bridge|history|media|floe|sample|device|offline|actions)\.mjs|sample\.webp|vendor\/(?:client\.mjs|licenses\.txt|pkg\/matrix_sdk_crypto_wasm_bg\.wasm)|)$/.exec(
                req.url,
              )?.[1]
            : req.url === '/tandem/?mode=replies'
              ? 'index.html'
              : req.url === '/tandem/instagram/'
                ? 'instagram/index.html'
                : req.url === '/tandem/check/'
                  ? 'check/index.html'
                  : /^\/tandem\/(instagram\/inbox\.(?:css|mjs)|check\/check\.(?:css|mjs)|[a-z0-9._-]*)$/i.exec(
                      req.url,
                    )?.[1]
      if (name == null || !['GET', 'HEAD'].includes(req.method)) throw Error()
      const file = name || 'index.html',
        type = mime[file.split('.').at(-1)]
      if (!type) throw Error()
      const body = await readFile(new URL(route + '/' + file, root))
      res.writeHead(200, { ...policies[route], 'Content-Type': type })
      res.end(req.method === 'HEAD' ? undefined : body)
    } catch {
      res.writeHead(404)
      res.end('Not found')
    }
  })
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', () => resolve(server))
  })
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const server = await serve(new URL('./public/', import.meta.url))
  console.log(
    'Open http://127.0.0.1:' + server.address().port + '/tandem/ in Chrome or Edge. Press Ctrl+C to stop.',
  )
}
