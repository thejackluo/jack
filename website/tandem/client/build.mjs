import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { copyFile, mkdir, readFile, writeFile, readdir } from 'node:fs/promises'

const here = new URL('.', import.meta.url)
const out = new URL('../../public/tandem-inbox/vendor/', here)
await mkdir(new URL('pkg/', out), { recursive: true })
const result = await build({
  absWorkingDir: fileURLToPath(here),
  entryPoints: ['client.mjs'],
  bundle: true,
  target: 'es2022',
  format: 'esm',
  platform: 'browser',
  outfile: fileURLToPath(new URL('client.mjs', out)),
  treeShaking: true,
  metafile: true,
  legalComments: 'eof',
  minify: true,
})
const wasm = 'pkg/matrix_sdk_crypto_wasm_bg.wasm'
await copyFile(new URL('node_modules/@matrix-org/matrix-sdk-crypto-wasm/' + wasm, here), new URL(wasm, out))
const modules = new Set(
  Object.keys(result.metafile.inputs)
    .map((file) => file.split('node_modules/').pop())
    .filter((path) => path.includes('/'))
    .map((path) =>
      path
        .split('/')
        .slice(0, path.startsWith('@') ? 2 : 1)
        .join('/'),
    ),
)
const licenses = []
for (const name of [...modules].sort()) {
  const path = new URL('node_modules/' + name + '/', here)
  const file = (await readdir(path)).find((item) => /^(licen[cs]e|copying)(\.(txt|md))?$/i.test(item))
  const pkg = JSON.parse(await readFile(new URL('package.json', path), 'utf8'))
  licenses.push(
    name +
      ' ' +
      pkg.version +
      ' (' +
      pkg.license +
      ')\n' +
      (file ? await readFile(new URL(file, path), 'utf8') : ''),
  )
}
await writeFile(new URL('licenses.txt', out), licenses.join('\n\n'))
