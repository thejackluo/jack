'use strict';
let plotTarget=1,shelf=0
function recordRange(v){
  if(v?.phase==='space'&&Math.floor(v.best)>save.bestRange){
    save.bestRange=Math.floor(v.best)
    write()
  }
}
function flightOptions(){
  const site=launchRoute(bodies[save.origin].pad)
  const pads=padIds.map(i=>{
    const w=bodies[i]
    const ready=save.landed.includes(i)
    return button('origin',w.name+' · '+launchRoute(w.pad).peak+' km',save.origin===i?'yellow':'','data-id="'+i+'" '+(ready?'':'disabled'))
  }).join('')
  modal('options','Free flight',
    '<p>At '+site.turn/1000+' km, let the nose turn. Hold thrust to build '+dvText(site.orbitSpeed)+' sideways by '+site.peak+' km. Dock to save the ship.</p>'+
    (hasOrbit(save)?'<div class="switches">'+button('fleet','Fleet · '+save.fleet.length+' docked')+'</div>':'')+
    '<small>Launch from</small><div class="playmode pad-select">'+pads+'</div>'+
    (bayOpen(save)?'<div class="switches">'+button('payloads','Stage III · '+(triple(save.parts)?craftTypes[bayFor(save)].name:'Fit a Kick interstage'))+'</div>':'<p>A tier V spaceplane can deploy bases on the Moon and Mars.</p>')+
    '<div class="goal">Best range &nbsp; '+save.bestRange.toLocaleString('en-US')+' km &nbsp; · &nbsp; '+save.ports.length+' / '+bodies.length+' ports</div>'+
    '<div class="switches">'+button('atlas','Star chart')+(eligible(save,0)?button('control','Story missions','','data-id="1"'):button('control','Flight tests','','data-id="0"'))+'</div>'+
    '<footer>'+button('medals','Achievements')+button('launch',launchText(save,save.origin),'yellow')+'</footer>')
}
function atlas(){
  const flying=f?.phase==='space',worlds=flying?f.worlds:ephemeris(save.epoch)
  const here=flying?f:worlds[save.origin],aim=bodies[plotTarget]
  if(!flying&&!save.medals.includes(9)){
    const lines=gateKm.map((km,i)=>'<div class="milestone '+(save.bestAlt>=1000*km?'achieved':'')+'"><b>'+km+' km</b><span>'+stamps[i]+'</span><span>'+(save.bestAlt>=km*1000?'Logged':'Unreached')+'</span></div>').join('')
    return modal('atlas','Earth range','<canvas id="plot" width="876" height="360" aria-label="Earth and lunar transfer map"></canvas><p class="ledger">Highest altitude &nbsp; '+kmText(save.bestAlt)+' · Full star chart at 400 km</p>'+lines+'<footer>'+button('close','To pad')+button('medals','Achievements','yellow')+'</footer>','rangechart')
  }
  const entries=worlds.map(w=>{
    const distance=Math.round(dist(here,w))
    return '<button class="destination '+(plotTarget===w.id?'selected':'')+'" data-action="plot" data-id="'+w.id+
      '"><canvas data-body="'+w.b.art+'" width="120" height="120"></canvas><span>'+w.b.name+
      (save.ports.includes(w.id)?' ✓':'')+(save.scans.includes(w.id)?' · Scanned':'')+(save.relays.includes(w.id)?' · Relay':'')+'</span><small>'+distance.toLocaleString('en-US')+' km</small></button>'
  }).join('')
  modal('atlas','Star chart',
    '<div class="navgrid"><canvas id="plot" width="876" height="660" aria-label="Solar system and projected course"></canvas>'+
    '<div class="portlist">'+entries+'</div></div>'+
    '<div class="briefing"><b>'+aim.name+' &nbsp; / &nbsp; '+aim.port+'</b> · '+aim.desc+'</div>'+
    '<footer>'+button('close',flying?'Resume':'To pad')+
    button('track',f?.plan?'Resume transfer':'Track '+aim.name,'yellow')+'</footer>','atlas')
}
const freights=[
 ['Habitat seals',0,1,.09,1400],['Lunar core',1,0,.12,1900],['Dust filters',1,2,.15,2800],
 ['Optical bench',2,0,.21,3350],['Mining rig',2,3,.26,4100],['Ice shipment',3,4,.27,4900],
 ['Radiator foil',0,5,.11,3700],['Relay assembly',4,7,.16,5100],['Magnetometer',7,8,.14,5500],
 ['Cryogenic probe',8,6,.22,7200],['Outer samples',6,2,.18,8500]
].map(([name,from,to,mass,pay],id)=>({name,from,to,mass,pay,id}))
function freightAllowed(i){
  const q=freights[i]
  return f?.phase==='space'&&!f.story&&f.dock===q?.from&&f.spec.plane&&!f.freight&&save.medals.includes(9)&&
    (q.mass<=.15||(f.craft!==2&&(f.spec.heavyFreight||f.spec.kit===4)))
}
function takeCargo(i){
  if(show!=='port'||!freightAllowed(i))return
  f.freight=freights[i];f.target=f.freight.to
  portPanel(f.freight.name+' loaded. Deliver to '+bodies[f.target].port+'.')
}
function deliverCargo(){
  if(!f.freight||f.freight.to!==f.dock)return ''
  const item=f.freight
  const pay=Math.floor(item.pay*(save.buildings.includes(2)?1.35:1))
  save.credits+=pay;save.research+=Math.floor(pay/8);save.cycles++
  f.loot+=pay;f.banked+=pay;f.paid+=pay
  if(!save.shipments.includes(item.id))save.shipments.push(item.id)
  f.freight=null
  return item.name+' delivered. +'+pay+' credits. '
}
function startOrbit(climb){
  if(!climb||climb!==f||climb.phase!=='rise'||climb.altitude<climb.m.peak*1000||climb.vx<climb.m.orbitSpeed||climb.sim)return
  const origin=padNumber(climb.m)
  const story=climb.open||climb.job?0:climb.id
  let message=''
  if(climb.job){
    message=climb.win?climb.job.name+' passed  ·  +'+climb.report.bonus+' cr':'Test missed  ·  Continuing in free flight'
    if(climb.win)save.mode='open'
  }else if(!climb.open&&!climb.id){
    if(climb.win){
      const first=save.progress===0,pay=reward(0,!first)
      save.records400[0]=Math.min(climb.total,save.records400[0]||1e8)
      if(first)save.progress++
      save.credits+=pay
      climb.report.earned+=pay;climb.report.storyPay=pay
      climb.report.outcome='First Light complete'
      message='First Light  +'+pay+' cr  ·  Signal from beyond the Moon'
      save.mode='open';award(save)
    }else message='No signal  ·  Continuing in free flight'
  }
  save.commercial=true
  climb.epoch=save.epoch+climb.time
  const serial=save.nextHull++
  write()
  f=cruiseFlight(climb.parts,origin,story?story-1:save.target,climb)
  f.serial=serial;f.story=story;f.report=climb.report;f.departedAt=f.epoch
  holdOrbit(f,origin)
  if(!story&&climb.bay)fitBay(f,climb.bay)
  f.startX=f.x;f.startY=f.y
  tip(f,message||'Stable orbit · Dock to save this ship and plan a transfer',6)
  resetControls();bank=0
  audio.mode('orbit');audio.play('orbit');hud()
  if(typeof matchMedia==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    f.cinema={age:0,speed:climb.vx,height:climb.m.peak}
    $('hud').hidden=true;$('skipOrbit').hidden=false
  }else $('hud').hidden=false
}
function startEncounter(){
  const v=f,id=v.story
  if(!id||v.dock!==id-1||!eligible(save,id))return
  const landing=id===2||id===3
  const atPort=handover(v,landing?'land':'free')
  castOff(v)
  closePanel()
  f=flight(id,v.parts,atPort.phase,atPort)
  f.report=v.report;f.paid=v.paid;f.spare=v.spare;f.fuel=Math.min(v.fuel,f.capacity)
  if(landing){f.vy+=approachSpeed(v,v.worlds[v.dock])*.14;f.vx=(v.vx-v.worlds[v.dock].vx)*.21}
  f.carrier=v
  if(landing&&id===3)prepareStrip(f,v)
  resetControls();hud()
  tip(f,f.strip?'Match the glide path. Flare over the runway.':route[id].goal,4)
  audio.mode('survey');audio.play(landing?'land':'orbit')
}
function berth(){
  if(!f||f.phase!=='space'||f.plan||f.dock!=null||f.ended||f.cinema)return
  const {w,ready}=portStatus(f)
  if(!ready){tip(f,'Approach the ring and brake below 82 km/s.',2);return}
  const due=f.captured===w.id?null:legQuote(f,w.id,f.departedAt??f.epoch)
  if(due&&w.id!==f.origin){
    const stop=due.blocked||(w.id>=6&&due.error>.36?'Departure window missed':due.need>f.dv?'Capture requires '+dvText(due.need):'')
    if(stop)return tip(f,stop+' · Plan from port',4)
  }
  if(!berthOpen(save,w.id)){
    const price=expansionCost(save,w.id)
    return modal('capacity',w.b.port+' full','<p>All berths occupied. Expand here or fly to another port.</p><footer>'+
      button('close','Stay in orbit')+(dockLimit(save,w.id)<5?button('addBerth','Add berth · '+price+' cr','yellow',price>save.credits?'disabled':''):'')+'</footer>')
  }
  if(due)f.dv-=due.need
  if(w.id!==f.origin)save.arrivals++
  f.origin=w.id;f.captured=null
  f.dock=w.id
  f.visits.add(w.id)
  const first=!save.ports.includes(w.id)
  if(first){
    save.ports.push(w.id)
    const reward=[300,1000,2200,2700,3400,3550,5400,3950,4750,8400][w.id]
    save.credits+=reward;f.loot+=reward;f.banked+=reward;f.paid+=reward
    write()
  }
  const delivered=deliverCargo()
  const badges=award(save)
  recordRange(f);write();audio.play('docked')
  portPanel(delivered+(first?'New port charted. Discovery payment received. ':'')+badges.map(b=>b.name+' +'+b.cash).join(' · '))
}
function serviceCost(repair){
  const units=repair?f.spec.maxHp-f.hp:f.capacity-f.fuel
  return Math.max(0,Math.ceil(units*(repair?.78:.54)*(save.buildings.includes(3)?.5:1)*(save.relays.includes(f.dock)?.75:1)-1e-6))
}
function provision(repair){
  const cost=serviceCost(repair)
  if(!cost||!spend(save,cost))return
  service(f,repair);award(save);write();audio.play('fit');portPanel()
}
function undock(){
  if(!atBerth())return
  const w=f.worlds[f.dock]
  castOff(f);releasePort(f,w);audio.mode('orbit');closePanel();audio.play('latch');hud()
}
function landFromPort(){
  const w=f.worlds[f.dock]
  if(w.b.land===undefined||f.freight||(f.dock&&!f.spec.plane))return
  castOff(f)
  closePanel();f=beginLanding(f,w);if(f.parent.craft===2)configurePlane(f)
  if(f.spec.plane&&w.id!==1)prepareStrip(f,f.parent)
  audio.mode('survey');audio.play('land')
  tip(f,f.strip?'Follow the glide path · Pull up to flare':'Pulse thrust. Steer against your drift.',3.1)
  hud()
}
function finishOpen(){
  if(f.win&&f.parent){
    const landing=f
    if(landing.strip)save.wingLandings++
    f=landing.parent
    f.epoch+=landing.time;f.total=landing.total;f.spare=landing.sortie.reserveSpent?0:f.spare;f.worlds=ephemeris(f.epoch)
    const w=f.worlds[f.dock]
    f.x=w.x;f.y=w.y-w.b.r-240;f.vx=w.vx;f.vy=w.vy
    service(f);service(f,true);f.heat=0;f.warn=''
    const first=!save.landed.includes(w.id)
    if(first){save.landed.push(w.id);save.credits+=150}
    holdOrbit(f,w.id);save.origin=w.id
    award(save);write();audio.play('touchdown')
    portPanel('Safe landing. '+(first?'Base deployed. Surface pad online. +150 credits. ':'')+'Your ship has been serviced.')
    return
  }
  const trip=f.parent||f
  recordRange(trip)
  $('hud').hidden=true;audio.mode('base');audio.play(trip.retired?'latch':'fail')
  const summary=trip.phase==='space'?Math.floor(trip.km)+' km flown · '+Math.floor(trip.best)+' km range · '+trip.visits.size+' ports':
    Math.floor(f.altitude/1000)+' km · '+f.gates+'/'+gateKm.length+' gates'
  const extra=trip.sortie.afterLaunch||[]
  const wins=extra.length?'<div class="recap-unlock">'+svg('medal')+extra.map(w=>w.name+' +'+w.cash).join(' · ')+'</div>':''
  modal('result','Flight recap','<p>'+f.reason+'</p><div class="goal">'+summary+'</div>'+wins+reportBlock(trip.report)+
    '<p>Banked cargo and checkpoints &nbsp; '+trip.banked+' cr · Moving time &nbsp; +'+(trip.sortie.timePaid||0)+' cr</p>'+
    '<footer>'+button('hangar','To pad')+button('refit','Workshop')+button('retry','Relaunch','yellow')+'</footer>','result','hangar')
}
