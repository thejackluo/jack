const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {chromium,devices}=require('playwright')
const root=path.resolve(__dirname,'../public/katsuyo')
const types={'.html':'text/html','.webmanifest':'application/manifest+json','.js':'text/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg'}
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.match(/^\/katsuyo\/([a-z0-9.-]*)$/)?.[1]
 const file=req.url==='/katsuyo/fox/'?'fox/index.html':name===''?'index.html':name
 if(!file||!types[path.extname(file)]||!fs.existsSync(path.join(root,file))){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':types[path.extname(file)],'Cache-Control':'no-store'})
 fs.createReadStream(path.join(root,file)).pipe(res)
})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--disable-gpu']})
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const url='http://127.0.0.1:'+server.address().port+'/katsuyo/'
  for(const device of ['iPhone 13','Pixel 5']){
   const ctx=await b.newContext({...devices[device],reducedMotion:'reduce'})
   const errors=[]
   ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)))
   let p=await ctx.newPage()
   const ev=code=>p.evaluate(code)
   const ready=()=>p.waitForFunction('document.getElementById("offlineState")?.textContent==="Ready offline"',null,{timeout:20000})
   for(const route of ['fox/','']){
    await p.goto(url+route)
    assert.equal(await p.title(),'Katsuyō')
    const icon=url+'katsuyo-fox-180.png'
    assert.equal(await ev("document.querySelector('meta[name=apple-mobile-web-app-title]').content"),'Katsuyō')
    for(const rel of ['apple-touch-icon','icon']){
     assert.deepEqual(await p.locator('link[rel="'+rel+'"]').evaluateAll(links=>links.map(l=>l.href)),[icon])
    }
    if(route)assert.equal(await ev('document.querySelector("main img").src'),icon)
   }
   await ready()
   const cdp=await ctx.newCDPSession(p)
   const manifest=await cdp.send('Page.getAppManifest')
   assert.deepEqual(manifest.errors.filter(e=>e.critical),[])
   const m=JSON.parse(manifest.data)
   assert.equal(m.display,'standalone')
   assert.equal(new URL(m.start_url,manifest.url).href,url)
   assert.equal(new URL(m.scope,manifest.url).href,url)
   assert.equal(new URL(m.id,manifest.url).href,url)
   assert.deepEqual(m.icons.map(x=>[x.sizes,x.purpose]),[['192x192','any'],['512x512','any'],['512x512','maskable']])
   assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors,[])
   await p.locator('footer .installLink').click()
   assert.ok((await p.locator('#offlinePanel').innerText()).includes(device==='iPhone 13'?'Safari':'Chrome'))
   assert.ok(await ev('modal.scrollWidth<=modal.clientWidth+1'))
   await p.locator('#modal [aria-label="Close"]').click()
   // Simulate eviction of a single file. A stale registration must not pass the check.
   await ev(`(async()=>{const cache=await caches.open((await caches.keys()).find(k=>k.startsWith('katsuyo-game-')));await cache.delete('./fox-192.png')})()`)
   await ctx.setOffline(true)
   await ev('cacheGame()')
   assert.equal(await ev('offlineMessage'),'Offline files unavailable')
   await ctx.setOffline(false)
   await ready()
   await ev("state.xp=348;state.humanOnly=false;save()")
   await p.close()
   await ctx.setOffline(true)
   await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}))
   p=await ctx.newPage()
   await p.goto(url+'fox/',{waitUntil:'commit'})
   await p.waitForURL(url)
   await ready()
   assert.equal(await p.title(),'Katsuyō')
   assert.equal(await ev("state.xp===348&&!navigator.onLine&&!document.querySelector('.installLink')"),true)
   const assets=fs.readdirSync(root).filter(f=>f!=='sw.js'&&fs.statSync(path.join(root,f)).isFile())
   const failed=await p.evaluate(async names=>{
    const bad=[]
    for(const f of names){
     const r=await fetch(f)
     if(!r.ok||!(await r.blob()).size)bad.push(f)
    }
    return bad
   },assets)
   assert.deepEqual(failed,[])
   const icons=await p.evaluate(async()=>{
    const src=document.querySelector('link[rel=apple-touch-icon]').href
    const m=await (await fetch('site.webmanifest')).json()
    return Promise.all([src,...m.icons.map(i=>i.src)].map(async s=>{
     const i=new Image();i.src=s;await i.decode();return [i.naturalWidth,i.naturalHeight]
    }))
   })
   assert.deepEqual(icons,[[180,180],[192,192],[512,512],[512,512]])
   for(const shortcut of m.shortcuts){
    await p.goto('about:blank')
    await p.goto(new URL(shortcut.url,url).href)
    assert.ok(await ev('app.innerText.length>20'))
   }
   await p.goto(url+'?source=home#adjective-9')
   assert.match(await p.locator('main').innerText(),/How it looks in motion/)
   await ev("go('practice');sprintSetup([0],['pol']);setTime(20);runSprint()")
   assert.ok(await ev('round.seconds===20&&!!$("#response")'))
   await p.locator('#response').fill('tabemasu')
   await p.locator('#response').press('Enter')
   assert.ok(await ev('round.right===1'))
   await ev("go('practice',true);configure('listen')")
   assert.equal(await ev('$("#source").value'),'only')
   await p.click('dialog .primary')
   await p.waitForFunction('currentAudio?.currentTime>0&&!round.audioFail',null,{timeout:7000})
   assert.ok(await ev('decoded.then(audio=>audio.duration>5)'))
   assert.deepEqual(errors,[])
   console.log(device,'simulated in Chromium. Verified offline cold start, recovery, icons, saves, shortcuts, sprint, audio and',assets.length,'files.')
   await ctx.close()
  }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
