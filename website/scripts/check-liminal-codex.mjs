import {
  writingTarget,
  writingPrompt,
  splitOptions,
  spliceDraft,
} from '../public/liminal/codex-writing.mjs'
import {
  chapterName,
  lineName,
  readLine,
  sceneIndex,
  scenePreview,
  chaptersOf,
  wordCount,
} from '../public/liminal/codex-desk.mjs'
import { expandStory } from '../public/liminal/codex-story.mjs'
import { portraits, withProfiles } from '../public/liminal/codex-profiles.mjs'
import { readFileSync as read, existsSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
import { seed, article } from '../public/liminal/codex-seed.mjs'
import {
  validate,
  indexStory,
  contextFor,
  questionContext,
} from '../public/liminal/codex-model.mjs'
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
assert.equal(lineName('05.069'), 'Chapter 5, line 69')
assert.equal(chapterName('00'), 'Prologue')
for (const key of idx.passages.keys()) assert.equal(readLine(lineName(key)), key)
assert.equal(readLine(lineName('01.00122')), '01.00122')
const plan = sceneIndex(idx)
assert.equal(plan.length, 78)
assert(plan.every(s => scenePreview(s).body && scenePreview(s).title !== 'Scene ' + s.number))
assert.equal(plan.flatMap(s => s.beats).length, 36)
assert.equal(
  plan.reduce((n, s) => n + s.words, 0),
  book.reduce((n, c) => n + wordCount(c.body), 0)
)
assert.equal(chaptersOf(plan, book).length, book.length)
assert.equal(
  rows.filter(a => a.type === 'Location' && a.fields.History && a.fields.Description).length,
  33
)
assert(idx.beats.every(b => b.fields.Question && b.fields.Consequence && b.fields.Scene))
assert.deepEqual(expandStory(rows, article), rows)

const cast = rows.filter(a => a.type === 'Character')
assert.equal(cast.filter(a => a.fields.Profile).length, 21)
assert.equal(cast.filter(a => a.fields.History).length, 10)
assert(rows.every(a => a.tags.length === 0))
assert(idx.beats.every(b => b.fields.Thread))
for (const a of cast) {
  assert(a.sources.length && a.sources.every(key => idx.passages.has(key)))
  const key = a.fields['Quotation ID']
  if (key) assert(a.sources.includes(key) && idx.passages.get(key).text.includes('“'))
}
for (const name of Object.values(portraits).flat())
  assert(existsSync(file('art/' + name + '.webp')))
const old = {
  ...idx.byId.get('r'),
  fields: { Role: 'Updated role' },
  body: 'Author text',
  sources: ['01.001'],
  tags: ['old'],
}
const [restored] = withProfiles([old])
assert.equal(restored.fields.Role, old.fields.Role)
assert.equal(restored.body, old.body)
assert(restored.fields.Personality && restored.sources.includes('01.001'))
assert.deepEqual(withProfiles([restored]), [restored])
const cleared = { ...restored, fields: { ...restored.fields, Profile: '' } }
assert.deepEqual(withProfiles([cleared]), [cleared])
assert(!validate([...rows, rows[0]]))
assert(!validate([{ ...rows[0], fields: { bad: 'field' } }]))
assert.equal(idx.issues.length, 0)
assert.equal(idx.beats.length, 36)
assert.equal(new Set(idx.beats.map(b => b.from)).size, 15)
assert.equal([...idx.passages.values()].filter(p => !p.stable).length, 0)
const scoped = { subject: 'y', through: '02', task: 'Analyze', question: '' }
const question = 'What does Hiro do with the lilac bow in Tokyo in chapters 5 and 6?'
const found = questionContext(idx, question, '14')
assert.deepEqual(found.articles.map(a => a.id).sort(), ['h', 'homehelp', 'tokyo'])
assert.deepEqual(
  found.chapters.map(c => c.id),
  ['05', '06']
)
const included = []
const direct = contextFor(idx, { ...scoped, question, through: '14', full: true, included })
assert(included.includes('Hiroto') && included.includes('Home help') && included.includes('Tokyo'))
assert(direct.includes('[05.') && direct.includes('[06.'))
assert.deepEqual(
  questionContext(idx, 'Ch. 1-3 and Chapter 14', '02').blocked.map(c => c.id),
  ['03', '14']
)
assert(!contextFor(idx, { ...scoped, question }).includes('[05.'))
assert(!validate([{ ...rows[0], rich: { body: { html: '<mark>' } } }]))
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
assert(questionContext(changed, 'Who is Yumi?', '14', true).ambiguous.includes('yumi'))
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
// Range edits, prompt scope and story isolation.
const w = writingTarget(book[5], { start: 0, end: book[5].body.length }, 1, 'selection', 3, 20)
const args = {
  question: 'How should Hiroto leave?',
  turns: [],
  matches: questionContext(idx, 'How should Hiroto leave?', '05'),
  included: [],
  full: false,
  ideas: false,
  pins: [],
  subject: 'h',
}
const chat = writingPrompt(idx, w, args)
assert(chat.includes('Earlier chapters') && chat.includes('Voice sample:'))
assert(!chat.includes('[06.') && !chat.includes('Editorial '))
assert.equal(spliceDraft(w, 'sample'), w.base.slice(0, 3) + 'sample' + w.base.slice(20))
const insert = writingTarget(book[5], { start: 3, end: 81 }, 1, 'cursor', 15)
assert.equal(spliceDraft(insert, 'sample'), w.base.slice(0, 18) + 'sample' + w.base.slice(18))
const continuation = writingTarget(book[5], { start: 3, end: 81 }, 1, 'continue')
assert.equal(
  spliceDraft(continuation, 'sample'),
  w.base.slice(0, 81) + '\n\nsample' + w.base.slice(81)
)
const wide = writingTarget(book[14], { start: 0, end: 0 }, 1, 'chapter')
assert.equal(spliceDraft(wide, 'Replacement'), 'Replacement')
wide.base = 'x'.repeat(32000)
wide.end = wide.base.length
wide.mode = 'draft'
assert.equal(writingPrompt(idx, wide, args), '')
wide.mode = 'paths'
const request = writingPrompt(idx, wide, { ...args, small: true, full: true })
assert(request && request.length <= 8300 && request.includes('Previous ending'))
const blank = writingTarget(
  { id: '', title: 'New story', body: '' },
  { start: 0, end: 0 },
  1,
  'scratch'
)
blank.voice = 'My own example'
const independent = writingPrompt(idx, blank, {
  ...args,
  question: 'Begin at dawn.',
  turns: [
    {
      q: 'Private',
      text: 'Book spoilers',
      engine: 'codex',
      state: 'done',
      boundary: '["05",false,false,false]',
    },
  ],
})
assert(independent.includes('My own example') && !/Hiroto|Ryohashi|Book spoilers/.test(independent))
assert.deepEqual(splitOptions('Which way?\nCHOICE: North\nCHOICE: South'), {
  text: 'Which way?',
  options: ['North', 'South'],
})
