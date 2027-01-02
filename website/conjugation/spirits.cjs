const assert=require('node:assert/strict')
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {chromium}=require('playwright')
const root=path.resolve(__dirname,'../public/katsuyo')
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1')
 if(url.pathname==='/conjugation/'){res.writeHead(301,{Location:'/katsuyo/'});return res.end()}
 const match=url.pathname.match(/^\/katsuyo\/([a-z0-9.-]*)$/)
 const file=url.pathname==='/katsuyo/fox/'?'fox/index.html':match&&(match[1]||'index.html')
 const mime=file&&({'.js':'text/javascript','.html':'text/html','.webmanifest':'application/manifest+json','.css':'text/css','.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg'})[path.extname(file)]
 if(!mime||!fs.existsSync(path.join(root,file))){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':mime})
 fs.createReadStream(path.join(root,file)).pipe(res)
})
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:['--disable-gpu']})
 try{
  if(!process.argv[2])await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const url=process.argv[2]||'http://127.0.0.1:'+server.address().port+'/katsuyo/'
  const ctx=await b.newContext({viewport:{width:375,height:815},reducedMotion:'reduce'})
  const errors=[]
  ctx.on('page',page=>page.on('pageerror',e=>{errors.push(e.message);console.error(String(e))}))
  let p=await ctx.newPage()
  const ev=s=>p.evaluate(s)
  if(!url.startsWith('file:')){
   // Model a returning player with an older save on the same origin.
   await p.goto(new URL('/conjugation/#nai',url).href)
   assert.equal(p.url(),url+'#nai')
   await p.waitForSelector('.naiChart')
   assert.equal(await ev('document.querySelectorAll(".naiChart tbody tr").length'),22)
   await ev('localStorage.setItem("jl.conjugation.1",JSON.stringify({xp:321,best:{0:9}}))')
   await p.goto('about:blank')
   await p.goto(url)
   await p.waitForFunction('document.getElementById("offlineState")?.textContent==="Ready offline"',null,{timeout:45000})
   assert.equal(await ev('state.xp===321&&state.best[0]===9&&state.humanOnly'),true)
   await p.close()
   await ctx.setOffline(true)
   p=await ctx.newPage()
  }else await ctx.setOffline(true)
  await p.goto(url+'#grammar')
  await p.waitForSelector('.studyIndex',{timeout:6000})
  assert.equal(await ev('navigator.onLine'),false)
  assert.equal(await ev('Object.keys(recordings).length'),327)
  assert.equal(await ev('lineCards.every(c=>c.v&&hasClip(c.line.k,c.line.w)&&c.line.k.endsWith(forms(c.v,true)[c.f]))'),true)
  assert.equal(await ev('Object.keys(studyWords).length'),219)
  assert.equal(await ev('Object.values(studyWords).every(v=>studyMatch(v,v.jp)&&studyMatch(v,v.kana)&&studyMatch(v,romaji(v.kana)))'),true)
  console.log('Offline launch, all study answers and 327 recordings checked')
  const failures=await ev('('+function(){
   const fail=[],patterns=new Set()
   // A previously learned form can already supply 来る in a lesson
   // where it cannot take the focus ending. Do not lose it to a scene.
   const oldDeck=battleDeck
   try{
    battleDeck=(id,due)=>[{v:verbs.find(v=>v.jp==='来る'),f:'pol'},...oldDeck(id,due).filter(c=>c.v.jp!=='来る')]
    for(let i=0;i<60;i++)for(const id of [8,19]){
     if(!campaignCards(id,10,true).some(c=>c.v.jp==='来る'))fail.push(['lost review irregular',id])
    }
   }finally{battleDeck=oldDeck}
   const first=balanced(verbs.slice(0,10),allForms,15)
   if(new Set(first.map(c=>c.v.id+'/'+c.f)).size!==15)fail.push(['early refill'])
   const test=(cards,n,id)=>{
    const jp=cards.map(c=>c.v.jp),groups=cards.map(c=>c.v.type)
    if(cards.length!==n||!['する','来る'].every(x=>jp.includes(x))||!['i','g'].every(x=>groups.includes(x)))fail.push([id,n,'groups',jp])
    if([2,4].includes(id)&&!['買う','ある'].every(x=>jp.includes(x)))fail.push([id,n,'neg',jp])
    if([3,6,7,12,14,17,18].includes(id)&&!jp.includes('行く'))fail.push([id,n,'te',jp])
    if(id>=0&&!lessons[id].forms.every(f=>cards.some(c=>c.f===f)))fail.push([id,n,'focus',cards.map(c=>c.f)])
    for(const c of cards){
     if(!valid(c.v,c.f)||!forms(c.v)[c.f]||c.v.id>=250)fail.push([id,n,c.v.jp,c.f])
     patterns.add(c.kind)
    }
   }
   for(const n of [5,10,15])for(let t=0;t<14;t++){
    for(let id=0;id<25;id++)test(campaignCards(id,n,true),n,id)
    const vs=encountered()
    test(varyPractice(balanced(vs,allForms,n),vs,allForms),n,-1)
   }
   if(patterns.size!==6)fail.push([...patterns])
   return fail.slice(0,3)
  }.toString()+')()')
  assert.deepEqual(failures,[])
  assert.deepEqual(await ev('[suggested(0),suggested(5),...(state.xp=750,[suggested(0),multiplier(1),multiplier(2),multiplier(3),multiplier(5)])]'),[10,15,15,1,1.1,1.2,1.3])
  assert.equal(await ev('encounter({foeSeed:2,level:15,cards:Array(10)},0).max>encounter({foeSeed:2,level:2,cards:Array(10)},0).max'),true)
  console.log('1,092 randomized sets, coverage, length, scaling and combos checked')
  for(const w of [320,375,776,1024,1280]){
   await p.setViewportSize({width:w,height:820})
   for(const action of ['go("home")','grammarRoom()','studyPage(0)','studyPage(1)','studyPage(2)','studyPage(3)','studyPage(4)','studyPage(5)','collection()']){
    await ev(action)
    assert.ok(await ev('document.documentElement.scrollWidth<=innerWidth+1&&modal.scrollWidth<=modal.clientWidth+1'),action+' overflows at '+w)
   }
   assert.equal(await ev('modal.querySelectorAll(".foeSlot").length'),14)
   await ev('modal.close()')
  }
  await p.setViewportSize({width:375,height:815})
  for(let id=0;id<6;id++){
   await ev('studyPage('+id+');studySetup('+id+');$("#length").value="5";startStudy('+id+')')
   if(!id)assert.ok(await ev('["する","来る","ある","買う"].every(w=>round.cards.some(c=>c.v.question===w))'))
   for(let j=0;j<5;j++){
    if(!j)await ev('grade(-1)')
    else await ev('if(round.options.length){grade(round.options.indexOf(round.q.v.jp))}else{$("#response").value=round.q.v.kana;grade()}')
    await ev('ask()')
   }
   assert.equal(await ev('state.history[0].right'),4)
   assert.ok(await ev('dueNow().some(c=>c.v.section==='+id+')'))
   await ev('reviewLast();$("#response").value=round.q.v.kana;grade();ask()')
   assert.equal(await ev('state.history[0].right'),1)
  }
  await ev('go("stats");go("grammar");practiceTopic(0);launch("free")')
  assert.ok(await ev('round.cards.every(c=>c.f===dojo[0].forms[0])'))
  await ev('go("home",true);phraseSetup()')
  await p.click('dialog .primary')
  await p.waitForFunction('currentAudio?.currentTime>0&&!round.audioFail',null,{timeout:5000})
  assert.ok(await ev('$("#response").value=round.q.line.k;grade();round.right===1'))
  assert.deepEqual(errors,[])
  console.log('All six drills, spaced review, ten-pattern menu, 14 spirits, mobile and recorded phrase playback passed offline at '+url)
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
