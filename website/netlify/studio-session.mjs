import { createHash } from 'node:crypto'
import { CompactEncrypt, compactDecrypt } from 'jose'
import { setTimeout as delay } from 'node:timers/promises'

// The author cookie never goes into Blobs. The session's encrypted Codex data
// is usable only with that cookie and is invalidated on rotation or logout.
const derive = token =>
  createHash('sha256')
    .update('limbinal-codex-session-v1:' + token)
    .digest()
async function read(data, token) {
  if (!data?.studio) return {}
  const { plaintext } = await compactDecrypt(data.studio, derive(token), {
    keyManagementAlgorithms: ['dir'],
    contentEncryptionAlgorithms: ['A256GCM'],
  })
  return JSON.parse(Buffer.from(plaintext).toString('utf8'))
}
async function seal(value, token) {
  return new CompactEncrypt(Buffer.from(JSON.stringify(value)))
    .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
    .encrypt(derive(token))
}
const profile = (s, session) =>
  s.auth
    ? {
        models: s.models,
        plan: s.plan,
        model: s.model,
        remembered: !!session.remembered,
        until: session.until,
      }
    : null
export async function planProfile(session, token) {
  try {
    return profile(await read(session, token), session)
  } catch {
    return null
  }
}
const failures = {
  signIn:
    'ChatGPT sign-in was not completed. Check device code login in ChatGPT security settings and try again.',
  models: 'No models were available for this ChatGPT workspace.',
  reply: 'Codex did not complete the reply. Try a shorter prompt or another model.',
  limit: 'Codex usage limit reached. Check your plan usage.',
  timeout: 'The request expired. Please try again.',
  runtime: 'The Codex server could not start. Please retry.',
}
export async function planAction({
  store,
  token,
  sessionKey,
  session,
  input,
  json,
  run,
  cookieHeader,
  ttl,
}) {
  const { id, action } = input
  const get = async () => {
    const latest = await store.getWithMetadata(sessionKey, { type: 'json' })
    if (!latest || latest.data.generation !== session.generation || latest.data.until <= Date.now())
      throw Error('expired')
    return latest
  }
  const write = async (record, state) => {
    const data = { ...record.data }
    if (state) data.studio = await seal(state, token)
    else delete data.studio
    return (await store.setJSON(sessionKey, data, { onlyIfMatch: record.etag })).modified
  }
  const conflict = () =>
    json({ error: 'This operation changed in another tab. Please retry.' }, 409)
  const rec = await get()
  if (action === 'planRemember' || action === 'planDisconnect') {
    const disconnect = action === 'planDisconnect'
    if (
      !disconnect &&
      (typeof input.remember !== 'boolean' || !(await planProfile(rec.data, token)))
    )
      return json({ error: 'Connect a ChatGPT account first.' }, 409)
    const remembered = !disconnect && input.remember
    const age = remembered ? 30 * 24 * 3600 : ttl
    // A fixed expiry, never renewed by polling or reading chat history.
    const until = remembered
      ? rec.data.remembered
        ? rec.data.until
        : Date.now() + age * 1000
      : Math.min(rec.data.until, Date.now() + age * 1000)
    const data = { ...rec.data, remembered, until }
    if (disconnect) delete data.studio
    if (!(await store.setJSON(sessionKey, data, { onlyIfMatch: rec.etag })).modified)
      return conflict()
    return json(
      { remembered, until },
      200,
      cookieHeader(token, Math.max(0, Math.floor((until - Date.now()) / 1000)))
    )
  }
  if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id))
    return json({ error: 'Invalid operation.' }, 400)
  const state = await read(rec.data, token)
  const now = Date.now()
  const busy = state.active && now < state.deadline
  if (action === 'planStart') {
    if (busy && state.kind === 'login' && input.kind === 'login' && state.stage !== 'queued')
      return json({ id: state.id, resume: true })
    if (busy || id === state.id)
      return json(
        { error: 'A Studio request is already in progress. Finish it or cancel it first.' },
        409
      )
    const { kind, prompt, model } = input
    if (kind === 'login' && state.auth) return conflict()
    if (kind === 'ask') {
      if (!state.auth || !state.models?.some(m => m[0] === model))
        return json({ error: 'Reconnect ChatGPT and select a Codex model.' }, 409)
      if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 30000)
        return json({ error: 'Check the prompt length.' }, 400)
    } else if (kind !== 'login') return json({ error: 'Invalid operation.' }, 400)
    const quota = state.quota?.until > now ? state.quota : { n: 0, logins: 0, until: now + 3600000 }
    if (++quota.n > 100 || (kind === 'login' && ++quota.logins > 12))
      return json({ error: 'Too many requests. Try again later.' }, 429)
    const next = {
      id,
      kind,
      quota,
      active: true,
      stage: 'queued',
      deadline: Math.min(session.until, now + 120000),
    }
    if (kind === 'ask')
      Object.assign(next, {
        prompt,
        model,
        auth: state.auth,
        models: state.models,
        plan: state.plan,
      })
    return (await write(rec, next)) ? json({ id }) : conflict()
  }
  if (state.id !== id) return conflict()
  if (action === 'planStop') {
    if (!state.active) return json({})
    return (await write(rec, {
      quota: state.quota,
      ...(state.kind === 'ask' && {
        auth: state.auth,
        models: state.models,
        plan: state.plan,
        model: state.model,
      }),
    }))
      ? json({})
      : conflict()
  }
  if (action === 'planPoll') {
    if (state.active && !busy) return json({ error: failures.timeout }, 408)
    const { stage, code, text, summary, tokens, message } = state
    return json({ stage, code, text, summary, tokens, message, profile: profile(state, rec.data) })
  }
  if (!run || action !== 'planRun' || state.stage !== 'queued' || !busy) return conflict()
  state.stage = 'starting'
  state.deadline = Math.min(session.until, now + (state.kind === 'login' ? 600000 : 360000))
  if (!(await write(rec, state))) return conflict()
  const control = new AbortController()
  const signal = AbortSignal.any([
    control.signal,
    AbortSignal.timeout(Math.max(1, state.deadline - Date.now())),
  ])
  let dirty = false,
    done = false
  const update = patch => {
    Object.assign(state, patch)
    dirty = true
  }
  const work = Promise.resolve()
    .then(() => run(state, update, signal))
    .then(result => {
      if (!result.auth) throw Error('signIn')
      update({ ...result, stage: 'done' })
    })
    .catch(e => {
      const fallback =
        state.stage === 'starting' ? 'runtime' : state.kind === 'login' ? 'signIn' : 'reply'
      update({
        stage: 'error',
        message: signal.aborted ? failures.timeout : failures[e.message] || failures[fallback],
      })
    })
    .finally(() => {
      done = true
      delete state.code
      delete state.prompt
      state.active = false
    })
  try {
    for (;;) {
      if (!done) await Promise.race([work, delay(state.kind === 'login' ? 1300 : 450)])
      const latest = await get()
      const current = await read(latest.data, token)
      if (current.id !== id || !current.active) break
      if (dirty) {
        dirty = false
        const finished = done
        if (!(await write(latest, state)) || finished) break
      }
      if (signal.aborted && !done) break
    }
  } finally {
    control.abort()
    await work
  }
  return json({})
}
