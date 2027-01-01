import endpoint, { handlerFor, editorProvider } from '../netlify/functions/liminal.mjs'
import assert from 'node:assert/strict'
import { randomUUID, randomBytes, scryptSync } from 'node:crypto'
import { readFile } from 'node:fs/promises'

// In-memory substitute for the strongly consistent store, including its
// optimistic write conditions. The HTTP handler is the real function.
const cache = new Map()
const store = {
  async get(k) {
    return cache.get(k)?.data ?? null
  },
  async getWithMetadata(k) {
    return cache.get(k) ?? null
  },
  async delete(k) {
    cache.delete(k)
  },
  async setJSON(k, data, options = {}) {
    if (
      (options.onlyIfNew && cache.has(k)) ||
      (options.onlyIfMatch && cache.get(k)?.etag !== options.onlyIfMatch)
    )
      return { modified: false }
    const etag = randomUUID()
    cache.set(k, { etag, data: structuredClone(data) })
    return { modified: true, etag }
  },
}
const secret = randomUUID(),
  handler = handlerFor(store, secret)
const url = 'https://edition.example/.netlify/functions/liminal'
const send = (payload, cookie = '', origin = new URL(url).origin, fn = handler) =>
  fn(
    new Request(
      url,
      payload
        ? {
            method: 'POST',
            headers: { origin, 'content-type': 'application/json', cookie },
            body: JSON.stringify(payload),
          }
        : {}
    )
  )
const published = async () => (await send()).json()
const md = await readFile(new URL('../public/liminal/last-orders.md', import.meta.url), 'utf8')
const book = md
  .trim()
  .split(/^# /m)
  .slice(2)
  .map(chunk => {
    const [head, ...lines] = chunk.split('\n'),
      [id, title, image] = head.split(' | ')
    return { id, title, image, body: lines.join('\n').trim() }
  })
const login = { action: 'login', secret }
assert.equal((await send(login, '', undefined, handlerFor(store, ''))).status, 503)
assert.equal((await send(login, '', 'https://foreign.example')).status, 403)
assert.equal((await send({ action: 'login', secret: 'incorrect' })).status, 401)
assert.equal((await send({ action: 'open' })).status, 401)
assert.equal((await send({ action: 'publish', revision: 0, book })).status, 401)
for (const action of [
  'codexOpen',
  'codexSave',
  'codexAsk',
  'chatSave',
  'planStart',
  'planStop',
  'planPoll',
  'planDisconnect',
])
  assert.equal((await send({ action })).status, 401)
const first = await send(login)
assert.equal(first.status, 200)
const set = first.headers.get('set-cookie')
assert.match(set, /Secure; HttpOnly; SameSite=Strict/)
const cookie = set.split(';')[0]
const { article } = await import('../public/liminal/codex-seed.mjs')
const privateRows = [{ ...article(), id: 'secret', title: 'Private notes' }]
const ai = handlerFor(store, secret, '', async prompt => 'Review ' + prompt)
assert.equal((await send({ action: 'codexAsk', prompt: 'test' }, cookie)).status, 503)
assert.equal(
  (await (await send({ action: 'codexAsk', prompt: 'test' }, cookie, undefined, ai)).json()).answer,
  'Review test'
)
assert.equal((await send({ action: 'codexSave', revision: 0, rows: [] }, cookie)).status, 400)
const saveCodex = () => send({ action: 'codexSave', revision: 0, rows: privateRows }, cookie)
assert.deepEqual(
  (await Promise.all([saveCodex(), saveCodex()])).map(r => r.status).sort(),
  [200, 409]
)
assert.deepEqual((await (await send({ action: 'codexOpen' }, cookie)).json()).rows, privateRows)
const privateChat = {
  id: randomUUID(),
  title: 'Private conversation',
  rev: 0,
  draft: 'writer',
  context: { pins: [] },
  turns: [],
}
const writeChat = (chat, remove = false) => send({ action: 'chatSave', chat, remove }, cookie)
assert.equal((await writeChat(privateChat)).status, 200)
assert.equal((await writeChat(privateChat)).status, 409)
assert.equal((await (await send({ action: 'codexOpen' }, cookie)).json()).chats[0].draft, 'writer')
assert.equal((await writeChat({ ...privateChat, rev: 1 }, true)).status, 200)
assert.deepEqual((await (await send({ action: 'codexOpen' }, cookie)).json()).chats, [])
const auth = (action, revision, b = book) => send({ action, revision, book: b }, cookie)
assert.equal((await auth('publish', 0, [{ ...book[0], body: '' }])).status, 400)
assert.equal((await auth('save', 0, [{ ...book[0], image: 'out' }])).status, 400)
const concurrent = await Promise.all([auth('save', 0), auth('save', 0)])
assert.deepEqual(concurrent.map(r => r.status).sort(), [200, 409])
assert.equal((await auth('save', 0)).status, 409)
assert.deepEqual(await published(), { ok: true, published: null })
assert.deepEqual((await (await auth('open')).json()).draft, book)
assert.equal((await auth('publish', 1)).status, 200)
book[0].body = 'Another private edit'
assert.equal((await auth('save', 2)).status, 200)
assert.notEqual((await published()).published[0].body, book[0].body)
assert.equal((await (await auth('open')).json()).versions.length, 2)
assert.equal((await auth('logout')).status, 200)
assert.equal((await auth('save', 3)).status, 401)
for (let i = 0; i < 8; i++)
  assert.equal((await send({ action: 'login', secret: 'incorrect' })).status, 401)
assert.equal((await send(login)).status, 429)
console.log(
  'Author API passed. Private saves, separate publication, concurrency, sign out, access checks and cooldown.'
)

// Provision a separate test-only verifier. Real credentials never enter CI.
cache.clear()
const salt = randomBytes(16).toString('hex')
const initial =
  salt +
  '.' +
  scryptSync(secret, salt, 32, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }).toString('hex')
