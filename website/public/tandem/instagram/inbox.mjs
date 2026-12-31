import { phoneLink, recipient } from '../instagram.mjs'
const $ = (id) => document.getElementById(id)
const say = (id, text) => {
  $(id).textContent = text
}
const show = (id, yes = true) => {
  $(id).hidden = !yes
}

export function prepareReplies(onPhone) {
  document.title = 'Instagram replies · Tandem'
  document.body.classList.add('replies')
  $('mode').href = './'
  $('mode').textContent = 'Standard pairing'
  $('again').href = './?mode=replies'
  $('introTitle').innerHTML = 'Instagram<br> replies<span>.</span>'
  say('introSteps', 'Scan the code with your iPhone camera. Check the numbers and pair in Safari.')
  say('introNote', 'Write on the PC. Copy, paste and send on your iPhone. Instagram stays on your phone.')
  say(
    'mobileSteps',
    'Open this address on the computer, then scan its code with your iPhone camera. Keep Instagram signed in on this phone.',
  )
  $('address').querySelector('span').textContent = 'jack-luo.com/tandem/instagram/'
  if (onPhone) {
    say(
      'compare',
      'Match this code on a computer you trust. You’ll receive drafts here and send them yourself in Instagram.',
    )
  }
}

// An acknowledgement describes a browser event, never an Instagram send.
// Each draft has its own revision so a late copy cannot confirm a later edit.
export function setupReplies(session) {
  const phone = session.phone,
    draft = $('draft'),
    username = $('username')
  const button = $('sendDraft'),
    app = $('phoneApp'),
    copy = $('copyReply')
  let revision = 0,
    staged = null,
    remote = 0,
    progress = 0,
    acknowledged = 0,
    reminder
  show('transfer')
  show('mode', false)
  show('destination', !phone)
  show('replyProgress', !phone)
  show('phoneActions', phone)
  show('contextGuide', !phone)
  show('copy', !phone)
  say('to', phone ? 'Message for the PC' : 'Write a reply')
  say('from', phone ? 'Reply from your PC' : 'Message from iPhone')
  draft.placeholder = phone ? 'Paste a message to show on your computer…' : 'Type a reply…'
  if (phone) {
    $('transfer').querySelector('kbd').hidden = true
    app.href = phoneLink('')
    button.textContent = 'Show on PC'
  } else {
    $('empty').querySelector('h2').textContent = 'Waiting for your screen'
    $('empty').querySelector('p').textContent = 'Return to Safari to check screen sharing.'
    $('empty').querySelector('.note').textContent =
      'Viewing is optional. Only share content you’re allowed to show on this computer.'
  }
  function changed() {
    return !staged || draft.value !== staged.text || (!phone && recipient(username.value) !== staged.handle)
  }
  function stage(n) {
    progress = n
    for (const [i, id] of ['written', 'arrived', 'copied'].entries()) {
      $(id).classList.toggle('complete', i <= n)
      if (i === n) $(id).setAttribute('aria-current', 'step')
      else $(id).removeAttribute('aria-current')
    }
  }
  function refresh() {
    const valid = phone || recipient(username.value) !== null
    if (!phone) {
      say('recipientError', valid ? '' : 'Check the username or leave it blank for the inbox.')
      username.setAttribute('aria-invalid', String(!valid))
    }
    button.disabled = !valid || !draft.value.trim() || !changed()
    $('clear').disabled = !draft.value && !username.value && !staged
    if (phone) {
      say(
        'draftHint',
        changed()
          ? 'Only share messages you want visible on the computer.'
          : 'Shared with the PC. Clear to remove it.',
      )
      return
    }
    stage(changed() ? 0 : acknowledged)
    if (changed()) {
      say(
        'draftHint',
        staged
          ? 'Edits stay here until you update the phone.'
          : 'Ctrl + Enter transfers your draft. You send it in Instagram.',
      )
    } else if (progress === 2) say('draftHint', 'Copied on iPhone. Check the chat, paste and tap Send there.')
    else if (progress === 1) say('draftHint', 'On your iPhone. Tap Copy reply in Safari.')
    else say('draftHint', 'Waiting for your iPhone…')
  }
  function send() {
    if (button.disabled || session.done) return
    staged = { text: draft.value, handle: phone ? '' : recipient(username.value) }
    revision++
    acknowledged = 0
    stage(0)
    session.update({ text: staged.text, position: 0, reply: { rev: revision, handle: staged.handle } })
    refresh()
    clearTimeout(reminder)
    if (!phone)
      reminder = setTimeout(() => {
        if (!session.done && !changed() && progress === 0)
          say('draftHint', 'Waiting for your iPhone. Bring this tab back to the front in Safari.')
      }, 3500)
  }
  draft.oninput = refresh
  username.oninput = refresh
  draft.onkeydown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !e.isComposing) {
      e.preventDefault()
      send()
    }
  }
  button.onclick = send
  $('clear').onclick = () => {
    clearTimeout(reminder)
    acknowledged = 0
    if (staged) session.update({ text: '', position: 0, reply: { rev: ++revision, handle: '' } })
    staged = null
    draft.value = username.value = ''
    stage(0)
    refresh()
    draft.focus()
  }
  function receipt(status) {
    session.update({ receipt: { rev: remote, status } })
  }
  copy.onclick = async () => {
    const rev = remote
    if (!rev || copy.disabled || session.done) return
    try {
      await navigator.clipboard.writeText($('received').textContent)
      if (session.done || rev !== remote) return
      receipt('copied')
      say('copyStatus', 'Copied. Open Instagram, check the chat, paste and tap Send.')
      copy.textContent = 'Copy again'
      app.className = 'primary'
      copy.className = 'outline'
    } catch {
      if (session.done || rev !== remote) return
      const range = document.createRange()
      range.selectNodeContents($('received'))
      getSelection().removeAllRanges()
      getSelection().addRange(range)
      say('copyStatus', 'Select the reply and choose Copy, then paste in Instagram.')
    }
  }
  stage(0)
  refresh()
  return {
    receive(value) {
      if (!phone) {
        const ack = value.receipt
        if (ack && ack.rev === revision && staged) {
          const n = ack.status === 'copied' ? 2 : ack.status === 'received' ? 1 : 0
          if (n > acknowledged) {
            acknowledged = n
            refresh()
          }
        }
        return
      }
      const rev = value.reply?.rev
      if (!Number.isSafeInteger(rev) || rev <= remote) return
      remote = rev
      const handle = recipient(value.reply.handle) || ''
      const hasText = !!value.text
      app.href = phoneLink(hasText ? handle : '')
      app.textContent = hasText && handle ? 'Open @' + handle + ' ↗' : 'Open Instagram ↗'
      app.className = 'outline'
      copy.disabled = !hasText
      copy.textContent = 'Copy reply'
      copy.className = 'primary'
      say(
        'copyStatus',
        hasText
          ? handle
            ? 'For @' + handle + '. Check the recipient in Instagram.'
            : 'Copy the text, then open your chat on this phone.'
          : 'Waiting for your next draft.',
      )
      if (hasText) receipt('received')
    },
    close() {
      clearTimeout(reminder)
      staged = null
      username.value = ''
      app.removeAttribute('href')
      app.textContent = ''
      say('copyStatus', '')
      say('draftHint', '')
    },
  }
}
