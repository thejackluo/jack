import './liminal-visual.mjs'
// Assemble a portable, self-contained personal copy without any hosted credentials.
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('../public/liminal/', import.meta.url))
const read = f => fs.readFile(path.join(root, f), 'utf8')
const file = process.argv[2]
if (!file) throw Error('Provide an output file or an empty directory for --private-site')
const stripOffline = text => text.replace(/<!-- offline -->[\s\S]*?<!-- \/offline -->/g, '')
let html = stripOffline(await read('index.html'))
  .replace('<base href="/liminal/">', '')
if (process.argv.includes('--private-site')) {
  await fs.cp(root, file, {
    recursive: true,
    filter: src => !['offline', 'offline-worker.js', 'offline-store.js', 'offline.js', 'offline.css', 'site.webmanifest']
      .includes(path.relative(root, src)),
  })
  await fs.writeFile(path.join(file, 'reader/index.html'), stripOffline(await read('reader/index.html')))
  html = html.replace(
    '<script src="common.js">',
    '<script>window.LIMINAL_PERSONAL=true</script><script src="common.js">'
  )
  await fs.writeFile(path.join(file, 'index.html'), html)
} else {
  html = html.replace('<link rel="icon" type="image/webp" href="art/jacket.webp">', '')
  // The self-contained file cannot import sibling modules over file://.
  const { build } = await import('esbuild')
  const bundle = await build({
    entryPoints: [path.join(root, 'codex.mjs')],
    bundle: true, write: false, format: 'iife', globalName: 'LimbinalTools',
  })
  html = html.replace('<script src="read.js">', () =>
    '<script>' + bundle.outputFiles[0].text.replaceAll('</script', '<\\/script') + '</script><script src="read.js">')
  const files = {}
  for (const name of ['art', 'score', 'audio'])
    for (const f of await fs.readdir(path.join(root, name))) {
      const id = name + '/' + f
      files[id] =
        'data:' +
        (name === 'art' ? 'image/webp' : 'audio/mpeg') +
        ';base64,' +
        (await fs.readFile(path.join(root, id))).toString('base64')
    }
  const samples = (await read('samples/index.html')).replace(
    /\.\.\/(art|audio)\/[a-z0-9.\-]+/g,
    k => files[k.slice(3)]
  )
  const embedded = JSON.stringify({
    book: await read('last-orders.md'),
    files,
    samples,
  }).replaceAll('<', '\\u003c')
  let css = (await read('book.css')).replace('art/canal.webp', files['art/canal.webp'])
  for (const [filename] of css.matchAll(/fonts\/[\w-]+\.woff/g)) {
    const font = (await fs.readFile(path.join(root, filename))).toString('base64')
    css = css.replaceAll(filename, 'data:font/woff;base64,' + font)
  }
  html = html.replace(
    /<a href="\.\/reader\/" id="listen">.*?<\/a>/,
    '<button data-action="samples">Voices &amp; effects</button>'
  )
  html = html
    .replace(/<link rel="stylesheet" href="book.css"\s*\/?>/, () => '<style>' + css + '</style>')
    .replace(
      '<script src="common.js">',
      () => '<script>window.LIMINAL_EMBEDDED=' + embedded + '</script><script src="common.js">'
    )
  for (const f of ['sound', 'common', 'volume', 'story', 'progress', 'guide', 'play', 'read']) {
    const js = await read(f + '.js')
    html = html.replace('<script src="' + f + '.js"></script>', () => '<script>' + js + '</script>')
  }
  await fs.writeFile(file, html)
}
