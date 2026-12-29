// Run against the portable edition or the deployed site. Checks never edit the book.
import { chromium, webkit } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const arg = process.argv[2]
const url = arg.startsWith('http') ? arg : pathToFileURL(arg).href
const browser = await (process.env.WEBKIT ? webkit : chromium).launch({
  executablePath: process.env.BROWSER_PATH || undefined,
})
try {
  const p = await browser.newPage({
    // WebKit bypasses page.route fixtures on worker-controlled pages. Exercise
    // the real worker and offline network separately in check-liminal-offline.
    serviceWorkers: process.env.WEBKIT ? 'block' : 'allow',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const shot = async name => {
    if (process.env.LIMINAL_SHOTS)
      await p.screenshot({ path: process.env.LIMINAL_SHOTS + '/' + name + '.png' })
  }
  const errors = []
  p.on('pageerror', e => errors.push(e.message))
  p.on('response', r => {
    if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
  })
  // Astro alone has no Netlify function. Use the public fallback on loopback only.
  if (['localhost', '127.0.0.1', '[::1]'].includes(new URL(url).hostname)) {
    await p.route(new URL('/.netlify/functions/liminal', url).href, route =>
      route.fulfill({ json: { ok: true, published: null } })
    )
  }
  await p.goto(url)
  await p.waitForFunction(
    () => typeof scenes !== 'undefined' && !!document.querySelector('#cover')?.naturalWidth
  )
  await shot('title')
  await p.click('#play')
  async function pause() {
    await p.evaluate(async () => {
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
      await Promise.all(
        Array.from(document.querySelectorAll('#scenery .scene:not(.out) img,#sprites img')).map(
          im => im.decode()
        )
      )
    })
  }
  const inserts = ['breakfast', 'cooker', 'still', 'cypress', 'pan', 'ferry', 'king', 'crossing', 'noodles', 'tray', 'avel']
  async function seek(label) {
    const still = inserts.includes(label) ? 'detail-' + label : null
    await p.evaluate(
      ({ label, still }) => {
        for (const [id, beats] of Object.entries(scenes)) {
          const i = beats.findIndex(b => (still ? b.insert === still : b.line.includes(label)))
          if (i >= 0) {
            enter(id, i)
            return
          }
        }
        throw Error('Missing ' + label)
      },
      { label, still }
    )
    await pause()
    if (still) {
      const plate = p.locator('#scenery .scene:last-child img.insert')
      assert.equal(await plate.getAttribute('data-still'), still)
      assert(
        await plate.evaluate(
          (el, key) => el.src === new URL(art(key), document.baseURI).href && el.naturalWidth > 0,
          still
        )
      )
    }
  }
  async function fit() {
    const issues = await p.evaluate(() => {
      const out = []
      const rec = el => el.getBoundingClientRect()
      const image = $('#scenery .scene:last-child .insert') || $('#scenery .scene:last-child .now')
      const artRect = rec(image)
      const speak = rec($('#speak')),
        text = rec($('#words'))
      if (text.top < 0 || text.bottom > innerHeight || text.right > innerWidth + 1)
        out.push('Text out of bounds')
      if (
        image.classList.contains('insert') &&
        (artRect.bottom > speak.top + 2 ||
          artRect.height < 80 ||
          artRect.left < -2 ||
          artRect.right > innerWidth + 2)
      )
        out.push('Detail under text')
      if (
        portraitCover.matches &&
        (getComputedStyle(image).objectFit !== 'contain' ||
          image.naturalWidth < 400 ||
          (['detail-ferry', 'detail-avel', 'detail-still', 'detail-cypress', 'detail-crossing'].includes(image.dataset.still)
            ? image.naturalHeight >= image.naturalWidth
            : image.naturalHeight <= image.naturalWidth))
      )
        out.push('Portrait missing')
      return out
    })
    assert.deepEqual(issues, [])
  }
  await pause()
  await shot('door')
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [375, 667],
    [430, 932],
    [768, 1024],
    [844, 390],
    [1366, 800],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(110)
    for (const key of [...inserts, 'Ryohashi. Long time no see.']) {
      await seek(key)
      if (width === 390 || key === 'breakfast' || (width === 320 && key.startsWith('Ryo')))
        await shot(width + '-' + key.slice(0, 9))
      await fit()
    }
    await p.evaluate(() => enter('field2'))
    await pause()
    await shot(width + '-kitchen')
    const pins = await p.evaluate(async () => {
      const issues = []
      const marked = new Set()
      for (const [i, c] of cases.entries()) {
        enter('field' + i)
        for (const place of c.sites) {
          state.loc = place
          survey()
          await Promise.all(
            Array.from(document.querySelectorAll('#scenery .scene:last-child img')).map(im =>
              im.decode()
            )
          )
          for (const t of [0, 1]) {
            setTime(t)
            pan()
            const active = $$('#points button').filter(btn => !btn.hidden)
            const img = $('#scenery .scene:last-child ' + (t ? '.past' : '.now'))
            const r = img.getBoundingClientRect()
            if (
              portraitCover.matches &&
              (img.naturalWidth < 400 ||
                img.naturalHeight <= img.naturalWidth ||
                getComputedStyle(img).objectFit !== 'contain')
            )
              issues.push(['misfit', place, t])
            for (const b of active) {
              const p = b.getBoundingClientRect()
              const x = p.x + p.width / 2,
                y = p.y + p.height / 2
              marked.add(b.dataset.clue)
              if (
                x < r.left ||
                x > r.right ||
                y < r.top ||
                y > r.bottom ||
                document.elementFromPoint(x, y)?.closest('button') !== b
              )
                issues.push([b.dataset.clue, x, y])
            }
          }
        }
      }
      return { issues, total: marked.size }
    })
    assert.deepEqual(pins.issues, [])
    assert.equal(pins.total, 25)
    console.log(width, height, 'all 25 pins and eleven paragraph inserts visible')
  }
  await p.setViewportSize({ width: 390, height: 844 })
  await p.evaluate(() => {
    enter('field2')
    setTime(0.5)
  })
  await pause()
  await p.setViewportSize({ width: 844, height: 390 })
  await p.waitForFunction(
    () =>
      document.querySelector('#scenery .scene:last-child .past').naturalWidth >
      document.querySelector('#scenery .scene:last-child .past').naturalHeight
  )
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForFunction(
    () =>
      document.querySelector('#scenery .scene:last-child .past').naturalHeight >
      document.querySelector('#scenery .scene:last-child .past').naturalWidth
  )
  assert.equal(await p.locator('#time').inputValue(), '50')
  await p.click('#game [data-action=home]')
  await p.click('#read')
  await p.waitForSelector('#prose')
  // Exercise all 15 chapter openings and their illustration anchors, including
  // the one cooker plate shared by two consecutive paragraphs.
  const reader = await p.evaluate(async () => {
    const plates = []
    for (let i = 0; i < currentBook().length; i++) {
      renderChapter(i)
      const cover = document.querySelector('#frontispiece')
      await cover.decode()
      if (
        cover.naturalHeight <= cover.naturalWidth ||
        cover.naturalWidth < 400 ||
        getComputedStyle(cover).objectFit !== 'contain'
      )
        throw Error('Missing portrait opening in section ' + i)
      for (const plate of document.querySelectorAll('#prose .readerInsert')) {
        plate.loading = 'eager'
        await plate.decode()
        if (plate.dataset.art) {
          if (plate.src !== new URL(sceneArt(plate.dataset.art), document.baseURI).href)
            throw Error('Missing inset ' + plate.dataset.art)
          continue
        }
        const para = plate.nextElementSibling
        const text = paragraphs(currentBook()[i])[Number(para.dataset.p)]
        const key = paragraphArt.get(text)
        const box = plate.getBoundingClientRect()
        if (
          !key ||
          plate.src !== new URL(art(key), document.baseURI).href ||
          plate.naturalWidth < 480 ||
          getComputedStyle(plate).objectFit !== 'contain' ||
          box.left < -1 ||
          box.right > innerWidth + 1 ||
          box.height > innerHeight - 112
        )
          throw Error('Reader insert does not fit section ' + i)
        plates.push(key)
      }
    }
    return { plates, count: currentBook().length }
  })
  assert.equal(reader.count, 15)
  assert.deepEqual(
    reader.plates,
    inserts.map(k => 'detail-' + k)
  )
  await p.evaluate(() => renderChapter(1))
  await p.waitForFunction(() => document.querySelector('#frontispiece')?.naturalWidth >= 480)
  await shot('reader')
  await p.locator('.readerInsert').first().scrollIntoViewIfNeeded()
  await p
    .locator('.readerInsert')
    .first()
    .evaluate(img => img.decode())
  await shot('egg-reader')
  assert.deepEqual(errors, [])
  console.log('Rotation retained the slider. Reader and illustration inserts passed.')
} finally {
  await browser.close()
}
