import test from 'node:test'
import assert from 'node:assert/strict'
import { Actions, allowed } from '../../public/tandem/actions.mjs'
import {
  Bridge,
  packet,
  decoder,
  keyboard,
  pointer,
  usage,
  textKey,
  enqueue,
} from '../../public/tandem/bridge.mjs'
import { seal, unseal } from '../../public/tandem/peer.mjs'
const hex = (b) => Buffer.from(b).toString('hex')

test('WCH reference frames, including a negative delta', () => {
  assert.equal(hex(packet(1)), '57ab00010003')
  assert.equal(hex(keyboard([4])), '57ab000208000004000000000010')
  assert.equal(hex(keyboard([225, 4])), '57ab000208020004000000000012')
  assert.equal(hex(keyboard([])), '57ab00020800000000000000000c')
  assert.equal(hex(pointer(1)), '57ab00050501010000000e')
  assert.equal(hex(pointer(0, -3)), '57ab0005050100fd00000a')
})
test('framing, resynchronization, command order and motion coalescing', () => {
  const received = []
  const read = decoder((cmd, body) => received.push([cmd, body]))
  read([12, 87, 171, 0, 1, 0, 45, 87])
  read(packet(0x82, [0]).slice(1))
  assert.deepEqual(received, [[130, [0]]])
  const q = []
  for (const p of [pointer(0, 20), pointer(0, -21), pointer(1), pointer(1, 11, 0), pointer(0)]) enqueue(q, p)
  assert.deepEqual(q, [pointer(0, -1), pointer(1), pointer(1, 11, 0), pointer(0)])
})
test('only mapped keys and bounded guest gestures', () => {
  for (let i = 32; i < 127; i++) assert.ok(textKey(String.fromCharCode(i))?.[0])
  assert.deepEqual(textKey('@'), [31, true])
  assert.deepEqual(textKey('/'), [56, false])
  assert.equal(usage('Delete'), 76)
  for (const a of [
    { kind: 'raw' },
    { kind: 'swipe', dx: 10000, dy: 1 },
    { kind: 'text', text: 'a'.repeat(161) },
    { kind: 'key', code: 'toString', down: true },
    { kind: 'key', code: 'Escape', down: true },
    { kind: 'pointer', dx: NaN, dy: 1, buttons: 1, wheel: 0 },
    null,
  ])
    assert.equal(allowed(a), false)
})
test('adapter rejects wrong handshake and releases after close', async () => {
  for (const mode of ['usb', 'ble', 'mismatch']) {
    const sent = []
    let feed
    const port = {
      open: async () => {},
      close: async () => {},
      setSignals: async () => {},
      readable: new ReadableStream({
        start(c) {
          feed = c
        },
      }),
      writable: new WritableStream({
        write(p) {
          sent.push(p)
          const v =
            p[3] === 1 || p[3] === 49
              ? [1, 1, 0, ...(mode === 'ble' ? [84, 78, 68, 77, 1] : [0, 0, 0, 0, 0])]
              : [0]
          feed.enqueue(packet(128 | p[3], v))
        },
      }),
    }
    const b = new Bridge(
      port,
      mode === 'usb' ? 'usb' : 'ble',
      () => assert.fail('unexpected failure'),
      () => {},
    )
    if (mode === 'mismatch') {
      await assert.rejects(b.open(115200))
      assert.equal(sent.length, 1)
      continue
    }
    await b.open(9600)
    const actions = new Actions({ act() {} })
    actions.bind(b)
    await actions.act({ kind: 'text', text: 'aB!' })
    await actions.act({ kind: 'swipe', dx: -130, dy: 0 })
    await b.close()
    assert.ok(sent.some((p) => hex(p) === hex(keyboard([225, 5]))))
    assert.equal(sent.filter((p) => p[3] === 5 && p[6] === 1).length, 13)
    assert.deepEqual(sent.slice(-2), [keyboard([]), pointer(0)])
  }
})
test('connection description is bound to the invitation and its role', async () => {
  const secret = crypto.getRandomValues(new Uint8Array(32))
  const enc = await seal(secret, 'offer', 'v=0; test')
  assert.equal(await unseal(secret, 'offer', enc), 'v=0; test')
  await assert.rejects(unseal(secret, 'answer', enc))
  await assert.rejects(unseal(new Uint8Array(32), 'offer', enc))
})
