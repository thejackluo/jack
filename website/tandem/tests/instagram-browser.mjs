import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { serve } from '../serve.mjs'
import { inbox } from '../../public/tandem/instagram.mjs'
const { chromium } = createRequire(import.meta.url)('playwright')
const server = await serve(
  new URL('../../public/', import.meta.url),
  0,
  () => new Response('', { status: 503 }),
)
const root = 'http://127.0.0.1:' + server.address().port + '/tandem/'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ['--disable-dev-shm-usage', '--no-proxy-server'],
})
const desktop = await browser.newContext({
  viewport: { width: 1366, height: 816 },
  screen: { width: 1366, height: 860 },
})
const p = await desktop.newPage()
const errors = [],
  visits = []
p.on('pageerror', (e) => errors.push(e.message))
p.setDefaultTimeout(7500)
desktop.setDefaultTimeout(7500)
await desktop.route('**/*', async (r) => {
  const req = r.request()
  if (req.url().startsWith(root)) return r.continue()
  if (req.url() === new URL('/tandem-link', root).href) {
    visits.push({ url: req.url(), method: req.method() })
    return r.continue()
  }
  visits.push({ url: req.url(), method: req.method(), referer: req.headers().referer })
  if (!req.url().startsWith('https://www.instagram.com/')) return r.abort()
  await r.fulfill({
    contentType: 'text/html',
    body: '<!doctype html><title>Test destination</title><p>Destination</p>',
  })
})
const shot = async (label) => {
  if (process.env.TANDEM_SHOTS)
    await p.screenshot({ path: process.env.TANDEM_SHOTS + label + '.png', fullPage: true })
}
async function checkLanding(page, destination) {
  await page.waitForURL(destination)
  await page.getByText('Destination').waitFor()
  assert.deepEqual(visits.at(-1), { url: destination, method: 'GET', referer: undefined })
  assert.ok(await page.evaluate(() => window.opener === null && !document.referrer))
}
async function windowFrom(selector, destination) {
  const [created] = await Promise.all([desktop.waitForEvent('page'), p.click(selector)])
  await checkLanding(created, destination)
  await created.close()
}
try {
  await p.goto(root + 'instagram/')
  await p.waitForSelector('#side')
  await p.evaluate(() => document.fonts.ready)
  for (const [width, height] of [
    [1366, 816],
    [1024, 728],
    [390, 844],
    [320, 640],
  ]) {
    await p.setViewportSize({ width, height })
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth))
    await shot('inbox' + width)
  }
  await p.setViewportSize({ width: 1366, height: 816 })
  assert.deepEqual(visits, [])
  await windowFrom('#side', inbox)
  await p.click('summary')
  await p.fill('#destination', 'https://unrelated.example/test')
  assert.equal(await p.getAttribute('#go', 'href'), null)
  await p.fill('#destination', '@test.name')
  assert.equal(await p.getAttribute('#go', 'href'), 'https://www.instagram.com/test.name/')
  await shot('jump')
  await windowFrom('#chatSide', 'https://www.instagram.com/test.name/')
  await p.fill('#destination', 'https://instagram.com/direct/t/0011223344556677889900/?source=test#discard')
  assert.equal(visits.length, 2)
  await p.press('#destination', 'Enter')
  await checkLanding(p, 'https://www.instagram.com/direct/t/0011223344556677889900/')
  await p.goto(root + 'instagram/')
  await p.evaluate(() => {
    window.open = () => null
  })
  await p.click('#side')
  assert.match(await p.innerText('#tip'), /regular link/)
  await p.click('#inbox')
  await checkLanding(p, inbox)
  console.log(
    'PASS standard inbox, optional profile or thread, side windows, opening isolation, no initial pairing or third party request',
  )
  await p.goto(root)
  await p.waitForSelector('#ended')
  await windowFrom('.ig-shortcut a:first-child', inbox)
  assert.equal(await p.getAttribute('.ig-shortcut a:last-child', 'href'), './instagram/')
  assert.deepEqual(errors, [])
  assert.equal(visits.length, 6) // Five navigations plus the simulated pairing outage
  console.log('PASS inbox works independently when pairing is unavailable')
} finally {
  await browser.close()
  server.close()
}
