// Isolated Studio fixture. No live accounts, browser requests or provider usage.
import { chromium } from 'playwright'
import { launch } from '../public/liminal/limbinal-codex.cjs'
import { visibleStream } from '../public/liminal/studio.mjs'
import { generateKeyPair, SignJWT, exportJWK } from 'jose'
import assert from 'node:assert/strict'
import { mkdtemp, rm, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
const { publicKey, privateKey } = await generateKeyPair('RS256')
const folder = await mkdtemp(join(tmpdir(), 'studio-test-'))
let challenge,
  nonce,
  params,
  requests = 0
const issuer = 'https://auth.openai.com',
  site = 'https://jack-luo.com',
  loop = 'http://127.0.0.1:49174'
const app = await launch({
  directory: folder,
  request: async (url, opts) => {
    if (url.endsWith('/oauth/token')) {
      assert.equal(
        createHash('sha256').update(opts.body.get('code_verifier')).digest('base64url'),
        challenge
      )
      assert.equal(opts.body.get('client_id'), 'oaiapp_fixture')
      const id_token = await new SignJWT({ nonce })
        .setProtectedHeader({ alg: 'RS256' })
        .setAudience('oaiapp_fixture')
        .setSubject('author')
        .setIssuedAt()
        .setIssuer(issuer)
        .setExpirationTime('5m')
        .sign(privateKey)
      return Response.json({
        scope: params.get('scope'),
        access_token: 'test-secret',
        token_type: 'Bearer',
        expires_in: 3600,
        id_token,
      })
    }
    if (url.endsWith('jwks.json')) return Response.json({ keys: [await exportJWK(publicKey)] })
    assert.equal(opts.headers.Authorization, 'Bearer test-secret')
    if (url.endsWith('/models'))
      return Response.json({
        models: [
          { slug: 'test-model', display_name: 'Test model', visibility: 'list' },
          { slug: 'hidden', visibility: 'hidden' },
        ],
      })
    assert.equal(url, 'https://api.openai.com/v1/responses')
    const body = JSON.parse(opts.body)
    assert.equal(body.store, false)
    assert.equal(body.stream, true)
    assert.equal(body.model, 'test-model')
    assert(Array.isArray(body.input))
    requests++
    return new Response(
      new ReadableStream({
        async start(c) {
          const emit = data =>
            c.enqueue(new TextEncoder().encode('data: ' + JSON.stringify(data) + '\n\n'))
          emit({ type: 'response.in_progress' })
          emit({
            type: 'response.reasoning_summary_text.delta',
            delta: 'Compared the actions in the scene.',
          })
          emit({ type: 'response.output_text.delta', delta: 'The first half' })
          await new Promise(resolve => setTimeout(resolve, 1300))
          if (opts.signal.aborted) return
          emit({ type: 'response.output_text.delta', delta: ' of the answer. [05.069]' })
          emit({ type: 'response.completed', response: { usage: { total_tokens: 125 } } })
          c.close()
        },
      }),
      { headers: { 'Content-Type': 'text/event-stream' } }
    )
  },
})
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || undefined })
try {
  const ctx = await browser.newContext({
    viewport: { width: 1366, height: 840 },
    serviceWorkers: 'block',
  })
  await ctx.grantPermissions(['local-network-access'], { origin: site })
  const chats = new Map()
  const errors = []
  const snap = async label => {
    if (process.env.STUDIO_SHOTS)
      await p.screenshot({ path: join(process.env.STUDIO_SHOTS, label + '.png') })
  }
  await ctx.route('**/*', async r => {
    const u = new URL(r.request().url())
    if (u.origin === loop) {
      // Fulfil the one-use redirect as a synthetic consent page. Never contact an external service.
      if (u.pathname === '/continue') {
        const reply = await fetch(u, { redirect: 'manual' })
        const target = new URL(reply.headers.get('location'))
        assert.equal(target.origin, issuer)
        params = target.searchParams
        assert.equal(params.get('client_id'), 'dynamic_agent_client')
        const cb = new URL(params.get('redirect_uri'))
        assert.equal(cb.origin, loop)
        nonce = params.get('nonce')
        challenge = params.get('code_challenge')
        cb.search = new URLSearchParams({
          state: 'mismatched',
          client_id: 'oaiapp_fixture',
          code: 'test',
        })
        assert.equal((await fetch(cb)).status, 403)
        cb.searchParams.set('state', params.get('state'))
        return r.fulfill({
          contentType: 'text/html',
          body: '<script>location.replace(' + JSON.stringify(cb.href) + ')</script>',
        })
      }
      return r.continue()
    }
    if (u.origin !== site) return r.abort()
    if (u.pathname === '/.netlify/functions/liminal') {
      const data = r.request().postDataJSON() || {}
      if (data.action === 'chatSave') {
        if (data.remove) chats.delete(data.chat.id)
        else chats.set(data.chat.id, { ...data.chat, rev: data.chat.rev + 1 })
        return r.fulfill({ json: { ok: true, revision: data.chat.rev + 1 } })
      }
      return r.fulfill({
        json: { ok: true, chats: [...chats.values()], rows: null, revision: 0, ai: false },
      })
    }
    if (!u.pathname.startsWith('/liminal/')) return r.abort()
    const file = 'public' + u.pathname + (u.pathname === '/liminal/' ? 'index.html' : '')
    try {
      return await r.fulfill({
        body: await readFile(file),
        contentType: file.endsWith('.html')
          ? 'text/html'
          : file.endsWith('js')
            ? 'text/javascript'
            : file.endsWith('.svg')
              ? 'image/svg+xml'
              : 'application/octet-stream',
      })
    } catch {
      return r.abort()
    }
  })
  const p = await ctx.newPage()
  p.setDefaultTimeout(9000)
  p.on('pageerror', e => {
    errors.push(e.message)
    console.error(e.message)
  })
  await p.goto(site + '/liminal/#studio')
  const act = key =>
    p
      .locator('[data-do=' + key + ']:visible')
      .first()
      .click()
  const ask = async q => {
    await p.fill('[name=question]', q)
    await act('send')
  }
  await p.waitForSelector('[data-do=connect]')
  await snap('initial5')
  await act('connect')
  await p.waitForSelector('[name=model]')
  assert.equal(await p.locator('[name=model] option').count(), 1)
  await p.getByText('Done', { exact: true }).first().click()
  await ask('Why does the porter wait?')
  await p
    .locator('.live .replyText')
    .getByText('The first half', { exact: true })
    .or(p.locator('.live .replyText:text-is("The first half")'))
    .first()
    .waitFor()
  await p.waitForSelector('[data-do=saveTurn]')
  await p.click('.trace summary')
  assert.match(await p.innerText('.trace'), /125 tokens/)
  assert.match(await p.innerText('.trace'), /Compared the actions/)
  await snap('answer5')
  await act('compareTurn')
  assert.match(await p.inputValue('#replacement'), /first half of the answer/)
  assert(await p.locator('#diff ins').count())
  await act('cancelEdit')
  await p.click('[data-do][data-v=Studio]')
  await act('newChat')
  await ask('Try a different ending')
  await p.locator('.live .replyText:text-is("The first half")').waitFor()
  await act('stop')
  await p.locator('#chatState:text-is("Saved")').waitFor()
  assert.equal(chats.size, 2)
  assert.equal([...chats.values()].at(-1).turns[0].state, 'Stopped')
  await p.reload()
  await p.waitForSelector('.chatList button')
  assert.equal(await p.locator('.chatList button').count(), 2)
  await p.fill('#chatSearch', 'porter')
  assert.equal(await p.locator('.chatList button:visible').count(), 1)
  await p.click('.chatList button:visible')
  assert.match(await p.innerText('.replyText'), /first half of the answer/)
  await p.setViewportSize({ width: 390, height: 844 })
  await snap('mobile5')
  await act('sidebar')
  await snap('shelf5')
  assert.equal(await p.locator('.chatList button:visible').count(), 2)
  assert.equal(requests, 2)
  assert(!JSON.stringify([...chats.values()]).includes('test-secret'))
  assert(!String(await readFile(join(folder, 'registration.json'))).includes('test-secret'))
  assert.equal(
    (
      await fetch(loop + '/status', {
        method: 'POST',
        headers: { origin: 'https://invalid.example' },
      })
    ).status,
    403
  )
  assert.deepEqual(errors, [])
  let text = ''
  await visibleStream(
    new Response('data: {"choices":[{"delta":{"content":"hi"}}]}\n\ndata: [DONE]\n'),
    t => (text += t),
    () => {}
  )
  assert.equal(text, 'hi')
  await assert.rejects(
    visibleStream(
      new Response('data: {"type":"response.in_progress"}\n'),
      () => {},
      () => {}
    )
  )
  console.log(
    'Mock OAuth, state, PKCE, verified identity, catalog, streaming, stop, activity, search and history passed.'
  )
} finally {
  await browser.close()
  app.closeAllConnections()
  app.close()
  await rm(folder, { recursive: true, force: true })
}
