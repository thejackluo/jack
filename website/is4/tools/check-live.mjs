// Smoke-test the deployed release from a checkout. Read-only. No browser credentials.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

const start=new URL(process.argv[2]||'https://jack-luo.com/is4')
const response=await fetch(start,{redirect:'follow',signal:AbortSignal.timeout(30000)})
assert.ok(response.ok,'Launch URL returned '+response.status)
const actual=new URL(response.url)
assert.ok(['/is4','/is4/','/is4/index.html'].includes(actual.pathname),'Unexpected game URL '+actual)
const root=new URL('/is4/',actual)
const source=new URL('../../public/is4/',import.meta.url)
const read=path=>readFileSync(new URL(path,source))
const html=await response.text()
const expected=JSON.parse(read('flight-kit.json'))
assert.ok(html.includes('<title>Into Space 4</title>'))
assert.ok(html.includes('game.js?v='+expected.version))
assert.ok(html.includes('art/apple-touch-icon.png'))
console.log('Entry page · '+actual)
async function check(file){
  const url=new URL(file,root)
  const result=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(30000)})
  assert.ok(result.ok,file+' returned '+result.status)
  if(file==='site.webmanifest')assert.match(result.headers.get('content-type'),/application\/manifest\+json/)
  if(file==='airplane-worker.js'){
    assert.match(result.headers.get('content-type'),/javascript/)
    assert.equal(result.headers.get('service-worker-allowed')||'/is4/','/is4/')
  }
  const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
  assert.equal(digest(Buffer.from(await result.arrayBuffer())),digest(read(file.split('?')[0])),file+' differs from this checkout')
}
const files=[...new Set(['release.json','flight-kit.json','airplane-worker.js','site.webmanifest',
  ...[...html.matchAll(/(?:src|href)="([^"#]+[.](?:js|css)\?v=\d+)"/g)].map(m=>m[1]),
  'art/apple-touch-icon.png','art/app-192.png','art/app-512.png','art/app-32.png'])]
for(let i=0;i<files.length;i+=4)await Promise.all(files.slice(i,i+4).map(check))
console.log('Verified v'+expected.version+' · '+files.length+' deployed files match. Use Prepare offline in a browser to check the full asset pack.')
