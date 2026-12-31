// An optional chat hint is carried inside the encrypted draft. No URL or
// message text supplied by a peer can choose a different link destination.
export function recipient(value) {
  if (typeof value !== 'string') return null
  const name = value.trim().replace(/^@/, '')
  if (!value.trim()) return ''
  return /^[a-zA-Z0-9_][a-zA-Z0-9_.]{0,29}$/.test(name) && !name.includes('..') && !name.endsWith('.')
    ? name
    : null
}
export function phoneLink(name) {
  const handle = recipient(name)
  return handle ? 'https://ig.me/m/' + handle : 'https://www.instagram.com/direct/inbox/'
}
export function isInstagramLink(url) {
  const host = url.hostname.toLowerCase().replace(/\.$/, '')
  return ['instagram.com', 'ig.me', 'instagr.am'].some(
    (domain) => host === domain || host.endsWith('.' + domain),
  )
}
