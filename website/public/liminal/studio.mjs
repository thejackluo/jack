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
// Author-only calls. Only a short-lived display code ever reaches this page.
export async function planRequest(action, fields = {}, signal) {
  const background = action === 'planRun'
  const r = await fetch('/.netlify/functions/' + (background ? 'studio-background' : 'liminal'), {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...fields }),
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(20000)])
      : AbortSignal.timeout(20000),
  })
  if (background && r.status === 202) return
  const body = await r.json().catch(() => ({}))
  if (!r.ok || !body.ok)
    throw Error(body.error || 'Studio could not reach the Codex service. Please retry.')
  return body
}
export async function planJob(fields, signal, progress) {
  let id = crypto.randomUUID()
  let done = false,
    previous = '',
    summary = '',
    lastStage = '',
    errors = 0
  try {
    const queued = await planRequest('planStart', { id, ...fields }, signal)
    id = queued.id
    if (!queued.resume) await planRequest('planRun', { id }, signal)
    const start = Date.now()
    for (;;) {
      signal.throwIfAborted()
      let p
      try {
        p = await planRequest('planPoll', { id }, signal)
        errors = 0
      } catch (e) {
        if (signal.aborted || ++errors >= 3) throw e
        await new Promise(resolve => setTimeout(resolve, 900))
        continue
      }
      if (p.stage === 'queued' && Date.now() - start > 45000)
        throw Error('The Codex worker did not start. Please try again.')
      if (p.stage !== lastStage) {
        progress(p.stage, p.code)
        lastStage = p.stage
      }
      if (p.summary?.length > summary.length) {
        progress('Summary', p.summary.slice(summary.length))
        summary = p.summary
      }
      if (p.text?.length > previous.length) {
        progress('text', p.text.slice(previous.length))
        previous = p.text
      }
      if (p.stage === 'error') {
        done = true
        throw Error(p.message)
      }
      if (p.stage === 'done') {
        done = true
        if (p.tokens) progress(p.tokens.toLocaleString('en-US') + ' tokens')
        return p.profile
      }
      await new Promise(resolve =>
        setTimeout(resolve, p.stage === 'approve' ? 1300 : p.stage === 'starting' ? 1000 : 480)
      )
    }
  } finally {
    if (!done) await planRequest('planStop', { id }).catch(() => {})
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
