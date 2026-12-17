// Run after npm run build. Override JOURNAL_DIST for a custom Astro output directory.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const dist = resolve(fileURLToPath(new URL('..', import.meta.url)), process.env.JOURNAL_DIST || 'dist')
const origin = 'https://journal.test'
const photos = JSON.parse(await readFile(new URL('../src/data/journal-photos.json', import.meta.url), 'utf8'))
const browser = await chromium.launch()
try {
  for (const viewport of [
    { width: 1360, height: 910 },
    { width: 393, height: 852 },
  ]) {
    const page = await browser.newPage({
      viewport,
      hasTouch: true,
      reducedMotion: 'reduce',
      colorScheme: 'light',
    })
    const errors = [],
      fetched = []
    page.on('pageerror', (error) => errors.push(error.message))
    // Exercise the actual generated permalinks without network access or analytics.
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url())
      if (url.origin !== origin || url.pathname.includes('favicon')) return route.abort()
      if (/^\/writing\/[^/]+\/$/.test(url.pathname)) fetched.push(url.pathname)
      const name = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '')
      await route.fulfill({ path: resolve(dist, name) })
    })
    const settle = async () => {
      await page.waitForSelector('html.ready #journal:not([aria-busy])')
      await page.evaluate(async () => {
        await document.fonts.ready
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      })
    }
    const view = () => page.getAttribute('#journal', 'data-view')
    const position = () =>
      page
        .locator('#counter')
        .innerText()
        .then((value) => value.split(' / ').map(Number))
    await page.goto(origin + '/writing/')
    await settle()
    assert.equal(await view(), 'cover')
    assert.equal(await page.locator('.open svg').count(), 0)
    assert.ok(await page.locator('#paper').evaluate(el => getComputedStyle(el).backgroundImage.includes('gradient')))
    await page.evaluate(() => {
      const paper = document.getElementById('paper')
      for (const deltaY of [80, 30, 24, 12, 3])
        paper.dispatchEvent(new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true }))
    })
    await settle()
    assert.equal(await view(), 'index')
    assert.equal((await position())[0], 1)
    assert.deepEqual(fetched, [])
    assert.equal(await page.locator('#paper').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(255, 255, 255)')
    assert.equal(await page.locator('.choice').first().evaluate(el => getComputedStyle(el).color), 'rgb(37, 35, 31)')
    await page.locator('#paper').evaluate((paper) => {
      for (const [type, y] of [
        ['touchstart', 390],
        ['touchend', 260],
      ]) {
        const touch = new Touch({ identifier: 0, target: paper, clientX: 150, clientY: y })
        paper.dispatchEvent(
          new TouchEvent(type, {
            bubbles: true,
            touches: type === 'touchstart' ? [touch] : [],
            changedTouches: [touch],
          }),
        )
      }
    })
    assert.equal((await position())[0], 2)
    await page.keyboard.press('PageUp')
    await page.keyboard.press('/')
    await page.fill('#search', 'graduation for dropouts')
    await page.selectOption('#tag', 'startups')
    await page.selectOption('#year', '2026')
    assert.equal(await page.locator('#entries li').count(), 1)
    const entry = await page.innerText('.choice .number')
    const url = await page.getAttribute('.choice', 'href')
    await page.click('.choice')
    await settle()
    assert.equal(await view(), 'essay')
    assert.equal(await page.innerText('#folio'), entry)
    assert.deepEqual(fetched, [url])
    assert.equal(new URL(page.url()).pathname, url)
    assert.ok((await position())[1] > 2)
    await page.keyboard.press('PageDown')
    assert.equal((await position())[0], 2)
    assert.ok(await page.locator('#frame').evaluate((frame) => frame.scrollLeft >= frame.clientWidth))
    assert.equal(await page.getAttribute('#images', 'aria-pressed'), 'true')
    await page.click('#images')
    await settle()
    assert.equal(await page.locator('#story figure:visible').count(), 0)
    assert.equal(await page.locator('#story img:visible').count(), 0)
    await page.click('#images')
    await settle()
    assert.equal((await position())[0], 2)
    await page.click('#theme')
    assert.equal(await page.getAttribute('html', 'data-theme'), 'dark')
    await page.goBack()
    await settle()
    assert.equal(await view(), 'index')
    assert.equal(await page.inputValue('#search'), 'graduation for dropouts')
    await page.goForward()
    await settle()
    assert.equal((await position())[0], 2)
    await page.goto(origin + url)
    await settle()
    assert.equal(await view(), 'essay')
    assert.equal((await position())[0], 1)
    assert.equal(await page.getAttribute('html', 'data-theme'), 'dark')
    const pagesWithPhoto = (await position())[1]
    const photo = page.locator('#story figure .photo')
    for (let i = 1; i < pagesWithPhoto; i++) {
      const visible = await photo.evaluate(el => {
        const rect = el.getBoundingClientRect()
        const edge = document.querySelector('#frame').getBoundingClientRect()
        return rect.right > edge.left && rect.left < edge.right
      })
      if (visible) break
      await page.keyboard.press('PageDown')
    }
    await photo.locator('img').evaluate(image => image.decode())
    await photo.click()
    assert.ok(await page.isVisible('#viewer'))
    await page.keyboard.press('Escape')
    assert.equal(await view(), 'essay')
    await page.click('#images')
    await page.reload()
    await settle()
    assert.equal(await page.getAttribute('#images', 'aria-pressed'), 'false')
    assert.equal(await page.locator('#story figure:visible').count(), 0)
    await page.click('#images')
    await settle()
    assert.equal((await position())[1], pagesWithPhoto)
    assert.deepEqual(errors, [])
    // Come from the cover so a same-URL reload cannot restore a previous reading position.
    await page.goto(origin + '/writing/')
    await settle()
    // Simulate a cold permalink visit with the fonts still in flight.
    let release
    const fonts = new Promise((resolve) => {
      release = resolve
    })
    await page.route('**/*.woff2', async (route) => {
      await fonts
      await route.fallback()
    })
    try {
      await page.goto(origin + url, { waitUntil: 'domcontentloaded' })
      await page.waitForSelector('html.ready #reader')
      assert.equal((await position())[0], 1)
      await page.keyboard.press('PageDown')
      assert.equal((await position())[0], 2)
    } finally {
      release()
    }
    await settle()
    if (viewport.width === 1360) {
      // Exercise actual published assets, with outside hosts blocked.
      for (const { file } of photos) {
        await page.evaluate(async file => {
          const image = new Image()
          image.src = '/journal/photos/' + file
          await image.decode()
          if (!image.naturalWidth) throw new Error('Undecodable photo ' + file)
        }, file)
      }
    }
    await page.close()
    console.log('Journal checks passed at width', viewport.width)
  }
} finally {
  await browser.close()
}
