// Public website checks. Uses an empty browser profile and never signs in.
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const root = new URL(process.argv[2] || 'http://127.0.0.1:4321/liminal/').href
const engine = process.env.WEBKIT ? webkit : chromium
const browser = await engine.launch({ executablePath: process.env.BROWSER_PATH || undefined })
const errors = []
try {
  const page = await browser.newPage({
    // WebKit bypasses page.route fixtures on worker-controlled pages. Exercise
    // the real worker and offline network separately in check-liminal-offline.
    serviceWorkers: process.env.WEBKIT ? 'block' : 'allow',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => {
    if (r.status() >= 400) errors.push([r.status(), r.url()])
  })
  page.setDefaultTimeout(16000)
  const shot = async name => {
    if (process.env.LIMINAL_SHOTS)
      await page.screenshot({ path: process.env.LIMINAL_SHOTS + '/' + name + '.png' })
  }
  // Exercise both publication states in a blank profile without publishing
  // anything. The live check covers the actual guest endpoint separately.
  let publication = null
  await page.route(new URL('/.netlify/functions/liminal', root).href, route =>
    route.fulfill({ json: { ok: true, published: publication } })
  )
  const ready = () =>
    page.evaluate(async () => {
      await document.fonts.ready
      await loadBook
    })
  await page.goto(root)
  await ready()
  assert.equal(await page.locator('#title h1').innerText(), 'Limbinal')
  assert.equal(await page.evaluate(() => !!off || personal), false)
  publication = await page.evaluate(() => {
    const prior = { id: '01', p: 129 }
    localStorage.setItem('last-orders.3.read', JSON.stringify(prior))
    localStorage.setItem('last-orders.3.marks', JSON.stringify([{ ...prior, quote: 'Last line' }]))
    return [
      {
        ...baseBook[1],
        body: Array.from({ length: 130 }, (_, i) => 'Reading copy ' + i).join('\n\n'),
      },
    ]
  })
  await page.reload()
  await ready()
  assert.deepEqual(
    await page.evaluate(() => [book.length, publishedPosition().p, marks[0].p]),
    [1, 129, 129]
  )
  await page.click('#read')
  assert.equal(await page.locator('[data-p="129"]').innerText(), 'Reading copy 129')
  assert.equal(await page.locator('#prose [data-say]').count(), 0)
  assert(await page.locator('#pageSound').isHidden())
  publication = null
  await page.evaluate(() => {
    localStorage.clear()
    localStorage.setItem(
      'last-orders.3.case',
      JSON.stringify({ id: 'c01', step: 6, log: ['c01.6'], records: ['hand'] })
    )
    localStorage.setItem('last-orders.3.read', JSON.stringify({ id: '01', p: 3 }))
    localStorage.setItem(
      'last-orders.3.marks',
      JSON.stringify([{ id: '01', p: 3, quote: 'Old quote' }])
    )
    localStorage.setItem('last-orders.3.lex', JSON.stringify([['clock', '01']]))
  })
  await page.reload()
  await ready()
  const progress = await page.evaluate(() => [
    state.id,
    state.step,
    state.records,
    state.log,
    publishedPosition(),
    marks[0].p,
    unlocked.has('clock'),
  ])
  assert.deepEqual(progress, ['c01', 7, ['hand'], ['c01.7'], { id: '01', p: 5 }, 5, true])
  await page.reload()
  await ready()
  assert.equal(await page.evaluate(() => state.step), 7)
  await page.click('#play')
  await page.evaluate(() => enter('open', 2))
  await page.waitForFunction(
    () =>
      jpSpeaking &&
      takes.active() &&
      sceneAudio.loops.get('rain')?.node &&
      sceneAudio.loops.get('awning')?.node
  )
  assert.match(await page.locator('#words').innerText(), /Oh, thank God/)
  await page.evaluate(() => {
    if (Object.keys(fieldCards).length !== 10 || lexicon.length !== 100) throw Error('Card count')
    if (unlocked.has('w')) throw Error('Cast revealed too early')
    discover('Fuka', '05')
    actions.cast()
  })
  assert.equal(await page.locator('[data-cast=w]').count(), 0)
  await page.click('[data-cast=f]')
  assert.equal(await page.locator('#inside .fieldCard dd').count(), 3)
  await shot('cast-fuka')
  await page.click('#inside [data-action=dismiss]')
  await page.click('#game .home')
  await page.click('#title [data-action="music"]')
  await page.click('button[data-action=samples]')
  const samples = page.frameLocator('dialog iframe')
  await samples.locator('#voiceA').click()
  await page
    .frames()
    .find(frame => frame.url().includes('/samples/'))
    .waitForFunction(() => document.querySelector('#progress').value > 0)
  await samples.locator('#effectsBtn').click()
  await samples.locator('#play').click()
  await page.locator('dialog[open] > button').click()
  await page.click('#listen')
  await page.waitForSelector('#sound')
  await page.evaluate(() => document.fonts.ready)
  await shot('read-with-sound')
  await page.click('#sound')
  await page.waitForFunction(
    () => player.loops.get('rain')?.node?.buffer.duration > 0 && ctx.state === 'running'
  )
  await page.click('#par1 .voice')
  await page.waitForFunction(() => player.voice?.buffer.duration > 0 && pi === 1)
  await page.click('#play')
  await page.click('#pin')
  await page.click('#opener .plate')
  const expanded = page.locator('#enlarge img')
  await expanded.evaluate(el => el.decode())
  assert.match(await expanded.getAttribute('src'), /p-white.webp/)
  await page.click('[data-cmd=view-wide]')
  await expanded.evaluate(el => el.decode())
  assert.match(await expanded.getAttribute('src'), /\/white.webp/)
  await page.click('[data-cmd=closeArt]')
  await page.click('#toolbar [data-cmd=toc]')
  await page.click('[data-cmd=jump-1]')
  await page.locator('[data-im=detail-breakfast]').click()
  assert(await page.locator('#artSwitch').isHidden())
  await page.click('[data-cmd=closeArt]')
  await page.evaluate(() => {
    window.scrollTo(0, 0)
  })
  await shot('chapter-one')
  await page.locator('[data-term=r]').first().click()
  assert.equal(await page.locator('.panel .fieldCard dt').count(), 3)
  await shot('card-ryohashi')
  await page.evaluate(() => m.close())
  assert.equal(await page.evaluate(() => Object.values(terms).filter(t => t.card).length), 10)
  const media = await page.evaluate(async () => {
    const counts = { voices: 0, actions: 0, words: 0 }
    for (let n = 0; n < ch.length; n++) {
      build(n, 0)
      for (const x of ch[n].rows) {
        if (x.v) counts.voices++
        if (x.fx) counts.actions++
        counts.words += x.t.split(/\s+/).length
      }
      await Promise.all(
        [...document.querySelectorAll('.plate')].map(el => {
          el.loading = 'eager'
          return el.decode()
        })
      )
    }
    return counts
  })
  assert.deepEqual(media, { voices: 841, actions: 343, words: 42214 })
  console.log(
    'Save migration, sample playback, game voice, ambience and sound reader passed',
    media
  )
  await page.goto(root + 'gallery/')
  for (const w of [390, 1440]) {
    await page.setViewportSize({ width: w, height: w === 390 ? 844 : 900 })
    const seen = await page.evaluate(async () => {
      const seen = new Set()
      for (let i = 0; i < records.length; i++) {
        show(i)
        for (const img of document.querySelectorAll('.plate:not([hidden]) img')) {
          await img.decode()
          seen.add(img.dataset.key)
        }
        if (document.body.scrollWidth > innerWidth) throw Error('Gallery overflow ' + i)
      }
      show(records.findIndex(row => row[2] === 'road'))
      return seen.size
    })
    assert.equal(seen, 95)
    await page.click('#other')
    await page.click('#right')
    await page.locator('#focus img').evaluate(el => el.decode())
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#saveBig')])
    assert.equal(download.suggestedFilename(), 'Limbinal-p-road-then.webp')
    await page.click('#close')
    await shot('gallery-' + w)
  }
  await page.goto(root)
  await page.evaluate(async () => {
    await document.fonts.ready
    await loadBook
  })
  await shot('wide-title')
  assert.deepEqual(errors, [])
  console.log('All 95 gallery images, paired memories and portrait download passed.')
} finally {
  await browser.close()
}
