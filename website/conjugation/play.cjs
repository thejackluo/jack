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
  configure('listen');launch('listen',-1)`)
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
  assert.deepEqual(errors,[])
  console.log('Passed campaign, retries, saves, review, translation, sprint, dictionary, stats, 320px layout and simulated speech success/failure.')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
