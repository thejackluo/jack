// Run after liminal-assets. Group the 997 short recordings into bounded, resumable
// transfers. The packages only contain approved, public files from this build.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const root = new URL('../public/liminal/', import.meta.url)
const dir = new URL('offline/', root)
const read = name => readFile(new URL(name, root))
const write = (name, data) => writeFile(new URL(name, dir), data)
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
await rm(dir, { recursive: true, force: true })
await mkdir(dir)

for (const px of [180, 192, 512]) {
  const icon = await sharp(await read('art/jacket.webp')).resize(px, px).png().toBuffer()
  await write('icon-' + px + '.png', icon)
}

// A small, self-contained copy of the bundled novel survives a cold start even
// before an explicit media download. Keep its progress separate from the desk.
const raw = (await read('reader/book.js')).toString()
const { ch } = JSON.parse(raw.split('const afterRainBook=')[1])
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const toc = ch.map((c, i) => '<option value="' + i + '">' + escape(c.label + ' · ' + c.title) + '</option>')
const chapters = ch.map(c => '<section><small>' + escape(c.label) + '</small><h1>' +
  escape(c.title) + '</h1>' + c.items.filter(x => x.t || x.br).map(x =>
    x.br ? '<hr>' : '<p>' + escape(x.t) + '</p>').join('') + '</section>')
const fallback = (await readFile(new URL('./liminal-text.html', import.meta.url), 'utf8'))
  .replace('<!-- chapters -->', () => chapters.join('\n'))
  .replace('<!-- contents -->', () => toc.join('\n'))
assert.equal(chapters.length, 15)
await write('text.txt', fallback)

const packs = []
const seen = new Set()
async function group(names) {
  let chunks = [], files = [], bytes = 0
  async function flush() {
    if (!files.length) return
    const blob = Buffer.concat(chunks)
    const sha = hash(blob)
    await write(sha + '.bin', blob)
    packs.push({ sha, bytes, files })
    chunks = []
    files = []
    bytes = 0
  }
  for (const name of names) {
    assert(!seen.has(name) && /^[\w./-]+$/.test(name) && !name.includes('..'), name)
    seen.add(name)
    const data = await read(name)
    if (bytes + data.length > 2 * 1024 * 1024) await flush()
    files.push([name, data.length])
    chunks.push(data)
    bytes += data.length
  }
  await flush()
}
await group([
  'index.html', 'book.css', 'common.js', 'volume.js', 'story.js', 'progress.js', 'guide.js',
  'play.js', 'read.js', 'sound.js', 'last-orders.md', 'offline-store.js', 'offline.js', 'offline.css',
  'reader/index.html', 'reader/book.js', 'reader/reader.js', 'gallery/index.html',
  'samples/index.html', 'site.webmanifest', 'offline/icon-180.png', 'offline/icon-192.png',
  'offline/icon-512.png',
])
for (const [subdir, extension] of Object.entries({
  fonts: '.woff', art: '.webp', thumbs: '.webp', score: '.mp3', audio: '.mp3',
})) {
  const names = (await readdir(new URL(subdir + '/', root))).filter(s => s.endsWith(extension)).sort()
  assert(names.length, 'Missing assets in ' + subdir)
  await group(names.map(s => subdir + '/' + s))
}
await group(['after-rain.mp4'])
const version = hash(JSON.stringify(packs))
const bytes = packs.reduce((sum, p) => sum + p.bytes, 0)
await write('index.json', JSON.stringify({ format: 1, version, text: hash(fallback), bytes, packs }))
console.log('Limbinal offline ·', seen.size, 'files,', packs.length, 'packs,', bytes, 'bytes')
