import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync,existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const root=new URL('../../public/is4/', import.meta.url)
const read=file=>readFileSync(new URL(file,root),'utf8')
const html=read('index.html')
const manifest=JSON.parse(read('site.webmanifest'))
const published=new URL('https://jack-luo.com/is4/')
const manifestURL=new URL(html.match(/<link rel="manifest" href="([^"]+)"/)[1],published)
const tags=[...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m=>m[1])

test('Both public entry URLs keep the game and its worker in /is4/ without losing query strings',()=>{
  const normalize=html.match(/<script data-web-only>([\s\S]*?)<\/script>/)[1]
  for(const pathname of ['/is4','/is4/','/is4/index.html','/other-page']){
    const location=new URL(pathname+'?play=offline#pad',published)
    let count=0
    runInNewContext(normalize,{location,history:{replaceState(_,title,path){location.href=new URL(path,location).href;count++}}})
    assert.equal(count,pathname==='/is4'?1:0)
    if(pathname==='/other-page')continue
    assert.equal(location.search,'?play=offline')
    assert.equal(location.hash,'#pad')
    for(const tag of tags){
      const url=new URL(tag,location)
      assert.ok(url.href.startsWith(published.href),tag)
      assert.ok(existsSync(new URL(url.pathname.slice('/is4/'.length),root)),tag)
    }
    assert.equal(new URL('./',location).href,published.href)
  }
  assert.equal(new URL(manifest.id,manifestURL).href,published.href)
  assert.equal(new URL(manifest.scope,manifestURL).href,published.href)
  assert.equal(new URL(manifest.start_url,manifestURL).href,published.href+'?play=offline')
  assert.equal(manifest.display,'standalone')
  const headers=read('../_headers')
  assert.match(headers,/\/is4\/site\.webmanifest\n  Content-Type: application\/manifest\+json/)
  assert.match(headers,/\/is4\/airplane-worker\.js\n  Cache-Control: no-cache\n  Service-Worker-Allowed: \/is4\//)
})
function png(path,size){
  const image=readFileSync(new URL(path,root))
  assert.equal(image.toString('hex',0,8),'89504e470d0a1a0a')
  assert.equal(image.readUInt32BE(16),size)
  assert.equal(image.readUInt32BE(20),size)
  assert.equal(image[25],2,'Use a full-bleed opaque RGB icon')
}
test('iPhone uses the game icon, with independent browser and installable app sizes',()=>{
  png(html.match(/rel="apple-touch-icon" sizes="180x180" href="([^"]+)"/)[1],180)
  png(html.match(/rel="icon" type="image\/png" sizes="32x32" href="([^"]+)"/)[1],32)
  for(const size of [192,512]){
    const icon=manifest.icons.find(i=>i.sizes===size+'x'+size)
    assert.equal(icon.type,'image/png')
    png(icon.src,size)
  }
})
test('A package rebuild keeps the offline installer local to the game',()=>{
  const kit=JSON.parse(read('flight-kit.json'))
  const shell=kit.parts.join('')
  assert.ok(!shell.includes('data-web-only')&&!shell.includes('history.replaceState('))
  assert.ok(shell.includes('data-edition="offline"'))
  for(const {file} of kit.assets)assert.equal(new URL(file,published).href,published.href+file)
  assert.ok(!shell.includes('https://jack-luo.com'))
  assert.ok(kit.assets.some(a=>a.file==='art/apple-touch-icon.png'))
})

test('Production verifier can compare fetch responses with the committed binary files',async t=>{
  const seen=new Set()
  t.mock.method(globalThis,'fetch',async url=>{
    if(url.pathname==='/is4')return {ok:true,url:published.href,text:async()=>html}
    assert.equal(url.origin,published.origin)
    assert.ok(url.pathname.startsWith('/is4/'))
    const file=url.pathname.slice('/is4/'.length)
    seen.add(file)
    const type=file==='site.webmanifest'?'application/manifest+json':file.endsWith('.js')?'application/javascript':'application/octet-stream'
    return new Response(readFileSync(new URL(file,root)),{headers:{'content-type':type}})
  })
  await import('../tools/check-live.mjs')
  for(const file of ['flight-kit.json','art/apple-touch-icon.png','game.js','airplane-worker.js','site.webmanifest']){
    assert.ok(seen.has(file),file+' was skipped')
  }
})
