// Build the optional local ChatGPT client. Windows runtime is the unmodified
// signed x64 binary from Node.js, verified before extraction and redistribution.
import { build } from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { unzipSync, zipSync, strToU8 } from 'fflate'
const out = 'dist/liminal/'
await mkdir(out, { recursive: true })
const name = 'node-v22.24.0-win-x64'
const sha = '4263b6f719b291ceec663d4416100e745429f3981e76eb97d362409e635e3366'
const result = await build({
  entryPoints: ['public/liminal/limbinal-codex.cjs'],
  platform: 'node',
  bundle: true,
  format: 'cjs',
  target: 'node22',
  write: false,
})
const client = result.outputFiles[0].contents
const license = await readFile('node_modules/jose/LICENSE.md')
const standalone = Buffer.concat([client, Buffer.from('\n/*\n'), license, Buffer.from('\n*/\n')])
await writeFile(out + 'Limbinal-Studio.cjs', standalone)
const url = 'https://nodejs.org/dist/v22.24.0/' + name + '.zip'
async function download() {
  for (let n = 0; n < 3; n++)
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(90000) })
      if (!res.ok) throw Error('Runtime download failed')
      return new Uint8Array(await res.arrayBuffer())
    } catch (e) {
      if (n === 2) throw e
    }
}
const runtime = process.env.LIMBINAL_NODE_ARCHIVE
  ? await readFile(process.env.LIMBINAL_NODE_ARCHIVE)
  : await download()
if (createHash('sha256').update(runtime).digest('hex') !== sha)
  throw Error('Node archive checksum mismatch')
const assets = unzipSync(runtime, {
  filter: f => [name + '/node.exe', name + '/LICENSE'].includes(f.name),
})
const files = {
  'Open Limbinal Studio.cmd': strToU8(
    '@echo off\r\ncd /d "%~dp0"\r\nstart "Limbinal Studio" /min ".\\runtime\\node.exe" ".\\runtime\\Limbinal-Studio.cjs"\r\nstart "" "https://jack-luo.com/liminal/#studio"\r\n'
  ),
  'runtime/node.exe': assets[name + '/node.exe'],
  'runtime/Node-LICENSE.txt': assets[name + '/LICENSE'],
  'runtime/Limbinal-Studio.cjs': standalone,
  'Read me.txt': strToU8(
    'Extract the whole ZIP. Double-click Open Limbinal Studio.cmd. A minimized window runs the ChatGPT sign-in and streaming client. Keep it open during use. Sign in to the author desk and choose Continue with ChatGPT. Allow local network access in the browser. Closing the minimized window ends local sessions. No CLI installation or pairing code is needed.\\n'.replace(
      '\\n',
      '\n'
    )
  ),
}
await writeFile(out + 'Limbinal-Studio-Windows.zip', zipSync(files, { level: 5 }))
console.log('Packaged Limbinal Studio and verified Windows runtime.')
