// Only build top-level Instagram URLs. Discard link tracking, fragments,
// login redirects and everything outside the small set of supported paths.
const origin = 'https://www.instagram.com'
export const inbox = origin + '/direct/inbox/'
const reserved = new Set([
  'about',
  'accounts',
  'api',
  'challenge',
  'create',
  'developer',
  'direct',
  'directory',
  'emails',
  'explore',
  'graphql',
  'help',
  'legal',
  'oauth',
  'p',
  'privacy',
  'push',
  'reel',
  'reels',
  'stories',
  'tv',
  'web',
])

export function instagramDestination(input) {
  if (typeof input !== 'string' || input.length > 2048) return
  const value = input.trim()
  if (!value || /[\s\\\x00-\x1f\x7f]/.test(value)) return
  let name
  if (value.startsWith('@')) name = value.slice(1)
  else {
    const link = /^https:\/\/(?:www\.)?instagram\.com\/([^?#]+)(?:[?#].*)?$/i.exec(value)
    if (!link) return
    const thread = /^direct\/t\/([0-9]{1,48})\/?$/.exec(link[1])
    if (thread) return { type: 'thread', url: origin + '/direct/t/' + thread[1] + '/' }
    if (/^direct\/inbox\/?$/.test(link[1])) return { type: 'inbox', url: inbox }
    name = link[1].replace(/\/$/, '')
  }
  if (
    !/^[a-zA-Z0-9_][a-zA-Z0-9_.]{0,29}$/.test(name) ||
    name.endsWith('.') ||
    name.includes('..') ||
    reserved.has(name.toLowerCase())
  )
    return
  return { type: 'profile', name, url: origin + '/' + name + '/' }
}

// Browser preference may still open a tab. Never retain a handle to the new
// browsing context or put Tandem data in its window name or URL.
export function openSideWindow(destination) {
  const match = instagramDestination(destination)
  if (!match) return
  const width = Math.min(520, screen.availWidth)
  const height = Math.min(930, Math.max(420, screen.availHeight - 86))
  const left = (screen.availLeft || 0) + Math.max(0, screen.availWidth - width - 20)
  const top = (screen.availTop || 0) + Math.max(0, Math.floor((screen.availHeight - height - 66) / 2))
  window.open(
    match.url,
    '_blank',
    'popup,noopener,noreferrer,scrollbars=yes,resizable=yes,width=' +
      width +
      ',height=' +
      height +
      ',left=' +
      left +
      ',top=' +
      top,
  )
}
