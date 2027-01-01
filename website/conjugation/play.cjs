const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM || undefined,args:['--no-sandbox']})
 try {
  const page=await b.newPage({viewport:{width:375,height:815},reducedMotion:'reduce'})
  const errors=[]
  page.setDefaultTimeout(4000)
  page.on('pageerror',e=>errors.push(String(e)))
  const url=process.argv[2]||pathToFileURL(path.resolve(__dirname,'../public/conjugation/index.html')).href
  await page.goto(url)
  const ev=s=>page.evaluate(s),click=s=>page.locator(s).first().click()
  assert.equal(await page.locator('.lessonRow:disabled').count(),4)
  await click('.hero button')
  await page.fill('#response','tabetai')
  await page.press('#response','Enter')
  assert.equal(await ev('state.open[0]'),undefined)
  await page.fill('#response','tabemasu')
  await page.press('#response','Enter')
  await click('#warm button')
  async function complete(goal){
   await page.evaluate(goal=>{
    for(let i=0;i<10;i++){
     if(!round)throw Error('premature finish')
     const {v,f}=round.q
     const answer=forms(v,true)[f]
     document.querySelector('#response').value=i<goal?answer:'miss'
     document.querySelector('form').requestSubmit()
     if(i===2 && document.querySelector('.life span').textContent!=='5 HP')throw Error('bad HP')
     document.querySelector('.nextBtn').click()
    }
   },goal)
  }
  await complete(7)
  assert.equal(await ev('nextId()'),0)
  assert.equal(await ev('dueNow().length'),3)
  await ev('startBattle(0)')
  await complete(8)
  await page.reload()
  assert.equal(await ev('nextId()'),1)
  assert.equal(await ev('today()'),20)
  assert.equal(await ev('streak()'),1)
  assert.equal(await ev('state.best[0]'),8)
  assert.equal(await ev('dueNow().length'),2)
  await ev("configure('review')")
  await click('dialog .primary')
  assert.equal(await ev('round.cards.length'),2)
  await ev("go('practice',true);configure('translate')")
  await click('dialog .primary')
  assert.equal(await page.locator('.answer').count(),4)
  await ev("grade(round.options.indexOf(gloss(round.q.v,round.q.f)))")
  assert.equal(await ev('round.right'),1)
  await ev("go('home',true);configure('translate')")
  await page.selectOption('#direction','produce')
  await click('dialog .primary')
  assert.equal(await ev('round.mode'),'produce')
  await ev("go('home',true);configure('sprint')")
  await page.selectOption('#scope','22')
  await click('dialog .primary')
  assert.ok(await ev("['couldnt','couldntP'].includes(round.q.f)"))
  await ev("round.until=Date.now()-1")
  await page.waitForFunction(()=>!round)
  await ev("go('verbs')")
  await page.fill('#find','taberu')
  await click('.word')
  assert.ok(await page.locator('dialog .line').count()>30)
  await ev("go('stats')")
  assert.equal(await page.locator('.metric').count(),8)
  await ev(`window.SpeechRecognition=class {
   start(){this.onresult({results:[[{transcript:'食べます。'}]]});this.onend()}
   abort(){}
  };lesson(0);startBattle(0)`)
  await click('.entry .square')
  assert.equal(await ev("$('#response').value"),'食べます。')
  await ev(`go('home',true);window.spoken=[]
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[],speak:u=>spoken.push(u.text),cancel(){}}})
  window.SpeechSynthesisUtterance=class{ constructor(t){this.text=t} }
  configure('listen');$('#source').value='device';launch('listen',-1)`)
  assert.ok(await ev('spoken[0]===forms(round.q.v,true)[round.q.f]'))
  await ev('hear(true)')
  assert.equal(await ev('round.replays'),1)
  await ev("window.speechSynthesis.speak=u=>u.onerror({error:'voice-unavailable'});hear();grade(-1)")
  assert.equal(await ev('round.results.length'),0)
  await ev("go('home',true)")
  await page.setViewportSize({width:320,height:710})
  await ev(`for(let i=1;i<25;i++){
   lesson(i)
   const check=()=>{if(document.documentElement.scrollWidth>320)throw Error('Overflow '+i+' '+document.documentElement.scrollWidth)}
   check()
   const l=lessons[i]
   $('#response').value=forms(l.examples[0],true)[l.forms[0]]
   warmUp();startBattle(i)
   for(let j=0;j<10;j++){
    const {v,f}=round.q
    $('#response').value=forms(v,true)[f]
    grade();check();ask()
   }
   if(state.best[i]!==10)throw Error('failed '+i)
  }`)
  assert.equal(await ev('done()'),25)
  await page.reload()
  assert.equal(await ev('done()'),25)
  // Legacy saves with only the old personal best and per-pair history.
  const seed=async(distinct,hits)=>{await page.evaluate(([distinct,hits])=>{
   const cards={}
   for(let i=0;i<distinct;i++){
    const correct=i?1:hits-distinct+1
    cards[i+'/pol']={correct,total:correct,due:Date.now()+86400000,step:1}
   }
   localStorage.setItem(key,JSON.stringify({pb:12,cards,xp:hits*10,days:{[day()]:{right:hits,count:hits}}}))
  },[distinct,hits]);await page.reload()}
  await seed(49,100)
  assert.equal(await ev('unlocked()'),false)
  assert.equal(await ev('state.records[60]'),12)
  await ev('openPack()')
  assert.equal(await page.locator('.lockedSet').count(),10)
  assert.equal(await page.locator('.word').count(),0)
  await ev('go("verbs")')
  assert.equal(await page.locator('.word').count(),250)
  await ev('sprintSetup();pickTab("verbs");preset("all")')
  assert.equal(await ev('draft.ids.size'),250)
  await ev('preset("clear")')
  assert.equal(await ev('$("#run").disabled'),true)
  await click('[data-set="g"]')
  await click('[data-set="sk"]')
  assert.ok(await ev("draft.ids.size===verbs.slice(0,250).filter(v=>'gsk'.includes(v.type)).length"))
  await page.selectOption('#typeFilter','く')
  await click('#useSet')
  assert.ok(await ev("draft.ids.size>2&&[...draft.ids].every(i=>verbs[i].kana.endsWith('く'))"))
  await page.selectOption('#typeFilter','all')
  await page.selectOption('#packFilter','l0')
  await page.fill('#narrow','taberu')
  await click('#useSet')
  assert.deepEqual(await ev('[...draft.ids]'),[0])
  await page.fill('#narrow','nomu')
  await click('#addSet')
  await click('#fTab')
  await ev('preset("clear")')
  await click('.toggleForm')
  await page.locator('.toggleForm').nth(1).click()
  await click('#s30')
  await click('#run')
  assert.deepEqual(await ev('[round.seconds,state.sprint.ids,state.sprint.forms]'),[30,[0,1],['pol','pn']])
  assert.ok(await ev(`(()=>{
   const seen=new Set()
   for(let j=0;j<4;j++){
    const {v,f}=round.q
    if(![0,1].includes(v.id)||!['pol','pn'].includes(f))return false
    seen.add(v.id+'/'+f)
    $('#response').value=forms(v,true)[f]
    grade();grade();ask()
   }
   return seen.size===4&&round.right===4&&round.combo===4&&$('#player').classList.contains('power')
  })()`))
  await ev('round.until=Date.now()-1;grade()')
  assert.deepEqual(await ev('state.records'),{30:4,60:12,120:0})
  await page.getByText('Race again',{exact:true}).click()
  assert.ok(await ev('round.seconds===30&&round.cards.length===2'))
  await ev('go("home",true);sprintSetup()')
  assert.equal(await ev('draft.seconds'),30)
  await ev('modal.close();sprintSetup([verbs.find(v=>v.jp==="ある").id],["can"])')
  assert.ok(await ev('$("#run").disabled'))
  await ev('modal.close()')
  for(const mode of ['free','listen','translate']){
   await ev('configure("'+mode+'")')
   assert.equal(await page.locator('#pool [value="two"]').count(),0)
   await page.selectOption('#pool','all')
   await ev('launch("'+mode+'",-1)')
   assert.ok(await ev('round.refill().every(x=>x.v.id<250)'))
   await ev("go('practice',true)")
  }
  await seed(50,99)
  assert.equal(await ev('unlocked()'),false)
  await ev('begin("free",[{v:verbs[0],f:"pol"}]);$("#response").value="tabemasu";grade()')
  assert.equal(await ev('round.newPack'),true)
  await ev('ask()')
  await click('.ticket')
  assert.equal(await page.locator('.word').count(),150)
  await page.selectOption('#theme','0')
  assert.equal(await page.locator('.word').count(),15)
  await click('#sprintShown')
  await click('#s120')
  await click('#run')
  assert.ok(await ev('round.seconds===120 && round.cards.every(c=>c.v.id>=250&&c.v.id<265)'))
  await ev('grade(-1);finish()')
  await page.reload()
  assert.ok(await ev('unlocked()&&unlockedWords().length===400'))
  await seed(50,100)
  assert.ok(await ev('unlocked()&&progress().retained.size===0'))
  assert.deepEqual(await ev(`(()=>{
   const v=verbs[0], f="pol", c=state.cards['0/pol'],r=[]
   const tryIt=(mode,ok=true)=>{remember(v,f,ok,mode);r.push(progress().retained.size)}
   c.due=0;tryIt("translate")
   c.due=0;tryIt("review")
   c.firstProduction-=86400001;tryIt("sprint")
   c.due=0;tryIt("listen")
   c.due=0;tryIt("review");tryIt("free",false)
   return r
  })()`),[0,0,0,0,1,0])
  for(const w of [320,375,768,1280]){
   await page.setViewportSize({width:w,height:w===320?620:840})
   await ev(`for(const act of [()=>go('home'),()=>go('practice'),()=>go('stats'),openPack,()=>sprintSetup(),()=>pickTab('verbs')]){
    act()
    if(document.documentElement.scrollWidth>innerWidth||modal.scrollWidth>modal.clientWidth+1)throw Error('Overflow at '+innerWidth)
    if(modal.open&&$('#run').getBoundingClientRect().bottom>innerHeight)throw Error('Sprint controls clipped')
   }modal.close()`)
  }
  await ev('go("home");settings()')
  await click('.effectSetting .chip')
  assert.equal(await ev('state.volume'),0)
  await click('.effectSetting .chip')
  if(!url.startsWith('file:')||url.endsWith('Conjugation.html')){
   assert.ok(await ev('decoded.then(b=>b&&b.duration>5.1)'))
  }
  await ev('modal.close();go("home")')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await click('.foxSpot')
  await ev('sprintSetup([0],["pol"]);runSprint();for(let i=0;i<5;i++){$("#response").value="tabemasu";grade();if(i<4)ask()}')
  assert.ok(await ev('!!$(".fever")&&!!$(".streakPop")'))
  await ev('finish()')
  console.log('Passed old saves, both unlock criteria, distinct pack sets, sprint filtering, timers, replay, retention, effects controls and responsive layout.')

  assert.deepEqual(errors,[])
  console.log('Passed campaign, retries, saves, review, translation, sprint, dictionary, stats, 320px layout and simulated speech success/failure.')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
