// Run against a built checkout, with a guest-only author service.
import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
const root = new URL(process.argv[2] || 'http://127.0.0.1:8766/liminal/').href
const engine = process.env.WEBKIT ? webkit : chromium
const browser = await engine.launch({ executablePath: process.env.BROWSER_PATH || undefined })
try {
  const page = await browser.newPage({
    // WebKit bypasses page.route fixtures on worker-controlled pages. Exercise
    // the real worker and offline network separately in check-liminal-offline.
    serviceWorkers: process.env.WEBKIT ? 'block' : 'allow',
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  const issues = []
  page.on('pageerror', err => {
    issues.push(err.message)
    console.error(err.message)
  })
  page.on('console', m => {
    if (/Playback|Recording unavailable/.test(m.text())) issues.push(m.text())
  })
  page.setDefaultTimeout(11000)
  await page.route(new URL('/.netlify/functions/liminal', root).href, r =>
    r.fulfill({ json: { ok: true, published: null } })
  )
  await page.goto(root)
  const ready = () =>
    page.evaluate(async () => {
      await loadBook
      await document.fonts.ready
    })
  await ready()
  const coverage = await page.evaluate(() => {
    let spoken = 0
    for (const [id, beats] of Object.entries(scenes))
      for (const [i, b] of beats.entries()) {
        if (!b.line.includes('“') && b.who === '-') continue
        spoken++
        if (!localJapan[clipFor(b, id + '.' + i)]) throw Error('Missing line ' + id + '.' + i)
      }
    for (const k of Object.keys(clues))
      if (!localJapan['item-' + k]) throw Error('Missing clue ' + k)
    for (const k of Object.keys(scraps))
      if (scraps[k].slice(3).some(s => s.includes('“')) && !localJapan['trace-' + k])
        throw Error('Missing trace ' + k)
    for (const [i, t] of thirdPlayer.entries())
      if (t.includes('“') && !localJapan['extra-' + i]) throw Error('Missing extra ' + i)
    if (!localJapan['canvas-empty']) throw Error('Missing canvas line')
    return spoken
  })
  assert.equal(coverage, 878)
  // A pre-edit game save should be moved once, regardless of reloads.
  await page.evaluate(() =>
    localStorage.setItem(
      'limbinal.s1.case',
      JSON.stringify({ id: 'c01', step: 10, log: ['c01.10'], seen: ['ticket'] })
    )
  )
  for (let i = 0; i < 2; i++) {
    await page.reload()
    await ready()
    assert.deepEqual(await page.evaluate(() => [state.step, state.log, state.seen]), [
      7,
      ['c01.7'],
      ['ticket'],
    ])
  }
  // A 4.1 bookmark takes priority over the preserved older key.
  await page.evaluate(() => {
    localStorage.removeItem('limbinal.s3.case')
    localStorage.setItem('limbinal.s2.case',
      JSON.stringify({ id: 'c01', step: 81, log: ['c01.49', 'c01.81'], seen: ['clock'] }))
  })
  for (let i = 0; i < 2; i++) {
    await page.reload()
    await ready()
    assert.deepEqual(await page.evaluate(() => [state.step, state.log, state.seen]), [
      78, ['c01.48', 'c01.78'], ['clock'],
    ])
  }
  await page.click('#play')
  await page.evaluate(() => enter('open', 2))
  await page.waitForFunction(
    () => jpSpeaking && sceneAudio.voice?.clip === '00.002' && sceneAudio.loops.get('awning')?.node
  )
  await page.evaluate(() => (window.firstVoice = sceneAudio.voice))
  await page.click('#replayLine')
  await page.waitForFunction(
    () => sceneAudio.voice?.clip === '00.002' && sceneAudio.voice !== window.firstVoice
  )
  await page.evaluate(() => {
    window.beforeNext = sceneAudio.voice
    advance()
  })
  assert(await page.evaluate(() => state.step === 3 && sceneAudio.voice === window.beforeNext))
  await page.click('#game [data-action=log]')
  await page.click('#inside [data-jp="00.002"]')
  await page.waitForFunction(
    () => noteBtn?.classList.contains('playing') && sceneAudio.voice?.clip === '00.002'
  )
  await page.click('#inside [data-action=dismiss]')
  const seek = ref => page.evaluate(ref => {
    for (const [id, bs] of Object.entries(scenes)) {
      const i = bs.findIndex(b => b.ref === ref)
      if (i !== -1) return enter(id, i)
    }
    throw Error('Missing beat ' + ref)
  }, ref)
  await seek('01.087c')
  await page.waitForFunction(() => [...sceneAudio.actions].some(e => e.key === 'steps' && e.tail))
  assert(await page.evaluate(() =>
    !sceneAudio.loops.size && !musicGain && game.dataset.still === 'true'
  ))
  await seek('03.046')
  await page.waitForFunction(() =>
    sceneAudio.loops.get('surf')?.node && sceneAudio.loops.get('gulls')?.node
  )
  assert(await page.evaluate(() => game.dataset.still === 'false' && musicGain > 0))
  await page.evaluate(() => {
    enter('field2')
    collect(Object.keys(clues)[0])
  })
  await page.waitForFunction(() => sceneAudio.voice?.clip?.startsWith('item-'))
  await page.click('#inside [data-action=dismiss]')
  await page.evaluate(() => {
    for (const [id, bs] of Object.entries(scenes)) {
      const i = bs.findIndex(b => b.ref === '04.106')
      if (i >= 0) {
        enter(id, i)
        break
      }
    }
  })
  await page.waitForFunction(
    () =>
      sceneAudio.loops.get('quay')?.node &&
      [...sceneAudio.actions].some(e => e.key === 'cart' && e.node)
  )
  await page.click('#game [data-action=sound]')
  assert.equal(await page.evaluate(() => sceneAudio.busy || sceneAudio.loops.size > 0), false)
  await page.click('#game [data-action=sound]')
  await page.click('#game .home')
  await page.click('#read')
  assert.equal(await page.evaluate(() => pageListening), false)
  await page.click('#pageSound')
  await page.waitForFunction(
    () => sceneAudio.loops.get('rain')?.node && sceneAudio.loops.get('awning')?.node
  )
  await page.evaluate(() => {
    const el = pageNodes[1]
    pages.scrollTop +=
      el.getBoundingClientRect().top -
      pages.getBoundingClientRect().top -
      pages.clientHeight * 0.34 +
      3
  })
  await page.waitForFunction(() => sceneAudio.voice?.clip === '00.002')
  await page.click('#pageSound')
  assert(await page.evaluate(() => !pageListening && !sceneAudio.busy && !sceneAudio.loops.size))
  await page.evaluate(() => {
    for (let i = 0; i < baseBook.length; i++) {
      renderChapter(i)
      if (!pageRows.length || pageRows.some(x => !x)) throw Error('Missing cue row ' + i)
    }
  })
  console.log('Game, log, clues, two-layer mix, street echoes, 4.0 and 4.1 saves and light reader passed', coverage)
  await page.goto(root + 'reader/')
  await page.click('#sound')
  await page.waitForFunction(
    () => player.loops.get('rain')?.node && player.loops.get('awning')?.node
  )
  await page.evaluate(() => {
    window.originalRain = player.loops.get('rain').node
  })
  const scroll = async n => {
    await page.evaluate(n => {
      document.body.dispatchEvent(new Event('touchmove', { bubbles: true }))
      window.scrollBy(0, lines[n].getBoundingClientRect().top - 64 - (innerHeight - 145) * 0.34 + 4)
    }, n)
    await page.waitForFunction(n => pi === n, n)
  }
  await scroll(1)
  await page.waitForFunction(() => player.voice?.clip === '00.002')
  await page.evaluate(() => {
    window.oldVoice = player.voice
  })
  await scroll(2)
  assert(
    await page.evaluate(
      () =>
        playing &&
        player.voice === window.oldVoice &&
        player.loops.get('rain').node === window.originalRain
    )
  )
  await page.click('#mode')
  assert(await page.evaluate(() => mode && playing))
  await page.evaluate(() =>
    document
      .querySelector('#mode')
      .dispatchEvent(new WheelEvent('wheel', { bubbles: true, deltaY: 12 }))
  )
  assert(await page.evaluate(() => !mode && playing))
  await page.click('#mode')
  await page.mouse.move(165, 355)
  await page.mouse.wheel(0, 40)
  await page.waitForFunction(() => !mode && playing)
  await scroll(5)
  await page.waitForFunction(() => [...player.actions].some(e => e.key === 'foot' && e.node))
  await page.click('#toolbar [data-cmd=settings]')
  await page.evaluate(() => {
    const el = document.querySelector('[data-key=space]')
    el.value = 42
    el.dispatchEvent(new Event('input', { bubbles: true }))
  })
  assert(
    await page.evaluate(() => playing && player.loops.get('rain').node === window.originalRain)
  )
  await page.click('#modal [data-cmd=close]')
  await page.evaluate(() => document.querySelector('#opener .plate').click())
  assert(await page.evaluate(() => big.open && playing && player.loops.size > 0))
  await page.click('[data-cmd=closeArt]')
  await page.click('#play')
  await scroll(12)
  assert(await page.evaluate(() => !playing && !player.busy && !player.loops.size))
  await page.evaluate(() => document.querySelector('#par1 .voice').click())
  await page.waitForFunction(() => !!player.voice)
  assert(await page.evaluate(() => !playing && !player.loops.size))
  await page.click('#play')
  await scroll(15)
  assert(
    await page.evaluate(
      () => playing && player.voice?.clip !== '00.002' && player.lines.length === 0
    )
  )
  await page.evaluate(() => {
    openAt(4, 0, true)
  })
  await page.waitForFunction(() => playing && ci === 4 && player.loops.get('room')?.node)
  await page.click('#play')
  assert(
    await page.evaluate(() =>
      ch.every(c => c.rows.some(x => x.fx) && c.rows.some(x => x.layer) && c.rows.some(x => x.v))
    )
  )
  // Simulate a delayed fetch finishing after the reader sought to another page.
  assert(
    await page.evaluate(async () => {
      let release
      const late = new SceneSound(
        () =>
          new Promise(resolve => {
            release = resolve
          })
      )
      late.attach(ctx)
      late.say('late')
      late.silence()
      release(await (await fetch('../audio/00.002.mp3')).arrayBuffer())
      await late.cache.get('late')
      return !late.voice && !late.speaking
    })
  )
  assert.deepEqual(issues, [])
  console.log(
    'Scroll, Auto takeover, quiet sample, panel continuity, jump, delayed load and pause passed'
  )
} finally {
  await browser.close()
}
