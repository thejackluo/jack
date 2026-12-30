'use strict';
const $=id=>document.getElementById(id);
const svg=id=>'<svg viewBox="0 0 32 32" aria-hidden="true" class="sym"><use href="#'+id+'"/></svg>';
for (const el of document.querySelectorAll('svg:not([aria-hidden])'))el.setAttribute('viewBox','0 0 32 32');
for (const el of document.querySelectorAll('button[data-icon],button[data-key]'))el.innerHTML=svg(el.dataset.icon||el.dataset.key);
function iconMute(){
 for(const btn of document.querySelectorAll('[data-action=sound].round')){
   btn.innerHTML=svg(save.mute?'mute':'volume')
   btn.setAttribute('aria-pressed',String(!save.mute))
 }
 for(const btn of document.querySelectorAll('[data-action=music]')){
   btn.classList.toggle('off',!!save.noMusic)
   btn.setAttribute('aria-pressed',String(!save.noMusic))
 }
}
function padId(){return save.mode==='test'?0:save.mode==='open'?bodies[save.origin].pad:save.current}
function homeInfo(){
  const id=padId(),m=launchRoute(id),open=save.mode==='open',job=save.mode==='test'?projects[save.contract]:null
  const gateKm=m.gates.map(h=>h/1000)
  $('padHeight').textContent=m.peak+' km'
  const padPeak=padBest(save,m.origin)
  const best=open?gateKm.filter(k=>padPeak>=1000*k).length:(save.gateRecords[id]||0)
  $('activeSave').textContent=letters[activeSlot]
  if(pocketEdition())$('saves').title='Offline edition · Save games'
  $('saves').setAttribute?.('aria-label','New game / Saves · Slot '+letters[activeSlot])
  $('funds').textContent=save.credits.toLocaleString('en-US')
  $('mission').setAttribute?.('aria-label',open?'Free flight options':'Open mission briefing')
  $('number').textContent=open?'Free flight':job?'Flight test':'Mission 0'+(id+1)
  $('title').textContent=open?m.from:job?job.name:m.name
  const stageHint=!save.manual?'Empty stages separate automatically.':isTouchDeck()?'Tap the bolt to stage.':'Press Space to stage.'
  $('goal').textContent=open?(best<gateKm.length?'Next checkpoint at '+gateKm[best]+' km. '+(save.flights<3?stageHint:checkpointName(m,best)+' · +'+gatePay(m,best+1)+' credits.'):'Reach orbit and choose a destination.'):job?job.task+' · '+job.h+' km':m.goal
  $('rewardLabel').textContent=open?'Best altitude':'Reward'
  $('reward').textContent=open?kmText(padPeak):job?jobFee(save,job):reward(id,id<save.progress)+m.gatePay
  $('pad').className=open?'openflight':'storyflight'
  if(open&&bayFor(save))$('goal').textContent='Stage III · '+craftTypes[save.payload].name+' aboard. '+(best<gateKm.length?'Next gate at '+gateKm[best]+' km.':'Reach orbit and choose a destination.')
  $('baseName').textContent=m.from
  $('flightNo').textContent=String(['earth','moon','mars','jupiter','belt'].indexOf(m.origin)+1).padStart(2,'0')
  $('track').title='Furthest checkpoint '+best+' of '+gateKm.length
  $('track').innerHTML=gateKm.map((height,i)=>'<i class="'+(best>i?'lit':i===best?'on':'')+'"></i>').join('')
  $('mapTarget').textContent=bodies[save.target].name
  $('practice').hidden=!canTrain(save)
  $('fleetButton').hidden=!hasOrbit(save)
  $('fleetButton').textContent='Fleet · '+save.fleet.length
  $('launchLabel').textContent=save.commercial?'Launch · '+launchPrice(save):'Launch'
  $('mapView').setAttribute?.('aria-label',save.medals.includes(9)?'Open star chart':'Open exploration map')
  drawMap($('overview'),null,save.target,true)
  iconMute()
}
let redrawModal=false,lastWidth,lastHeight;
let startAt=0,drill=null;
let f=null,previous=0,bank=0,time=0,launching=0,keys={},check=null,show='',slot=0,trial=0;
// A tap can begin and end between two rendered frames. Replay its edges
// on the 120 Hz physics clock, giving even a very short press one tick.
const inputs=[],heldButtons=new Map(),fingers=new Map()
let pressedAt={}
function resetControls(){
  for(const [button,pointers] of heldButtons){
    pointers.clear()
    button.classList.remove('pressed')
  }
  fingers.clear()
  $('stick').hidden=true
  inputs.length=0
  keys={}
  pressedAt={}
}
function control(key,down,at){
  if(!key||!f||show||f.ended||f.cinema)return
  // Some WebKit event sources use a wall clock instead of the frame clock.
  if(!Number.isFinite(at)||at>1e12)at=performance.now()
  inputs.push({key,down,at})
}
function readControls(at){
  while(inputs.length&&inputs[0].at<=at){
    const {key,down}=inputs[0]
    if(!down&&pressedAt[key]===at)break
    inputs.shift()
    if(down){keys[key]=down;pressedAt[key]=at}
    else delete keys[key]
  }
}
const panel=$('panel');
const button=(action,text,cls='',attrs='')=>'<button class="button '+cls+'" data-action="'+action+'" '+attrs+'>'+text+'</button>';
function modal(which,heading,html,cls='',back='close'){
  if(show==='effects')audio.audition()
  if(show==='recordings')stopPreview()
  redrawModal=true;show=which;resetControls();bank=0;
  if(panel.contains?.($('notice')))document.body.appendChild($('notice'))
  panel.className=cls;
  panel.innerHTML='<header><h2>'+heading+'</h2>'+(back?'<button class="round" aria-label="Close" data-action="'+back+'">'+svg('cross')+'</button>':'')+'</header><section>'+html+'</section>';
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  if(currentNotice)renderNotice()
  panel.querySelector('.yellow')?.focus({preventScroll:true});
  panel.querySelectorAll('canvas').forEach(el=>{
    const old=c;c=el.getContext('2d'); c.lineJoin=c.lineCap='round';
    if(el.id==='plot'){drawMap(el,f?.phase==='space'?f:null,plotTarget);}
    else if(el.dataset.body)planet(60,60,el.dataset.body==='sun'?37:55,el.dataset.body);
    else if(el.dataset.craft!==undefined)drawCraft(+el.dataset.craft,110,80,1,0,0,0)
    else if(el.dataset.supply!==undefined){
      at(45,45,1.25);supplySprite(el.dataset.kind,+el.dataset.supply,0);end()
    }
    else if(el.dataset.slot!==undefined)previewPart(+el.dataset.slot,+el.dataset.part)
    else if(el.id==='ship'){
      const parts=[...save.parts];parts[slot]=trial;
      const k=triple(parts)?.89:1.1
      const im=sprites.cape
      // Fit the horizon to the available bay without scaling the assembly differently on each axis.
      el.width=Math.max(510,Math.min(1700,Math.round(525*(el.clientWidth||510)/(el.clientHeight||525))))
      c.lineJoin=c.lineCap='round'
      if(im.naturalWidth){
        const scale=Math.max(el.width/im.naturalWidth,525/im.naturalHeight)
        const w=im.naturalWidth*scale,h=im.naturalHeight*scale
        c.drawImage(im,(el.width-w)/2,(525-h)*.8,w,h)
        capeSky((el.width-w)/2,(525-h)*.8,w,h,time)
      }
      c.translate(80+(el.width-510)/2,0)
      launchpad(190,432,.64,time,0,true)
      ship(190,432-k*extent(parts),k,0,parts,1,0,0,false,bayFor(save,parts))
    }
    c=old
  })
}
function closePanel(){if(show==='recordings')stopPreview();if(show==='effects')audio.audition();if(show==='workshop'||show==='bench'||show==='payloads')audio.mode('base');show='';panel.close();if(panel.contains?.($('notice')))document.body.appendChild($('notice'));resetControls();homeInfo()}
// The opening runs on the same frame clock as the pad, with no simulation,
// reward or countdown running underneath it. Its flag is separate from saves.
const introKey='cape-sol:courier-intro'
const reel=[
  ['01   /   Thirty years ago','The survey ship Courier missed its last radio check. Its crew never made it home.'],
  ['02   /   Cape Sol, last night','An old dish picked up three notes, eleven seconds apart. The Courier’s call sign.'],
  ['03   /   Launch day','The signal is too faint to trace from here. Get a receiver above the clouds and bring the crew home.']
]
let film=null
function openIntro(){
  if(f||launching||film)return
  if(show)closePanel()
  film={age:0,shot:-1,still:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches}
  $('pad').hidden=true;$('prologue').hidden=false
  updateIntro(0)
}
function endIntro(){
  if(!film)return
  film=null
  $('prologue').hidden=true;$('pad').hidden=false
  try{localStorage.setItem(introKey,'seen')}catch{}
  homeInfo()
}
function updateIntro(dt){
  if(!document.hidden)film.age+=dt
  const shot=Math.floor(film.age/5)
  if(shot>=reel.length){endIntro();return}
  if(film.shot!==shot){
    film.shot=shot
    $('filmPlace').textContent=reel[shot][0]
    $('filmLine').textContent=reel[shot][1]
    $('prologue').dataset.shot=String(shot)
  }
  introScene(shot,film.still?2.45:film.age%5,film.still)
}
function hangar(){
  if(f&&!f.ended&&f.phase!=='rise'&&!f.sim){recordFlight(save,f);write()}
  if(f?.phase==='rise'&&!f.ended&&!f.sim&&f.time>1&&!f.report){logAscent(save,f);write()}
  if(f?.open)recordRange(f.parent||f)
  drill=null;launching=0;f=null;check=null;$('pad').hidden=false;$('hud').hidden=true;closePanel();audio.mode('base')
}
function go(id){if(!eligible(save,id))return;save.current=id;save.mode='story';write();hangar()}
function launch(){
  if(launching||f)return;
  if(save.mode==='story'&&(!eligible(save,save.current)||!storyReady(save.current)))return chart(1)
  if(save.mode==='test'&&!jobAllowed(save,save.contract))return chart()
  if(save.mode==='test'&&save.contract===12&&!triple(save.parts))return testBrief(12)
  if(save.mode==='open'&&!save.landed.includes(save.origin))return;
  closePanel();$('pad').hidden=true
  const rapid=save.fast&&save.flights>=3
  launching=rapid?.84:3;startAt=performance.now()-(rapid?2160:0);audio.mode('count');audio.play(rapid?'one':'three')
}
function handover(f,phase){
  return {phase,seed:f.seed,rig:f.rig,total:f.total,sortie:f.sortie,loot:f.loot,banked:f.banked,altitude:f.altitude,gates:f.gates,
    hp:f.hp,heat:f.heat,spare:f.spare,reserve:f.fuel/f.capacity,sim:f.sim,report:f.report,paid:f.paid}
}
function fly(phase){
  if(phase&&f?.phase==='rise'){logAscent(save,f);write()}
  if(phase==='climbOut')return climbOut()
  if(phase==='approach')return enterApproach()
  if(phase==='space')return startOrbit(f)
  if(phase&&f)check=handover(f,phase)
  const id=drill?.id??padId()
  const fee=!phase&&!drill?launchPrice(save):0
  if(fee){spend(save,fee);write()}
  f=flight(id,save.parts,phase,check,check?.seed,save.rig)
  f.open=!drill&&save.mode==='open'
  f.report=check?.report;f.paid=check?.paid||0
  if(f.phase==='rise'){
    f.launchFee=fee
    f.previousBest=padBest(save,f.m.origin)
    f.trace=[[0,0]]
  }
  f.manual=save.manual
  f.weather=random(f.seed^4351)()*1.35
  if(!drill&&save.mode==='test')assignTest(f,projects[save.contract],save.courseBests[save.contract])
  if(drill){f.sim=true;f.gates=gateKm.length;if(id===3&&f.spec.plane)prepareStrip(f)}
  if(f.open){f.origin=save.origin;fitBay(f,bayFor(save))}
  resetControls();bank=0;$('hud').hidden=false
  audio.mode(f.phase==='rise'?'rise':f.phase==='land'?'survey':'orbit')
  audio.play(f.phase==='rise'?'liftoff':f.phase==='land'?'land':'orbit')
  const hint=f.hoses?'Hold Down through the gate when COAST appears':f.hunt?'Track a UFO from below · Keep upright to fire':f.job?'Fly through all '+f.course.length+' numbered gates':f.open?isTouchDeck()?'Slide to steer · Up to boost · Down to coast':'Tap to turn. Countersteer to straighten.':f.phase==='rise'?(f.id?'Steer clear of red radar contacts.':'Aim for the gold ring. Countersteer to straighten.'):
    f.phase==='land'?(isMoon(f)?'Pulse thrust to stay below the limit.':'Brake before the red line.'):
    ['','Hold the brake inside the station ring.','Follow the gold pointer to the Moon.','','Recover the three fragments.','Brake in both rings to repair the relays.','Fly through blue cells to cool off.','Find two transmitters, then dock with the Courier.'][f.id]
  tip(f,hint,3.8);hud()
}
// Read the actual key strip once per layout, including the home indicator inset.
let keyStrip=0,deckWidth=0,deckHeight=0,deckTop=0,deckSide=0
function hud(){
  if(innerWidth!==deckWidth||innerHeight!==deckHeight){
    deckWidth=innerWidth;deckHeight=innerHeight
    const box=$('touch').getBoundingClientRect?.()
    if(typeof getComputedStyle==='function'){
      const css=getComputedStyle($('hud'))
      deckTop=Math.max(0,parseFloat(css.paddingTop)-6)/scale
      deckSide=Math.max(parseFloat(css.paddingLeft),parseFloat(css.paddingRight))/scale
    }
    keyStrip=box?.height?Math.max(0,innerHeight-box.top+10):0
  }
  const space=f.phase==='space'
  if(recordFlight(save,f))write()
  if(f.phase==='rise'){
    if(f.time-f.trace.at(-1)[0]>=.5)f.trace.push([f.time,Math.max(0,f.y)])
    if(earnAltitude(save,f))write()
  }
  if(f.phase==='rise'&&f.previousBest>0&&!f.recordAt&&f.y>f.previousBest+.5){
    f.recordAt=f.time
    audio.play('record')
  }
  const txt=f.entry?'↑  Climb out     Space  Brake     ↓  Descend':f.strip?'← Brake     → Thrust     ↑ Flare     ↓ Dive':f.plan?'T  Time warp     N  Chart     Esc  Pause':space?'← →  Turn     ↑  Burn     ↓  Reverse     Space  Brake     N  Chart':
    f.phase==='rise'?'← →  Turn     '+(f.boostMax?'↑  Boost     ':'')+'↓  Coast     Space  Stage':
    f.phase==='land'?'← →  Steer     ↑  Brake     ↓  Descend':'Arrow keys  Thrust      Space  Brake'
  if($('tips').textContent!==txt)$('tips').textContent=txt
  $('hud').className=space?'orbital':'ascent'
  const stage=$('stageKey')
  const ready=stageReady(f)
  if(stage.classList)stage.classList.toggle('stage-ready',ready)
  $('navButton').hidden=!space||!!f.entry
  const warp=$('warpButton')
  $('hullButtons').hidden=!!f.strip
  warp.hidden=!!f.entry||!space||f.holding!=null||!f.plan&&portStatus(f).ready
  warp.textContent='Time ×'+(f.warp||1)
  warp.disabled=!!f.retro||!f.plan&&space&&portStatus(f).d<3000
  $('repairButton').hidden=!!f.strip||!save.repairKit||f.sim||f.disabled
  const pump=$('pumpButton')
  pump.hidden=f.spare<.001||!!f.plan||!!f.strip
  if(!pump.hidden){
    const amount=(isTouchDeck()?'':'R · ')+'Reserve '+Number(f.spare.toFixed(1))+' ×1'
    if(pump.textContent!==amount)pump.textContent=amount
  }
  const deploy=$('deployButton')
  deploy.hidden=!!f.entry||!!f.plan||!bayInReach(f)
  if(!deploy.hidden){
    const readyToDeploy=releaseCheck(f).ready
    const caption=(isTouchDeck()?'':'Q · ')+(readyToDeploy?'Deploy':'Payload')
    if(deploy.textContent!==caption){
      deploy.textContent=caption
      deploy.classList?.toggle('yellow',readyToDeploy)
    }
    if(readyToDeploy&&!f.bayPrompt){
      f.bayPrompt=true
      tip(f,craftTypes[f.bay].name+' ready · '+(isTouchDeck()?'Tap Deploy':'Press Q')+' to release',3.3)
    }
  }
  const port=space?portStatus(f):null
  const escape=canClimbOut(f)
  $('dockButton').hidden=!escape&&(!port?.ready||!!f.plan)
  $('dockButton').disabled=!!escape&&f.fuel<recoveryCost(f.parent.dock)
  if(escape)$('dockButton').textContent=($('dockButton').disabled?'Orbit needs ':'Regain orbit · ')+recoveryCost(f.parent.dock)+' fuel (E)'
  if(port?.ready&&$('dockButton').textContent!==('Dock at '+port.w.b.port+'  (E)'))$('dockButton').textContent='Dock at '+port.w.b.port+'  (E)'
}
function simulator(){
  if(!canTrain(save))return
  modal('training','Flight simulator',
    '<p>Practise a difficult approach with your fitted rocket. Training flights leave your cash and mission record untouched.</p>'+
    '<div class="trainer">'+
    button('train',illustration(46,'drill-art')+'Lunar touchdown','','data-id="2"')+button('train',illustration(47,'drill-art')+'Mars reentry','','data-id="3"')+'</div>'+
    '<footer>'+button('close','To pad')+'</footer>')
}
function train(id){
  if(!canTrain(save)||![2,3].includes(id))return
  hangar();drill={id,phase:'land'}
  $('pad').hidden=true;fly(drill.phase)
}
// Deposit only the difference from the preceding line. Aborting cannot duplicate a reward.
function signal(name){
  if(name==='entry'||name==='skipOut'){
    if(name==='skipOut')recordSkim(f.holding)
    resetControls();audio.play(name==='entry'?'land':'orbit');return
  }
  if(name==='arrival'){resetControls();audio.play('link');return recordRange(f)}
  if(name==='range')return recordRange(f)
  if(name==='survey'&&f.phase==='space'){
    const first=!save.scans.includes(f.target),rp=(first?100:20)*grade(f.spec.science)
    if(first)save.scans.push(f.target)
    const fee=rp*3
    save.research+=rp;save.credits+=fee;f.loot+=fee;f.banked+=fee;f.paid+=fee
    award(save);write();audio.play('link');tip(f,'Survey complete  +'+rp+' RP  ·  +'+fee,3)
    return
  }
  if(name==='checkpoint'||name==='salvage'){
    save.credits+=f.banked-(f.paid||0)
    f.paid=f.banked
    if(name==='checkpoint')earnAltitude(save,f)
    if(f.open&&f.phase==='rise')save.openGates[f.origin]=Math.max(save.openGates[f.origin]||0,f.gates)
    else if(!f.open&&!f.job)save.gateRecords[f.id]=Math.max(save.gateRecords[f.id]||0,f.gates)
    write()
  }
  if(name!=='salvage')audio.play(name)
}
function confirmDestruct(){
  if(!f||f.ended||show&&show!=='settings')return
  modal('destruct','Self-destruct?', '<p>End this flight and open the recap. '+(f.sim?'This is a simulator flight.':f.testPass?'You keep the test reward, banked credits, medals and your altitude record.':'You keep banked credits, earned medals and your altitude record.')+'</p>'+
    '<footer>'+button('close','Resume','yellow')+button('abortNow','Self-destruct')+'</footer>','abort')
}
function abortNow(){
  if(show!=='destruct'||!f||f.ended)return
  closePanel()
  if(destructFlight(f))endSequence()
}
function endSequence(){
  const impact=f.phase==='rise'&&f.y<=0||f.phase==='land'&&!f.win||
    f.phase==='space'&&(f.hp<=0||f.heat>=100||f.reason?.startsWith('Impact'))
  if(impact||f.selfDestruct){
    if(f.phase==='rise'&&!f.sim){logAscent(save,f);write()}
    resetControls();bank=0
    f.fire=0;f.wreck=.001;f.shake=0
    $('hud').hidden=true
    audio.play('explosion')
    return
  }
  finish()
}
function finish(){
  if(!drill&&f.phase==='rise'){logAscent(save,f);write()}
  else if(!drill){recordFlight(save,f);write()}
  if(f.job||(f.open&&f.phase==='rise')){if(f.job&&f.win){save.mode='open';write()}return testReport()}
  if(f.open)return finishOpen()
  const id=f.id,m=f.m,first=id===save.progress;
  const win=f.win,pay=win?reward(id,!first):0
  $('hud').hidden=true
  audio.mode('base')
  audio.play(win?'win':'fail')
  if(win&&f.phase==='land')audio.play('touchdown')
  if(win&&id===1)audio.play('docked')
  if(win&&id===7)audio.play('home')
  if(drill){
    const summary='Descent '+Math.round(Math.abs(f.vy))+' m/s · Drift '+Math.round(Math.abs(f.vx))+' m/s · Tilt '+Math.abs(pitchDeg(f))+'°'
    modal('result',win?'Exercise complete':'Try again',
      '<p><b>'+f.m.place+' simulator</b></p><p>'+(win?'Touchdown confirmed.':f.reason)+'</p><div class="goal">'+summary+'</div>'+
      '<footer>'+button('hangar','To pad')+button('train','Retry','yellow','data-id="'+id+'"')+'</footer>','result','hangar')
    return
  }

  if(win){
    if(f.strip)save.wingLandings++
    if(f.carrier){
      const v=f.carrier
      v.story=0;v.hp=f.hp;v.spare=f.spare;v.fuel=Math.min(f.fuel,v.capacity)
      v.epoch+=f.time;v.heat=f.heat;moor(v)
    }
    save.records400[id]=Math.min(f.total,save.records400[id]||1e8);
    if(first)save.progress++;
    if([2,3].includes(id)&&!save.landed.includes(id-1))save.landed.push(id-1)
  }
  const earned=win?pay+f.loot:f.banked;
  save.credits+=earned-f.banked;
  award(save)
  if(win&&first)save.mode='open'
  write()
  const next='Missions';
  const msg=win?m.win:f.reason+(f.banked?' You kept '+f.banked+' credits from the checkpoints.':'');
  modal('result',win?id===7?'Expedition complete!':'Mission complete!':'Flight ended',
    illustration(22+id,'brief-art')+'<div class="story"><div><small>MISSION 0'+(id+1)+'</small><h3>'+m.name+'</h3></div></div><p>'+msg+'</p>'+
    '<div class="receipt"><span>'+f.gates+'/'+gateKm.length+' gates · '+f.total.toFixed(1)+' s</span><b>'+svg('coin')+' +'+earned+'</b></div>'+
    reportBlock(f.report)+'<footer>'+button('hangar','To pad')+(win?button(next==='Missions'?'chart':'next',next,'yellow'):button('retry','Retry','yellow'))+'</footer>','result','hangar')
}
function brief(id=save.current){
  if(!eligible(save,id))return chart(1)
  const m=route[id];
  modal('brief','Mission 0'+(id+1),
    illustration(22+id,'brief-art')+'<div class="story"><div><small>'+m.from+' / '+m.place+'</small><h3>'+m.name+'</h3></div></div>'+
    '<p>'+m.brief+'</p><div class="goal">'+m.goal+'</div>'+(id>=2?'<p>Reach '+m.peak+' km, then fly to '+m.place+' and dock. '+(storyReady(id)?'':'Fit the Skylark or Albatross spaceplane in Upper stage.')+'</p>':'')+'<footer>'+button('control',svg('planet')+'Missions','','data-id="1"')+
    button('select',id===save.current&&save.mode==='story'?launchText(save):'Select mission','yellow','data-id="'+id+'" '+(storyReady(id)?'':'disabled'))+'</footer>')
}
function pauseReadings(f){
  const seconds=Math.floor(f.total+1e-6)
  const cells=f.sortie.cells+Math.max(0,(f.cans||0)-(f.loggedCells||0))
  const gauge=(label,value,max)=>{
    const pct=max?clamp(value/max*100,0,100):0
    const text=max?Number(value.toFixed(1))+' / '+Number(max.toFixed(1)):'No tank'
    return '<div><span>'+label+'</span><b>'+text+'</b><i style="--level:'+pct.toFixed(2)+'%"></i></div>'
  }
  return '<div class="tank-log" aria-label="Flight readings">'+
    gauge('Active fuel',f.fuel,f.capacity)+gauge('Reserve',f.spare,f.spec.reserve)+
    '<span>Flight time <b>'+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+'</b></span>'+
    '<span>Fuel cells <b>'+cells+'</b></span></div>'
}
function options(){
  const slider=(name,key)=>'<label>'+name+'<input aria-label="'+name+'" type="range" min="0" max="100" data-range="'+key+'" value="'+save[key]+'"></label>';
  modal('settings',f?'Flight paused':'Settings',
    (f?pauseReadings(f):'')+slider('Music','music')+slider('Effects','effects')+slider('Radio','voice')+
    '<div class="switches">'+button('sound',svg(save.mute?'mute':'volume')+(save.mute?'Muted':'Sound on'))+
    button('shake','Shake '+(save.shake?'on':'off'))+'</div>'+
    (!f?'<div class="switches">'+(save.flights>=3?button('quick','Fast launch '+(save.fast?'on':'off')):'')+button('manual','Auto stage '+(save.manual?'off':'on'))+button('intro','Replay intro')+'</div>':'')+
    (!f?'<div class="switches">'+button('saves',svg('disk')+'Save games · Slot '+letters[activeSlot])+button('offline','Offline play')+'</div>':'')+
    (!f?'<div class="switches">'+button('recordings','Soundtrack')+button('effects','Sound effects')+'</div>':'')+
    '<div class="switches">'+button('help',svg('manual')+'Flight guide')+
    (f?button('destruct','Self-destruct'):'')+'</div>'+
    '<footer>'+button('close',f?'Resume':'Done','yellow')+'</footer>'+(canSave?'':'<p>Storage unavailable. Progress lasts for this session.</p>'),f?'flight-options':'')
}
const effectChecks=[
  ['clickbtn','Button'],['clicktabsbtn','Tab'],['startcount','Countdown'],['engine','Engine'],
  ['engineon','Ignition'],['engineoff','Cutoff'],['boosteron','Booster'],['accel','Old boost'],
  ['lightning','Lightning'],['explosion','Explosion'],['bodydetach','Stage'],['boostersdetach','Boosters'],
  ['bonusfuel','Fuel'],['bonusmoney','Cash'],['heightcheckpoint','Checkpoint'],['newrecord','Record'],
  ['helicopter','Helicopter'],['hit','Collision'],['racebrk','Brake'],['buy','Purchase'],
  ['install','Install'],['nomoney','Low funds'],['newitem','New item'],['newmission','New mission'],
  ['missioncomplete','Success'],['missionfailed','Failure'],['wind1','Wind I'],['wind2','Wind II'],
  ['wind3','Wind III'],['wind4','Wind IV']
]
function effectsPanel(){
  if(f)return
  const prompt=save.mute||!save.effects?'Effects are muted. Adjust the sound in Settings to listen.':'Select a sound to hear it. The main engine follows thrust. Old boost is preview only.'
  modal('effects','Sound effects','<p>'+prompt+'</p><div class="effect-bank">'+
    effectChecks.map(([,name],i)=>button('soundcheck',name,'','data-id="'+i+'"')).join('')+
    '</div><footer>'+button('soundcheck','Stop')+button('settings','Done','yellow')+'</footer>','sound-panel','settings')
}
let previewPlaying=false
function stopPreview(){
  if(!previewPlaying)return
  previewPlaying=false
  audio.mode('base')
}
function previewFlight(){
  if(f||show!=='recordings')return
  if(previewPlaying)stopPreview()
  else{previewPlaying=true;audio.mode('rise')}
  $('previewSong').textContent=previewPlaying?'Stop preview':'Preview flight music'
  $('previewSong').setAttribute?.('aria-pressed',previewPlaying)
}
function recordings(){
  if(f)return
  modal('recordings','Soundtrack',
    '<div class="report score"><span id="trackName"></span><span>Workshop · 03. Shop Music</span><span>Countdown through landing · 05. Game Music</span></div>'+
    '<div class="switches">'+button('previewFlight','Preview flight music','','id="previewSong" aria-pressed="false"'+(save.mute||save.noMusic||!save.music?' disabled':''))+'</div>'+
    (save.mute||save.noMusic||!save.music?'<p>Turn on sound and music to preview the flight recording.</p>':'')+
    '<p>Choose a local menu track on this device.</p>'+
    '<input type="file" id="musicFile" accept="audio/*" aria-label="Choose menu recording">'+
    '<footer>'+button('defaultSong','Restore menu music')+button('settings','Done','yellow')+'</footer>','','settings')
  $('trackName').textContent='Menu · '+audio.menuName()
  $('musicFile').onchange=e=>{if(e.target.files[0])setMenuTrack(e.target.files[0])}
}
async function setMenuTrack(file){
  if(previewPlaying)previewFlight()
  const el=$('trackName')
  el.textContent='Loading…'
  try{el.textContent='Menu · '+await audio.pick(file)}
  catch{el.textContent='Unable to load recording. Try an MP3 or WAV.'}
}
function help(){
  modal('help','Flight guide',
    '<p><b>Touch</b> · Drag anywhere in the sky. Slide a little for fine steering or farther for a full turn. Slide up and hold for boost, down and hold to cut thrust. Drag diagonally to combine them. Lift to release. Use the bolt to stage or brake.</p>'+
    '<p><b>Free flight</b> · Leave from a surface pad. Set records, earn research and upgrade the stack. Fly as far left or right as your fuel allows. Use the direction marker to find a distant pad or target. Story missions are optional.</p>'+
    '<p><b>Climb</b> · Turn with ← → or A / D. Briefly steer the other way to straighten. Hold ↑ to boost, ↓ to coast. Yellow lines bank credits. The red flag on the right tracks the record for this pad. Blue marks your ship. Above 95 km a slipstream cuts fuel use in half for seven seconds.</p>'+
    '<p><b>Supplies</b> · At 15, 58 and 145 km, cash rises from 6 to 18, 65 and 192 credits. Rare fuel cans add up to 2, 4, 6 and 8 units to the active stage only. The cell displays any fuel left for another pass. Each cell counts once.</p>'+
    supplyGuide()+
    '<p><b>Stage III</b> · Open the Stage III rack in the Workshop after 32 km. Fit a Kick interstage and choose one reusable payload for Free flight. Tap Payload or press Q during the final stage to check release conditions. Deploy a lander from a surface port.</p>'+
    '<p><b>Reserve fuel</b> · Reach 15 km, then fit a spare tank under Lower stage → Feed system. Tap Reserve or press R once per launch. Make room first. Excess fuel vents and the bottle stays empty until your next launch.</p>'+
    '<p><b>Earnings</b> · Each moving second pays 1 credit in minute one, 2 in minute two, and so on. Transfers pay 80% of that rate up to 8 per real second. Stable orbit pays nothing. Cross each checkpoint undamaged for a 50% Ace bonus. Free flight checkpoints on Earth grow from 14 to 614 credits. Yellow lines bank pickups. You keep gate and UFO pay even if you miss the test. Medals pay once per save.</p>'+
    '<p><b>Medals</b> · Open Missions → Medals after your first flight to see the next awards. Tap any milestone to see its thresholds. Flight time, fuel cells and purchases carry over on this save.</p>'+
    '<p><b>Workshop</b> · At 5 km, open Tuning for permanent upgrades or Flight computer to trade fuel, weight and handling. Fit a Kick interstage to tune its middle tank separately. Each rank adds 6%.</p>'+
    '<p><b>Descent</b> · You can still separate an empty stage or catch fuel while falling. A ground impact ends the attempt. Select Self-destruct or press X to end it early and see your recap.</p>'+
    '<p><b>Crosswinds</b> · Follow the streamers from 50 to 100 km above Earth. Steer against the gust. Mint marks on radar are UFOs. Dodge them outside patrols.</p>'+
    '<p><b>Repairs</b> · Buy a field kit from the Workshop. Tap the wrench above Hull or press H to restore 40 hull points and fix steering and thrust. A disabled ship cannot use a kit.</p>'+
    '<p><b>UFO patrols</b> · Follow the sights, stay beneath the saucer and hold your nose upright until the cannon fires. The lock resets if you drift out. Each hit pays credits.</p>'+
    '<p><b>Waypoints</b> · Cross every numbered gate in order. The blue strip shows the opening and the gold stripe marks its center. Your mission briefing lists any permanent reward for precise flying.</p>'+
    '<p><b>Tanker run</b> · Follow the moving gates. Hold Down or drag down when COAST appears. Keep holding until the rocket crosses. Make three green hookups. A gold hookup needs the green light and the center stripe together.</p>'+
    '<p><b>Time trials</b> · The test clock stops when you pass. On replays, green splits mean you are on pace or ahead of your best. Finish at least one second faster to earn an extra 30% of the original fee.</p>'+
    '<p><b>Staging</b> · Press Space or the bolt when fuel drops below 20%. Empty stages drop automatically. Disable Auto stage in Settings for manual control. Third bell always requires manual separation. Boost requires auxiliary motors.</p>'+
    '<p><b>Space</b> · Above 300 km on Earth, the autopilot turns east. Keep burning to reach 4 km/s sideways at 400 km. Dock immediately or turn to aim. Thrust releases the ship from orbit. Turn, thrust with ↑ and reverse with ↓. White shows velocity. Cyan traces the local orbit and the small dial fits the whole path. Gold marks entry. Pe and Ap are the low and high points. In open space, cyan dots show the predicted coast. Accelerating at high speed uses extra fuel. Hold Space to brake relative to a nearby world. N opens the chart. Tab changes the target.</p>'+
    '<p><b>Ports</b> · Slow below 82 km/s in a dashed port ring, then press E or tap Dock. Docking saves the ship. Select Fleet on the pad to resume it. Use Freight to load a spaceplane.</p>'+
    '<p><b>Transfers</b> · Plan transfer shows the required Δv. Advance to an efficient window for free. Tap Time or press T for up to 16× speed. Your pilot brakes automatically. Manual flight also costs Δv on capture.</p>'+
    '<p><b>Range</b> · Take a second rocket to the same port. Use Build → Retire ship to leave its propellant in the depot. A refinery can produce more. Research a drive, then fit it to each ship.</p>'+
    '<p><b>Reentry</b> · Brake from orbit for a low pass. During entry, hold ↑ to climb back into orbit or ↓ to descend. The Moon has no air. Use the bolt or Space to brake. Regain orbit with E or the onscreen button during high approach.</p>'+
    '<p><b>Colonies</b> · Visit the Moon, Mars, the belt or Jupiter. At the dock open Colony. Build an extractor and run shifts, or ship supplies here. Build a habitat, a lift and a yard to commission new ships.</p>'+
    '<p><b>Surveys</b> · Equip a scanning instrument in Upper stage. Track a port, then match the velocity of the blue survey ring for 1.8 seconds. Cameras earn extra research from gold rings on ascent.</p>'+
    '<p><b>Landing</b> · Winged ships on Earth and Mars fly to a runway. Pull up below 32 m to flare. Use rockets on the Moon. Pulse ↑ or Space to stay under the falling red mark. Countersteer to keep tilt and drift low. Reach 32 km to open the simulator.</p>'+
    '<p><b>Esc / P</b> pauses. <b>M</b> mutes. On the pad, open Saves → Export JSON. Move the file to your other device and choose Import JSON. Dock first to keep your ship.</p><small>Into Space 4 · Unofficial fan project</small>'+
    '<footer>'+button('close','Done','yellow')+'</footer>')
}
function action(a,i){
  audio.start()
  if(!['fit','build','soundcheck','applyModule'].includes(a))audio.play(['control','shopTab','slot','try','review'].includes(a)?'try':'tap')
  switch(a){
    case 'intro':openIntro();break
    case 'skipIntro':endIntro();break
    case 'offline':showOffline();break
    case 'cacheGame':prepareKit();break
    case 'testOffline':if(show==='offline'&&!pocketEdition())location.assign(pocketURL);break
    case 'onlineGame':if(show==='offline'&&pocketEdition())location.assign('./');break
    case 'saveGameFile':if(show==='offline'&&packedFile)downloadCopy(packedFile,'Into-Space-4-Offline.html');break
    case 'exportCareer':exportCareer(i);break
    case 'shareCareer':exportCareer(activeSlot,true);break
    case 'importCareer':pickBackup();break
    case 'chooseImport':chooseImport(i);break
    case 'cancelImport':cancelImport();break
    case 'restore':importCareer();break
    case 'payloads':bayPanel();break
    case 'equipBay':equipBay(i);break
    case 'deploy':deploymentPanel();break
    case 'releaseCraft':releaseCraft();break
    case 'training':simulator();break;
    case 'open':save.mode='open';write();hangar();break
    case 'options':flightOptions();break
    case 'origin':if(!save.landed.includes(i))return;save.origin=i;save.mode='open';write();homeInfo();flightOptions();break
    case 'medals':chart(2);break
    case 'collection':chart(2,true);break
    case 'milestone':goalDetail(i);break
    case 'control':chart(i);break
    case 'facility':facilityBrief(i);break
    case 'facilities':chart(3);break
    case 'review':break
    case 'metric':chart(4,!!i);break
    case 'detail':logDetail(i);break
    case 'records':chart(4);break
    case 'project':testBrief(i);break
    case 'kick':slot=3;openShop();break
    case 'retest':if(show==='result'&&f?.job&&f.win&&jobAllowed(save,f.job.id)){
      save.mode='test';save.contract=f.job.id;write();hangar();launch()
    }break
    case 'test':if(jobAllowed(save,i)){save.mode='test';save.contract=i;write();hangar();launch()}break
    case 'build':build(i);break
    case 'cargo':takeCargo(i);break
    case 'encounter':if(show==='port')startEncounter();break
    case 'quick':save.fast=!save.fast;write();options();break
    case 'manual':save.manual=!save.manual;write();options();break
    case 'refit':hangar();openShop();break
    case 'atlas':plotTarget=f?.target??save.target;atlas();break
    case 'plot':plotTarget=i;atlas();break
    case 'track':if(!f?.plan){save.target=plotTarget;if(f)f.target=plotTarget;else save.mode='open';write()}closePanel();break
    case 'berth':if(canClimbOut(f))climbOut();else berth();break
    case 'undock':undock();break
    case 'refuel':provision(false);break
    case 'repair':provision(true);break
    case 'land':landFromPort();break
    case 'fuel':if(f&&!show&&!f.ended)transferFuel(f,signal);break
    case 'shopTab':shelf=i;slot=departments[i][1];trial=save.parts[slot];shop();break
    case 'train':train(i);break;
    case 'music':save.noMusic=!save.noMusic;iconMute();write();audio.volume();break;
    case 'sound': save.mute=!save.mute;iconMute();write();audio.volume();if(show==='settings')options();break;
    case 'shake':save.shake=!save.shake;write();options();break;
    case 'help':help();break;
    case 'brief':if(save.mode==='open')flightOptions();else if(save.mode==='test')testBrief(save.contract);else brief();break;
    case 'route':if(i<=save.progress)brief(i);break;
    case 'select':if(i===save.current&&save.mode==='story')launch();else go(i);break;
    case 'map':chart();break;
    case 'chart':hangar();chart();break;
    case 'workshop':openShop();break;
    case 'buyKit':buyPatch();break
    case 'patch':usePatch();break
    case 'tune':case 'cpu':showBench(a);break
    case 'pickModule':if(show==='bench')showBench(benchMode,i);break
    case 'swapChip':if(show==='bench'&&benchMode==='cpu')showBench('cpu',benchItem,'',i);break
    case 'applyModule':applyModule();break
    case 'slot':slot=i;trial=save.parts[i];shop();break;
    case 'try':trial=i;shop();break;
    case 'fit':{
      if(show!=='workshop'||!canInspect(save,slot,trial))return;
      const parts=save.parts.slice();parts[slot]=trial
      if(chipConflict(parts,save.rig.chips))return
      const buying=!save.owned[slot].includes(trial)
      if(buying){
        const price=catalog[slot][trial][1];
        if(!spend(save,price)){audio.play('poor');return}
        save.owned[slot].push(trial)
      }
      save.parts[slot]=trial;award(save);write();homeInfo();shop();audio.play(buying?'buy':'fit');break
    }
    case 'settings':case 'pause':options();break;
    case 'recordings':recordings();break
    case 'previewFlight':previewFlight();break
    case 'effects':effectsPanel();break
    case 'soundcheck':if(show==='effects')audio.audition(effectChecks[i]?.[0]);break
    case 'defaultSong':setMenuTrack(null);break
    case 'saves':showSaves();break
    case 'loadSlot':selectSlot(i,false);break
    case 'newSlot':selectSlot(i,true);break
    case 'reset':askReset(i);break
    case 'erase':resetSlot(i);break
    case 'destruct':confirmDestruct();break
    case 'abortNow':abortNow();break
    case 'launch':launch();break;
    case 'launchAgain':case 'retry':hangar();launch();break;
    case 'next':hangar();brief();break;
    case 'hangar':hangar();break;
    case 'close':if(show==='result')hangar();else closePanel();break
    default:fleetCommand(a,i)
  }
}
// The steering thumb may already be the primary pointer. A secondary touch
// needs to pump immediately, even when the browser sends no click for it.
let pumpTap=-Infinity
$('pumpButton').addEventListener?.('pointerdown',e=>{
  if(e.pointerType==='mouse'||e.button!==0||!f||show||f.ended)return
  stopNative(e);pumpTap=performance.now();action('fuel')
})
$('pumpButton').addEventListener?.('touchstart',stopNative,{passive:false})
document.addEventListener('pointerdown',()=>audio.start(),{once:true})
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]');
  if(b?.id==='pumpButton'&&e.detail&&performance.now()-pumpTap<600)return
  if(b&&!b.disabled){if(b.dataset.slot!==undefined)slot=+b.dataset.slot;action(b.dataset.action,Number(b.dataset.id))}
});
panel.oncancel=e=>{e.preventDefault();action(show==='restore'?'cancelImport':show==='port'?'park':['planner','tanker'].includes(show)?'portBack':show==='manifest'?'freights':show==='confirm'?'saves':show==='bench'||show==='payloads'?'workshop':show==='deployment'&&f?.dock!=null?'portBack':'close')};
panel.oninput=e=>{if(e.target.dataset.range){save[e.target.dataset.range]=Number(e.target.value);write();audio.volume()}};
const bindings={KeyR:'transfer',KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Space:'boost'};
addEventListener('keydown',e=>{
  if(film){if(['Escape','Space','Enter'].includes(e.code)){e.preventDefault();action('skipIntro')}return}
  if(f?.cinema&&!show){if(['Escape','Enter','Space'].includes(e.code)){e.preventDefault();endInsertion()}return}
  if(f?.wreck){e.preventDefault();return}
  if(e.code==='KeyM'&&!e.repeat){action('sound');return}
  if(show)return
  if(f?.ended)return
  if(f&&e.code==='KeyQ'&&!e.repeat){e.preventDefault();action('deploy');return}
  if(f&&e.code==='KeyH'&&!e.repeat){e.preventDefault();action('patch');return}
  if(f&&e.code==='KeyX'&&!e.repeat){e.preventDefault();action('destruct');return}
  if(launching){
    if(e.code==='Escape')hangar()
    return
  }
  if(e.code==='KeyE'&&!e.repeat&&canClimbOut(f)){e.preventDefault();climbOut();return}
  if(f?.phase==='space'&&!e.repeat){
    if(e.code==='KeyT'){e.preventDefault();action('warp');return}
    if(e.code==='KeyN'){e.preventDefault();action('atlas');return}
    if(e.code==='KeyE'){e.preventDefault();action('berth');return}
    if(e.code==='Tab'&&!f.plan){e.preventDefault();f.target=(f.target+1)%bodies.length;tip(f,'Tracking '+bodies[f.target].name);return}
  }
  if(f&&['Escape','KeyP'].includes(e.code)&&!e.repeat){e.preventDefault();action('pause');return}
  if(bindings[e.code]){
    if(!f&&e.code==='Space'&&document.activeElement.matches('button:focus-visible')&&document.activeElement.id!=='launch')return;
    e.preventDefault();
    if(!f&&!launching&&e.code==='Space'&&!e.repeat)action('launch');
    else if(!e.repeat)control(bindings[e.code],true,e.timeStamp)
  }
});
addEventListener('keyup',e=>control(bindings[e.code],false,e.timeStamp));
// The canvas is a floating two-axis stick. Origin follows long drags so a
// thumb sliding back from a screen edge can reverse in a few centimetres.
const isTouchDeck=()=>typeof matchMedia!=='undefined'&&matchMedia('(pointer:coarse),(max-width:730px),(max-width:1000px) and (max-height:520px)').matches
function pilotInput(k){
  if(!k.stick)return k
  const {axis,y}=k.stick
  return {...k,axis:k.left||k.right?+!!k.right- +!!k.left:axis,
    up:k.up||(!k.down&&y===-1),down:k.down||(!k.up&&y===1)}
}
function sendStick(at){
  let axis=0,y=0
  for(const finger of fingers.values()){
    if(Math.abs(finger.axis)>Math.abs(axis))axis=finger.axis
    if(finger.y)y=finger.y
  }
  control('stick',axis||y?{axis,y}:false,at)
}
function stickState(v,x,y){
  const dx=clamp(x-v.x0,-59,59),dy=clamp(y-v.y0,-48,48)
  v.x0=x-dx;v.y0=y-dy
  const dead=Math.abs(dy)>18?11:7
  // Low gain at the center lets the player trim pitch under a degree.
  v.axis=Math.sign(dx)*Math.pow(clamp((Math.abs(dx)-dead)/(53-dead),0,1),1.45)
  v.y=Math.abs(dy)>=(v.y&&Math.sign(dy)===v.y?11:23)?Math.sign(dy):0
  v.dx=dx;v.dy=dy
}
function showStick(v){
  const el=$('stick')
  el.hidden=!v
  if(!v)return
  const x=clamp(v.x0,52,innerWidth-52),y=clamp(v.y0,54,innerHeight-54)
  el.style.transform='translate3d('+x+'px,'+y+'px,0)'
  $('knob').style.transform='translate3d('+v.dx*.59+'px,'+v.dy*.65+'px,0)'
  const vertical=f.entry?(v.y>0?'Descend':'Climb out'):f.strip?(v.y>0?'Dive':'Flare'):f.phase==='rise'?(v.y>0?'Coast':!f.spec.pods?'Fit boosters':f.boost<=0?'Boost empty':'Boost'):
    f.phase==='space'?(v.y>0?'Reverse':'Burn'):f.phase==='land'?(v.y>0?'Descend':'Brake'):(v.y>0?'Down':'Up')
  const label=f.plan?'Guided transfer':v.y?vertical:v.axis?(f.strip?(v.axis<0?'Brake':'Thrust'):v.axis<0?'Left':'Right')+' '+Math.round(Math.abs(v.axis)*100)+'%':'Steer'
  const tag=$('stickLabel')
  if(tag.textContent!==label)tag.textContent=label
  tag.style.top=y<88?'110px':'-34px'
}
function stopNative(e){if(e.cancelable)e.preventDefault()}
// WebKit can select text on a sibling of the pressed control. Protect all
// game text in the capture phase. Keep dialog scrolling and sliders native.
for(const type of ['selectstart','contextmenu','dragstart']){
  document.addEventListener(type,stopNative,true)
}
function clearSelection(){
  const selection=document.getSelection?.()
  if(selection&&!selection.isCollapsed)selection.removeAllRanges()
}
document.addEventListener('selectionchange',clearSelection)
function installStick(surface){
  for(const type of ['touchstart','touchmove','touchend','touchcancel']){
    surface.addEventListener(type,e=>{if(f&&!show&&!f.ended)stopNative(e)},{passive:false})
  }
  surface.addEventListener('pointerdown',e=>{
    if(e.button!==0||!f||show||f.ended)return
    stopNative(e);clearSelection()
    const v={x0:e.clientX,y0:e.clientY,dx:0,dy:0,axis:0,y:0}
    fingers.set(e.pointerId,v)
    surface.setPointerCapture(e.pointerId)
    showStick(v)
  })
  surface.addEventListener('pointermove',e=>{
    const v=fingers.get(e.pointerId)
    if(!v)return
    stopNative(e)
    const old=v.axis,y=v.y
    stickState(v,e.clientX,e.clientY)
    if(old!==v.axis||y!==v.y)sendStick(e.timeStamp)
    showStick(v)
  })
  const release=e=>{
    if(!fingers.delete(e.pointerId))return
    sendStick(e.timeStamp)
    showStick(fingers.values().next().value)
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])surface.addEventListener(type,release)
}
if(canvas.addEventListener)installStick(canvas)
addEventListener('orientationchange',resetControls)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    resetControls()
    if(f&&!show&&!f.ended)options()
  }
})
// Keep the large individual keys available for a second thumb or tapping.
for(const b of document.querySelectorAll('[data-key]')){
  const pointers=new Set()
  heldButtons.set(b,pointers)
  for(const type of ['touchstart','touchmove','touchend','touchcancel'])b.addEventListener(type,stopNative,{passive:false})
  for(const type of ['contextmenu','selectstart','dragstart'])b.addEventListener(type,stopNative)
  b.addEventListener('pointerdown',e=>{
    if(e.button!==0||!f||show||f.ended)return
    stopNative(e);clearSelection()
    b.setPointerCapture(e.pointerId)
    if(!pointers.size)control(b.dataset.key,true,e.timeStamp)
    pointers.add(e.pointerId)
    b.classList.add('pressed')
  })
  const release=e=>{
    if(!pointers.delete(e.pointerId)||pointers.size)return
    control(b.dataset.key,false,e.timeStamp)
    b.classList.remove('pressed')
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,release)
}
addEventListener('blur',()=>{resetControls();if(launching)hangar();else if(f&&!f.ended&&!show)options()});
function endInsertion(){
  f.cinema=null;$('skipOrbit').hidden=true;$('hud').hidden=false
  resetControls();bank=0;hud()
}
function frame(ms){
  if(!f?.cinema)updateNotices(ms)
  if(!launching&&(show||!f)&&ms-previous<33){requestAnimationFrame(frame);return}
  let dt=clamp((ms-previous)*.001,0,.24);previous=ms;
  if(film){updateIntro(dt);requestAnimationFrame(frame);return}
  if(f?.cinema){
    if(!show)f.cinema.age+=dt
    insertionShot(f)
    if(f.cinema.age>=3.8)endInsertion()
    requestAnimationFrame(frame);return
  }
  if(!show||!f)time+=dt;
  if(show && !redrawModal && canvas.width===lastWidth && canvas.height===lastHeight){
    requestAnimationFrame(frame);return
  }
  redrawModal=false;lastWidth=canvas.width;lastHeight=canvas.height;
  if(!f){
    if(launching>0){
      const last=Math.ceil(launching)
      launching=clamp(3-(ms-startAt)/1000,0,3)
      if(!launching){fly();dt=Math.max(0,Math.min(dt,(ms-startAt-3000)/1000))}
      else if(last!==Math.ceil(launching))audio.play(launching>1?'two':'one')
    }
    if(!f){
      padScene(padId(),time,launching?ease(.6,1,1-launching/3):0)
      if(launching)countdown(launching)
    }
  }
  if(f){
    if(f.wreck){
      f.wreck+=dt
      if(f.wreck>=.84){f.wreck=0;finish()}
    }else if(!show){
      bank+=dt;
      while(bank>=1/120){
        bank-=1/120
        readControls(ms-bank*1000)
        let event
        const input=pilotInput(keys)
        // Consume one input slice in wall time. Every physics step stays at
        // 120 Hz, including the last step before braking or crossing a port.
        for(let i=0;i<(f.warp||1);i++){
          event=tick(f,input,1/120,signal)
          if(!event&&f.phase==='land'&&f.vy<0&&f.y>=f.startHeight&&canClimbOut(f)&&
              f.fuel>=recoveryCost(f.parent.dock))event='climbOut'
          if(event||f.ended||f.holding!=null)break
        }
        if(!save.shake)f.shake=0;
        if(event){if(f.ended)endSequence();else fly(event);break}
      }
      if(!f.ended)hud()
    }
    if(!f.ended||f.phase!=='free'||closest(f))drawFlight(f,time);
    else orbitScene(f.id,time,f.x,f.y);
    if(!f.ended)instruments(f)
  }
  audio.update(!show&&f?(f.fire||f.retro&&.68||0):0,!!show&&show!=='port'&&!!f&&!f.ended);
  requestAnimationFrame(frame)
}
restoreMilestones();homeInfo();watchRelease()
if(document.documentElement){
  let seen=false
  try{seen=localStorage.getItem(introKey)==='seen'}catch{}
  if(!seen)openIntro()
}
requestAnimationFrame(frame)
