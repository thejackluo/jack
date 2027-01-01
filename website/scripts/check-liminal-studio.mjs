// Real page, job handler and session encryption. No live author, provider or OpenAI calls.
import { chromium } from 'playwright'
import { visibleStream } from '../public/liminal/studio.mjs'
import { handlerFor } from '../netlify/functions/liminal.mjs'
import { runCodex } from '../netlify/codex-runtime.mjs'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import assert from 'node:assert/strict'
const records = new Map()
const store = {
  async get(k) {
    return records.get(k)?.data ?? null
  },
  async getWithMetadata(k) {
    return records.get(k) ?? null
  },
  async delete(k) {
    records.delete(k)
  },
  async setJSON(k, data, options = {}) {
    if (
      (options.onlyIfNew && records.has(k)) ||
      (options.onlyIfMatch && records.get(k)?.etag !== options.onlyIfMatch)
    )
      return { modified: false }
    const etag = randomUUID()
    records.set(k, { etag, data: structuredClone(data) })
    return { modified: true, etag }
  },
}
const site = 'https://jack-luo.com',
  secret = randomUUID(),
  handler = handlerFor(store, secret)
let requests = 0,
  approve = false
async function fake(auth, signal, work) {
  let listener
  const id = randomUUID()
  return work({
    credentials: async () => 'test-secret',
    listen: l => {
      listener = l
    },
    call: async (method, params) => {
      if (method === 'account/login/start') {
        assert.deepEqual(params, { type: 'chatgptDeviceCode' })
        return {
          verificationUrl: 'https://auth.openai.com/codex/device',
          userCode: 'ABCD-1234',
          loginId: id,
        }
      }
      if (method === 'account/read') return { account: { type: 'chatgpt', planType: 'plus' } }
      if (method === 'model/list')
        return {
          data: [
            { model: 'test-model', displayName: 'Test model' },
            { model: 'private', hidden: true },
          ],
        }
      if (method === 'thread/start') {
        assert.equal(auth, 'test-secret')
        assert(params.isolatedDynamicTools && params.ephemeral)
        assert.deepEqual(params.environments, [])
        assert.equal(params.model, 'test-model')
        return { thread: { id, ephemeral: true, environments: [] }, isolatedDynamicTools: true }
      }
      assert.equal(method, 'turn/start')
      assert.match(params.input[0].text, /porter|ending/)
      requests++
      return { turn: { id } }
    },
    wait: async method => {
      if (method === 'account/login/completed') {
        while (!approve) await delay(60, null, { signal })
        return { success: true, loginId: id }
      }
      assert.equal(method, 'turn/completed')
      const emit = (method, values) => listener(method, { threadId: id, itemId: id, ...values })
      emit('item/reasoning/textDelta', { delta: 'private-fixture' })
      emit('item/reasoning/summaryTextDelta', { delta: 'Compared the actions in the scene.' })
      emit('item/agentMessage/delta', { delta: 'The first half' })
      await delay(3500, null, { signal })
      emit('item/agentMessage/delta', { delta: ' of the answer. [05.069]' })
      emit('thread/tokenUsage/updated', { tokenUsage: { last: { totalTokens: 125 } } })
      return { turn: { id, status: 'completed' } }
    },
  })
}
const background = handlerFor(store, secret, '', null, (...args) => runCodex(...args, fake))
const send = (input, cookie = '', fn = handler) =>
  fn(
    new Request(site + '/.netlify/functions/liminal', {
      method: 'POST',
      headers: { origin: site, 'content-type': 'application/json', cookie },
      body: JSON.stringify(input),
    })
  )
const login = async () =>
  (await send({ action: 'login', secret })).headers.get('set-cookie').split(';')[0]
const cookie = await login(),
  other = await login()
