import test from 'node:test'
import assert from 'node:assert/strict'
import { inbox, instagramDestination as dest } from '../../public/tandem/instagram.mjs'
test('canonical Instagram inbox, thread and profile links without tracking parameters', () => {
  assert.equal(inbox, 'https://www.instagram.com/direct/inbox/')
  assert.equal(dest(inbox + '?source=test').url, inbox)
  const path = '/direct/t/000123456789012345678901234567890/'
  assert.deepEqual(dest('https://instagram.com' + path + '?utm_source=phone#note'), {
    type: 'thread',
    url: 'https://www.instagram.com' + path,
  })
  for (const x of ['@a.b_2', 'https://www.instagram.com/a.b_2/', ' https://instagram.com/a.b_2?igsh=test '])
    assert.deepEqual(dest(x), { type: 'profile', name: 'a.b_2', url: 'https://www.instagram.com/a.b_2/' })
})
test('unrelated text, external links and unsupported routes get no Instagram shortcut', () => {
  for (const x of [
    '',
    'test',
    '@a..b',
    '@.example',
    '@user.',
    '@' + 'a'.repeat(31),
    '@accounts',
    'https://instagram.com/accounts/login/',
    'http://instagram.com/user/',
    'https://user@instagram.com/example',
    'https://instagram.com.example.org/user',
    'https://www.instagram.com/direct/t/1%2F2',
    'https://instagram.com/direct/t/123/extra',
    'https://www.instagram.com/reel/123',
    'javascript:alert(1)',
    '@a b',
    'https://instagram.com/../user/',
    'https://instagram.com/user#something with spaces',
  ])
    assert.equal(dest(x), undefined, x)
})