const sent = []
const controlled = handlerFor(store, undefined, initial, async prompt => {
  sent.push(prompt)
  if (prompt.includes('This is a replacement prose request')) return 'The train arrived.'
  if (prompt.includes('Work with the writer on fiction'))
    return 'Who stays behind?\nCHOICE: Stay at the station.\nCHOICE: Go home.'
  if (prompt.includes('BEGIN PASSAGE')) return 'At exactly eight'
  return prompt.includes('Suggest ONE possible plot')
    ? 'Title: A second visitor\n\nThe porter gets a second request.\n\nThere is one lift. A visitor misses the train.'
    : 'Check the queue [05.069]'
})
for (const direct of [true, false]) {
  const answer = await editorProvider(
    direct
      ? { LIMINAL_AI_KEY: 'fixture' }
      : { NETLIFY_AI_GATEWAY_KEY: 'fixture', NETLIFY_AI_GATEWAY_URL: 'https://mock.example/v1/' },
    async (url, options) => {
      assert.equal(
        url,
        direct ? 'https://api.openai.com/v1/responses' : 'https://mock.example/v1/chat/completions'
      )
      assert.equal(JSON.parse(options.body).store, false)
      return Response.json(
        direct
          ? { output: [{ content: [{ type: 'output_text', text: 'result' }] }] }
          : { choices: [{ message: { content: 'result' } }] }
      )
    }
  )('question')
  assert.equal(answer, 'result')
}
assert.equal(editorProvider({}), null)
assert.equal(editorProvider({ OPENAI_API_KEY: 'not-paired' }), null)
assert.equal(
  typeof editorProvider({ OPENAI_API_KEY: 'fixture', OPENAI_BASE_URL: 'https://mock.example/v1' }),
  'function'
)
assert.equal((await auth('publish', 0, [{ ...book[0], body: '' }])).status, 401)
const call = (payload, session = '') => send(payload, session, undefined, controlled)
const credentials = res => res.headers.get('set-cookie')?.split(';')[0]
assert.equal((await call({ action: 'password', secret, next: randomUUID() })).status, 401)
const one = credentials(await call(login)),
  two = credentials(await call(login))
