// Exercise the real frame clock, save integration and phase handovers without a renderer.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const script = ['art','flight','career','voyage','orbital','climb','navigation','interface','ports','control','payloads','offline','bench','progress','game'].map(name=>
  readFileSync(new URL('../../public/is4/'+name+'.js',import.meta.url),'utf8')).join('\n')
function session(prior={},buttons=[],options={}){
  const downloads=[]
  const events=[], display=[], writes=[], soundUpdates=[], modes=[]
  const noop=()=>{}
  const elements={},storage=new Map([[prior.version===5?'beyond-blue:expedition:5':'beyond-blue:expedition:1',JSON.stringify(prior)]])
  const surface=Object.assign(new EventTarget(),{getContext:()=>({setTransform:noop}),setPointerCapture:noop})
  const document=Object.assign(new EventTarget(),{
    getElementById(id){
      return elements[id]??=Object.assign(new EventTarget(),{style:{},close:noop,showModal:noop,querySelector:()=>null,querySelectorAll:()=>[]})
    },
    querySelector:()=>surface,
    querySelectorAll:selector=>selector==="[data-key]"?buttons:[]
  })
  const game=runInNewContext(script+`
    padScene=()=>{}
    countdown=t=>display.push(Math.ceil(t))
    downloadCopy=(file,name)=>downloads.push({file,name})
    ;({tick,legQuote,flightPlan,validFleet,portStatus,prepareStrip,holdOrbit,launchPrice,launch,frame,train,hangar,signal,finish,fly,save,rocketScale,control,startOrbit,berth,provision,undock,landFromPort,go,
       flight:()=>f,keys:()=>pilotInput(keys),action,canTrain,chart,parseBackup,readBackup,backupData,releaseCheck,serviceCost,freightAllowed,bayFor,career:()=>save,screen:()=>show,eligible,jobAllowed,loadCareer,logAscent,award,recordFlight,medals,spend,write})
  `,{
    document,innerWidth:1366,innerHeight:900,devicePixelRatio:1,
    Blob,File,downloads,navigator:options.navigator,
    localStorage:{getItem:k=>storage.get(k)||null,removeItem:k=>storage.delete(k),setItem:(k,data)=>{if(options.denyWrite?.(k))throw Error('Storage full');storage.set(k,data);if(data.startsWith('{'))writes.push(JSON.parse(data))}},
    performance:{now:()=>200},requestAnimationFrame:noop,addEventListener:noop,
    audio:{start:noop,volume:noop,menuName:()=>'Menu Music',mode:m=>modes.push(m),play:key=>events.push(key),update:(_,paused)=>soundUpdates.push(paused)},
    drawFlight:noop,instruments:noop,orbitScene:noop,display
  })
  return {game,events,display,writes,soundUpdates,elements,storage,modes,surface,document,downloads}
}
test('countdown holds the pad for three full seconds and calls each number once',()=>{
  const {game,display,events}=session()
  game.launch()
  const scale=game.rocketScale()
  for(const ms of [200,1199,1200,2199,2200,3199])game.frame(ms)
  assert.deepEqual(display,[3,3,2,2,1,1])
  assert.equal(game.flight(),null)
  game.frame(3200)
  assert.equal(game.flight().y,0)
  game.frame(3250)
  assert.ok(game.flight().y>0)
  assert.deepEqual(events,['three','two','one','liftoff'])
  game.flight().y=385000
  assert.equal(game.rocketScale(),scale)
})
test('new altitude records preserve old parts, banked cash and mission unlocks',()=>{
  const {game,writes}=session({credits:72,best:[15],progress:1,mode:'story',parts:[0,2,0],owned:[[0],[0,2],[0]]})
  assert.deepEqual([...game.save.parts],[0,1,0,0,0,0,0,0,0,0,0,0,0,0,0])
  assert.equal(game.save.progress,1)
  assert.equal(game.save.records400[0],undefined)
  game.fly()
  const f=game.flight()
  Object.assign(f,{gates:1,banked:17,loot:17})
  game.signal('checkpoint')
  Object.assign(f,{gates:2,banked:24,loot:24})
  game.signal('checkpoint')
  assert.equal(writes.at(-1).credits,96)
  assert.equal(writes.at(-1).gateRecords[0],2)
  Object.assign(f,{loot:29,ended:true,reason:'Test crash',win:false})
  game.finish()
  assert.equal(writes.at(-1).credits,96)
  game.hangar()
  game.fly()
  assert.equal(game.flight().y,0)
  assert.equal(game.flight().banked,0)
})
test('training and debrief audio leave campaign data intact',()=>{
  const {game,writes,soundUpdates}=session({credits:600,progress:4,current:4})
  game.train(1)
  assert.equal(game.flight(),null)
  for(const id of [2,3]){
    game.train(id)
    assert.equal(game.flight().id,id)
    Object.assign(game.flight(),{win:true,ended:true,loot:33})
    game.finish()
    game.frame(id*100)
    assert.equal(soundUpdates.at(-1),false)
    game.hangar()
    assert.equal(game.save.current,4)
    assert.equal(game.save.progress,4)
    assert.equal(game.save.credits,600)
  }
  assert.equal(writes.length,0)
})

test('brief inputs between frames are resolved, and only countersteering cancels a turn',()=>{
  const {game}=session()
  game.launch()
  game.frame(3200)
  game.control('right',true,3222)
  game.control('right',false,3338)
  game.frame(3380)
  game.frame(3580)
  assert.ok(game.flight().tilt>.04)
  game.control('left',true,3622)
  game.control('left',false,3738)
  game.frame(3780)
  for(let n=1;n<9;n++)game.frame(3780+n*180)
  assert.ok(Math.abs(game.flight().tilt)<.01)
})

test('v3 checkpoint altitude migrates once and free flight is the default',()=>{
  let {game,writes}=session({credits:650,gateRecords:[1,20],progress:3,parts:[0,1,1,1]})
  assert.equal(game.save.mode,'open')
  assert.deepEqual([...game.save.gateRecords],[2,12])
  assert.deepEqual([...game.save.landed],[0,1])
  game.go(1)
  const next=session(writes.at(-1)).game
  assert.deepEqual([...next.save.gateRecords],[2,12])
  assert.equal(next.save.credits,650)
  assert.equal(next.save.mode,'story')
  assert.equal(next.save.current,1)
})
test('new port payment, fuel purchase and a successful landing persist without story progress',()=>{
  const {game,writes}=session({credits:200})
  game.startOrbit()
  assert.equal(game.flight(),null)
  game.save.parts[10]=8
  game.fly()
  game.flight().altitude=400000;game.flight().vx=4000
  game.startOrbit(game.flight())
  const trip=game.flight(),moon=trip.worlds[1]
  Object.assign(trip,{x:moon.x,y:moon.y-moon.b.r-130,vx:moon.vx,vy:moon.vy,fuel:50})
  game.berth()
  assert.equal(game.save.credits,2200)
  game.provision(false)
  assert.equal(trip.fuel,72)
  assert.equal(game.save.totals.spent,12)
  assert.equal(game.save.credits,2188)
  game.landFromPort()
  assert.equal(game.flight().phase,'land')
  Object.assign(game.flight(),{win:true,ended:true})
  game.finish()
  assert.equal(game.flight(),trip)
  assert.equal(writes.at(-1).origin,1)
  assert.equal(game.save.credits,3738)
  assert.deepEqual([...game.save.ports],[1])
  game.undock()
  assert.equal(game.flight().phase,'space')
  assert.equal(game.save.progress,0)
  Object.assign(trip,{x:moon.x,y:moon.y-moon.b.r-130,vx:moon.vx,vy:moon.vy})
  game.berth()
  assert.equal(game.save.credits,3738)
})

test('fresh pilot has no mission, orbit shortcut, training or bypass via purchase',()=>{
  const {game}=session()
  assert.equal(game.save.medals.length,0)
  assert.equal(game.canTrain(game.save),false)
  for(let id=0;id<8;id++)assert.equal(game.eligible(game.save,id),false)
  for(let id=0;id<22;id++)assert.equal(game.jobAllowed(game.save,id),false)
  game.train(2)
  game.startOrbit()
  game.action('test',1)
  game.go(1)
  game.frame(3500)
  assert.equal(game.flight(),null)
  assert.equal(game.save.mode,'open')
  game.save.credits=50000
  game.action('workshop');game.action('try',8);game.action('fit')
  assert.equal(game.save.parts[0],0)
  assert.equal(game.save.credits,50000)
  game.save.bestAlt=5000
  game.award(game.save)
  assert.equal(game.jobAllowed(game.save,0),true)
  assert.equal(game.canTrain(game.save),false)
  game.save.bestAlt=32000
  game.award(game.save)
  assert.equal(game.canTrain(game.save),true)
})
test('four saves allow a fresh start and preserve both legacy slots independently',()=>{
  const {game,elements,storage}=session({credits:145,progress:2,parts:[1,2],owned:[[0,1],[0,2]]})
  const key='beyond-blue:expedition:5'
  storage.set(key+':B',JSON.stringify({version:5,credits:810,bestAlt:9245,flights:3}))
  game.action('saves')
  assert.match(elements.panel.innerHTML,/Continue Slot B/)
  assert.equal((elements.panel.innerHTML.match(/New game in Slot/g)||[]).length,2)
  game.action('newSlot',1)
  assert.equal(game.career().credits,145)
  for(const id of [2,3]){
    game.action('saves');game.action('newSlot',id)
    assert.equal(game.career().progress,0)
    assert.equal(game.career().credits,0)
    game.career().credits=18*id
  }
  for(const id of [0,1,2,3]){
    game.action('saves');game.action('loadSlot',id)
    assert.equal(game.career().credits,[145,810,36,54][id])
    if(!id)assert.equal(game.career().parts[0],2)
  }
  assert.equal(storage.get(key+':active'),'D')
  game.action('saves');game.action('reset',0);game.action('erase',1)
  assert.equal(JSON.parse(storage.get(key)).credits,145)
  game.action('saves');game.action('reset',0);game.action('erase',0)
  assert.match(elements.panel.innerHTML,/New game in Slot A/)
  assert.equal(game.career().credits,54)
  game.action('reset',3);game.action('erase',3)
  assert.equal(game.career().credits,0)
  assert.equal(JSON.parse(storage.get(key+':B')).credits,810)
  game.action('saves');game.action('newSlot',0)
  assert.equal(game.career().credits,0)
})
test('a report is idempotent and only completed altitude gates yield their bounty',()=>{
  const {game}=session()
  game.fly()
  const f=game.flight()
  Object.assign(f,{altitude:12345,loot:29,banked:17,maxSpeed:444,maxSide:168})
  game.signal('checkpoint')
  const row=game.logAscent(game.save,f)
  const earned=game.save.credits
  assert.ok(earned>17)
  assert.equal(row.earned,earned)
  assert.equal(game.logAscent(game.save,f),row)
  assert.equal(game.save.credits,earned)
  assert.equal(game.save.history.length,1)
  assert.equal(game.save.bestAlt,12345)
})
test('a freighter must dock at the origin and destination to get paid',()=>{
  const {game}=session({credits:1200,progress:2})
  game.save.parts[10]=8
  game.fly()
  const climb=game.flight()
  climb.altitude=400000;climb.vx=4000
  game.startOrbit(climb)
  const trip=game.flight()
  const dockAt=id=>{
    const w=trip.worlds[id]
    Object.assign(trip,{x:w.x,y:w.y-w.b.r-170,vx:w.vx,vy:w.vy})
    game.berth()
  }
  dockAt(0)
  const balance=game.save.credits
  game.action('cargo',1)
  assert.ok(!trip.freight)
  game.action('cargo',0)
  assert.equal(trip.freight.to,1)
  assert.equal(game.save.credits,balance)
  game.undock()
  dockAt(1)
  assert.equal(trip.freight,null)
  assert.ok(game.save.shipments.includes(0))
  assert.ok(game.save.credits>=balance+1400)
  const after=game.save.credits
  game.undock();dockAt(1)
  assert.equal(game.save.credits,after)
})
test('story Moonfall crosses the same physical transfer as free flight',()=>{
  const {game}=session({credits:1900,progress:2,current:2,mode:'story'})
  game.save.parts[10]=9
  game.fly()
  const climb=game.flight();climb.altitude=400000;climb.vx=4000
  game.fly('space')
  const trip=game.flight()
  assert.equal(trip.story,2)
  assert.equal(trip.phase,'space')
  const w=trip.worlds[1]
  assert.ok(Math.hypot(w.x-trip.x,w.y-trip.y)>60000)
  game.action('encounter')
  assert.equal(game.flight().phase,'space')
  Object.assign(trip,{x:w.x,y:w.y-w.b.r-170,vx:w.vx,vy:w.vy})
  game.berth();game.action('encounter')
  assert.equal(game.flight().phase,'land')
  assert.equal(game.flight().id,2)
  assert.equal(game.flight().open,undefined)
})


