// Copy the photos that belong to the published essays into the static site.
// Only the fixed Medium image origins in the manifest are eligible. A missing
// photo must not block a release or prevent the rest of the essay from opening.
import { mkdir, readFile, writeFile } from 'node:fs/promises'

const photos = JSON.parse(await readFile(new URL('../src/data/journal-photos.json', import.meta.url), 'utf8'))
const directory = new URL('../dist/journal/photos/', import.meta.url)
await mkdir(directory, { recursive: true })

async function save({ source, file }) {
  const url = new URL(source)
  if (url.origin !== 'https://miro.medium.com' || !/^[a-z0-9-]+\.(jpg|png)$/.test(file)) {
    throw Error('Unexpected journal image location')
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(10000),
        headers: { Accept: file.endsWith('.png') ? 'image/png' : 'image/jpeg' },
      })
      if (!response.ok || !/^image\/(png|jpeg|webp)\b/i.test(response.headers.get('content-type') || '')) {
        throw Error('Unexpected photo response ' + response.status)
      }
      const bytes = new Uint8Array(await response.arrayBuffer())
      if (!bytes.length) throw Error('Empty photo response')
      await writeFile(new URL(file, directory), bytes)
      return true
    } catch (error) {
      if (attempt) console.warn('Using the original link for ' + file, error.message)
    }
  }
  return false
}

let saved = 0
for (let i = 0; i < photos.length; i += 6) {
  const batch = await Promise.all(photos.slice(i, i + 6).map(save))
  saved += batch.filter(Boolean).length
}
console.log('Journal images saved locally', saved, 'of', photos.length)

if (process.env.CONTEXT === 'deploy-preview') {
  // Short-lived preview check. Only public build results belong in this report.
  const { execFileSync } = await import('node:child_process')
  let stage = 'Browser installation'
  let result = 'Incomplete'
  try {
    execFileSync(process.execPath, ['node_modules/playwright/cli.js','install','--only-shell','chromium'], {stdio:'inherit',timeout:100000})
    stage = 'Browser launch'
    const { chromium } = await import('playwright')
    const testBrowser = await chromium.launch()
    await testBrowser.close()
    stage = 'Reading and image controls'
    await import('./check-journal.mjs')
    result = 'Passed'
  } catch (error) {
    console.error(error)
    const match = String(error.stack).match(/check-journal\.mjs:(\d+):/)
    if (typeof error.actual === 'number' && typeof error.expected === 'number') {
      stage += ' (' + error.actual + ' instead of ' + error.expected + ')'
    }
    if (match) stage += ' at line ' + match[1]
  }
  await writeFile(new URL('../dist/journal-preview-check.html',import.meta.url),
    '<!doctype html><meta name="robots" content="noindex"><title>Journal check</title><p>Local photos ' + saved + ' of ' + photos.length + '</p><p>' + stage + ' / ' + result + '</p>')
}
