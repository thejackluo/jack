// Run with a local Astro build or a deploy preview, e.g.
// node scripts/check-projects.mjs http://localhost:4321
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'

const origin = new URL(process.argv[2] || 'http://localhost:4321').origin
const covers = JSON.parse(await readFile(new URL('../src/data/project-covers.json', import.meta.url)))
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined })
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  // Check real hrefs without navigating to third parties, playing videos or recording visits.
  await page.route('**/*', (route) => {
    const req = route.request()
    const url = new URL(req.url())
    if (
      url.origin !== origin ||
      req.method() !== 'GET' ||
      req.resourceType() === 'media' ||
      url.pathname.startsWith('/.netlify/')
    )
      return route.abort()
    return route.continue()
  })
  const current = async (id) => {
    await page.waitForFunction((id) => {
      const current = document.querySelector('#work:not([hidden])')
      return (
        location.pathname + location.hash === '/projects/#work/' + id &&
        current?.querySelector('.readProject')?.pathname === '/projects/' + id + '/'
      )
    }, id)
  }
  await page.goto(origin + '/projects/#work/tandem', { waitUntil: 'domcontentloaded' })
  await current('tandem')
  const projects = await page.evaluate(
    () => JSON.parse(document.querySelector('#collection').textContent).projects
  )
  assert.deepEqual(projects.map((p) => p.id).sort(), Object.keys(covers).sort())
  const projectLinks = (tab) =>
    tab.locator('#quick a[data-work]').evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  assert.deepEqual(await projectLinks(page), projects.map((p) => '/projects/#work/' + p.id))
  const fallback = await browser.newPage({ javaScriptEnabled: false })
  await fallback.route('**/*', (route) =>
    route.request().isNavigationRequest() && new URL(route.request().url()).origin === origin
      ? route.continue()
      : route.abort()
  )
  await fallback.goto(origin + '/projects/', { waitUntil: 'domcontentloaded' })
  assert.deepEqual(await projectLinks(fallback), projects.map((p) => '/projects/' + p.id + '/'))
  await fallback.close()
  const work = page.locator('#work')
  const shot = work.locator('.projectShot img')
  assert.equal(await shot.getAttribute('src'), '/media/tandem-web-inbox.jpg')
  assert.deepEqual(
    await work
      .locator('.workActions a')
      .evaluateAll((links) => links.slice(0, 3).map((a) => a.pathname)),
    ['/tandem-inbox/', '/tandem/', '/tandem/instagram/']
  )
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 })
    for (let count = 0; count < projects.length; count++) {
      const id = new URL(page.url()).hash.split('/')[1]
      const project = projects.find((p) => p.id === id)
      assert.ok(project)
      await shot.evaluate((img) => img.decode())
      assert.ok(await shot.isVisible(), 'Missing image for ' + id)
      assert.equal(await work.locator('.projectMethod p').textContent(), covers[id].how)
      assert.ok(covers[id].how?.length > 80)
      assert.equal(await work.locator('#demo,[data-try]').count(), 0)
      const actions = work.locator('.workActions a')
      const expected = project.links.filter(
        ([, url]) => !project.youtube || url !== 'https://www.youtube.com/watch?v=' + project.youtube
      )
      if (!project.links.length) expected.push(['Read the full write-up →', '/projects/' + id + '/'])
      assert.deepEqual(
        await actions.evaluateAll((links) => links.map((a) => [a.textContent, a.getAttribute('href')])),
        expected
      )
      assert.ok(await actions.first().isVisible())
      assert.equal(
        await work.locator('[data-film]').count(),
        Number(!!(project.video || project.youtube))
      )
      if (project.video || project.youtube) {
        const toggle = work.locator('[data-film]')
        await toggle.click()
        const media = work.locator('#filmDemo video, #filmDemo iframe')
        assert.equal(
          await media.getAttribute('src'),
          project.video || 'https://www.youtube-nocookie.com/embed/' + project.youtube + '?autoplay=1'
        )
        assert.ok(await media.isVisible())
        await toggle.click()
        assert.equal(await media.count(), 0)
        assert.ok(await shot.isVisible())
      }
      assert.ok(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        id + ' at ' + width
      )
      const next = work.locator('.workTrail a').last()
      const nextId = (await next.getAttribute('href')).split('#work/')[1]
      await next.click()
      await current(nextId)
    }
    await current('tandem')
    console.log('PASS', projects.length, 'project routes, links and tech descriptions at', width)
  }
  await work.getByText('Back to projects', { exact: true }).click()
  const overview = page.locator('#choice a').first()
  await overview.waitFor()
  assert.equal(await overview.getAttribute('href'), '/projects/#work/tandem')
  assert.ok(await page.locator('#choice a[target]').isVisible())
  assert.equal(await page.locator('#projects a[href$="/try"]').count(), 0)
  await overview.click()
  await current('tandem')
  await page.goBack()
  await overview.waitFor()
  await page.goForward()
  await current('tandem')
  await page.goto(origin + '/#work/tandem/try', { waitUntil: 'domcontentloaded' })
  await current('tandem')
  assert.deepEqual(errors, [])
  console.log('PASS carousel, history and legacy bookmarks')
} finally {
  await browser.close()
}
