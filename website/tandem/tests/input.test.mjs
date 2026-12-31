import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Motion } from '../../public/tandem/motion.mjs'
import { readPattern, stats } from '../../public/tandem/meter.mjs'
import { portraitRect } from '../../public/tandem/frame.mjs'

const move = (dx, buttons = 0) => ({ kind: 'pointer', dx, dy: 0, buttons, wheel: 0 })

test('Rapid mouse reports retain total movement, keyboard order and all drag edges', () => {
  const list = []
  const motion = new Motion((a) => list.push(a))
  motion.push(move(1))
  for (let i = 0; i < 2000; i++) motion.push(move(1))
  motion.push(move(0, 1))
  for (let i = 0; i < 400; i++) motion.push(move(-1, 1))
  motion.push({ kind: 'key', down: true, code: 'KeyS' })
  motion.push(move(0, 0))
  const drags = list.filter((a) => a.buttons === 1)
  assert.equal(
    drags.reduce((n, a) => n + a.dx, 0),
    -400,
  )
  assert.equal(
    list.filter((a) => a.buttons === 0).reduce((n, a) => n + a.dx, 0),
    2001,
  )
  assert.deepEqual(drags[0], move(0, 1))
  assert.equal(list.at(-2).kind, 'key')
  assert.deepEqual(list.at(-1), move(0))
  assert.ok(list.length < 100)
  motion.reset()
})
test('Release removes any queued movement before a later action', async () => {
  const list = []
  const motion = new Motion((a) => list.push(a))
  motion.push(move(10, 1))
  motion.push(move(1, 1))
  motion.push({ kind: 'release' })
  await new Promise((r) => setTimeout(r, 25))
  assert.deepEqual(list.at(-1), { kind: 'release' })
})
test('Meter reads a matching five-bar mark but ignores a solid frame or a single scanline', () => {
  const frame = { width: 256, height: 144, data: new Uint8ClampedArray(256 * 144 * 4) }
  function paint(flip, start, end) {
    for (let y = start; y < end; y++) {
      for (let x = 0; x < 56; x++) {
        const a = [0, 1, 1, 0, 1, 1, 0][x >> 3] ^ flip
        frame.data.set(a ? [227, 48, 171, 255] : [0, 206, 151, 255], 4 * (y * 256 + 81 + x))
      }
    }
  }
  assert.equal(readPattern(frame), 0)
  paint(0, 35, 36)
  assert.equal(readPattern(frame), 0)
  paint(0, 35, 49)
  assert.equal(readPattern(frame), -1)
  paint(1, 35, 49)
  assert.equal(readPattern(frame), 1)
  paint(0, 65, 79)
  assert.equal(readPattern(frame), 0)
  assert.equal(stats([]), null)
  assert.deepEqual(stats([20, 10, 90, 30]), { median: 25, p95: 90 })
  assert.deepEqual(stats(Array.from({ length: 20 }, (_, i) => i + 1)), { median: 10.5, p95: 19 })
})
test('Portrait capture trims only the outside of a centered 6:13 rectangle', () => {
  for (const [w, h] of [
    [1920, 1080],
    [390, 844],
    [100, 900],
    [768, 768],
  ]) {
    const [x, y, width, height] = portraitRect(w, h)
    assert.ok(Math.abs(width / height - 6 / 13) < 1e-6)
    assert.equal(x * 2 + width, w)
    assert.equal(y * 2 + height, h)
  }
})
