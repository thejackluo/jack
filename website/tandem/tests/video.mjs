import assert from 'node:assert/strict'

// Use actual pixels from the rendered check page. The surrounding red region
// must never be seen by either kind of guest when portrait framing is active.
async function feedPage(h, phone) {
  const data = await phone.screenshot({ type: 'jpeg', quality: 85 })
  await h.evaluate(
    async (src) => {
      const img = new Image()
      img.src = src
      await img.decode()
      window.testImage = img
    },
    'data:image/jpeg;base64,' + data.toString('base64'),
  )
}
async function checkEdges(g, selector) {
  const result = await g.evaluate((selector) => {
    const source = document.querySelector(selector)
    const c = document.createElement('canvas'),
      ctx = c.getContext('2d')
    c.width = 64
    c.height = 128
    ctx.drawImage(source, 0, 0, 64, 128)
    const pixels = ctx.getImageData(0, 0, 64, 128).data
    let red = 0,
      white = 0
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i] > 160 && pixels[i + 1] < 60 && pixels[i + 2] < 60) red++
      if (pixels[i] > 195 && pixels[i + 1] > 195 && pixels[i + 2] > 195) white++
    }
    return {
      red,
      white,
      ratio: (source.videoWidth || source.naturalWidth) / (source.videoHeight || source.naturalHeight),
    }
  }, selector)
  assert.ok(Math.abs(result.ratio - 6 / 13) < 0.01)
  assert.ok(result.white > 2000, 'Test phone not visible')
  assert.equal(result.red, 0, 'Camera border was exposed')
}
export async function testVideo({ desk, url, share }) {
  const phone = await desk(),
    h = await desk()
  await phone.setViewportSize({ width: 390, height: 844 })
  await phone.goto(new URL('./check/', url).href)
  await phone.evaluate(() => document.fonts.ready)
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  const rect = await phone.locator('#pattern').boundingBox()
  await phone.mouse.click(rect.x + 43, rect.y + 32)
  await phone.mouse.move(rect.x + 80, rect.y + 35)
  await phone.mouse.down()
  await phone.mouse.move(rect.x + 160, rect.y + 35, { steps: 3 })
  await phone.mouse.up()
  await phone.keyboard.type('Test')
  assert.equal(await phone.textContent('#clicks'), '1')
  assert.equal(await phone.textContent('#swipes'), '1')
  assert.equal(await phone.textContent('#letters'), '4 / 4')
  await h.goto(url)
  await h.click('#checkBtn')
  assert.ok(await h.isDisabled('#testSend'))
  assert.ok(await h.evaluate(() => document.querySelector('.checkIntro img').naturalWidth > 0))
  await h.keyboard.press('Escape')
  await h.click('#connect')
  await h.waitForSelector('#take')
  await h.evaluate(() => {
    const cam = document.createElement('canvas')
    cam.width = 960
    cam.height = 520
    const ctx = cam.getContext('2d')
    setInterval(() => {
      ctx.fillStyle = '#ff0000'
      ctx.fillRect(0, 0, 960, 520)
      if (window.testImage) ctx.drawImage(window.testImage, 360, 0, 240, 520)
    }, 30)
    navigator.mediaDevices.getUserMedia = async () => cam.captureStream(30)
    navigator.mediaDevices.enumerateDevices = async () => [
      { kind: 'videoinput', deviceId: 'dummy', label: 'Tandem test fixture' },
    ]
  })
  await h.click('#display')
  await h.click('#listVideo')
  await h.selectOption('#videoList', 'dummy')
  await h.click('#applyVideo')
  await h.waitForFunction(() => video.videoWidth === 960)
  await h.click('#checkBtn')
  await h.waitForTimeout(280)
  assert.ok(await h.isDisabled('#testSend'))
  await feedPage(h, phone)
  await h.waitForSelector('#testSend:enabled')
  await h.click('#testSend')
  await h.waitForFunction(() => reports.some((p) => p[3] === 2 && p[7] === 44))
  assert.ok(await h.isDisabled('#testSend'))
  await phone.keyboard.press('Space')
  await feedPage(h, phone)
  await h.waitForFunction(() => document.querySelector('#testCount').textContent === '1 / 30')
  assert.ok(parseInt(await h.textContent('#testMedian')) > 0)
  await h.click('#testReset')
  assert.equal(await h.textContent('#testMedian'), '—')
  await h.waitForSelector('#testSend:enabled')
  await h.click('#testSend')
  await h.waitForFunction(() =>
    document.querySelector('#testStatus').textContent.includes('No change detected'),
  )
  assert.equal(await h.textContent('#testCount'), '0 / 30')
  assert.equal(await h.evaluate(() => reports.filter((p) => p[3] === 2 && p[7] === 44).length), 2)
  await h.keyboard.press('Escape')
  console.log('Rendered iPhone check, simulated space to video timing, reset, timeout without retry passed')
  await h.selectOption('#crop', 'portrait')
  const guest = await share(h, false, true)
  await guest.waitForFunction(() => video.readyState >= 2)
  await checkEdges(guest, '#video')
  await h.click('#end')
  await guest.waitForSelector('#video', { state: 'hidden' })
  await guest.close()
  await h.click('#connect')
  await h.waitForSelector('#take', { state: 'hidden' })
  await h.click('#invite')
  await h.click('#steps')
  await h.waitForSelector('#ticket')
  const g = await desk()
  await g.goto(url + new URL(await h.inputValue('#ticket')).hash)
  await g.click('#request')
  await Promise.all([h.waitForSelector('#code'), g.waitForSelector('#code')])
  assert.equal(await g.textContent('#code'), await h.textContent('#code'))
  await h.check('#confirm')
  assert.ok(await h.isHidden('#control'))
  await h.click('#view')
  await g.waitForFunction(() => document.querySelector('#still').naturalWidth > 0)
  assert.ok(await g.isHidden('#actions'))
  await checkEdges(g, '#still')
  await h.click('#end')
  await g.waitForSelector('#still', { state: 'hidden' })
  await h.click('#display')
  for (const p of [h, g, phone]) await p.close()
  console.log('No border pixels sent by live WebRTC or snapshot sharing. Video-only guest permissions passed')
}
