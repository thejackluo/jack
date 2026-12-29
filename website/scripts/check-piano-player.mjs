// Test the built player with the original sketch lengths deliberately put back into the page.
// Serve dist on a local HTTP server with byte-range support before running this script.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium, webkit } from 'playwright'

const base = new URL('/music/', process.argv[2] || 'http://127.0.0.1:4321')
const engine = process.env.WEBKIT ? webkit : chromium
const browser = await engine.launch({ executablePath: process.env.BROWSER_PATH || undefined })
const editions = [
  ['008', 9, '1:03', 32, 47],
  ['010', 16, '1:30', 36, 78],
  ['004', 81, '1:42', 23, 94],
]
const errors = []
try {
  for (const width of [390, 1280]) {
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      hasTouch: width < 500,
      isMobile: width < 500,
      reducedMotion: width < 500 ? 'reduce' : 'no-preference',
    })
    page.setDefaultTimeout(10000)
    page.on('pageerror', e => errors.push(e.message))
    const shot = async (name, selector) => {
      if (process.env.PIANO_SHOTS)
        await page
          .locator(selector)
          .screenshot({ path: process.env.PIANO_SHOTS + '/' + width + '-' + name + '.png' })
    }
    await page.route(base.href, async route => {
      const response = await route.fetch()
      const html = (await response.text()).replace(
        /(<script[^>]*id="collection"[^>]*>)(.*?)(<\/script>)/s,
        (_, open, body, close) => {
          const data = JSON.parse(body)
          for (const [id, old] of editions) data.tracks.find(t => t.id === id).duration = old
          return open + JSON.stringify(data).replaceAll('<', '\\u003c') + close
        }
      )
      await route.fulfill({ response, body: html })
    })
    await page.goto(base.href + '#music/008', { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('#tracks .track', { state: 'attached' })
    assert.equal(
      await page.evaluate(
        () =>
          JSON.parse(document.querySelector('#collection').textContent).tracks.find(
            t => t.id === '008'
          ).duration
      ),
      9
    )
    const drag = (selector, seconds) =>
      page.locator(selector).evaluate((el, t) => {
        el.value = String(t)
        el.dispatchEvent(new Event('input'))
      }, seconds)
    for (const [id, , duration, count, later] of editions) {
      if (id === '008') await page.locator('#play').click()
      else await page.locator('#tracks button').filter({ hasText: id }).first().click()
      await page.waitForFunction(
        id =>
          document.querySelector('#trackTitle').textContent.startsWith(id) &&
          document.querySelector('#flow').currentTime > 0 &&
          !document.querySelector('#flow').paused,
        id
      )
      await page.locator('#play').click()
      await page.waitForFunction(() => document.querySelector('#flow').paused)
      const times = await page.evaluate(() => {
        const $ = s => document.querySelector(s)
        return [
          $('#duration').textContent,
          $('#length').textContent,
          $('.track.selected time').textContent,
          Number($('#seek').max),
          Number($('#concertSeek').max),
          $('#flow').duration,
        ]
      })
      console.log(engine.name(), width, id, JSON.stringify(times))
      assert.deepEqual(times.slice(0, 3), [duration, duration, duration])
      assert.ok(times.slice(3, 5).every(t => Math.abs(t - times[5]) < 0.01))
      await drag('#seek', later)
      await page.waitForFunction(
        t => Math.abs(document.querySelector('#flow').currentTime - t) < 0.2,
        later
      )
      assert.equal(
        await page.locator('#current').innerText(),
        await page.locator('#elapsed').textContent()
      )
      assert.ok(
        (await page.locator('#seek').getAttribute('aria-valuetext')).endsWith(' of ' + duration)
      )
      await shot(id + '-clock', '#music .studio .mix')
      await page.locator('#watchPiano').click()
      await page.waitForSelector('#concert[open]')
      await drag('#concertSeek', later - 4)
      await page.waitForFunction(
        t => Math.abs(document.querySelector('#flow').currentTime - t) < 1,
        later - 4
      )
      await page.locator('#leavePiano').click()
      await page.waitForSelector('#concert[open]', { state: 'hidden' })
      await page.locator('#flow').evaluate(el => el.pause())
      await drag('#seek', 0)
      await page.locator('[data-view="sheet"]').click()
      await page.waitForFunction(id => {
        const el = document.querySelector('#engraving')
        return el.src.includes('/' + id + '.svg') && el.complete && el.naturalWidth > 0
      }, id)
      const bars = JSON.parse(readFileSync('public/assets/audio/rolls/' + id + '.json')).bars
      assert.equal(bars.length, count)
      for (let n = 1; n <= count; n++) {
        if (n > 1) await page.locator('#barNext').evaluate(el => el.click())
        await page.waitForFunction(
          label => document.querySelector('#barCount').textContent === label,
          'Measure ' + n + ' of ' + count
        )
        const [current, visible] = await page.evaluate(() => {
          const r = document.querySelector('.sheetWindow').getBoundingClientRect()
          const i = document.querySelector('.sheetLine i').getBoundingClientRect()
          return [
            document.querySelector('#flow').currentTime,
            i.x + i.width / 2 >= r.left && i.x + i.width / 2 <= r.right,
          ]
        })
        assert.ok(
          Math.abs(current - bars[n - 1] / 1000) < 0.25 && visible,
          JSON.stringify({ id, n, current, visible })
        )
        if ([1, Math.ceil(count / 2), count].includes(n))
          await shot(id + '-score-' + n, '#sheetView')
      }
      assert.ok(await page.locator('#barNext').isDisabled())
      await page.locator('#barBack').click()
      assert.equal(
        await page.locator('#barCount').textContent(),
        'Measure ' + (count - 1) + ' of ' + count
      )
      for (const [link, ext] of [
        ['downloadScore', 'pdf'],
        ['downloadMidi', 'mid'],
        ['downloadAudio', 'mp3'],
      ]) {
        const el = page.locator('#' + link)
        assert.ok(await el.isVisible())
        const url = new URL(await el.getAttribute('href'), base)
        assert.equal(url.pathname, '/assets/audio/' + id + '.' + ext)
        const response = await page.request.get(url.href)
        assert.ok(response.ok())
        assert.ok(
          (await response.body()).equals(readFileSync('public' + url.pathname)),
          id + '.' + ext
        )
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await page.locator('[data-view="piano"]').click()
      console.log(id, 'passed', count, 'measure jumps, both clocks, seeks and downloads')
    }
    await page.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