test('flight records compare the parts flown and toggle between height and range',()=>{
  const {game,elements}=session()
  for(let n=0;n<2;n++){
    game.save.parts[0]=n*2
    game.fly()
    const f=game.flight()
    Object.assign(f,{altitude:3000+n*1200,maxSide:4400+n*1316,time:65,ended:true})
    game.finish()
    game.hangar()
  }
  game.action('control',4)
  assert.match(elements.panel.innerHTML,/Altitude · 4.20 km/)
  game.action('metric',1)
  assert.match(elements.panel.innerHTML,/Crossrange · 5.72 km/)
  game.action('detail',2)
  assert.match(elements.panel.innerHTML,/Main engine · Twin Bell/)
  assert.match(elements.panel.innerHTML,/1316 m crossrange/)
  assert.equal(game.save.history[1].parts[0],0)
})

test('all boards retain illustrations after qualification',()=>{
  const {game,elements}=session()
  game.save.medals=[...Array(game.medals.length).keys()]
  game.save.ports=[...Array(9).keys()]
  game.save.progress=8;game.save.parts[10]=9;game.save.credits=50000
  const art=new Set()
  for(const [tab,n] of [[0,18],[1,8],[3,4],[5,11],[2,game.medals.length]]){
    game.chart(tab,tab===2)
    const html=elements.panel.innerHTML
    assert.equal(html.match(/class="assignment /g).length,n)
    assert.match(html,/class="dossier"/)
    assert.match(html,/class="objective"/)
    const paintings=Array.from(html.matchAll(/class="painting (plate\d) " aria-hidden="true" style="--cell:([^"]+)"/g),m=>m[1]+m[2])
    if(tab===2)assert.equal(html.match(/class="painting medal-art "/g).length,game.medals.length-31)
    assert.equal(paintings.length,tab===2?31:n)
    if(tab!==2)for(const id of paintings)art.add(id)
    if(!tab){
      assert.equal(html.match(/data-action="project"/g).length,18)
      assert.match(html,/Weather desk/)
      const groups=html.split('class="test-line"').slice(1)
      assert.equal(groups.length,6)
      const row=name=>Array.from(groups.find(line=>line.includes('<b>'+name+'</b>')).matchAll(/data-action="project" data-id="(\d+)"/g),m=>Number(m[1]))
      assert.deepEqual(row('Switchbacks'),[24,26,27])
      assert.deepEqual(row('UFO patrol'),[22,23,28])
      assert.match(html,/Reach 6 km/)
    }
  }
  assert.equal(art.size,37)
})
test('previous best stays fixed in flight, sounds once and rolls over on a later launch',()=>{
  const {game,events}=session({version:5,bestAlt:850})
  game.fly()
  const f=game.flight()
  assert.equal(f.previousBest,850)
  Object.assign(f,{y:900,altitude:900,vy:85})
  game.frame(240)
  assert.ok(f.recordAt>0)
  Object.assign(f,{y:830,vy:20})
  game.frame(260)
  Object.assign(f,{y:905,vy:80})
  game.frame(290)
  assert.equal(events.filter(x=>x==='record').length,1)
  assert.equal(f.previousBest,850)
  game.logAscent(game.save,f)
  game.hangar()
  game.fly()
  assert.equal(game.flight().previousBest,Math.round(f.altitude))
})
test('pad records remain separate when moving between launch sites',()=>{
  const {game}=session({version:5,bestAlt:400000,padPeaks:{moon:3417,mars:10000},landed:[0,1,2]})
  for(const [id,best] of [[1,3417],[2,10000],[0,400000]]){
    game.save.origin=id
    game.fly()
    assert.equal(game.flight().previousBest,best)
    game.hangar()
  }
})
test('sound bank contains 30 choices plus a stop button and preserves progress',()=>{
  const {game,elements}=session()
  const before=JSON.stringify(game.save)
  game.action('effects')
  assert.equal(elements.panel.innerHTML.match(/data-action="soundcheck"/g).length,31)
  assert.equal(JSON.stringify(game.save),before)
})
test('a record at a checkpoint has separate stripes and readable labels',()=>{
  const text=[],rects=[],origins=[]
  const art=runInNewContext(script.slice(script.indexOf('function goldLine('),script.indexOf('function countdown('))+ '\n;({recordLine,goldLine})',{
    W:1080,H:840,c:{save(){},restore(){}},gateKm:[5,15,32],kmText:h=>h/1000+' km',
    ink:'black',r:(...args)=>rects.push(args),p(){},at:(x,y)=>origins.push(y),end(){},label:s=>text.push(s)
  })
  const f={previousBest:5000,time:10}
  art.recordLine(300,f,300)
  art.goldLine(300,1,5000)
  assert.ok(rects.find(r=>r[4]==='#e81d32')[1]>=304)
  assert.ok(rects.find(r=>r[4]==='#ffcb13')[1]<=296)
  assert.ok(origins[0]>305)
  assert.match(text[0],/RECORD +5 km/)
  assert.match(text[1],/CHECKPOINT 1/)
  art.recordLine(265,{...f,recordAt:9},300)
  assert.ok(origins[1]>304)
  assert.equal(text.at(-1),'RECORD BEATEN')
})

test('medals and new missions announce during ascent and the recap never pays twice',()=>{
  const {game,events,elements}=session()
  game.fly()
  const f=game.flight()
  Object.assign(f,{y:5021,altitude:5021,vy:40})
  game.frame(245)
  game.frame(275)
  assert.match(elements.notice.innerHTML,/Cloudbreaker/)
  assert.equal(game.save.credits,36)
  game.frame(3240)
  assert.match(elements.notice.innerHTML,/2 missions unlocked/)
  assert.match(elements.notice.innerHTML,/Weather desk/)
  assert.equal(events.filter(x=>x==='newmission').length,1)
  assert.equal(events.filter(x=>x==='achievement').length,1)
  game.action('destruct')
  assert.equal(f.ended,false)
  game.action('close')
  assert.equal(game.screen(),'')
  game.action('destruct');game.action('abortNow')
  assert.ok(f.ended&&f.selfDestruct)
  for(let n=1;n<9;n++)game.frame(3250+n*180)
  assert.match(elements.panel.innerHTML,/Flight recap/)
  assert.match(elements.panel.innerHTML,/Self-destruct activated/)
  assert.match(elements.panel.innerHTML,/profile-chart/)
  const receipt=game.save.history[0]
  assert.deepEqual([...receipt.gained],['Cloudbreaker'])
  assert.equal(receipt.medalPay,15)
  assert.equal(game.save.credits,receipt.earned)
  assert.equal(game.save.flights,1)
  game.action('hangar');game.action('abortNow')
  assert.equal(game.save.flights,1)
})
test('running out of fuel at the peak keeps the player in flight until impact',()=>{
  const {game,elements}=session()
  game.fly()
  const f=game.flight()
  Object.assign(f,{y:2010,altitude:2010,vy:-2,stage:2,fuel:0,items:[]})
  game.frame(300)
  assert.equal(f.ended,false)
  assert.equal(game.screen(),'')
  let ms=300
  while(!f.ended&&ms<36000)game.frame(ms+=90)
  assert.equal(f.y,0)
  assert.ok(f.wreck)
  for(let n=0;n<12;n++)game.frame(ms+=90)
  assert.match(elements.panel.innerHTML,/Ground impact/)
  assert.equal(game.save.history[0].peak,2010)
  assert.equal(game.save.flights,1)
})

test('a passed Earth test keeps flying and pays once after impact or self-destruct',()=>{
  for(const stop of ['impact','destruct']){
    const {game,events,elements}=session()
    game.save.bestAlt=5500
    game.award(game.save)
    game.action('test',0)
    game.frame(3200)
    const f=game.flight()
    f.items=[]
    for(const [i,q] of f.course.entries()){
      Object.assign(f,{x:q.x,y:q.y,vy:85})
      game.frame(3220+i*20)
    }
    Object.assign(f,{y:6010,altitude:6010,vy:85,items:[]})
    game.frame(3300)
    assert.ok(f.testPass&&!f.ended)
    assert.equal(game.screen(),'')
    assert.equal(game.save.flights,0)
    assert.ok(f.y>6010)
    f.damage=1 // Later damage does not revoke a good reading.
    if(stop==='impact'){
      Object.assign(f,{y:1,vy:-104,fuel:0,stage:2})
      game.frame(3420)
    }else{
      game.action('destruct')
      game.action('abortNow')
    }
    assert.ok(f.win&&f.ended)
    for(let n=1;n<9;n++)game.frame(3420+n*180)
    assert.equal(game.screen(),'result')
    assert.match(elements.panel.innerHTML,/Weather desk passed/)
    assert.equal(game.save.flights,1)
    assert.equal(game.save.history[0].bonus,80)
    assert.equal(game.save.history[0].perk,0)
    assert.match(elements.panel.innerHTML,/Permanent upgrade · Trim jets/)
    assert.deepEqual([...game.save.rig.perks],[0])
    assert.deepEqual([...game.save.jobs],[0])
    assert.equal(events.filter(x=>x==='win').length,1)
    assert.equal(game.save.mode,'open')
  }
})

test('press controls prevent callouts and independently release all held fingers',()=>{
  function fakeButton(key){
    const classes=new Set()
    const b=Object.assign(new EventTarget(),{dataset:{key},classList:{add:t=>classes.add(t),remove:t=>classes.delete(t)},
      setPointerCapture(id){this.id=id},lit:()=>classes.has('pressed'),
      send(type,id,timeStamp){
        const e=new Event(type,{cancelable:true})
        Object.defineProperties(e,{pointerId:{value:id},button:{value:0},timeStamp:{value:timeStamp}})
        this.dispatchEvent(e)
        return e.defaultPrevented
      }})
    return b
  }
  const left=fakeButton('left'),up=fakeButton('up')
  const {game}=session({},[left,up])
  game.fly()
  for(const name of ['contextmenu','touchstart','selectstart','dragstart'])assert.ok(left.send(name,1,1))
  assert.ok(left.send('pointerdown',1,21))
  up.send('pointerdown',2,27);left.send('pointerdown',3,28)
  for(let t=50;t<=1550;t+=50)game.frame(t)
  assert.ok(left.lit()&&up.lit()&&game.keys().left&&game.keys().up)
  left.send('pointerup',1,1560);left.send('lostpointercapture',1,1561)
  up.send('pointercancel',2,1562);game.frame(1650)
  assert.ok(left.lit()&&!up.lit()&&game.keys().left&&!game.keys().up)
  left.send('lostpointercapture',3,1662)
  game.frame(1700)
  assert.ok(!left.lit()&&!game.keys().left)
  up.send('pointerdown',4,1702);game.frame(1750)
  game.action('pause')
  assert.ok(!up.lit()&&!game.keys().up)
  const css=readFileSync(new URL('../../public/is4/style.css',import.meta.url),'utf8')
  assert.match(css,/#hud \*\{[^}]*-webkit-touch-callout:none;[^}]*-webkit-user-select:none/)
  assert.match(css,/#touch button\{touch-action:none/)
})
test('repeat free flight, fast retry and flight test each roll a course and restart the countdown',()=>{
  const {game,modes,events}=session()
  game.action('launch');game.frame(3200)
  const first=game.flight()
  const abort=()=>{
    game.action('destruct');game.action('abortNow')
    for(let i=1;i<=6;i++)game.frame(3200+i*200)
    assert.equal(game.screen(),'result')
  }
  abort()
  game.save.flights=3;game.save.fast=true
  game.action('retry')
  assert.equal(modes.at(-1),'count')
  assert.equal(events.at(-1),'one')
  game.frame(3400)
  assert.notDeepEqual(game.flight().centerItems,first.centerItems)
  abort()
  game.save.bestAlt=6000;game.award(game.save)
  game.action('test',0)
  assert.equal(modes.at(-1),'count')
  game.frame(3400)
  assert.equal(game.flight().job.name,'Weather desk')
  assert.notDeepEqual(game.flight().centerItems,first.centerItems)
  for(const [i,q] of game.flight().course.entries()){
    Object.assign(game.flight(),{x:q.x,y:q.y,vy:15,items:[]})
    game.frame(3420+i*20)
  }
  Object.assign(game.flight(),{y:6010,altitude:6010,vy:1,items:[]})
  game.frame(3500);abort()
  game.action('launchAgain')
  assert.equal(game.save.mode,'open')
  assert.equal(modes.filter(m=>m==='count').length,4)
  assert.equal(modes.at(-1),'count')
})
test('Ace credits each pristine checkpoint, and time, altitude and medal payments reconcile',()=>{
  const {game,elements}=session()
  game.fly()
  const f=game.flight()
  let ms=0
  for(let n=0;n<56;n++)game.frame(ms+=100)
  assert.equal(f.timePay,5)
  game.action('pause');game.frame(ms+=25000)
  assert.equal(f.timePay,5)
  game.action('close')
  for(const gate of [5000,15000,32000,51000]){
    if(gate===51000){f.hp--;f.damage=1}
    Object.assign(f,{y:gate+1,vy:35,items:[]})
    game.frame(ms+=88)
  }
  assert.equal(f.aces,3)
  assert.equal(f.acePay,31)
  assert.equal(f.gatePay,102)
  assert.equal(f.banked,133)
  assert.equal(f.aceBonus,0)
  game.action('destruct');game.action('abortNow')
  for(let n=1;n<9;n++)game.frame(ms+=180)
  const r=game.save.history[0]
  assert.equal(r.timePay,5)
  assert.ok(r.gained.includes('Ace pilot'))
  assert.match(elements.panel.innerHTML,/Ace × 3/)
  assert.match(elements.panel.innerHTML,/Flight time/)
  assert.equal(r.earned,r.altitudePay+r.timePay+r.medalPay+r.acePay+r.pickupPay+r.gatePay)
  assert.equal(r.earned,game.save.credits)
  assert.equal(game.award(game.save).length,0)
  game.finish()
  assert.equal(game.save.credits,r.earned)
})
test('workshop progression, power limits, program removal and save isolation',()=>{
  const {game,elements,storage}=session()
  const v=game.save
  game.action('workshop');game.action('tune')
  assert.equal(game.screen(),'workshop')
  v.bestAlt=5100;game.award(v);v.credits=6000
  game.action('tune')
  assert.equal(game.screen(),'bench')
  assert.match(elements.panel.innerHTML,/Fuel tanks/)
  game.action('applyModule')
  assert.equal(v.rig.levels[0],1)
  assert.equal(v.credits,5904)
  assert.equal(v.totals.spent,96)
  game.action('applyModule')
  assert.equal(v.rig.levels[0],1)
  game.action('cpu')
  assert.doesNotMatch(elements.panel.innerHTML,/Tractor beam/)
  game.action('applyModule')
  assert.deepEqual([...v.rig.chips],[0])
  game.action('pickModule',1);game.action('applyModule')
  assert.deepEqual([...v.rig.chips],[0])
  assert.match(elements.panel.innerHTML,/free a socket/)
  v.bestAlt=98000;v.parts[11]=4;v.owned[11].push(4);game.award(v)
  game.action('applyModule')
  assert.deepEqual([...v.rig.chips],[0,1])
  game.action('pickModule',7);game.action('applyModule')
  assert.match(elements.panel.innerHTML,/Power limit exceeded/)
  assert.deepEqual([...v.rig.chips],[0,1])
  game.action('pickModule',1);game.action('applyModule')
  game.action('pickModule',7);game.action('applyModule')
  assert.deepEqual([...v.rig.chips],[0,7])
  assert.ok(v.medals.includes(28))
  assert.equal(v.totals.spent,96)
  const restored=game.loadCareer(JSON.parse(storage.get('beyond-blue:expedition:5')))
  assert.deepEqual(restored.rig,v.rig)
  game.action('workshop');game.action('slot',11);game.action('try',0);game.action('fit')
  assert.equal(v.parts[11],4)
  game.action('close');game.action('saves');game.action('newSlot',1)
  assert.deepEqual([...game.career().rig.chips],[])
  assert.equal(game.career().rig.levels[0],0)
  game.action('saves');game.action('loadSlot',0)
  game.fly()
  assert.equal(game.flight().spec.burn,.87)
  assert.equal(game.flight().spec.insulation,.60)
  assert.equal(game.flight().capacity,17*1.05)
})

test('removing a legacy assignment keeps its reward history and never traps the player in test mode',()=>{
  const {game,elements}=session({version:5,jobs:[2,3],mode:'test',contract:2,credits:920,bestAlt:7400,medals:[0],
    history:[{n:2,job:2,peak:6200,parts:Array(15).fill(0),earned:151,gained:[],origin:'earth'}]})
  assert.equal(game.save.mode,'open')
  assert.deepEqual([...game.save.jobs],[2,3])
  assert.equal(game.save.credits,920)
  game.chart(0)
  assert.doesNotMatch(elements.panel.innerHTML,/Black box|West range/)
  game.action('detail',2)
  assert.match(elements.panel.innerHTML,/Black box/)
  game.action('close')
  assert.equal(game.save.credits,920)
})

function finger(el,type,id,x,y,ms){
  const event=new Event(type,{cancelable:true})
  Object.defineProperties(event,{pointerId:{value:id},button:{value:0},clientX:{value:x},clientY:{value:y},timeStamp:{value:ms}})
  el.dispatchEvent(event)
  return event.defaultPrevented
}
test('sky drag has fine control, diagonal thrust, hold to coast and independent release',()=>{
  const {game,surface,elements}=session()
  game.save.parts[9]=1
  game.fly()
  Object.assign(game.flight(),{y:1300,vy:130,items:[]})
  game.frame(20)
  assert.ok(finger(surface,'pointerdown',1,220,460,25))
  finger(surface,'pointermove',1,215,457,30)
  game.frame(45)
  assert.ok(!game.keys().axis&&!game.keys().up&&!game.keys().down)
  finger(surface,'pointermove',1,200,463,49);game.frame(70)
  assert.ok(game.keys().axis<-.05&&game.keys().axis>-.3)
  finger(surface,'pointermove',1,165,423,71);game.frame(140)
  assert.equal(game.keys().axis,-1);assert.ok(game.keys().up)
  assert.ok(game.flight().tilt<0&&game.flight().boost<game.flight().boostMax)
  finger(surface,'pointermove',1,280,497,150);game.frame(210)
  assert.equal(game.keys().axis,1);assert.ok(game.keys().down)
  assert.equal(game.flight().fire,0)
  finger(surface,'pointermove',1,222,475,222)
  finger(surface,'pointerdown',2,80,330,225)
  finger(surface,'pointermove',2,40,331,229)
  for(let t=265;t<=1265;t+=50)game.frame(t)
  assert.ok(game.keys().axis<0&&game.keys().down&&game.flight().coasted>1)
  finger(surface,'pointerup',1,222,475,1270);game.frame(1320)
  assert.ok(game.keys().axis<0&&!game.keys().down&&game.flight().fire)
  finger(surface,'lostpointercapture',2,40,331,1330);game.frame(1380)
  assert.ok(!game.keys().axis&&elements.stick.hidden)
})
test('stick never latches on pause, tab hiding or cancellation and selection is blocked outside buttons',()=>{
  const {game,surface,document,elements}=session()
  for(const name of ['contextmenu','dragstart','selectstart'])assert.ok(finger(document,name,1,100,200,0))
  let cleared=0
  document.getSelection=()=>({isCollapsed:false,removeAllRanges:()=>cleared++})
  document.dispatchEvent(new Event('selectionchange'));assert.equal(cleared,1)
  game.fly()
  Object.assign(game.flight(),{y:1300,vy:130,items:[]})
  for(const name of ['touchstart','touchmove','touchend','touchcancel'])assert.ok(finger(surface,name,1,150,240,1))
  finger(surface,'pointerdown',1,100,300,4);finger(surface,'pointermove',1,145,355,6)
  game.control('left',true,8);game.frame(100)
  assert.ok(game.keys().left&&game.keys().axis===-1&&game.keys().down)
  finger(surface,'pointercancel',1,140,388,101);game.frame(149)
  assert.ok(game.keys().left&&!game.keys().down&&elements.stick.hidden)
  finger(surface,'pointerdown',3,50,180,158);finger(surface,'pointermove',3,90,110,160)
  game.frame(200);game.action('pause')
  assert.ok(elements.stick.hidden&&!game.keys().up&&!game.keys().left)
  game.action('close')
  finger(surface,'pointermove',3,150,100,230);game.frame(255)
  assert.ok(!game.keys().axis)
  finger(surface,'pointerdown',7,180,90,270);finger(surface,'pointermove',7,110,123,271)
  document.hidden=true;document.dispatchEvent(new Event('visibilitychange'))
  assert.ok(game.screen()==='settings'&&!game.keys().down&&elements.stick.hidden)
})

test('precision rewards require enough gold centers, can be earned on replay and survive purchases',()=>{
  const {game,storage,elements}=session()
  const v=game.save
  v.bestAlt=6600;game.award(v)
  v.mode='test';v.contract=0
  for(const [i,hits] of [1,2,3].entries()){
    game.hangar();v.mode='test';game.fly()
    const f=game.flight()
    assert.equal(f.spec.damping,i<2?1:1.3)
    f.items=[]
    const start=i*1000
    for(const [index,q] of f.course.entries()){
      Object.assign(f,{y:q.y,x:q.x+(index<hits?0:q.core+7),vy:80})
      game.frame(start+100+index*100)
    }
    f.y=6060;game.frame(start+475)
    assert.ok(f.testPass)
    assert.equal(f.centers,hits)
    Object.assign(f,{ended:true,win:true,reason:'Ground impact.'})
    game.finish()
    assert.equal(v.history[0].perk,i===1?0:undefined)
    assert.equal(v.history[0].centers,hits)
    assert.deepEqual([...v.rig.perks],i?[0]:[])
  }
  game.hangar();v.credits=500
  game.action('workshop');game.action('tune');game.action('applyModule')
  assert.match(elements.panel.innerHTML,/30% faster turn cutoff/)
  assert.match(elements.panel.innerHTML,/Fuel tanks rank 1/)
  game.action('cpu');game.action('applyModule')
  game.action('pickModule',1);game.action('swapChip',0)
  assert.match(elements.panel.innerHTML,/Confirm swap/)
  assert.deepEqual([...v.rig.chips],[0])
  game.action('applyModule')
  assert.deepEqual([...v.rig.chips],[1])
  const restored=game.loadCareer(JSON.parse(storage.get('beyond-blue:expedition:5')))
  assert.deepEqual([...restored.rig.perks],[0])
  assert.deepEqual([...restored.rig.chips],[1])
  game.action('close');game.action('saves');game.action('newSlot',1)
  assert.deepEqual([...game.career().rig.perks],[])
})

test('a second thumb opens the single-use reserve while steering and R cannot reuse it',()=>{
  const {game,surface,elements,events}=session()
  game.save.parts[7]=3
  game.fly()
  const f=game.flight()
  Object.assign(f,{y:2150,vy:90,items:[],extraFuel:0,fuel:f.capacity-3})
  game.frame(15)
  finger(surface,'pointerdown',1,220,460,20)
  finger(surface,'pointermove',1,170,460,25)
  game.frame(70)
  const before=f.fuel
  assert.ok(finger(elements.pumpButton,'pointerdown',2,340,65,75))
  assert.equal(f.fuel,f.capacity)
  assert.equal(f.spare,0)
  assert.ok(Math.abs(f.pumped-(f.capacity-before))<1e-6)
  game.frame(105)
  assert.ok(game.keys().axis<0)
  assert.ok(elements.pumpButton.hidden)
  Object.assign(f,{fuel:0,awaiting:true,manual:true})
  game.control('transfer',true,108)
  game.frame(180);game.frame(250)
  assert.ok(f.fuel===0&&!f.fire&&f.awaiting)
  assert.equal(f.spare,0)
  assert.equal(elements.pumpButton.hidden,true)
  assert.equal(events.filter(x=>x==='latch').length,1)
  assert.equal(f.extraFuel,0)
  assert.ok(f.pumped<4)
})
test('UFO hits pay on an incomplete contract and reconcile with the player balance and flight record',()=>{
  const {game,elements}=session()
  const v=game.save
  v.bestAlt=15500;game.award(v)
  v.mode='test';v.contract=22
  const cash=v.credits
  game.fly()
  const f=game.flight(),q=f.course[0]
  q.wave=0
  Object.assign(f,{x:q.x,y:q.y-1200,vy:30,items:[]})
  for(let n=1;n<14;n++)game.frame(n*80)
  assert.equal(f.hunt.kills,1)
  game.action('destruct');game.action('abortNow')
  for(let n=14;n<29;n++)game.frame(n*80)
  const row=v.history[0]
  assert.equal(row.kills,1)
  assert.equal(row.skillPay,15)
  assert.equal(row.bonus,0)
  assert.equal(v.credits-cash,row.earned)
  assert.equal(row.earned,row.altitudePay+row.timePay+15)
  assert.match(elements.panel.innerHTML,/UFOs destroyed/)
  assert.match(elements.panel.innerHTML,/Flight skills/)
  assert.ok(!v.jobs.includes(22))
})

test('an old save earns new medals once using flight records and purchases, even after 50 flights',()=>{
  const {game,storage,elements}=session({version:5,credits:830,topSpeed:790,flights:61,
    medals:[0,1,2],buildings:[0,1],bestAlt:18000,
    rig:{levels:[2,0,0,0,0,0],chips:[]},
    history:Array.from({length:50},(_,i)=>({cells:1,sec:65,speed:i?430:1101}))})
  const v=game.save
  assert.deepEqual({...v.totals},{spent:180+640+96+222,longest:65,seconds:3250,cells:50,bestCells:1})
  assert.equal(v.topSpeed,1101)
  assert.equal(v.credits,830+60+130+275+50+160+75+150)
  assert.equal(game.award(v).length,0)
  const restored=session(JSON.parse(storage.get('beyond-blue:expedition:5'))).game.save
  assert.equal(restored.credits,v.credits)
  assert.deepEqual({...restored.totals},{...v.totals})
  game.chart(2)
  assert.match(elements.panel.innerHTML,/1,101 \/ 1,300 m\/s/)
  game.action('milestone',3)
  assert.match(elements.panel.innerHTML,/Flying tanker/)
  game.action('medals');game.action('collection')
  assert.match(elements.panel.innerHTML,/Tank hunter/)
  game.hangar();game.fly()
  const f=game.flight()
  Object.assign(f,{cans:3,time:6,total:6})
  game.logAscent(v,f)
  assert.equal(v.history.length,50)
  assert.equal(v.totals.cells,53)
  assert.equal(v.totals.seconds,3256)
  game.write()
  const again=session(JSON.parse(storage.get('beyond-blue:expedition:5'))).game.save
  assert.equal(again.totals.cells,53)
  assert.equal(again.totals.seconds,3256)
})
test('awards during flight, pauses, slot selection and recaps preserve exactly one payment',()=>{
  const {game,events,elements}=session()
  const v=game.save
  game.fly()
  const f=game.flight()
  Object.assign(f,{total:90.01,y:2000,vy:120,items:[],maxSpeed:401,cans:10})
  game.frame(15);game.frame(30)
  assert.equal(v.credits,55+60+50+220)
  assert.equal(v.totals.seconds,90)
  assert.equal(v.totals.cells,10)
  assert.ok(events.includes('achievement'))
  game.action('pause');game.frame(70000)
  assert.equal(v.totals.seconds,90)
  game.action('close')
  game.action('destruct');game.action('abortNow')
  for(let t=70100;t<71500;t+=100)game.frame(t)
  const row=v.history[0]
  assert.equal(row.medalPay,385)
  assert.equal(row.earned,v.credits)
  assert.equal(row.speedRecord,true)
  assert.match(elements.panel.innerHTML,/New speed record/)
  assert.match(elements.panel.innerHTML,/Hang time/)
  const before=v.credits
  game.finish()
  assert.equal(v.credits,before)
  game.hangar();game.action('saves');game.action('newSlot',1)
  assert.equal(game.career().totals.seconds,0)
  assert.equal(game.career().totals.cells,0)
  game.action('saves');game.action('loadSlot',0)
  assert.equal(game.career().credits,before)
  assert.equal(game.career().totals.cells,10)
})
test('single-flight and cumulative counts follow the ship through orbit, landing and departure',()=>{
  const {game}=session()
  const v=game.save
  game.fly()
  const f=game.flight()
  Object.assign(f,{total:88.9,cans:3,altitude:400000,vx:4000})
  game.recordFlight(v,f);game.recordFlight(v,f)
  game.startOrbit(f)
  const trip=game.flight()
  Object.assign(trip,{total:101.5,cans:4})
  game.recordFlight(v,trip)
  assert.equal(v.totals.seconds,101)
  assert.equal(v.totals.cells,7)
  const earth=trip.worlds[0]
  Object.assign(trip,{x:earth.x,y:earth.y-earth.b.r-130,vx:earth.vx,vy:earth.vy})
  game.berth();game.landFromPort()
  const land=game.flight()
  Object.assign(land,{cans:2,total:180.6,win:true,ended:true})
  game.finish()
  assert.equal(v.totals.seconds,180)
  assert.equal(v.totals.bestCells,9)
  game.undock()
  assert.equal(game.flight(),trip)
  trip.cans++;trip.total=190
  game.recordFlight(v,trip)
  assert.equal(v.totals.bestCells,10)
  assert.equal(v.totals.cells,10)
  assert.equal(v.totals.seconds,190)
  assert.equal(v.totals.longest,190)
  trip.sim=true
  trip.cans=150;trip.total=9000
  game.recordFlight(v,trip)
  assert.equal(v.totals.seconds,190)
  assert.equal(v.totals.cells,10)
})
test('construction, purchases and mastery progress only for actual spending',()=>{
  const {game}=session()
  const v=game.save
  v.bestAlt=220000;game.award(v);v.credits=50000
  assert.ok(!game.spend(v,-5)&&!game.spend(v,50001))
  assert.equal(v.totals.spent,0)
  game.action('build',0);game.action('build',0)
  assert.equal(v.totals.spent,180)
  game.action('workshop');game.action('slot',0);game.action('try',1);game.action('fit')
  const cost=v.totals.spent
  assert.ok(cost>180)
  game.action('try',0);game.action('fit');game.action('try',1);game.action('fit')
  assert.equal(v.totals.spent,cost)
  game.spend(v,40000-cost)
  v.rig.levels.fill(5)
  const names=game.award(v).map(x=>x.name)
  for(const name of ['Master mechanic','Chief engineer','Fully loaded','Big spender','Fleet buyer','Space tycoon'])assert.ok(names.includes(name),name)
  assert.equal(game.award(v).length,0)
})
test('the flight recording can be previewed and does not change at 95 km',()=>{
  const {game,modes,elements}=session()
  game.action('recordings')
  assert.match(elements.panel.innerHTML,/Preview flight music/)
  game.action('previewFlight')
  assert.equal(modes.at(-1),'rise')
  game.action('settings')
  assert.equal(modes.at(-1),'base')
  game.action('close');game.fly()
  const f=game.flight()
  Object.assign(f,{y:94999,vy:50,items:[]})
  game.frame(10)
  assert.equal(modes.at(-1),'rise')
  game.frame(150);game.frame(250)
  assert.equal(modes.at(-1),'rise')
  f.y=94000;game.frame(300);f.y=97000;game.frame(360)
  assert.equal(modes.filter(x=>x==='upper').length,0)
})

test('course clocks freeze on success and a whole second off the best pays exactly once',()=>{
  const {game,storage,elements}=session()
  const v=game.save
  v.bestAlt=15500;game.award(v)
  const finish=(time,splits)=>{
    game.hangar();v.mode='test';v.contract=24;game.fly()
    const f=game.flight()
    assert.equal(f.personalBest?.finish,v.courseBests[24]?.finish)
    Object.assign(f,{time:time+45,total:time+45,cleared:5,centers:3,altitude:12345,
      ended:true,win:true,reason:'Ground impact.',splits,testPass:{time,centers:3}})
    const was=v.credits
    game.finish()
    const row=v.history[0]
    assert.equal(v.credits-was,row.earned)
    assert.equal(row.race.finish,Math.round(time*100))
    assert.equal(row.earned,row.altitudePay+row.medalPay+row.bonus+row.race.extra)
    assert.equal(game.logAscent(v,f),row)
    assert.equal(v.credits-was,row.earned)
    return row
  }
  const first=finish(45.34,[910,1830,2710,3550,4320])
  assert.equal(first.bonus,206)
  assert.equal(first.race.extra,0)
  assert.match(elements.panel.innerHTML,/First timed clear/)
  assert.match(elements.panel.innerHTML,/Retry for upgrade/)
  const slow=finish(48.22,[821,1624,2834,3766,4580])
  assert.equal(slow.race.extra,0)
  assert.equal(slow.race.prior,4534)
  assert.equal(v.courseBests[24].splits[0],910)
  const close=finish(44.35,[910,1750,2660,3500,4320])
  assert.equal(close.race.extra,0)
  assert.equal(v.courseBests[24].finish,4435)
  const fast=finish(43.35,[840,1640,2540,3400,4250])
  assert.equal(fast.bonus,52)
  assert.equal(fast.race.extra,62)
  assert.equal(fast.perk,undefined)
  assert.match(elements.panel.innerHTML,/Time record/)
  assert.match(elements.panel.innerHTML,/Record by 1.00 s/)
  const target=finish(43,[833,1635,2525,3375,4180])
  assert.equal(target.perk,24)
  assert.equal(target.race.extra,0)
  assert.match(elements.panel.innerHTML,/Race again/)
  const restored=game.loadCareer(JSON.parse(storage.get('beyond-blue:expedition:5')))
  assert.equal(restored.courseBests[24].finish,4300)
  assert.deepEqual([...restored.courseBests[24].splits],[833,1635,2525,3375,4180])
  game.hangar();game.action('project',24)
  assert.match(elements.panel.innerHTML,/Best <b>43.00 s/)
  assert.match(elements.panel.innerHTML,/Beat it by 1 s <b>\+62 cr/)
  game.action('close');game.action('saves');game.action('newSlot',1)
  assert.equal(game.career().courseBests[24],undefined)
})
test('completed older tests do not turn impact durations into records or retroactive cash',()=>{
  const {game}=session()
  const raw={version:5,jobs:[22,24],credits:145,bestAlt:25000,medals:[0,1,2],history:[{job:24,sec:158,peak:18500,outcome:'Test passed'}]}
  const v=game.loadCareer(raw)
  assert.equal(v.credits,145)
  assert.deepEqual(Object.keys(v.courseBests),[])
  const malformed=game.loadCareer({...raw,courseBests:{
    0:{finish:3000},22:{finish:-7},24:{finish:4567,splits:[754,'1500',-1,5400]},110:{finish:3}
  }})
  assert.deepEqual(Object.keys(malformed.courseBests),['24'])
  assert.deepEqual([...malformed.courseBests[24].splits],[754,null,null,null,null])
})
test('the patrol pass, perfect reward and replay fee use the objective captured on success',()=>{
  const {game,elements}=session()
  const v=game.save
  v.bestAlt=58000;game.award(v)
  for(const [id,n] of [[22,4],[23,6]]){
    game.action('project',id)
    assert.match(elements.panel.innerHTML,new RegExp('All '+n+' UFOs'))
    assert.doesNotMatch(elements.panel.innerHTML,/gold centers/)
    for(const kills of [n-1,n,n]){
      game.hangar();v.mode='test';v.contract=id;game.fly()
      const f=game.flight()
      Object.assign(f,{altitude:69000,cleared:n,ended:true,win:true,time:147,testPass:{time:102.3,kills,centers:0}})
      f.hunt.kills=kills
      game.finish()
      assert.equal(v.rig.perks.includes(id),kills===n)
      assert.equal(v.history[0].race.extra,0)
      if(kills<n)assert.match(elements.panel.innerHTML,/Retry for upgrade/)
    }
    assert.equal(v.rig.perks.filter(i=>i===id).length,1)
  }
})
test('a passed test banks its fee when the player exits to the pad',()=>{
  const {game}=session()
  const v=game.save
  v.bestAlt=18000;game.award(v)
  v.mode='test';v.contract=25;game.fly()
  const f=game.flight()
  Object.assign(f,{time:76,total:76,altitude:22500,cleared:4,centers:4,testPass:{time:63,goldHooks:2,centers:4}})
  Object.assign(f.hoses,{count:3,gold:2,fuel:8})
  game.hangar()
  assert.equal(v.history[0].bonus,369)
  assert.equal(v.history[0].goldHooks,2)
  assert.equal(v.history[0].perk,undefined)
  assert.equal(v.courseBests[25].finish,6300)
  assert.ok(v.jobs.includes(25))
})


test('pause shows both physical tank limits and a per-flight count without advancing progress',()=>{
  const {game,elements}=session()
  game.save.parts[7]=3
  game.fly()
  const f=game.flight()
  Object.assign(f,{total:94.11,fuel:8.5,spare:4,cans:12,loggedCells:12})
  f.sortie.cells=12
  const before=JSON.stringify(game.save)
  game.action('pause')
  const view=elements.panel.innerHTML
  assert.match(view,/Active fuel<\/span><b>8.5 \/ 17/)
  assert.match(view,/Reserve<\/span><b>4 \/ 11/)
  assert.match(view,/Flight time <b>1:34/)
  assert.match(view,/Fuel cells <b>12</)
  assert.equal(JSON.stringify(game.save),before)
})

// Stage III and the portable edition share the same career.
function payloadSession(id,alt=400000){
  const ctx=session({version:5,credits:12000,bestAlt:alt,research:5500})
  const {game}=ctx
  game.save.parts[3]=9;game.save.owned[3]=[0,9];game.award(game.save)
  game.action('workshop');game.action('payloads')
  assert.equal(game.screen(),'payloads')
  game.action('equipBay',id)
  game.action('close')
  return ctx
}
function deployTrip(game,world){
  game.fly()
  const rise=game.flight()
  rise.stage=3;rise.altitude=400000;rise.vx=4000
  game.fly('space')
  const v=game.flight()
  assert.equal(v.phase,'space')
  if(world!=null){
    v.dv=12000 // Allow direct positioning in the payload fixture.
    const w=v.worlds[world]
    Object.assign(v,{x:w.x,y:w.y-w.b.r-125,vx:w.vx,vy:w.vy})
    game.berth()
    assert.equal(game.screen(),'port')
  }
  return v
}
test('Stage III hides on new saves and licenses survive a two-stage refit',()=>{
  const start=session()
  start.game.action('workshop')
  assert.doesNotMatch(start.elements.panel.innerHTML,/Stage III/)
  const {game}=payloadSession(2,32000)
  assert.equal(game.save.payload,0)
  game.action('payloads')
  const money=game.save.credits
  game.action('equipBay',1)
  assert.equal(game.save.credits,money-360)
  game.action('equipBay',0);game.action('equipBay',1)
  assert.equal(game.save.credits,money-360)
  game.save.parts[3]=0
  assert.equal(game.bayFor(game.save),0)
  game.save.parts[3]=3
  assert.equal(game.bayFor(game.save),1)
  assert.equal(game.loadCareer({payload:3,payloads:[1,100],relays:[4,4,-1,45]}).payload,0)
  assert.deepEqual([...game.loadCareer({relays:[4,4,-1,45]}).relays],[4])
})
test('Kite needs an upright final stage and pays once even after another checkpoint',()=>{
  const {game}=payloadSession(1)
  game.fly()
  const v=game.flight(),money=game.save.credits,rp=game.save.research
  game.action('deploy');assert.equal(game.screen(),'')
  v.stage=3;v.y=144999
  game.action('deploy');game.action('releaseCraft')
  assert.equal(v.bay,1)
  v.y=150000;v.tilt=1
  assert.equal(game.releaseCheck(v).ready,false)
  v.tilt=0;v.heat=90
  assert.equal(game.releaseCheck(v).ready,false)
  v.heat=0
  game.action('releaseCraft')
  assert.equal(v.bay,0);assert.deepEqual([...game.save.relays],[0])
  game.action('releaseCraft');game.signal('checkpoint')
  assert.equal(game.save.credits,money+600);assert.equal(game.save.research,rp+120)
  const report=game.logAscent(game.save,v)
  assert.equal(report.relayPay,600);assert.equal(report.pickupPay,0)
  game.hangar();game.fly()
  const again=game.flight()
  Object.assign(again,{stage:3,y:149000})
  assert.equal(game.releaseCheck(again).ready,false)
})
test('A docked relay cuts service costs permanently and the active ship cannot double-deploy',()=>{
  const {game}=payloadSession(1)
  const v=deployTrip(game,2)
  v.fuel=1
  const before=game.serviceCost(false)
  game.action('deploy');game.action('releaseCraft')
  assert.equal(game.screen(),'port')
  assert.ok(game.serviceCost(false)<before)
  assert.deepEqual([...game.save.relays],[2])
  assert.equal(game.save.history[0].relayPay,600)
  game.undock();assert.equal(v.dock,null)
  game.action('deploy');assert.equal(game.screen(),'')
})
test('Peregrine trades fuel capacity for efficient controls, permits light cargo and lands as a plane',()=>{
  const {game}=payloadSession(2)
  const v=deployTrip(game,2)
  const {brake,flow}=v.spec,cap=v.capacity
  game.action('deploy');game.action('releaseCraft')
  assert.equal(v.craft,2);assert.equal(v.spec.plane,true)
  assert.ok(Number.isFinite(v.spec.brake)&&Number.isFinite(v.spec.flow))
  assert.equal(v.spec.brake,brake*1.25);assert.equal(v.spec.flow,flow*.8)
  assert.equal(v.capacity,Math.floor(cap*.85));assert.ok(v.fuel<=v.capacity)
  v.spec.kit=4
  assert.equal(game.freightAllowed(3),false)
  game.landFromPort();assert.equal(game.flight().craft,2);assert.equal(game.flight().spec.plane,true)
})
test('Cricket requires a surface port and clears its rail after a landing',()=>{
  const {game}=payloadSession(3)
  const v=deployTrip(game,1)
  v.fuel=9
  assert.equal(game.releaseCheck(v).ready,false)
  v.fuel=127
  game.action('deploy');game.action('releaseCraft')
  const pod=game.flight()
  assert.equal(pod.craft,3);assert.equal(pod.phase,'land')
  assert.equal(pod.fuel,82);assert.equal(pod.spare,0)
  assert.equal(pod.spec.soft,1.25*v.spec.soft)
  Object.assign(pod,{win:true,ended:true})
  game.finish();assert.equal(game.flight(),v)
  assert.equal(v.bay,0);assert.ok(game.save.landed.includes(1))
  assert.equal(game.save.payload,3)
  const bad=payloadSession(3).game
  assert.equal(bad.releaseCheck(deployTrip(bad,3)).ready,false)
})
test('Backups preserve a played career with archived jobs and cannot inject markup or replace occupied slots',async()=>{
  const {game,storage}=payloadSession(3)
  game.fly();game.logAscent(game.save,game.flight());game.hangar()
  game.save.jobs.push(2,3,24);game.save.relays.push(4)
  const backup=game.backupData(game.save)
  assert.equal(game.parseBackup(backup).payload,3)
  assert.throws(()=>game.parseBackup(backup.replace('Cape Sol','<svg>')))
  assert.throws(()=>game.parseBackup(backup.replace('"version":5','"__proto__":{},"version":5')))
  assert.throws(()=>game.parseBackup(backup.replace('"parts":[0','"parts":[-1')))
  game.action('offline')
  await game.readBackup({text:async()=>backup})
  assert.equal(game.screen(),'restore')
  const key='beyond-blue:expedition:5'
  const occupied=JSON.stringify({version:5,credits:123})
  storage.set(key+':B',occupied)
  game.action('restore')
  assert.equal(storage.get(key+':B'),occupied)
  game.action('offline')
  await game.readBackup({text:async()=>backup})
  game.action('restore')
  assert.equal(storage.get(key+':active'),'C')
  assert.deepEqual([...game.career().relays],[4])
  assert.equal(game.career().history[0].n,1)
})

test('all launch modes transfer at 400 km with orbital velocity and First Light pays for a ring once',()=>{
  for(const [mode,id,found] of [['open',0,0],['story',0,0],['story',0,1],['story',1,0],['test',0,0]]){
    const {game}=session()
    const v=game.save
    Object.assign(v,{mode,current:id,progress:id,contract:0,medals:[0,6,9]})
    game.fly()
    const a=game.flight()
    Object.assign(a,{y:400001,vx:4000,vy:1300,found,gates:11,items:[]})
    game.frame(120)
    const b=game.flight(),balance=v.credits
    assert.equal(b.phase,'space')
    assert.equal(b.gates,12)
    assert.equal(b.sortie,a.sortie)
    assert.equal(v.progress,id+found)
    assert.equal(!!a.report.storyPay,!!found)
    assert.equal(v.history.length,1)
    if(id===1){
      game.berth()
      assert.equal(b.dock,0)
      assert.equal(v.progress,2)
      const paid=v.credits
      game.action('encounter')
      assert.equal(game.flight().phase,'space')
      assert.equal(v.credits,paid)
      assert.equal(b.story,0)
    }else{
      game.startOrbit(a)
      assert.equal(game.flight(),b)
      assert.equal(v.credits,balance)
    }
  }
})
test('a bought kit stays packed on a healthy ship, repairs once and keeps the damage history',()=>{
  const {game}=session()
  game.save.credits=450
  game.action('workshop');game.action('buyKit');game.action('buyKit')
  assert.equal(game.save.credits,290)
  assert.equal(game.save.repairKit,true)
  game.action('close');game.fly()
  const a=game.flight()
  game.action('patch')
  assert.equal(game.save.repairKit,true)
  a.hp-=42;a.damage=1;a.nominal={turn:a.spec.turn,thrust:a.spec.thrust}
  const rated=a.spec.turn
  a.spec.turn*=.7;a.faultName='Fin'
  game.action('patch');game.action('patch')
  assert.equal(a.spec.turn,rated)
  assert.equal(a.hp,a.spec.maxHp-2)
  assert.equal(a.faultName,'')
  assert.equal(a.damage,1)
  assert.equal(game.save.repairKit,false)
})
test('v13 backups keep altitude, finances and tuning when upgraded to the 12-line tape',()=>{
  const {game}=session()
  const v=JSON.parse(JSON.stringify(game.save))
  delete v.gateSchema;delete v.repairKit
  v.credits=3141;v.openGates=[9,4,8];v.gateRecords=[9,6];v.rig.levels=[1,2,3,4,5,1]
  v.padPeaks={earth:400000,moon:59700,mars:0}
  const upgraded=game.parseBackup(game.backupData(v))
  assert.deepEqual([...upgraded.openGates],[12,4,10])
  assert.deepEqual([...upgraded.gateRecords],[12,7])
  assert.equal(upgraded.padPeaks.moon,59700);assert.equal(upgraded.padPeaks.mars,295000)
  assert.deepEqual([...upgraded.rig.levels],[1,2,3,4,5,1,0])
  assert.equal(upgraded.credits,3141);assert.equal(upgraded.repairKit,false)
  upgraded.repairKit=true
  const again=game.parseBackup(game.backupData(upgraded))
  assert.deepEqual([...again.openGates],[12,4,10])
  assert.equal(again.repairKit,true)
})

// Start the controller at the end of a qualified three-stage launch. The fixed
// step suite flies all four complete ascents with the same physics.
function insertShip(game,kick=12){
  for(const id of [3,10]){
    game.save.parts[id]=9
    game.save.owned[id]=[0,9]
  }
  game.fly()
  const v=game.flight()
  Object.assign(v,{stage:2,fuel:kick,y:v.m.peak*1000,altitude:v.m.peak*1000,vx:v.m.orbitSpeed,gates:12,total:290})
  game.fly('space')
  assert.equal(game.flight().phase,'space')
  game.berth()
  return game.flight()
}
function flyLeg(game,to){
  game.action('planner');game.action('destination',to)
  game.action('align');game.action('depart')
  const v=game.flight()
  assert.equal(v.plan?.to,to)
  for(const warp of [2,4,8,16]){
    game.action('warp')
    assert.equal(v.warp,warp)
  }
  let braked=false
  for(let i=0;i<120*5000&&v.plan;i++){
    game.tick(v,{},1/120,game.signal)
    if(v.retro){braked=true;assert.equal(v.warp,1)}
  }
  assert.equal(braked,true)
  assert.equal(v.holding,to)
  assert.equal(game.portStatus(v).ready,true)
  game.berth()
  assert.equal(v.dock,to)
}
test('park, export, switch hardware, resume, fly and deliver one manifest exactly once',()=>{
  const {game,writes,elements}=session({version:5,credits:5000})
  const v=insertShip(game)
  assert.equal(game.screen(),'port')
  assert.equal(v.stage,2);assert.equal(v.kick,12)
  game.action('portTab',1)
  assert.match(elements.panel.innerHTML,/Load Habitat seals/)
  game.action('cargo',0);game.action('park')
  assert.equal(game.flight(),null)
  const data=writes.at(-1),price=data.credits
  assert.ok(game.validFleet(data))
  assert.equal(data.fleet[0].cargo,0)
  const back=game.parseBackup(game.backupData(data))
  assert.equal(back.fleet[0].dv,v.dv)
  const broken=structuredClone(data)
  broken.fleet.push(broken.fleet[0])
  assert.throws(()=>game.parseBackup(game.backupData(broken)))
  const next=session(data)
  const g=next.game
  g.save.parts[10]=0
  g.action('fleet');g.action('board',v.serial)
  assert.equal(g.screen(),'port')
  assert.equal(g.save.credits,price)
  const ship=g.flight()
  assert.equal(ship.stage,2);assert.equal(ship.parts[10],9)
  assert.equal(ship.freight.id,0)
  const quote=g.flightPlan(ship,1)
  flyLeg(g,1)
  assert.equal(g.save.fleet.length,1)
  assert.equal(ship.dv,v.dv-quote.need)
  assert.ok(Math.abs(ship.kick+ship.fuel-(v.kick+v.fuel-quote.fuel))<1e-6)
  assert.ok(ship.kick<12);assert.ok(ship.freight==null)
  assert.equal(g.save.cycles,1)
  assert.match(next.elements.panel.innerHTML,/Habitat seals delivered/)
  g.action('park')
  const cash=g.save.credits
  const last=session(next.writes.at(-1)).game
  last.action('board',v.serial)
  assert.equal(last.flight().dock,1)
  assert.equal(last.save.cycles,1);assert.equal(last.save.credits,cash)
  last.action('undock')
  assert.equal(last.save.fleet.length,0)
})
test('two and three chemical launches supply Mars and Jupiter, without spending on a rejected leg',()=>{
  for(const [to,count,required] of [[2,2,5400],[4,3,8400]]){
    const {game,elements}=session({version:5,credits:16000})
    const v=insertShip(game)
    const stock=v.dv
    game.action('planner');game.action('destination',to)
    const old=game.legQuote(v,to)
    game.action('align');game.action('depart')
    assert.equal(game.screen(),'planner')
    assert.match(elements.panel.innerHTML,/Short by/)
    assert.equal(game.legQuote(v,to).need,required)
    assert.ok(old.need>=required)
    assert.equal(v.dv,stock);assert.equal(game.save.fleet.length,1)
    game.action('supply')
    assert.equal(game.flight(),null)
    assert.equal(game.save.mode,'open')
    for(let i=1;i<count;i++){
      const tanker=insertShip(game)
      assert.equal(tanker.dv,stock)
      game.action('tanker');game.action('portBack')
      assert.equal(game.save.fleet.length,2)
      game.action('tanker');game.action('donate')
      assert.equal(game.save.fleet.length,1)
      assert.equal(game.save.depots[0],stock*i)
    }
    game.action('board',v.serial)
    flyLeg(game,to)
    assert.equal(game.save.depots[0],count*stock-required)
    assert.equal(game.save.fleet[0].port,to)
    if(to===4){
      game.action('platform')
      assert.ok(game.save.landed.includes(4))
      game.action('park');game.action('origin',4)
      game.fly();assert.equal(game.flight().m.peak,440)
    }
  }
})
test('port capacity never evicts another pilot, and a berth purchase survives export',()=>{
  const {game}=session({version:5,credits:12000})
  const a=insertShip(game);game.action('park')
  const b=insertShip(game);game.action('park')
  const c=insertShip(game)
  assert.equal(game.screen(),'capacity')
  assert.equal(game.save.fleet.length,2)
  game.action('addBerth')
  assert.equal(game.screen(),'port')
  assert.equal(game.save.extensions[0],1)
  const restored=game.parseBackup(game.backupData(game.save))
  assert.deepEqual(Array.from(restored.fleet,x=>x.serial),[a.serial,b.serial,c.serial])
})
test('research, refits and a fuel plant support an outer transfer after an alignment',()=>{
  const {game,elements}=session({version:5,credits:160000,research:15000})
  const v=insertShip(game)
  const rp=game.save.research,limit=v.limit,tank=v.capacity
  game.action('research',1)
  assert.equal(game.save.tech.length,0)
  game.action('planner');game.action('destination',9)
  assert.match(elements.panel.innerHTML,/Nuclear thermal required/)
  game.action('portBack');game.save.ports.push(1,4)
  for(const i of [0,1,2,3]){
    game.action('research',i);game.action('fitTech',i)
  }
  assert.equal(game.save.tech.length,4)
  assert.equal(game.save.committedRP,4750)
  assert.equal(game.save.research,rp)
  assert.ok(v.limit>limit*2&&v.capacity>tank*1.2)
  game.action('plant')
  for(let i=0;i<3;i++)game.action('synthesize')
  assert.equal(game.save.depots[0],9000)
  game.action('planner');game.action('destination',9)
  assert.match(elements.panel.innerHTML,/window closed/)
  game.action('depart');assert.equal(game.screen(),'planner')
  game.action('portBack');flyLeg(game,9)
  const saved=game.parseBackup(game.backupData(game.save))
  assert.equal(saved.fleet[0].drive,3);assert.equal(saved.fleet[0].wings,true)
  assert.equal(saved.fleet[0].port,9)
})
test('subsidy ends only on insertion, bills only liftoff and protects the last 100 credits',()=>{
  const {game}=session({version:5,credits:2500})
  assert.equal(game.launchPrice(game.save),0)
  insertShip(game);game.action('park')
  const bank=game.save.credits
  game.launch()
  assert.equal(game.save.credits,bank)
  game.frame(3200)
  assert.equal(game.save.credits,bank-350)
  game.hangar();game.save.credits=125
  game.fly()
  assert.equal(game.save.credits,100)
  game.hangar();game.fly()
  assert.equal(game.save.credits,100)
})
test('Earth and Mars spaceplanes flare on the runway, a hands-off touchdown is hard',()=>{
  for(const id of [0,2])for(const flare of [true,false]){
    const {game}=session({version:5,origin:id,landed:[0,1,2]})
    insertShip(game)
    game.landFromPort()
    const v=game.flight()
    assert.equal(v.strip,true)
    for(let n=0;n<120*120&&!v.ended;n++)game.tick(v,{up:flare&&v.y<32},1/120)
    assert.equal(v.win,flare,v.reason)
    if(!flare)assert.match(v.reason,/Hard touchdown/)
    else {
      game.finish()
      assert.equal(game.save.wingLandings,1)
      assert.equal(game.save.fleet[0].port,id)
    }
  }
})
test('the frame clock accelerates guided coasts, pauses completely and resumes at the same warp',()=>{
  const {game}=session({version:5,credits:6000})
  const v=insertShip(game)
  game.action('planner');game.action('depart')
  for(let i=0;i<4;i++)game.action('warp')
  game.frame(100);game.frame(200)
  assert.ok(Math.abs(v.plan.elapsed-3.2)<.15)
  const paused=v.plan.elapsed
  game.action('pause');game.frame(330);game.frame(540)
  assert.equal(v.plan.elapsed,paused)
  assert.equal(v.warp,16)
  game.action('close');game.frame(640)
  assert.ok(Math.abs(v.plan.elapsed-paused-1.6)<.15)
  assert.equal(v.sortie.timePay,0)
})
test('a v14 career migrates local launch records once and keeps each fleet in its own slot',()=>{
  const {game}=session({version:5,gateSchema:6,credits:1000,landed:[0,1,2],openGates:[12,7,8],bestAlt:400000,medals:[9]})
  assert.equal(game.save.commercial,true)
  assert.equal(game.save.padPeaks.moon,121000)
  assert.equal(game.save.openGates[1],12)
  const v=insertShip(game)
  game.action('park');game.action('saves');game.action('newSlot',1)
  assert.equal(game.career().fleet.length,0)
  assert.equal(game.career().commercial,false)
  game.action('saves');game.action('loadSlot',0)
  assert.equal(game.career().padPeaks.moon,121000)
  assert.equal(game.career().fleet[0].serial,v.serial)
})
test('story ships still start an encounter after being parked, resumed and transferred',()=>{
  const {game,writes}=session({credits:8000,progress:2,current:2,mode:'story'})
  const v=insertShip(game)
  game.action('park')
  const g=session(writes.at(-1)).game
  g.action('board',v.serial)
  assert.equal(g.flight().story,2)
  flyLeg(g,1);g.action('encounter')
  assert.equal(g.flight().phase,'land')
  assert.ok(!g.flight().strip)
  Object.assign(g.flight(),{win:true,ended:true})
  g.finish()
  assert.equal(g.save.fleet[0].story,0)
  assert.equal(g.save.fleet[0].port,1)
  assert.equal(g.save.progress,3)
})
test('a parked Peregrine keeps the deployed vehicle, wing refit and usable tank after reloading',()=>{
  const {game,writes}=payloadSession(2,450000)
  const v=deployTrip(game,0)
  game.action('deploy');game.action('releaseCraft')
  game.action('research',3);game.action('fitTech',3)
  assert.equal(v.wings,true)
  game.action('park')
  const g=session(writes.at(-1)).game
  g.action('board',v.serial)
  const ship=g.flight()
  assert.equal(ship.capacity,v.capacity);assert.equal(ship.craft,2)
  assert.equal(ship.wings,true);assert.equal(ship.bay,0)
  assert.equal(ship.spec.flow,v.spec.flow)
  assert.equal(ship.fuel,v.fuel)
})

test('JSON download moves one whole career to a separate device and chosen free slot',async()=>{
  const from=session({version:5,credits:38000,research:2400})
  const v=insertShip(from.game)
  from.game.action('cargo',0);from.game.action('plant')
  from.game.action('research',0);from.game.action('fitTech',0)
  from.game.action('park');from.game.action('saves')
  assert.match(from.elements.panel.innerHTML,/Export JSON/)
  assert.match(from.elements.panel.innerHTML,/Import JSON/)
  from.game.action('exportCareer',NaN)
  const {name,file}=from.downloads[0]
  assert.match(name,/^Into-Space-4-Slot-A-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\dZ\.json$/)
  assert.equal(file.type,'application/json')
  const original=JSON.parse(await file.text())
  assert.equal(original.format,1)
  assert.ok(Number.isFinite(Date.parse(original.exportedAt)))
  const to=session({version:5,credits:1234})
  const key='beyond-blue:expedition:5',untouched=to.storage.get(key)
  to.game.action('saves')
  let opened=0
  to.elements.carryInput.click=()=>{opened++}
  to.game.action('importCareer')
  assert.equal(opened,1)
  assert.equal(to.elements.carryInput.value,'')
  to.elements.carryInput.files=[file]
  await to.elements.carryInput.onchange()
  assert.match(to.elements.panel.innerHTML,/Sky Harbor/)
  assert.match(to.elements.panel.innerHTML,/Docked ships/)
  to.game.action('chooseImport',0)
  assert.match(to.elements.panel.innerHTML,/Import to slot B/)
  to.game.action('chooseImport',3)
  assert.match(to.elements.panel.innerHTML,/Import to slot D/)
  assert.equal(to.storage.has(key+':D'),false)
  to.game.action('restore')
  assert.equal(to.storage.get(key),untouched)
  assert.equal(to.storage.get(key+':active'),'D')
  assert.deepEqual(JSON.parse(to.storage.get(key+':D')),original.career)
  to.game.action('fleet');to.game.action('board',v.serial)
  assert.equal(to.game.flight().freight.id,0)
  assert.equal(to.game.flight().drive,1)
  assert.equal(to.game.flight().kick,v.kick)
})
test('exporting an inactive slot leaves the active career and other device slots alone',async()=>{
  const {game,storage,elements,downloads}=session({version:5,credits:710})
  const key='beyond-blue:expedition:5'
  storage.set(key+':C',JSON.stringify({version:5,credits:8800,flights:15}))
  const before=Array.from(storage)
  game.action('saves')
  assert.match(elements.panel.innerHTML,/Export Slot C as JSON/)
  game.action('exportCareer',2)
  assert.match(downloads[0].name,/Slot-C-/)
  assert.equal(game.parseBackup(await downloads[0].file.text()).credits,8800)
  assert.equal(game.career().credits,710)
  assert.deepEqual(Array.from(storage),before)
})
test('native sharing is optional and receives a single JSON file after an explicit click',async()=>{
  const shared=[]
  const navigator={canShare:({files})=>files.length===1,share:async input=>shared.push(...input.files)}
  const {game,elements}=session({version:5,credits:389},[],{navigator})
  game.action('saves')
  assert.match(elements.panel.innerHTML,/Share file/)
  assert.equal(shared.length,0)
  game.action('shareCareer')
  assert.equal(shared.length,1)
  assert.equal(shared[0].type,'application/json')
  assert.equal(game.parseBackup(await shared[0].text()).credits,389)
})
test('old format, cancellation, late reads, bad files and full storage keep existing slots intact',async()=>{
  const {game,storage,elements}=session({version:5,credits:1021})
  const data=JSON.stringify({game:'Cape Sol',format:1,career:game.save})
  const old=new Blob([data])
  game.action('saves')
  const before=Array.from(storage)
  await game.readBackup(old)
  game.action('cancelImport');game.action('restore')
  assert.equal(game.screen(),'saves')
  let finish
  const late=game.readBackup({text:()=>new Promise(resolve=>{finish=resolve})})
  await game.readBackup(new Blob(['bad file']))
  finish(data);await late
  assert.match(elements.carryInfo.textContent,/Cannot read/)
  assert.equal(game.screen(),'saves')
  await game.readBackup({size:1500001,text:async()=>data})
  assert.match(elements.carryInfo.textContent,/too large/)
  assert.deepEqual(Array.from(storage),before)
  for(const letter of ['B','C','D']){
    storage.set('beyond-blue:expedition:5:'+letter,letter==='C'?'unreadable':JSON.stringify(game.save))
  }
  const full=Array.from(storage)
  await game.readBackup(old);game.action('restore')
  assert.match(elements.carryInfo.textContent,/All slots/)
  assert.deepEqual(Array.from(storage),full)
})
test('an interrupted import reports a storage error without switching careers',async()=>{
  const {game,storage,elements}=session({version:5,credits:209},[],{denyWrite:k=>k.endsWith(':B')})
  game.action('offline')
  await game.readBackup(new Blob([game.backupData(game.save)]))
  game.action('restore')
  assert.match(elements.carryInfo.textContent,/Could not save/)
  assert.equal(storage.has('beyond-blue:expedition:5:B'),false)
  assert.equal(game.career().credits,209)
})

test('freight funds a working settlement and a local ship survives a JSON restore',()=>{
  const {game:g,elements}=session({version:5,credits:85000,research:6000})
  const v=insertShip(g)
  g.save.medals.push(9)
  g.action('park');g.action('control',5)
  assert.match(elements.panel.innerHTML,/is waiting at Sky Harbor/)
  g.action('freightBrief',0)
  assert.match(elements.panel.innerHTML,/Habitat seals/)
  assert.match(elements.panel.innerHTML,/4 colony units/)
  g.action('haul',v.serial)
  assert.equal(g.screen(),'port')
  g.action('cargo',0)
  assert.match(elements.panel.innerHTML,/Plan delivery/)
  g.action('park');g.action('control',5)
  assert.match(elements.panel.innerHTML,/Continue delivery/)
  assert.match(elements.panel.innerHTML,/has the cargo at Sky Harbor/)
  g.action('freightBrief',0);g.action('haul',v.serial)
  flyLeg(g,1)
  const base=g.save.colonies[0]
  assert.equal(base.stock,4)
  g.action('study',0)
  assert.deepEqual([...g.save.studies],[0])
  assert.equal(g.flight().recovery,true)
  const total=g.save.credits
  g.action('study',0)
  assert.equal(g.save.credits,total)
  g.action('portTab',4)
  assert.match(elements.panel.innerHTML,/Ice bore/)
  g.action('settle',0);g.action('settle',1)
  assert.equal(base.level,2);assert.equal(base.stock,0)
  g.action('study',2);g.action('extract')
  assert.equal(base.stock,7)
  const before=g.save.credits
  g.action('settle',2)
  assert.equal(base.level,2);assert.equal(g.save.credits,before)
  g.action('extract')
  const cost=g.legQuote(g.flight(),0).need
  g.action('settle',2)
  assert.equal(g.legQuote(g.flight(),0).need,cost*.8)
  assert.equal(g.launchPrice(g.save,1),70)
  g.action('extract');g.action('settle',3)
  assert.equal(base.level,4)
  g.action('extract');g.action('settle',4)
  assert.equal(g.save.fleet.length,2)
  assert.equal(base.stock,0)
  g.action('extract');g.action('extract')
  const cash=g.save.credits
  g.action('settle',4)
  assert.equal(g.save.credits,cash)
  assert.equal(base.stock,14)
  const restored=g.parseBackup(g.backupData(g.save))
  const s=session(restored).game
  assert.equal(s.save.colonies[0].stock,14)
  assert.equal(s.save.colonies[0].level,4)
  assert.equal(s.save.fleet.length,2)
  const hull=s.save.fleet.find(a=>a.serial!==v.serial)
  s.action('board',hull.serial)
  assert.equal(s.flight().dock,1);assert.equal(s.flight().dv,3350)
  assert.ok(s.flight().lift&&s.flight().recovery)
  assert.equal(s.flight().freight,null)
  for(const broken of [{colonies:[base,base]},{colonies:[{id:1,stock:-2,level:2}]},{studies:[8]},{skims:[3]}]){
    assert.throws(()=>g.parseBackup(g.backupData({...g.save,...broken})))
  }
})
test('Mars builds a space elevator and the belt habitat unlocks an actual launch',()=>{
  for(const id of [2,3]){
    const {game:g,elements}=session({version:5,credits:90000})
    const v=insertShip(g)
    v.dv=28000;flyLeg(g,id)
    g.action('portTab',4)
    g.action('settle',0);g.action('extract');g.action('settle',1)
    if(id===2)assert.match(elements.panel.innerHTML,/Space elevator/)
    if(id===3){
      assert.ok(g.save.landed.includes(3))
      g.action('park');g.action('options');g.action('origin',3)
      assert.equal(g.save.origin,3)
      g.hangar();g.fly()
      assert.equal(g.flight().m.origin,'belt')
      assert.equal(g.flight().m.peak,40)
      assert.equal(g.parseBackup(g.backupData(g.save)).origin,3)
    }
  }
})
test('a direct lunar pass can descend, regain orbit and dock without cloning the carrier',()=>{
  const {game:g}=session({version:5,credits:25000})
  const v=insertShip(g)
  g.action('undock')
  const w=v.worlds[1]
  assert.equal(v.holding,0)
  Object.assign(v,{holding:null,x:w.x,y:w.y-w.b.r-51,vx:w.vx,vy:w.vy+200})
  const before=v.dv
  g.tick(v,{},1/120,g.signal)
  assert.equal(v.entry.id,1)
  let result
  for(let i=0;i<1800&&!result;i++)result=g.tick(v,{down:true},1/120,g.signal)
  assert.equal(result,'approach');g.fly(result)
  const l=g.flight()
  assert.equal(l.id,2);assert.equal(l.phase,'land')
  assert.equal(l.strip,undefined)
  const fuel=l.fuel
  g.action('berth')
  assert.equal(g.flight(),v)
  assert.equal(v.holding,1);assert.equal(v.fuel,fuel-9)
  assert.equal(v.dv,before);assert.equal(g.save.fleet.length,0)
  assert.deepEqual(Array.from(g.save.skims),[1])
  g.berth()
  assert.equal(v.dv,before-1200)
  g.action('study',1)
  assert.equal(v.aerobrake,true)
  assert.equal(g.save.fleet.length,1)
  assert.equal(g.save.fleet[0].serial,v.serial)
})
test('a fast Earth approach enters the winged circuit and preserves the landing option',()=>{
  const {game:g}=session({version:5,credits:25000})
  const v=insertShip(g)
  g.action('undock')
  const w=v.worlds[0]
  Object.assign(v,{holding:null,x:w.x,y:w.y-w.b.r-102,vx:w.vx,vy:w.vy+400})
  let event
  for(let i=0;i<2700&&!event;i++)event=g.tick(v,{},1/120,g.signal)
  assert.equal(event,'approach');g.fly(event)
  const land=g.flight()
  assert.equal(land.strip,true);assert.ok(land.vx>80)
  land.y=70
  g.action('berth')
  assert.equal(g.flight(),land)
  Object.assign(land,{win:true,ended:true});g.finish()
  assert.equal(g.screen(),'port')
  assert.equal(g.save.wingLandings,1)
  assert.equal(g.save.fleet.length,1)
})
