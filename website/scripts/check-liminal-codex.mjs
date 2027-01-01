import { readFileSync as read, existsSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
import { seed, article } from '../public/liminal/codex-seed.mjs'
import { validate, indexStory, contextFor } from '../public/liminal/codex-model.mjs'
const file = f => new URL('../public/liminal/' + f, import.meta.url)
const contents = f => read(file(f), 'utf8')
const book = contents('last-orders.md')
  .trim()
  .split(/^# /m)
  .slice(2)
  .map(chunk => {
    const [head, ...lines] = chunk.split('\n'),
      [id, title, image] = head.split(' | ')
    return { id, title, image, body: lines.join('\n').trim() }
  })
const { guide, lines } = runInNewContext(
  contents('volume.js') +
    '\n' +
    contents('guide.js').split('const entries')[0] +
    ';({guide:lexicon,lines:volumeLines})'
)
const rows = seed(guide, {})
const idx = indexStory(rows, book, lines)
console.log(
  rows.length,
  idx.beats.length,
  idx.issues,
  rows.filter(a => a.art && !existsSync(file('art/' + a.art + '.webp'))).map(a => a.art)
)
assert(validate(rows))
assert(!validate([...rows, rows[0]]))
assert(!validate([{ ...rows[0], fields: { bad: 'field' } }]))
assert.equal(idx.issues.length, 0)
assert.equal(idx.beats.length, 32)
assert.equal(new Set(idx.beats.map(b => b.from)).size, 15)
assert.equal([...idx.passages.values()].filter(p => !p.stable).length, 0)
const scoped = { subject: 'y', through: '02', task: 'Analyze', question: '' }
const packet = contextFor(idx, scoped)
assert(!packet.includes('Yumi') && !packet.includes('Six years') && !packet.includes('[03.'))
const fake = {
  ...article(),
  id: 'new',
  title: 'Other name',
  aliases: ['Yumi'],
  body: 'Private idea',
}
const changed = indexStory(
  [...rows, fake],
  book.map(c => (c.id === '09' ? { ...c, body: c.body.replace('18:47:29', '17:00:00') } : c)),
  lines
)
assert(changed.issues.some(f => f.text.includes('09.096')))
assert(changed.issues.some(f => f.text.includes('Ambiguous')))
assert(
  !contextFor(changed, { ...scoped, through: '14', full: true, pins: ['new'] }).includes(
    'Private idea'
  )
)
assert(
  contextFor(changed, { ...scoped, through: '14', full: true, idea: true, pins: ['new'] }).includes(
    'Private idea'
  )
)
console.log(
  'Public guide, links, source anchors, timeline, private context and drift checks passed.'
)
