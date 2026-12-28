// Exercise visible-term discovery and local audio storage in a separate browser profile.
// Use Chromium's synthetic audio input. No access to real microphones.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import { chromium } from 'playwright'
const browser = await chromium.launch({
  executablePath: process.env.BROWSER_PATH || undefined,
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
})
const screen = async n => {
  if (process.env.LIMINAL_SHOTS)
    await p.screenshot({ path: path.join(process.env.LIMINAL_SHOTS, n + '.png') })
}
const p = await browser.newPage({ viewport: { width: 1440, height: 884 }, reducedMotion: 'reduce' })
let errors = []
p.on('pageerror', e => errors.push(String(e)))
const t = async () => p.waitForTimeout(170)
try {
  await p.goto(pathToFileURL(path.resolve(process.argv[2])).href)
  p.setDefaultTimeout(10000)
  await p.click('#read')
  await t()
  console.log('On opening the reader', await p.evaluate(() => [...unlocked]))
  await p.evaluate(() => (pages.scrollTop = pages.scrollHeight))
  await t()
  assert(
    !(await p.evaluate(() => unlocked.has('y') || unlocked.has('ymum') || unlocked.has('ydad')))
  )
  await p.click('#reader [data-action=guide]')
  await p.fill('#lexSearch', 'Yumi')
  assert.equal(await p.locator('[data-article]').count(), 0)
  await p.click('[data-action=dismiss]')
  await p.click('#list')
  await p.click('[data-index="4"]')
  await t()
  assert(!(await p.evaluate(() => unlocked.has('hotel'))))
  await p.locator('[data-term="hotel"]').first().scrollIntoViewIfNeeded()
  await t()
  assert(await p.evaluate(() => unlocked.has('hotel')))
  await p.locator('[data-term="hotel"]').first().click()
  assert.match(await p.innerText('#modalHeading'), /Day Hotel/)
  await screen('guide')
  await p.click('[data-action=dismiss]')
  await p.reload()
  assert(await p.evaluate(() => unlocked.has('hotel')))
  await p.click('#play')
  const beats = await p.evaluate(() => {
    const all = Object.entries(scenes).flatMap(([id, bs]) =>
      bs.map((b, i) => ({ ...b, id, i, skin: look(b, Number(sectionOf[id]?.n || 0)) }))
    )
    return {
      total: all.length,
      lex: lexicon.length,
      art: Object.keys(off.files).filter(k => k.endsWith('webp')).length,
      looks: [...new Set(all.map(b => b.skin))],
      errors: all.filter(
        b =>
          !places[b.place] ||
          !asset('art/' + b.place + '.webp') ||
          (b.skin && !asset('art/' + b.skin + '.webp'))
      ).length,
    }
  })
  console.log(beats)
  assert.equal(beats.errors, 0)
  async function scene(name, term) {
    await p.evaluate(t => {
      for (const [id, bs] of Object.entries(scenes)) {
        const i = bs.findIndex(b => b.line.includes(t))
        if (i >= 0) {
          enter(id, i)
          return
        }
      }
      throw Error('not found ' + t)
    }, term)
    await t()
    await screen(name)
  }
  await scene('early', 'Ryohashi. Long time no see.')
  await scene('summer', 'I did say.')
  await scene('contact', 'a small yellow star')
  await scene('river', 'At the foot of the steps')
  await scene('hotel', 'I’ve got it.')
  await scene('barber', 'the last one')
  await scene('duet', 'Have you considered helping me?')
  await scene('fuka', 'And there you were.')
  await scene('suzumi', 'Please stop doing this.')
  await scene('kakkeda', 'He’s good. Where’d you get him?')
  await scene('william', 'How much of her good opinion')
  await scene('yumi', 'Would you happen to have a magnet?')
  await scene('water', 'I’d love to know where they are')
  await scene('shop', 'See where I’ve gone in')
  await p.click('#game [data-action=menu]')
  await p.click('[data-action=takes]')
  await screen('rehearse')
  // Record, audition and export the fake input, then import the same bytes.
  await p.click('#recordLine')
  await p.waitForFunction(() => document.querySelector('#recordLine').textContent === 'Stop')
  await p.waitForTimeout(1800)
  await p.click('#recordLine')
  await p.waitForFunction(() => document.querySelector('#audition').readyState >= 1)
  const download = p.waitForEvent('download')
  await p.click('#downloadTake')
  const sample = await (await download).path()
  await p.locator('#takeUpload').setInputFiles({
    name: 'take.webm',
    mimeType: 'audio/webm',
    buffer: await (await import('node:fs/promises')).readFile(sample),
  })
  await p.click('#useTake', { timeout: 10000 })
  await p.waitForFunction(() => takes.active(), null, { timeout: 10000 })
  await p.reload()
  await p.click('#play')
  await p.waitForFunction(() => takes.active(), null, { timeout: 10000 })
  // Isolate the rehearsal take. The following beat may have its own dub or Foley.
  await p.evaluate(() => { put('japaneseDub',false);put('foleyOn',false) })
  await p.click('#speak')
  assert(!(await p.evaluate(() => takes.active())))
  await p.evaluate(() => { put('japaneseDub',true);put('foleyOn',true) })
  await p.click('#prev')
  await p.click('#game [data-action=menu]')
  await p.click('[data-action=takes]')
  await p.click('#removeTake')
  await p.locator('#modal').waitFor({ state: 'hidden' })
  assert.equal(await p.evaluate(() => get('takeKeys').length), 0)
  await p.evaluate(() => {
    for (const k of Object.keys(weather)) ensureCue(k)
  })
  await p.waitForFunction(
    () => Object.keys(weather).every(k => bank[k]?.src?.buffer?.duration > 15),
    null,
    { timeout: 12000 }
  )
  await p.click('#game [data-action=guide]')
  await screen('index')
  await p.click('[data-action=dismiss]')
  await p.setViewportSize({ width: 375, height: 760 })
  await scene('tiny', 'How much of her good opinion')
  await p.setViewportSize({ width: 812, height: 375 })
  await scene('wide', 'You wanted to know how many other people')
  await p.setViewportSize({ width: 1024, height: 768 })
  await scene('tablet', 'Please stop doing this.')
  await p.evaluate(() => {
    const s = Object.entries(scenes).flatMap(([id, bs]) => bs.map((b, i) => [id, i, b]))
    for (const [id, i, b] of s) discover(b.line + ' ' + actorName(b), sectionOf[id]?.n || '')
  })
  assert.deepEqual(
    await p.evaluate(() => lexicon.filter(([id]) => !unlocked.has(id)).map(([id]) => id)),
    []
  )
  assert.deepEqual(errors, [])
  console.log('PASS')
} finally {
  await browser.close()
}
