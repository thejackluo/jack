// Run before Astro copies public/. Only finished media goes into the output.
import { access, readFile, readdir, writeFile, mkdir, rm } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { unzipSync } from 'fflate'
import sharp from 'sharp'
const root = new URL('../public/liminal/', import.meta.url)
const studio = new URL('../liminal/after-rain/', import.meta.url)
const read = async path => JSON.parse(await readFile(new URL(path, studio), 'utf8'))
const { extras, effects } = await read('reader.json')
const cues = await read('cues.json')
const clips = new Set()
const audio = new URL('audio/', root)
const thumbs = new URL('thumbs/', root)
for (const dir of [audio, thumbs]) {
  await mkdir(dir, { recursive: true })
}
for (const file of (await readdir(new URL('recordings/', studio)))
  .filter(n => n.endsWith('.zip'))
  .sort()) {
  const files = unzipSync(await readFile(new URL('recordings/' + file, studio)))
  for (const [name, data] of Object.entries(files)) {
    assert(/^[a-z0-9][a-z0-9.\-]*\.mp3$/.test(name) && data.length > 1000, 'Bad audio ' + name)
    const id = name.slice(0, -4)
    assert(!clips.has(id), 'Duplicate ' + id)
    clips.add(id)
    await writeFile(new URL(name, audio), data)
  }
}
const expected = new Set([
  ...extras,
  ...Object.keys(effects),
  ...Object.values(cues).flatMap(c => [c.v, c.bed, c.layer, c.fx, ...(c.split || [])].filter(Boolean)),
])
assert.deepEqual([...clips].sort(), [...expected].sort(), 'Recording set differs from the script')
for (const name of await readdir(audio)) {
  if (name.endsWith('.mp3') && !clips.has(name.slice(0, -4))) await rm(new URL(name, audio))
}
const gallery = await readFile(new URL('gallery/index.html', root), 'utf8')
const manifest = gallery.match(/const\s+records\s*=\s*(\[[\s\S]*?\])\s*,\s*alt\s*=/)
assert(manifest, 'Missing records in gallery/index.html')
const plates = JSON.parse(manifest[1])
assert(
  plates.length && new Set(plates.map(plate => plate[2])).size === plates.length,
  'Empty gallery or duplicate plate'
)
for (const [, , id] of plates) {
  const file = new URL('art/' + id + '.webp', root)
  if (!id.startsWith('detail-'))
    await access(new URL('art/' + (id === 'cover' ? 'jacket' : 'p-' + id) + '.webp', root))
  const bytes = await sharp(await readFile(file))
    .resize(240)
    .webp({ quality: 81 })
    .toBuffer()
  await writeFile(new URL(id + '.webp', thumbs), bytes)
}
console.log('After Rain ·', clips.size, 'recordings and', plates.length, 'gallery plates')
const books = await read('epub/books.json')
for (const [name, meta] of Object.entries(books)) {
  const parts = []
  for (const part of meta.parts) parts.push(await readFile(new URL('epub/' + part, studio)))
  const complete = Buffer.concat(parts)
  assert.equal(complete.length, meta.bytes)
  assert.equal(createHash('sha256').update(complete).digest('hex'), meta.sha256)
  await writeFile(new URL(name, root), complete)
  console.log('Verified', name, complete.length)
}
