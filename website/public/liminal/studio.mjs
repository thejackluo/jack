// Consume only visible response text, public summaries, lifecycle and usage.
// Ignore raw reasoning, encrypted items and protocol-specific metadata.
export async function visibleStream(response, onText, onEvent, signal) {
  if (!(response instanceof Response)) {
    if (typeof response?.answer !== 'string') throw Error('Missing reply.')
    onText(response.answer)
    return
  }
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let pending = '',
    ended = false,
    length = 0
  function line(value) {
    if (!value.startsWith('data:')) return
    const body = value.slice(5).trim()
    if (!body) return
    if (body === '[DONE]') {
      ended = true
      return
    }
    const e = JSON.parse(body),
      choice = e.choices?.[0]
    if (e.type === 'response.failed' || e.type === 'error' || e.error)
      throw Error('The model could not finish this request. Try again.')
    if (e.type === 'response.incomplete' || choice?.finish_reason === 'length')
      throw Error('The reply was cut short. Try a smaller passage.')
    if (e.type === 'response.in_progress') onEvent('Reading the request')
    if (e.type === 'response.output_item.added' && e.item?.type === 'reasoning')
      onEvent('Reasoning')
    if (e.type === 'response.reasoning_summary_text.delta')
      onEvent('Summary', String(e.delta || ''))
    const delta = ['response.output_text.delta', 'response.refusal.delta'].includes(e.type)
      ? e.delta
      : choice?.delta?.content
    if (typeof delta === 'string' && delta) {
      if (!length) onEvent('Writing')
      if ((length += delta.length) > 150000) throw Error('Reply reached the length limit.')
      onText(delta)
    }
    if (e.type === 'response.completed' || choice?.finish_reason === 'stop') ended = true
    const usage = e.response?.usage || e.usage
    if (Number.isSafeInteger(usage?.total_tokens))
      onEvent(usage.total_tokens.toLocaleString('en-US') + ' tokens')
  }
  try {
    for (;;) {
      signal?.throwIfAborted()
      const part = await reader.read()
      if (part.done) break
      const lines = (pending + part.value).split('\n')
      pending = lines.pop()
      for (const l of lines) line(l)
    }
    if (pending) line(pending)
    signal?.throwIfAborted()
    if (!ended) throw Error('Stream interrupted. The partial answer is saved.')
  } finally {
    await reader.cancel().catch(() => {})
  }
}
const address = 'http://127.0.0.1:49174'
export async function localClient(key, action, fields = {}, signal) {
  const res = await fetch(address + '/' + action, {
    method: 'POST',
    credentials: 'omit',
    redirect: 'error',
    referrerPolicy: 'no-referrer',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify(fields),
    signal: AbortSignal.any([
      AbortSignal.timeout(action === 'ask' ? 245000 : 6000),
      ...(signal ? [signal] : []),
    ]),
  }).catch(() => {
    signal?.throwIfAborted()
    throw Error(
      'Open Limbinal Studio on this computer and allow local network access in the browser.'
    )
  })
  if (!res.ok) {
    const detail = await res.json().catch(() => ({}))
    throw Error(detail.error || 'Start Studio and sign in again.')
  }
  return action === 'ask' ? res : res.json()
}
export async function signIn(other, signal, onWait) {
  const popup = window.open('about:blank', '_blank', 'popup,width=560,height=760')
  if (!popup) throw Error('Allow pop-ups to sign in with ChatGPT.')
  popup.opener = null
  popup.document.title = 'Limbinal Studio'
  popup.document.body.textContent = 'Opening ChatGPT…'
  const key = crypto.randomUUID()
  try {
    const { ticket } = await localClient(key, 'start', { other }, signal)
    signal.throwIfAborted()
    if (!/^[A-Za-z0-9_-]{43}$/.test(ticket)) throw Error('Check the local Studio version.')
    popup.location.replace(address + '/continue?ticket=' + encodeURIComponent(ticket))
    onWait()
    const until = Date.now() + 240000
    while (Date.now() < until) {
      await new Promise(resolve => setTimeout(resolve, 900))
      signal.throwIfAborted()
      const state = await localClient(key, 'status', {}, signal)
      if (state.pending) continue
      if (!Array.isArray(state.models) || !state.models.length)
        throw Error('No eligible models found.')
      return { key, models: state.models, model: state.models[0][0] }
    }
    throw Error('Sign-in timed out. Please try again.')
  } catch (err) {
    if (!popup.closed) popup.close()
    localClient(key, 'disconnect').catch(() => {})
    throw err
  }
}
export function archive(initial, remote, notify) {
  const storage = 'limbinal.studio.v1'
  const entries = remote ? initial || [] : JSON.parse(localStorage.getItem(storage) || '[]')
  for (const chat of entries)
    for (const t of chat.turns) if (t.state === 'running') t.state = 'interrupted'
  const queue = new Set()
  let timer,
    pending,
    error = ''
  function stage(chat, delay = 750) {
    chat.updated = Date.now()
    if (!entries.includes(chat)) entries.push(chat)
    queue.add(chat)
    clearTimeout(timer)
    timer = setTimeout(flush, delay)
    notify()
  }
  async function flush() {
    clearTimeout(timer)
    if (pending) return pending
    if (!queue.size) return
    error = ''
    pending = (async () => {
      const failed = new Set()
      while (queue.size) {
        const chat = queue.values().next().value
        queue.delete(chat)
        const removing = !!chat.remove
        try {
          if (remote) {
            const snapshot = structuredClone(chat)
            const result = await remote(snapshot, !!snapshot.remove)
            chat.rev = result.revision
          } else {
            const latest = JSON.parse(localStorage.getItem(storage) || '[]')
            if ((latest.find(c => c.id === chat.id)?.rev || 0) !== chat.rev)
              throw Error('Conversation changed in another tab. Export a copy first.')
            const list = latest.filter(c => c.id !== chat.id)
            if (!chat.remove) list.unshift({ ...chat, rev: chat.rev + 1 })
            localStorage.setItem(storage, JSON.stringify(list))
            chat.rev++
          }
          if (removing && entries.includes(chat)) entries.splice(entries.indexOf(chat), 1)
        } catch (e) {
          failed.add(chat)
          error = e.message
        }
      }
      for (const chat of failed) queue.add(chat)
    })()
    try {
      await pending
    } finally {
      pending = null
      notify()
    }
  }
  return {
    entries,
    stage,
    flush,
    get busy() {
      return !!pending || !!queue.size
    },
    get error() {
      return error
    },
  }
}
