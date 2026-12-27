// Source format: one paragraph per line. @ changes the set, ^ calls an investigation,
// a speaker letter and expression number before the pipe sets a portrait.
import { access, readFile, writeFile } from 'node:fs/promises'
const root = new URL('../public/liminal/', import.meta.url)
const raw = await readFile(new URL('volume.lim', import.meta.url), 'utf8')
const text = raw
  .split(/\r?\n/)
  .map(s => s.trim())
  .filter(Boolean)
let rows = [],
  words = 0,
  n = 0
for (let row of text) {
  if (/^~/.test(row)) {
    if (!/^~[a-z-]+$/.test(row)) throw Error(row)
    await access(new URL('art/detail-' + row.slice(1) + '.webp', root))
    continue
  }
  if (/^[@^]/.test(row)) continue
  if (row.startsWith('# ')) {
    if (!row.startsWith('# ' + String(n++).padStart(2, '0') + ' | ')) throw Error(row)
  } else {
    row = row.replace(/^[ryhskfabew][012]\|/, '')
    if (row.includes('|') || (row !== '* * *' && (row.match(/\*/g) || []).length % 2))
      throw Error(row)
    if (row !== '* * *') words += row.split(/\s+/).length
  }
  rows.push(row)
}
const heading = '# Liminal\n## Last Orders\n### Volume I · A novel by Jack Luo · Revised draft\n\n'
await writeFile(new URL('last-orders.md', root), heading + rows.join('\n\n') + '\n')
await writeFile(
  new URL('volume.js', root),
  '// Generated from scripts/volume.lim\nconst volumeLines=' +
    JSON.stringify(text).replaceAll('<', '\\u003c') +
    '\n'
)
console.log(n + ' sections. ' + words + ' narrative words.')
