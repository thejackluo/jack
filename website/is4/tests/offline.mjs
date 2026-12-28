import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {runInNewContext,Script} from 'node:vm'
import {webcrypto} from 'node:crypto'
const root=new URL('../../public/is4/',import.meta.url)
const read=name=>readFileSync(new URL(name,root))
const kit=JSON.parse(read('flight-kit.json'))
class Reader{
  async readAsDataURL(blob){
    this.result='data:'+blob.type+';base64,'+Buffer.from(await blob.arrayBuffer()).toString('base64')
    this.onload()
  }
}
function loadAssembler(){
  const requests=[]
  const assemble=runInNewContext(read('offline.js').toString()+'\nlet show="";assembleKit',{
    crypto:webcrypto,Blob,FileReader:Reader,
    fetch:async(path,opts)=>{
      const url=new URL(path,root)
      assert.equal(opts.redirect,'error')
      assert.ok(url.href.startsWith(root.href))
      requests.push(url.pathname)
      return new Response(readFileSync(url))
    }
  })
  return {assemble,requests}
}
test('The web app installer assembles exactly the current standalone document, including every recording',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'cape-offline-'))
  try{
    const path=join(dir,'game.html')
    execFileSync(process.execPath,[fileURLToPath(new URL('../tools/standalone.mjs',import.meta.url)),path])
    const {assemble,requests}=loadAssembler()
    const file=await assemble(kit)
    assert.equal(requests.length,new Set(requests).size)
    const offline=Buffer.from(await file.arrayBuffer()),desktop=readFileSync(path)
    assert.ok(offline.equals(desktop),'Rebuild flight-kit.json with node tools/standalone.mjs --kit')
    const doc=desktop.toString()
    assert.ok(doc.includes('data-edition="offline"')&&doc.includes("connect-src 'none'"))
    assert.ok(!/<script src|rel="manifest"|<link rel="stylesheet"|(?:src|href)="(?!data:|#)|url\((?!data:|#)/.test(doc))
    assert.equal((doc.match(/data:audio\/mpeg;base64/g)||[]).length,kit.assets.filter(e=>e.type==='audio/mpeg').length)
    assert.ok(kit.assets.some(e=>e.file==='art/supplies.png'))
    for(const [,source] of doc.matchAll(/<script>([\s\S]*?)<\/script>/g)){
      new Script(source)
      if(source.includes('function readTrack(path)')){
        let fetches=0
        runInNewContext(source,{atob,fetch(){fetches++;throw Error('Network needed')}})
        assert.equal(fetches,0)
      }
    }
  }finally{rmSync(dir,{force:true,recursive:true})}
})
test('An interrupted or corrupt pack is rejected before any installation',async()=>{
  const {assemble}=loadAssembler()
  await assert.rejects(assemble({...kit,version:0}),/Missing game data/)
  await assert.rejects(assemble({...kit,assets:[{...kit.assets[0],size:1}]}),/Asset changed/)
  await assert.rejects(assemble({...kit,digest:'bad'}),/Pack changed/)
})
const url='https://test.invalid/is4/'
function worker(online=true,hasGame=true,server=true){
  const handles={},calls=[]
  const self={registration:{scope:url},navigator:{onLine:online},addEventListener:(name,cb)=>handles[name]=cb}
  runInNewContext(read('airplane-worker.js').toString(),{self,URL,Response,
    fetch:async req=>{calls.push(req.url);if(!server)throw Error('Disconnected');return new Response('live')},
    caches:{match:async(key,opts)=>{
      assert.equal(opts.cacheName,'cape-sol-offline')
      assert.equal(key,url+'?play=offline')
      return hasGame?new Response('offline',{headers:{'X-Cape-Version':String(kit.version)}}):undefined
    }}
  })
  const nav=async(path='',opts={})=>{
    let answer
    handles.fetch({request:{url:new URL(path,url).href,method:'GET',mode:'navigate',...opts},respondWith:r=>answer=r})
    return answer
  }
  return {nav,calls}
}
test('Home Screen launch prefers the installed game with zero network calls and the ordinary URL still updates online',async()=>{
  const manifest=JSON.parse(read('site.webmanifest'))
  const {nav,calls}=worker()
  assert.equal(await (await nav(manifest.start_url)).text(),'offline')
  assert.equal(calls.length,0)
  assert.equal(await (await nav()).text(),'live')
  assert.equal(calls.length,1)
  assert.equal(await (await worker(true,false).nav(manifest.start_url)).text(),'live')
  for(const icon of manifest.icons)assert.ok(read(icon.src).length>100)
})
test('Ordinary URL survives airplane mode or a network failure, without intercepting other routes',async()=>{
  const {nav,calls}=worker(false,true,false)
  for(const path of ['','index.html','?play=offline'])assert.equal(await (await nav(path)).text(),'offline')
  assert.equal(calls.length,0)
  for(const path of ['?code=auth','../','auth','game.js','https://example.org/'])assert.equal(await nav(path),undefined)
  assert.equal(await nav('',{method:'POST'}),undefined)
  assert.equal(await nav('',{mode:'cors'}),undefined)
  assert.equal(await (await worker(true,true,false).nav()).text(),'offline')
  assert.equal((await worker(false,false,false).nav()).status,503)
})

test('the installed worker checks the release only online for game pages and never replaces an edition',async()=>{
  const handles={},calls=[],messages=[]
  const self={registration:{scope:url},navigator:{onLine:false},addEventListener:(k,cb)=>handles[k]=cb}
  const published=JSON.parse(read('release.json'))
  assert.equal(published.version,kit.version)
  runInNewContext(read('airplane-worker.js').toString(),{self,URL,fetch:async(u,opts)=>{
    calls.push([u.href,opts.cache,opts.credentials])
    return Response.json(published)
  }})
  async function ask(path){
    let done
    handles.message({data:'cape-check-release',source:{url:new URL(path,url).href,postMessage:m=>messages.push(m)},waitUntil:p=>done=p})
    await done
  }
  await ask('?play=offline')
  self.navigator.onLine=true
  await ask('../');await ask('other.html');await ask('https://example.org/is4/')
  assert.equal(calls.length,0)
  await ask('?play=offline')
  assert.deepEqual(calls,[[url+'release.json','no-store','omit']])
  assert.equal(messages[0].version,kit.version)
  assert.equal(messages[0].type,'cape-release')
})
test('a later release prompts on the pad after reconnecting and leaves the installed game running',()=>{
  let message,online
  const pad={hidden:true},calls=[],controller={postMessage:s=>calls.push(s)}
  const navigator={onLine:false,serviceWorker:{controller,addEventListener:(k,cb)=>message=cb}}
  runInNewContext(read('offline.js').toString()+'\nlet show="";watchRelease()',{
    navigator,location:new URL(url+'?play=offline'),document:{documentElement:{dataset:{edition:'offline'}}},
    addEventListener:(k,cb)=>online=cb,$:id=>id==='updateCopy'?pad:null
  })
  assert.equal(calls.length,0)
  navigator.onLine=true;online()
  assert.deepEqual(calls,['cape-check-release'])
  const reply=(version,source=controller)=>message({source,data:{type:'cape-release',version}})
  reply(kit.version);reply(kit.version+1,{})
  assert.equal(pad.hidden,true)
  reply(kit.version+1)
  assert.equal(pad.hidden,false)
  assert.ok(pad.textContent.endsWith('v'+(kit.version+1)))
})
