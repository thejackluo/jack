// Run against the self-contained personal copy, no server or account needed.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { chromium, webkit } from 'playwright'
const src = pathToFileURL(process.argv[2]).href
const engine = process.env.WEBKIT ? webkit : chromium
const browser = await engine.launch({ executablePath: process.env.BROWSER_PATH || undefined })
const shots = process.env.LIMINAL_SHOTS
async function test(width, height) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: width < 600,
    reducedMotion: 'reduce',
  })
  const issues = []
  page.on('pageerror', e => {
    issues.push(String(e))
    console.error(e.message)
  })
  page.on('requestfailed', r => {
    const reason = r.failure()?.errorText || ''
    if (
      r.resourceType() === 'image' &&
      r.url().startsWith('blob:') &&
      /aborted|cancelled|canceled/i.test(reason)
    )
      return
    issues.push('Failed ' + r.url().slice(0, 55) + ' ' + reason)
  })
  page.setDefaultTimeout(14000)
  const at = s => page.locator(s).first()
  const click = s => at(s).click()
  const act = name => click(`[data-action="${name}"]:visible`)
  const shot = async label => {
    if (shots) await page.screenshot({ path: `${shots}/${width}-${label}.png` })
  }
  const through = async () => {
    const n = await page.evaluate(() => {
      let n = 0
      const el = document.getElementById('speak')
      while (!el.parentElement.hidden && n < 4000) {
        const ch = sectionOf[state.id]?.n
        if (ch && Number(ch) < 5 && !unlocked.has('y')) {
          const labels = ['place', 'era', 'who'].map(k => document.getElementById(k).textContent)
          if (labels.some(l => /Yumi/i.test(l))) throw Error('Premature label ' + labels)
        }
        el.click()
        n++
      }
      return n
    })
    assert(n > 0 && n < 4000)
    return n
  }
  const find = async k => {
    await click(`[data-clue="${k}"]`)
    await click('#inside .ink[data-action="dismiss"]')
  }
  const trace = async () => {
    const slider = await at('#time').boundingBox()
    await page.mouse.click(slider.x + slider.width / 2, slider.y + slider.height / 2)
    if (!(await at('#exposure').isVisible())) {
      await at('#time').press('Home')
      for (let i = 0; i < 50; i++) await at('#time').press('ArrowRight')
    }
    await act('trace')
    await act('dismiss')
    await click('[data-era="0"]')
  }
  const travel = async k => {
    await act('map')
    await click(`[data-move="${k}"]`)
  }
  const past = () => click('[data-era="1"]')
  const pin = k => click(`[data-pin="${k}"]`)
  try {
    await page.goto(src)
    await shot('cover')
    if (width === 390)
      await page.evaluate(async () => {
        for (const path of Object.keys(off.files).filter(p => p.startsWith('art/'))) {
          const img = new Image()
          img.src = art(path.slice(4, -5))
          await img.decode()
          if (img.naturalWidth < 190) throw Error('Short image ' + path)
        }
      })
    await act('guide')
    assert.equal(await page.locator('[data-article]').count(), 0)
    await act('dismiss')
    await click('#play')
    await click('#speak')
    await shot('intro')
    let lines = 1 + (await through())
    await shot('kitchen')
    await act('guide')
    assert(await page.locator('[data-article="r"]').count())
    assert.equal(await page.locator('[data-article="y"]').count(), 0)
    await act('dismiss')
    const match = async (a, b) => {
      await click('#solve')
      await pin(a)
      await pin(b)
      await click('#submitCase')
    }
    await trace()
    await find('clasp')
    await find('latch')
    await past()
    await find('doodle')
    await find('straw')
    await match('clasp', 'doodle')
    lines += await through()
    assert.doesNotMatch(await at('#event').innerText(), /Yumi/i)
    assert.equal(await page.evaluate(() => unlocked.has('y')), false)
    await shot('canvas')
    await click('[data-sketch="girl"]')
    lines += await through()
    assert.equal(await page.evaluate(() => unlocked.has('y')), false)
    await trace()
    await find('seam')
    await past()
    await find('ball')
    await find('wire')
    await travel('wall')
    await trace()
    await find('glue')
    await past()
    await find('pole')
    await match('wire', 'pole')
    lines += await through()
    assert.equal(await page.evaluate(() => unlocked.get('y')), '04')
    await trace()
    await find('queue')
    await find('axle')
    await past()
    await find('repair')
    await find('flour')
    await match('repair', 'axle')
    lines += await through()
    const linger = async () => {
      for (let k = 0; k < 3; k++) {
        await click('[data-paper="' + k + '"]')
        await click('#backToTable')
      }
      await click('#moveOn')
    }
    await linger()
    lines += await through()
    await shot('game')
    await trace()
    await find('switch')
    await past()
    await find('form')
    await travel('shop')
    await shot('shop')
    await trace()
    await find('ticket')
    await find('soda')
    await past()
    await find('film')
    await click('#solve')
    await pin('form')
    await pin('ticket')
    await at('#seconds').fill('50')
    await click('#submitCase')
    assert.match(await at('#feedback').textContent(), /timer/)
    await shot('case')
    await at('#seconds').fill('47')
    await click('#submitCase')
    await page.reload()
    await click('#play')
    lines += await through()
    await linger()
    lines += await through()
    await shot('transfer')
    await click('[data-stop="1"]')
    await click('[data-stop="0"]')
    await click('[data-stop="4"]')
    await click('#keepSlip')
    lines += await through()
    await act('map')
    assert(await at('[data-move="beach"]').isDisabled())
    await act('dismiss')
    await trace()
    await find('purse')
    await past()
    await find('desk')
    await travel('park')
    await trace()
    await find('frame')
    await past()
    await shot('park')
    await find('photo')
    await find('name')
    await travel('beach')
    await trace()
    await act('notes')
    await act('extra')
    assert.match(await at('#inside').textContent(), /loose floorboard/)
    await act('dismiss')
    await find('card')
    await past()
    await find('tower')
    assert.match(await at('#evidence').innerText(), /25/)
    await click('#solve')
    await pin('tower')
    await pin('card')
    await click('#submitCase')
    lines += await through()
    await shot('radio')
    await click('#short')
    await click('#long')
    assert.match(await at('#reply').textContent(), /Echo/)
    for (let i = 0; i < 2; i++) {
      const gaps = await page.locator('.pulses span').allTextContents()
      assert.equal(gaps.length, 2)
      for (const gap of gaps.reverse()) await click('#' + gap)
    }
    lines += await through()
    for (const end of ['keep', 'send', 'hand']) {
      await click(`[data-ending="${end}"]`)
      lines += await through()
      if (end !== 'hand') await click('#rewind')
      else {
        await linger()
        lines += await through()
      }
    }
    await shot('end')
    await act('guide')
    await click('[data-filter="Map"]')
    await shot('map')
    await click('[data-article="hotel"]')
    await act('dismiss')
    await act('menu')
    await click('#inside [data-action="cast"]')
    await click('[data-cast="y"]')
    await click('#expression')
    await click('#outfit')
    await shot('cast')
    await act('dismiss')
    assert.match(await at('#event').innerText(), /3 \/ 3/)
    await click('#coda')
    await at('#page h1').waitFor()
    assert.equal(await at('#page h1').innerText(), 'Sundays')
    await click('#list')
    assert.equal(await page.locator('[data-index]').count(), 15)
    await click('[data-index="1"]')
    await shot('book')
    await act('mark')
    await act('find')
    await at('#query').fill('swing')
    await click('[data-result]')
    await click('#list')
    await click('[data-bm="0"]')
    await act('typeset')
    await click('[data-paper-set="night"]')
    await click('[data-size="2"]')
    await act('dismiss')
    await shot('night')
    await act('edit')
    await click('[data-do=exit]')
    const previous = await at('#copy').inputValue(),
      changed = 'Private proof <b>text</b>\n\n' + previous
    await at('#copy').fill(changed)
    await act('proof')
    assert.equal(await page.locator('#prose b').count(), 0)
    await act('home')
    await act('save')
    await act('closeEditor')
    assert.doesNotMatch(await at('#prose').textContent(), /Private proof/)
    await act('edit')
    await click('[data-do=exit]')
    assert.equal(await at('#copy').inputValue(), changed)
    await shot('desk')
    if (height === 844) {
      const [file] = await Promise.all([page.waitForEvent('download'), act('export')])
      const data = await file.path()
      await act('versions')
      await at('#upload').setInputFiles(data)
      await click('#allowImport')
      await at('#bookSelect').selectOption('1')
      assert.equal(await at('#copy').inputValue(), changed)
    }

    await act('publish')
    await click('#confirmPub')
    await act('closeEditor')
    assert.match(await at('#prose').textContent(), /Private proof/)
    await act('edit')
    await click('[data-do=exit]')
    await act('versions')
    await click('[data-rev="-1"]')
    assert.equal(await at('#copy').inputValue(), previous)
    await act('save')
    await act('closeEditor')
    await act('home')
    await act('music')
    for (const track of ['street', 'orders', 'salt', 'table', 'sunday', 'chase'])
      await click(`[data-track="${track}"]`)
    await page.waitForFunction(
      () =>
        ['street', 'orders', 'salt', 'table', 'sunday', 'chase'].every(k => bank[k]?.gain) &&
        ctx.state === 'running'
    )
    await act('dismiss')
    await click('#play')
    await act('menu')
    await click('#inside [data-action="chapters"]')
    await click('[data-scene="c02"]')
    await click('#speak')
    for (let n = 0; n < 18 && !(await at('.actor').isVisible()); n++) await click('#speak')
    await shot('walk')
    assert.equal(await at('#who').textContent(), 'The girl')
    const line = await at('#words').textContent()
    await page.reload()
    await click('#play')
    assert.equal(await at('#words').textContent(), line)
    await act('menu')
    await click('#inside [data-action="chapters"]')
    await click('[data-scene="c14"]')
    await shot('sundays')
    await act('menu')
    await act('notes')
    assert.equal(await page.locator('[data-kept]').count(), 9)
    await click('[data-kept="shelf.0"]')
    assert.match(await page.locator('#inside').innerText(), /forty/i)
    await act('dismiss')
    assert.deepEqual(issues, [])
    console.log(
      `${width}×${height} • ${lines} beats, 25 clues, hotel ticket, 9 traces, bonus chapter, 3 endings, resume, reader, draft/preview/publish & all music passed.`
    )
  } catch (e) {
    await shot('failure').catch(() => {})
    console.error((await page.locator('body').innerText()).slice(0, 700))
    throw e
  } finally {
    await page.close()
  }
}
try {
  for (const dims of [
    [390, 844],
    [1366, 800],
    [844, 390],
  ])
    await test(...dims)
} finally {
  await browser.close()
}