assert.ok(one && two && one !== two)
const rotate = { action: 'password', secret, next: randomUUID() }
assert.equal((await call({ ...rotate, secret: 'incorrect' }, one)).status, 401)
assert.equal((await call({ ...rotate, next: 'short' }, one)).status, 400)
const rotated = await call(rotate, one)
assert.equal(rotated.status, 200)
assert.equal((await call({ action: 'open' }, credentials(rotated))).status, 200)
assert.equal((await call({ action: 'open' }, two)).status, 401)
assert.equal((await call({ action: 'publish', book, revision: 0 }, one)).status, 401)
assert.equal((await call(login)).status, 401)
assert.equal((await call({ action: 'login', secret: rotate.next })).status, 200)
assert.equal((await published()).published, null)
for (const [base, ctx] of [
  ['https://example.com', 'production'],
  ['https://jack-luo.com', 'deploy-preview'],
]) {
  const r = await endpoint(
    new Request(base + '/.netlify/functions/liminal', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: base },
      body: JSON.stringify(login),
    }),
    { deploy: { context: ctx } }
  )
  assert.equal(r.status, 403)
}
console.log('Credential rotation, stale sessions, guest access and preview isolation passed.')

// Optional browser test of the public website build. No network or Live data.
// A fixture origin lets Chromium enforce the same cookie and Origin rules.
if (process.argv.includes('--browser')) {
  const { chromium } = await import('playwright')
  cache.clear()
  const browser = await chromium.launch({ executablePath: process.env.BROWSER_PATH || undefined })
  const base = 'https://edition.example/liminal/'
  const sessions = await Promise.all([browser.newContext(), browser.newContext()])
  const errors = []
  for (const session of sessions)
    await session.route('**/*', async route => {
      const req = route.request()
      if (req.url() === url) {
        const response = await controlled(
          new Request(url, {
            method: req.method(),
            headers: await req.allHeaders(),
            body: req.postData() || undefined,
          })
        )
        return route.fulfill({
          status: response.status,
          headers: Object.fromEntries(response.headers),
          body: await response.text(),
        })
      }
      const filename = req.url().slice(base.length) || 'index.html'
      if (
        req.url().startsWith(base) &&
        /^(?:(?:art|score|audio|fonts)\/)?[a-zA-Z0-9_.-]+$/.test(filename)
      )
        return route.fulfill({
          path: new URL('../dist/liminal/' + filename, import.meta.url).pathname,
        })
      await route.abort()
    })
  const newTab = async (session, hash = '') => {
    const p = await session.newPage()
    p.setDefaultTimeout(12000)
    p.on('pageerror', err => errors.push(err.message))
    await p.goto(base + hash)
    return p
  }
  const action = (p, a) => p.locator(`button[data-action="${a}"]:visible`).first().click()
  const checkReader = async expected => {
    const p = await newTab(sessions[1])
    await p.click('#read')
    await p.waitForSelector('#prose p')
    assert.equal(
      (await p.locator('#prose p').first().textContent()).startsWith('Proof text'),
      expected
    )
    await action(p, 'edit')
    await p.waitForSelector('#secret')
    assert.equal(await p.locator('#copy').inputValue(), '')
    await p.close()
  }
  try {
    const p = await newTab(sessions[0], '#codex')
    await p.fill('#secret', secret)
    await p.click('#visibility')
    assert.equal(await p.getAttribute('#secret', 'type'), 'text')
    await p.click('#visibility')
    assert.equal(await p.getAttribute('#secret', 'type'), 'password')
    await p.click('#login button[type=submit]')
    await p.waitForSelector('#writer:visible')
    await p.getByText('Ryohashi', { exact: true }).first().waitFor()
    const press = (key, value) => p.click(`[data-do="${key}"][data-v="${value}"]`)
    assert.equal(await p.locator('.grid aside select, [name="tags"], [data-do="tag"]').count(), 0)
    assert.equal(await p.locator('.group').count(), 7)
    await press('group', 'Characters')
    assert.equal(await p.locator('.item[data-v="r"]').isVisible(), false)
    for (const name of [
      'Locations',
      'Objects',
      'Rules',
      'Lore',
      'Plot points',
      'Others',
      'Characters',
    ]) {
      await press('category', name)
      assert.equal(await p.locator('.group').count(), 1)
      assert.equal(await p.locator('.group').getAttribute('data-v'), name)
      assert(await p.locator('.item:visible').count())
    }
    await press('new', 'Character')
    assert.equal(await p.inputValue('form [name="type"]'), 'Character')
    assert.equal(await p.locator('form [name="tags"]').count(), 0)
    await p.locator('form [data-do="cancel"]').first().click()
    await p.locator('.wheel').press('ArrowDown')
    assert.match(await p.innerText('.wheel [aria-selected=true]'), /^Prologue/)
    await press('step', '1')
    assert.match(await p.innerText('.wheel [aria-selected=true]'), /^Chapter 1/)
    await p.locator('.wheel').press('Home')
    await p.fill('#query', 'Ryohashi')
    await press('open', 'r')
    await press('portrait', '1')
    assert.match(await p.getAttribute('#portrait', 'src'), /r1\.webp$/)
    await p.locator('.contents').getByText('Relationships', { exact: true }).click()
    assert(await p.locator('dialog article').evaluate(el => el.scrollTop > 0))
    await p.setViewportSize({ width: 375, height: 720 })
    await p.locator('[data-do=browse]').click()
    await press('category', '')
    await p.fill('#query', '')
    await press('category', 'Locations')
    await p.locator('.item').first().click()
    await press('category', 'Characters')
    await press('open', 'y')
    assert.equal(await p.innerText('article h1'), 'Yumi')
    assert(await p.locator('dialog article').evaluate(el => el.scrollWidth <= el.clientWidth))
    await p.setViewportSize({ width: 1280, height: 800 })
    const nav = value => press('nav', value)
    const saved = () => p.locator('#sync:text-is("Saved")').waitFor({ state: 'attached' })
    await p.click('[data-do=editSection][data-v=History]')
    assert(await p.locator('[data-document=History] .ProseMirror:focus').count())
    await p.setViewportSize({ width: 375, height: 812 })
    assert(await p.locator('dialog main').evaluate(el => el.scrollWidth <= el.clientWidth))
    await p.setViewportSize({ width: 1280, height: 800 })
    const doc = p.locator('[data-document=body] .ProseMirror')
    await doc.fill('An author remembers Hiroto.')
    await doc.press('Control+a')
    await p.click('[data-format=bold]')
    await p.click('[data-format=undo]')
    assert.equal(await doc.locator('strong').count(), 0)
    await p.click('[data-format=redo]')
    await p.click('[data-format=link]')
    await p.fill('.linkChooser input', 'Hiroto')
    await p.locator('.linkOptions button').first().click()
    await p.click('form .primary')
    await saved()
    assert.equal(
      await p.innerText('article .richText strong a[data-entry]'),
      'An author remembers Hiroto.'
    )
    await p.click('article .richText strong a[data-entry]')
    assert.equal(await p.innerText('article h1'), 'Hiroto')
    await nav('Plan')
    await p.setViewportSize({ width: 375, height: 812 })
    await p.click('.sceneJump [data-do=index]')
    await press('planChapter', '05')
    assert.equal(await p.locator('.chapters').isVisible(), false)
    await p.locator('.margin summary').first().click()
    await p.click('[data-do=moreTools]')
    assert(await p.locator('[data-v=Insights]').first().isVisible())
    await p.click('[data-do=moreTools]')
    await p.setViewportSize({ width: 1280, height: 800 })
    assert((await p.innerText('.planPage')).includes('The machine on the stairs'))
    assert.equal(await p.locator('.proseEdit').count(), 5)
    const scene = p.locator('#text-1'),
      original = await scene.inputValue()
    assert(original.includes('lilac bow'))
    await press('toScene', '2')
    const second = await p.inputValue('#text-2')
    await p.fill('#text-2', second + ' More.')
    await press('planChapter', '06')
    await press('planChapter', '05')
    assert.equal(await p.inputValue('#text-2'), second + ' More.')
    await saved()
    const savedChapter = () => cache.get('manuscript').data.draft.find(c => c.id === '05').body
    const baseChapter = book.find(c => c.id === '05').body
    assert.equal(savedChapter(), baseChapter.replace(second, second + ' More.'))
    assert.equal((await published()).published, null)
    await p.fill('#text-2', second)
    await press('note', '05:1')
    await p.fill('[data-document=Objective] .ProseMirror', 'Get the home help up the stairs')
    await p.click('form .primary')
    await p.getByText('Get the home help up the stairs', { exact: false }).first().waitFor()
    await nav('Threads')
    await press('storyline', 'consent')
    assert((await p.inputValue('.storyQuestion')).includes('Can a person change an answer?'))
    await p.fill('.storyQuestion', 'Who can withdraw consent?')
    await nav('Insights')
    await press('scale', 'Scenes')
    assert.equal(await p.locator('.wordBars button').count(), 78)
    await press('heat', 'Timeline')
    await p.locator('.heat button[data-do=mentions]:enabled').first().click()
    await p.waitForSelector('#mentions .ref')
    await nav('Timeline')
    assert.equal(await p.locator('details.beat').count(), 36)
    assert.equal(await p.locator('.beat[open]').count(), 0)
    await p.locator('details.beat > summary').first().click()
    const headline = p.locator('details.beat').first().locator('[data-beat=title]')
    const story = p.locator('.beat[open] [data-document=body] .ProseMirror')
    await story.waitFor()
    assert((await story.locator('p').count()) > 1)
    await story.fill('The door opens.')
    await story.press('Enter')
    await story.pressSequentially('Someone waits outside.')
    await headline.fill('The queue changes')
    await saved()
    const articles = () => cache.get('author-codex-v1').data.rows
    assert(
      articles().some(
        a =>
          a.title === 'The queue changes' &&
          a.body === 'The door opens.\n\nSomeone waits outside.' &&
          !a.fields.Consequence
      )
    )
    assert(articles().some(a => a.fields['Story question'] === 'Who can withdraw consent?'))
    await press('expand', '')
    assert.equal(await p.locator('.beat[open]').count(), 36)
    await press('sort', 'story')
    await press('suggest', '05')
    assert.equal(sent.length, 0)
    await press('chatType', 'chat')
    await p.fill('[name=question]', 'What changes?')
    await press('send', '')
    await p.waitForSelector('.reply [data-do=saveTurn]')
    assert((await p.innerText('.reply')).includes('Chapter 5, line 69'))
    await press('chatType', 'event')
    await p.fill('[name=question]', 'What can the porter do?')
    await press('send', '')
    await p.waitForSelector('[data-do=eventTurn][data-v="1"]')
    assert(sent[1].includes('Check the queue'))
    await press('eventTurn', '1')
    assert.equal(await p.inputValue('form [name=title]'), 'A second visitor')
    assert.equal(await p.locator('[data-document=body] .ProseMirror p').count(), 2)
    assert.equal(await p.inputValue('form [name=from]'), '05')
    assert.equal(await p.inputValue('form [name=status]'), 'Idea')
    await p.click('form .primary')
    assert.equal(await p.locator('details.beat').count(), 37)
    await saved()
    await nav('Articles')
    await press('category', 'Objects')
    await p.fill('#query', 'home help')
    await p.click('.item[data-v=homehelp]')
    assert((await p.innerText('dialog article')).includes('lilac bow'))
    await p.click('article [data-do="jump"][data-v="05.019"]')
    const selected = await p
      .locator('.proseEdit:focus')
      .evaluate(el => el.value.slice(el.selectionStart, el.selectionEnd))
    assert.match(selected, /her husband/i)
    await scene.evaluate(el => {
      el.focus()
      const start = el.value.indexOf('At a quarter past eight')
      el.setSelectionRange(start, start + 23)
    })
    await press('revise', '1')
    await p.fill('#instructions', 'Change the hour')
    assert.match(await p.textContent('#exactEdit'), /Hiroto/)
    await p.click('#askEdit')
    await p.waitForSelector('#diff ins')
    assert(sent.at(-1).includes('BEGIN PASSAGE\nAt a quarter past eight\nEND PASSAGE'))
    assert.equal(await scene.inputValue(), original)
    await p.click('#replaceEdit')
    await saved()
    assert.equal(savedChapter(), baseChapter.replace('At a quarter past eight', 'At exactly eight'))
    await press('undoEdit', '')
    await saved()
    assert.equal(savedChapter(), baseChapter)
    await nav('Studio')
    await p.fill('[name=question]', 'Keep this question')
    await nav('Timeline')
    await nav('Studio')
    assert.equal(await p.inputValue('[name=question]'), 'Keep this question')
    await nav('Plan')
    // The Studio target is a precise range, independent of which scene is visible.
    const chooseWriting = async kind => {
      await press('writeTarget', '1')
      await p.click('[data-kind="' + kind + '"]')
    }
    const studioDraft = async (direction = '') => {
      await press('writeMode', 'draft')
      if (direction) await p.fill('[name=question]', direction)
      await press('send', '')
      await p.locator('[data-do=reviewDraft]').last().click()
    }
    const accept = async () => {
      await p.click('#acceptDraft')
      await p.waitForSelector('.reviewDraft', { state: 'detached' })
    }
    await scene.evaluate(el => {
      const from = el.value.indexOf('At a quarter past eight')
      el.setSelectionRange(from, from + 23)
    })
    await chooseWriting('selection')
    await studioDraft('Make it earlier.')
    assert(sent.at(-1).includes('Exact passage:\nAt a quarter past eight\n'))
    await p.fill('.reviewDraft textarea', 'At dawn')
    if (!(await p.locator('.changes').evaluate(el => el.open))) await p.click('.changes summary')
    await p.waitForSelector('.changes ins')
    assert.equal(savedChapter(), baseChapter)
    await accept()
    await saved()
    assert.equal(savedChapter(), baseChapter.replace('At a quarter past eight', 'At dawn'))
    await press('undoEdit', '')
    await saved()
    assert.equal(savedChapter(), baseChapter)
    await nav('Plan')

    await press('addChapter', '')
    await p.fill('.chapterHeading', 'After\nRain')
    assert.equal(await p.inputValue('.chapterHeading'), 'After Rain')
    assert.equal(await p.innerText('.chapters [aria-pressed=true] .chapterName'), 'After Rain')
    await chooseWriting('continue')
    await p.setViewportSize({ width: 375, height: 812 })
    await press('writeMode', 'paths')
    await press('send', '')
    await p.waitForSelector('.turnOptions button')
    assert.match(sent.at(-1), /Previous ending:/)
    assert.match(sent.at(-1), /Chapter 14/)
    assert.match(sent.at(-1), /Voice sample:/)
    assert(sent.at(-1).length < 30000)
    await p.locator('.turnOptions button').first().click()
    assert.equal(await p.inputValue('[name=question]'), 'Stay at the station.')
    await press('send', '')
    await p.locator('.replyTools').nth(1).waitFor()
    await studioDraft('Keep it quiet.')
    assert(sent.at(-1).includes('Stay at the station.'))
    assert(await p.locator('.reviewDraft').evaluate(el => el.clientWidth >= el.scrollWidth))
    assert.equal(cache.get('manuscript').data.draft.at(-1).body, '')
    await p.fill('.reviewDraft textarea', 'The train did not arrive.')
    await p.click('#refineDraft')
    await studioDraft('Let it arrive instead.')
    assert(sent.at(-1).includes('The train did not arrive.'))
    await accept()
    await saved()
    assert.equal(cache.get('manuscript').data.draft.at(-1).body, 'The train arrived.')
    await press('returnPlan', '')
    assert.equal(await p.inputValue('#text-1'), 'The train arrived.')
    await p.click('[data-do=resumeWriting]')
    assert(await p.locator('.writingHead').isVisible())
    await press('returnPlan', '')
    await p.fill('#text-1', 'An edit made in Plan.')
    await nav('Studio')
    await p.locator('[data-do=reviewDraft]').first().click()
    assert(await p.isDisabled('#acceptDraft'))
    await p.click('.reviewDraft [aria-label=Close]')
    await p.setViewportSize({ width: 1280, height: 800 })
    await press('newChat', '')
    await press('writeTarget', '')
    await p.click('[data-do=scratch]')
    await studioDraft('A story about a telescope.')
    assert(
      !/Ryohashi|Hiroto|Chapter 14|Previous ending|Author notes|An edit made in Plan/.test(
        sent.at(-1)
      )
    )
    await accept()
    await press('readStory', '')
    assert.equal(await p.innerText('.storyPages'), 'The train arrived.')
    await p.click('.readStory [aria-label=Close]')
    await nav('Plan')
    assert.equal(await p.inputValue('#text-1'), 'An edit made in Plan.')

    await p.fill('#text-1', 'An opening')
    await p.locator('.sceneJump [data-do=addScene]').click()
    await p.fill('#text-2', 'An ending')
    await saved()
    assert.equal(cache.get('manuscript').data.draft.at(-1).title, 'After Rain')
    assert.equal(cache.get('manuscript').data.draft.at(-1).body, 'An opening\n\n* * *\n\nAn ending')
    await nav('Studio')
    await press('newChat', '')
    await press('writeTarget', '')
    await p.click('[data-do=createChapter]')
    await saved()
    assert.equal(cache.get('manuscript').data.draft.at(-1).body, '')
    assert.match(await p.innerText('.writingHead'), /Chapter 16/)
    await press('returnPlan', '')
    await p.fill('#text-1', 'A final scene')
    await saved()
    await press('exit', '')
    await p.selectOption('#bookSelect', '0')
    await p.click('#openCodex')
    await p.waitForSelector('.grid')
    await p.click('[data-do="exit"]')
    assert.equal((await sessions[0].cookies())[0].httpOnly, true)
    const tab = await newTab(sessions[0])
    await action(tab, 'edit')
    await tab.waitForSelector('#writer:visible')
    await tab.click('[data-do=exit]')
    await p.fill('#copy', 'Proof text')
    await p.click('#openCodex')
    await p.getByText('Ryohashi', { exact: true }).first().waitFor()
    await p.click('[data-do="edit"]')
    await p.fill('form [name="title"]', 'Author-only fixture')
    await p.click('form button.primary')
    await saved()
    await p.click('[data-do="exit"]')
    assert.equal(await p.locator('#copy').inputValue(), 'Proof text')
    await p.click('#openCodex')
    await p.getByText('Author-only fixture', { exact: true }).first().waitFor()
    await p.click('[data-do="exit"]')
    await action(p, 'save')
    await p.waitForFunction(() => document.querySelector('#saveState').textContent === 'Up to date')
    await checkReader(false)
    await tab.fill('#copy', 'Stale text')
    await action(tab, 'save')
    await tab.waitForSelector('#modal[open]')
    assert.match(await tab.innerText('#modal'), /another tab/)
    await action(p, 'publish')
    await p.click('#confirmPub')
    await p.waitForFunction(() => document.querySelector('#saveState').textContent === 'Up to date')
    await checkReader(true)
    await p.setViewportSize({ width: 390, height: 844 })
    await action(p, 'password')
    await p.fill('#oldPassword', secret)
    await p.fill('#newPassword', rotate.next)
    await p.fill('#repeatPassword', rotate.next)
    await p.click('#changePass button[type=submit]')
    await p.waitForSelector('#modal[open]', { state: 'hidden' })
    await action(p, 'logout')
    await p.waitForSelector('#title:visible')
    await action(p, 'edit')
    await p.waitForSelector('#secret')
    await p.fill('#secret', rotate.next)
    await p.click('#login button[type=submit]')
    await p.waitForSelector('#writer:visible')
    await p.click('[data-do=exit]')
    await action(p, 'logout')
    await p.waitForSelector('#title:visible')
    assert.deepEqual(errors, [])
    console.log('Website UI passed. Two author tabs, anonymous access, publishing and logout.')
  } finally {
    await browser.close()
  }
}
