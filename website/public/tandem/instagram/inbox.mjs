import { inbox, instagramDestination, openSideWindow } from '../instagram.mjs'
const $ = (id) => document.getElementById(id)
const field = $('destination')
const fallback =
  'If the window didn’t open, use the regular link. On Windows, press Win + → to move it to the right.'
function showWindow(url, notice) {
  // With noopener, a successful open can also return null. Always leave a native link.
  try {
    openSideWindow(url)
  } finally {
    $(notice).textContent = fallback
  }
}
function refresh() {
  const raw = field.value.trim()
  const dest = instagramDestination(/^[a-zA-Z0-9._]+$/.test(raw) ? '@' + raw : raw)
  $('go').removeAttribute('href')
  $('target').hidden = !dest
  $('feedback').textContent = ''
  if (!dest) {
    if (raw)
      $('feedback').textContent =
        'Use @username, a profile link or a link copied from an instagram.com/direct/t/ chat.'
    return
  }
  $('go').href = dest.url
  $('go').textContent =
    dest.type === 'profile' ? 'Open profile' : dest.type === 'thread' ? 'Open chat' : 'Open inbox'
  if (dest.type === 'profile') $('feedback').textContent = 'On the profile, choose Message if available.'
}
$('side').hidden = $('jump').hidden = $('tip').hidden = false
$('side').onclick = () => showWindow(inbox, 'tip')
$('chatSide').onclick = () => showWindow($('go').href, 'feedback')
field.addEventListener('input', refresh)
field.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing && !$('target').hidden) $('go').click()
})
function clear() {
  field.value = ''
  refresh()
}
$('jump').ontoggle = () => {
  if (!$('jump').open) clear()
}
window.addEventListener('pagehide', clear)
window.addEventListener('pageshow', clear)
