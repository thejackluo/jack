// One authenticated GET to Beeper. The browser handles the redirect and strips
// Authorization on cross-origin hops. The worker never accepts a destination URL.
// Its separate CSP keeps storage hosts out of the inbox page's connect-src.
self.onmessage = async ({ data: { path, token } }) => {
  try {
    if (
      !/^\/(?:client\/v1\/media|media\/v3)\/(?:thumbnail|download)\/(?:[a-z0-9-]+\.)*beeper\.(?:com|local|net|im)\/[\w.~-]+(?:%3D){0,2}(?:\?width=96&height=96&method=crop(?:&allow_redirect=false)?|\?allow_redirect=false)?$/i.test(
        path,
      ) ||
      /\/\.{1,2}(?:$|\?)/.test(path)
    )
      throw Error()
    const res = await fetch('https://matrix.beeper.com/_matrix' + path, {
      headers: { Authorization: 'Bearer ' + token },
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'follow',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.timeout(25000),
    })
    if (!res.ok || !res.body || new URL(res.url).protocol !== 'https:') throw Error()
    // Stream the bytes back to the existing size limits and Matrix integrity check.
    self.postMessage(
      { body: res.body, type: res.headers.get('Content-Type'), length: res.headers.get('Content-Length') },
      [res.body],
    )
  } catch {
    self.postMessage({ failed: true })
  }
}
