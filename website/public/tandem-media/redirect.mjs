// One authenticated GET to Beeper. The browser handles the redirect and strips
// Authorization on cross-origin hops. The worker never accepts a destination URL.
// Its separate CSP keeps storage hosts out of the inbox page's connect-src.
// One worker per download. Never forward a signed URL, even on failure.
let blocked = false
self.addEventListener('securitypolicyviolation', (event) => {
  if (event.effectiveDirective === 'connect-src' && event.disposition === 'enforce') blocked = true
})
self.onmessage = async ({ data: { path, token } }) => {
  try {
    if (
      !/^\/(?:client\/v1\/media|media\/v3)\/(?:thumbnail|download)\/(?:[a-z0-9-]+\.)*beeper\.(?:com|local|net|im)\/[\w.~-]+(?:%3D){0,2}(?:\?width=96&height=96&method=crop(?:&allow_redirect=false)?|\?allow_redirect=false|\?com\.beeper\.interactive_download_request=true)?$/i.test(
        path,
      ) ||
      /\/\.{1,2}(?:$|\?)/.test(path)
    )
      return self.postMessage({ failed: true, reason: 'address' })
    const res = await fetch('https://matrix.beeper.com/_matrix' + path, {
      headers: { Authorization: 'Bearer ' + token },
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'follow',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(25000),
    })
    if (!res.ok) return self.postMessage({ failed: true, reason: 'http', status: res.status })
    if (!res.body || new URL(res.url).protocol !== 'https:') throw Error()
    // Stream the bytes back to the existing size limits and Matrix integrity check.
    self.postMessage(
      { body: res.body, type: res.headers.get('Content-Type'), length: res.headers.get('Content-Length') },
      [res.body],
    )
  } catch (error) {
    // A policy violation is dispatched as a task after fetch rejects.
    setTimeout(() => {
      const reason = blocked ? 'policy' : error.name === 'TimeoutError' ? 'timeout' : 'network'
      self.postMessage({ failed: true, reason })
    }, 0)
  }
}
