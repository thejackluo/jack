// One keyed manuscript feeds the website, the sound reader and the game.
// See LIMINAL.md for the grammar, release snapshots and how to keep IDs stable.
import { readFile, writeFile, readdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const root = new URL('../public/liminal/', import.meta.url)
const studio = new URL('../liminal/after-rain/', import.meta.url)
const read = async path => JSON.parse(await readFile(new URL(path, studio), 'utf8'))
const raw = await readFile(new URL('volume.lim', import.meta.url), 'utf8')
const cues = await read('cues.json')
const { terms, effects, openings, extras } = await read('reader.json')
const encoded = data => JSON.stringify(data).replaceAll('<', '\\u003c')
const escape = value =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const art = {}
for (const name of (await readdir(new URL('art/', root))).sort()) {
  if (!name.endsWith('.webp')) continue
  const { width: w, height: h } = await sharp(
    await readFile(new URL('art/' + name, root))
  ).metadata()
  art[name.slice(0, -5)] = { w, h, data: '../art/' + name }
}
const checkImage = (id, paired = false) => {
  assert(art[id], 'Missing illustration ' + id)
  if (paired) assert(art[id === 'cover' ? 'jacket' : 'p-' + id], 'Missing portrait ' + id)
}
const plates = {}
const insertDescriptions = {}
const fieldCards = {}
// Both readers use the same spoiler-safe copy and definition list.
for (const [id, term] of Object.entries(terms)) {
  if (!term.profile) continue
  const facts = Object.entries(term.profile)
  assert(term.im && facts.length > 0, 'Empty character card ' + id)
  term.card = '<dl class="fieldCard">' + facts.map(([key, value]) =>
    '<div><dt>' + escape(key) + '</dt><dd>' + escape(value) + '</dd></div>'
  ).join('') + '</dl>'
  fieldCards[id] = { intro: term.t, html: term.card }
  delete term.profile
}
const chapters = [],
  game = [],
  prose = [],
  seen = new Set()
let section,
  id,
  count = 0
function markup(raw, links = []) {
  let out = escape(raw).replace(/\*([^*]+)\*/g, '<em>$1</em>')
  let start = 0
  for (const [name, term] of links) {
    assert(terms[name] && /^[a-z0-9_-]+$/i.test(name), name)
    const word = escape(term),
      index = out.indexOf(word, start)
    assert(index >= 0, 'Check the first mention of ' + name + ' in ' + raw)
    const insert =
      '<button type="button" class="term" data-term="' + name + '">' + word + '</button>'
    out = out.slice(0, index) + insert + out.slice(index + word.length)
    start = index + insert.length
  }
  return out
}
for (const line of raw
  .split(/\r?\n/)
  .map(x => x.trim())
  .filter(Boolean)) {
  if (line.startsWith('# ')) {
    const [num, title, image] = line.slice(2).split(' | ')
    id = String(chapters.length).padStart(2, '0')
    assert(num === id && title && image, line)
    const op = openings[chapters.length]
    checkImage(image, true)
    checkImage(op.im, true)
    section = { label: num === '00' ? 'Prologue' : 'Chapter ' + num, title, op, items: [], wc: 0 }
    chapters.push(section)
    prose.push(line)
    game.push([line])
    continue
  }
  if (/^[~^@]/.test(line)) {
    if (line[0] === '~') checkImage('detail-' + line.slice(1))
    if (line[0] === '@') checkImage(line.slice(1).split(' ')[0], true)
    game.push([line])
    continue
  }
  const match = /^(\d\d\.\d{3}[a-z]*) (.+)$/.exec(line)
  assert(
    match && match[1].startsWith(id + '.') && !seen.has(match[1]),
    'Invalid or duplicate cue ' + line
  )
  const [, k, row] = match
  seen.add(k)
  const md = row.replace(/^[ryhskfabew][012]?\|/, '')
  assert(!md.includes('|') && (md === '* * *' || (md.match(/\*/g) || []).length % 2 === 0), k)
  const { links, before = [], after = [], split, ...sound } = cues[k] || {}
  const { v, fx, bed, layer, delay, ja, still, echo } = sound
  assert(!still || (!bed && !layer), 'Street has a background loop at ' + k)
  assert(echo == null || (fx && echo > 0 && echo < 2), 'Invalid echo at ' + k)
  for (const key of [fx, bed, layer].filter(Boolean))
    assert(effects[key] > 0, 'Unknown sound ' + k + ' ' + key)
  assert(!layer || (bed && layer !== bed), 'Invalid second layer ' + k)
  assert(delay == null || (fx && delay >= 0 && delay < 5), 'Invalid delay ' + k)
  assert(!v || (ja && sound.actor && sound.sec > 0), k)
  assert(!md.includes('“') || v, 'Dialogue needs a recording at ' + k)
  const spoken = split || (v ? [v] : [])
  for (const im of [...before, ...after]) {
    checkImage(im.im)
    if (im.im.startsWith('detail-')) insertDescriptions[im.im] = im.alt
  }
  const views = after.filter(p => !p.spot && !p.im.startsWith('detail-'))
  if (views.length) {
    assert.equal(views.length, 1, 'Only one full page plate per paragraph')
    checkImage(views[0].im, true)
    plates[k] = [views[0].im, views[0].alt, !!views[0].still]
  }
  prose.push(md)
  game.push([
    row,
    k,
    bed ? 'die-' + bed : null,
    fx || null,
    spoken,
    layer || null,
    delay || 0,
    v || null,
    ...(still || echo ? [!!still, echo || 0] : []),
  ])
  const item = { k }
  if (md === '* * *') item.br = true
  else {
    item.t = md.replaceAll('*', '')
    const h = markup(md, links)
    if (h !== item.t) item.h = h
    Object.assign(item, sound)
    section.wc += item.t.split(/\s+/).length
    if (v) count++
  }
  section.items.push(...before, item, ...after)
}
assert.equal(chapters.length, openings.length)
for (const k of Object.keys(cues)) assert(seen.has(k), 'Orphan cue ' + k)
for (const t of Object.values(terms)) {
  assert(seen.has(t.at), 'Unknown guide reference ' + t.at)
  if (t.im) checkImage(t.im)
}
const heading = '# Limbinal\n## Last Orders\n### Volume I · A novel by Jack Luo · Revised draft\n\n'
await writeFile(new URL('last-orders.md', root), heading + prose.join('\n\n') + '\n')
await writeFile(
  new URL('volume.js', root),
  '// Generated from scripts/volume.lim and liminal/after-rain/\nconst volumeLines=' +
    encoded(game) +
    '\nconst bookPlates=' +
    encoded(plates) +
    '\nconst gameExtras=' +
    encoded(extras) +
    '\nconst fieldCards=' +
    encoded(fieldCards) +
    '\nconst insertDescriptions=' +
    encoded(insertDescriptions) +
    '\n'
)
await writeFile(
  new URL('reader/book.js', root),
  '// Generated by scripts/compile-liminal.mjs\nconst afterRainBook=' +
    encoded({ ch: chapters, terms, effects, art }) +
    '\n'
)
console.log(
  chapters.length +
    ' sections, ' +
    chapters.reduce((sum, c) => sum + c.wc, 0) +
    ' words, ' +
    count +
    ' voiced passages, ' +
    Object.keys(terms).length +
    ' guide entries.'
)