const jobs = []
assert.equal((await send({ action: 'planRun', id: randomUUID() }, '', background)).status, 401)
assert.equal(
  (await send({ action: 'planStart', kind: 'login', id: randomUUID() }, cookie, background)).status,
  400
)
const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || undefined })
try {
  const ctx = await browser.newContext({
    viewport: { width: 1366, height: 840 },
    serviceWorkers: 'block',
  })
  const errors = []
  const snap = async label => {
    if (process.env.STUDIO_SHOTS)
      await p.screenshot({ path: join(process.env.STUDIO_SHOTS, label + '.png') })
  }
  await ctx.route('**/*', async r => {
    const u = new URL(r.request().url())
    if (u.origin !== site) {
      errors.push(u.origin)
      return r.abort()
    }
    if (u.pathname.startsWith('/.netlify/functions/')) {
      const body = r.request().postDataJSON() || {}
      if (u.pathname.endsWith('/studio-background')) {
        assert.equal(body.action, 'planRun')
        assert.equal((await send(body, other, background)).status, 409)
        jobs.push(send(body, cookie, background))
        return r.fulfill({ status: 202, body: '' })
      }
      const response = await send(body, cookie)
      if (body.action === 'planRemember') {
        const cookieSet = response.headers.get('set-cookie')
        assert.match(cookieSet, /Secure; HttpOnly; SameSite=Strict/)
        const seconds = Number(cookieSet.split('Max-Age=')[1])
        assert(body.remember ? seconds > 29 * 86400 && seconds <= 30 * 86400 : seconds <= 10800)
      }
      const result = await response.text()
      assert(!result.includes('test-secret') && !result.includes('private-fixture'))
      return r.fulfill({ status: response.status, body: result, contentType: 'application/json' })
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
  p.setDefaultTimeout(18000)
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
  await snap('initial6')
  await p.setViewportSize({ width: 390, height: 844 })
  await act('connect')
  await p.waitForSelector('#approval:visible')
  assert.equal(await p.innerText('.oneCode code'), 'ABCD-1234')
  assert.equal(await p.getAttribute('.openChat', 'href'), 'https://auth.openai.com/codex/device')
  await snap('phone6')
  await p.click('#cancelDevice')
  await p.waitForSelector('.deviceLogin', { state: 'detached' })
  await p.setViewportSize({ width: 1366, height: 840 })
  await act('connect')
  await p.waitForSelector('#approval:visible')
  await snap('login6')
  await p.check('#rememberPlan')
  approve = true
  await p.waitForSelector('[name=model]')
  assert.equal(await p.locator('[name=model] option').count(), 1)

  const plan = (await (await send({ action: 'codexOpen' }, cookie)).json()).plan
  assert(plan.remembered && plan.until > Date.now() + 29 * 86400000)
  assert.equal((await (await send({ action: 'codexOpen' }, other)).json()).plan, null)
  await p.fill('[name=question]', 'Why did Hiroto help in Chapter 5?')
  await p.waitForSelector('#autoContext:visible')
  assert.match(await p.innerText('#autoContext'), /Hiroto/)
  assert.match(await p.textContent('.brief'), /\[05\./)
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
  await snap('answer6')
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
  const chats = records.get('studio-chats-v1').data.items
  assert.equal(chats.length, 2)
  assert.equal(chats[0].turns[0].state, 'Stopped')
  await p.reload()
  await p.waitForSelector('.chatList button')
  assert.equal(await p.inputValue('[name=engine]'), 'codex')
  await act('manage')
  await act('rememberPlan')
  await p.waitForSelector('.pair:has-text("Current session")')
  await act('rememberPlan')
  await p.waitForSelector('.pair:has-text("Trusted browser")')
  await act('manage')
  assert.equal(await p.locator('.chatList button').count(), 2)
  await p.fill('#chatSearch', 'porter')
  assert.equal(await p.locator('.chatList button:visible').count(), 1)
  await p.click('.chatList button:visible')
  assert.match(await p.innerText('.replyText'), /first half of the answer/)
  await p.setViewportSize({ width: 390, height: 844 })
  await snap('mobile6')
  await act('sidebar')
  await snap('shelf6')
  assert.equal(await p.locator('.chatList button:visible').count(), 2)
  assert.equal(requests, 2)
  assert(!JSON.stringify([...records.values()]).includes('test-secret'))
  assert(!JSON.stringify(chats).includes('private-fixture'))
  await act('sidebar')
  await act('writeTarget')
  await p.click('[data-kind=continue]')
  await p.click('[data-do=writeMode][data-v=draft]')
  await ask('Continue with the porter.')
  await p.waitForSelector('[data-do=reviewDraft]')
  await p.locator('#chatState:text-is("Saved")').waitFor()
  assert.equal(requests, 3)
  await act('reviewDraft')
  await p.fill('.reviewDraft textarea', 'He held the door.')
  await p.click('.reviewDraft button[aria-label=Close]')
  await p.locator('#chatState:text-is("Saved")').waitFor()
  await p.reload()
  await p.waitForSelector('.writingHead')
  await act('reviewDraft')
  assert.equal(await p.inputValue('.reviewDraft textarea'), 'He held the door.')
  await p.click('.reviewDraft button[aria-label=Close]')
  await act('manage')
  await act('unpair')
  await p.waitForSelector('[data-do=connect]')
  assert.equal((await (await send({ action: 'codexOpen' }, cookie)).json()).plan, null)
  await Promise.all(jobs)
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
    'Device code, cancel, account isolation, encrypted storage, catalog, streaming, stop, activity, search and history passed.'
  )
} finally {
  await browser.close()
}
