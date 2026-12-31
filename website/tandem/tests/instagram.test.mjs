import test from 'node:test'
import assert from 'node:assert/strict'
import { recipient, phoneLink, isInstagramLink } from '../../public/tandem/instagram.mjs'
test('iPhone shortcuts use only a valid handle and never include the draft or a third-party redirect', () => {
  assert.equal(phoneLink(' @hello.world_5 '), 'https://ig.me/m/hello.world_5')
  assert.equal(recipient(''), '')
  assert.equal(recipient('a'.repeat(30)), 'a'.repeat(30))
  for (const item of [
    '@',
    'https://example.org',
    'a?draft=private',
    'a/b',
    'a.b.',
    'a..b',
    'a@b',
    'a'.repeat(31),
    42,
    null,
  ]) {
    assert.equal(recipient(item), null)
    assert.equal(phoneLink(item), 'https://www.instagram.com/direct/inbox/')
  }
})
test('paired computer never generates a clickable Instagram link for these domains', () => {
  for (const item of ['www.instagram.com', 'instagram.com.', 'ig.me', 'm.instagram.com', 'Instagr.am']) {
    assert.ok(isInstagramLink(new URL('https://' + item + '/test')))
  }
  assert.ok(!isInstagramLink(new URL('https://example.com/')))
})
