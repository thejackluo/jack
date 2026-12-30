'use strict'
// Save at the berth, including after each transaction. An active departure
// consumes that record. Resuming a ship starts a new receipt, never a launch.
function moor(v){
  const i=save.fleet.findIndex(a=>a.serial===v.serial)
  if(i<0&&!berthOpen(save,v.dock))return false
  if(i<0)save.fleet.push(manifest(v))
  else save.fleet[i]=manifest(v)
  save.epoch=Math.max(save.epoch,v.epoch)
  award(save);write()
  return true
}
function castOff(v){
  save.fleet=save.fleet.filter(a=>a.serial!==v.serial)
  v.origin=v.dock;v.captured=null;v.departedAt=v.epoch
  write()
}
function fleetPanel(){
  if(f||launching||!hasOrbit(save))return
  const rows=bodies.map((w,id)=>{
    const fleet=localFleet(save,id)
    if(!fleet.length&&!save.depots[id])return ''
    const ships=fleet.map(a=>'<div class="dispatch">'+
      '<div><b>'+frameName(a)+'</b><span>'+tankName(a)+' · '+motorFor(a).name+' · '+dvText(a.dv)+'</span>'+
      '<span>Fuel '+Math.ceil(a.fuel)+' · Hull '+Math.ceil(a.hp)+(a.cargo>=0?' · '+freights[a.cargo].name:a.story?' · '+route[a.story].name:a.bay?' · '+craftTypes[a.bay].name:'')+'</span></div>'+
      button('board','Resume','yellow','data-id="'+a.serial+'"')+'</div>').join('')
    return '<article class="berth"><div class="port-id">'+orbIcon(w)+'<div><small>'+w.name+' · '+fleet.length+'/'+dockLimit(save,id)+' berths</small><h3>'+w.port+'</h3></div><b>Depot<br>'+dvText(save.depots[id]||0)+'</b></div>'+ships+'</article>'
  }).join('')
  modal('fleet','Orbital fleet', '<p>'+(save.fleet.length?'Resume a docked ship for free. Launch another rocket to supply its port.':'Reach orbit and choose Dock to save a ship here.')+'</p>'+
    (rows||'')+'<footer>'+button('close','Back to pad')+button('options','Choose launch site','yellow')+'</footer>','orbitalDesk')
}
const orbIcon=w=>'<canvas width="120" height="120" data-body="'+w.art+'"></canvas>'
function boardShip(serial){
  if(f||launching)return
  const entry=save.fleet.find(a=>a.serial===serial)
  if(!entry)return
  f=rebuildShip(entry,save.epoch);useDiscoveries(f)
  $('pad').hidden=true;$('hud').hidden=false
  audio.mode('orbit');resetControls();hud()
  portPanel(finishStationCore()||'Ship ready. No launch fee.')
}
function freightPay(q){
  const pay=Math.floor(q.pay*(save.buildings.includes(2)?1.35:1))
  return '+'+pay+' cr · +'+Math.floor(pay/8)+' RP'+(frontier[q.to]?' · +4 colony units':'')
}
function freightMatch(i){
  const q=freights[i],from=bodies[q.from],heavy=q.mass>.15
  const loaded=save.fleet.find(a=>a.cargo===i)
  const ship=loaded||localFleet(save,q.from).find(a=>{
    const s=stats(a.parts,a.rig)
    return a.cargo<0&&!a.story&&(heavy?a.craft!==2&&s.plane&&(s.heavyFreight||s.kit===4):a.craft===2||s.plane||a.bay===2)
  })
  const needed=heavy?'Fit an Albatross, or a Skylark with cargo cradle.':'Fit a Skylark or Albatross, or deploy Peregrine at the dock.'
  const status=loaded?frameName(ship)+' has the cargo at '+bodies[ship.port].port+'.':
    ship?frameName(ship)+' is waiting at '+from.port+'.':'No carrier here. '+needed
  return {ship,loaded,status}
}
function freightBrief(i){
  if(f||!freights[i])return
  const q=freights[i],from=bodies[q.from],to=bodies[q.to]
  const {ship,loaded,status}=freightMatch(i)
  const pickup=loaded?'Loaded · '+q.name:
    (ship?'':'Dock at <b>'+from.port+'</b> first. ')+'Choose <b>Freight → Load '+q.name+'</b>.'
  modal('manifest',q.name,'<div class="port-id">'+orbIcon(to)+'<div><small>'+from.port+' → '+to.port+'</small><h3>'+Math.round(q.mass*1000)+' kg · '+to.name+'</h3><span>'+freightPay(q)+'</span></div></div>'+
    '<p>'+status+'</p><ol class="freight-steps"><li>'+pickup+'</li>'+
    '<li>Choose <b>Plan delivery</b>. Check fuel, then depart for '+to.name+'.</li>'+
    '<li>Dock at <b>'+to.port+'</b> to unload and collect payment automatically.</li></ol>'+
    '<footer>'+button('control','Back to freight','','data-id="5"')+
    (ship?button('haul',loaded?'Continue delivery':'Board '+frameName(ship),'yellow','data-id="'+ship.serial+'"'):button('options','Choose launch site','yellow'))+'</footer>','orbitalDesk','freights')
}
function cargoDesk(){
  if(f.freight)return '<div class="dispatch"><div><b>'+f.freight.name+' loaded</b><span>Dock at '+bodies[f.freight.to].port+' to collect '+freightPay(f.freight)+'.</span></div>'+button('planner','Plan delivery','yellow')+'</div>'
  if(f.story)return '<p>This ship is on a Courier mission. Use a free flight for deliveries.</p>'
  const items=freights.filter(q=>q.from===f.dock)
  if(!items.length)return '<p>No outbound cargo here. Neptune’s Cold Storage ships samples back to Mars.</p>'
  const reason=!f.spec.plane?(f.bay===2?'Deploy Peregrine from the Dock first.':'Fit a Skylark, Albatross or Peregrine on your next launch.'):'Heavy loads need an Albatross or a Skylark with cargo cradle.'
  return '<p>Load one shipment here, then choose Plan delivery. Dock at the destination for payment. A heavier ship needs more fuel.</p>'+items.map(q=>{
    const ready=freightAllowed(q.id)
    return '<div class="dispatch"><div><b>'+q.name+' → '+bodies[q.to].port+'</b><span>'+Math.round(q.mass*1000)+' kg · '+freightPay(q)+'</span>'+
      (ready?'':'<span>'+reason+'</span>')+'</div>'+(ready?button('cargo','Load '+q.name,'yellow','data-id="'+q.id+'"'):'')+'</div>'
  }).join('')
}
function fleetLab(){
  return '<p>'+freeResearch(save)+' RP available. Fly, survey or deliver freight to earn more. Research once, then fit each ship separately.</p>'+
    researchPlans.map((q,id)=>{
      const known=save.tech.includes(id),wing=id===3,installed=wing?f.wings:f.drive>=id+1
      const prerequisite=!wing&&id&&!save.tech.includes(id-1)?'Research '+researchPlans[id-1].name+' first':
        id===1&&!save.ports.includes(1)?'Visit the Moon first':id===2&&!save.ports.includes(4)?'Visit Jupiter first':''
      const price=known?q.fit:q.cost
      const stop=installed?'Installed':known&&wing&&!f.spec.plane?'Winged craft only':!known&&prerequisite?prerequisite:
        !known&&freeResearch(save)<q.rp?'Need '+(q.rp-freeResearch(save))+' RP':price>save.credits?'Need '+(price-save.credits)+' cr':''
      return '<div class="dispatch"><div><b>'+q.name+(q.fuel?' · '+q.fuel:'')+'</b><span>'+q.text+'</span><span>'+
        (known?'Licensed · '+q.fit+' cr per ship':q.rp+' RP · '+q.cost+' cr')+'</span></div>'+
        (stop?'<strong>'+stop+'</strong>':button(known?'fitTech':'research',known?(wing?'Fit tanks':'Fit drive'):'Research','yellow','data-id="'+id+'"'))+'</div>'
    }).join('')+fieldDesk()
}
function fundTech(id,fit){
  const q=researchPlans[id],wing=id===3
  if(!q||!atBerth()||save.tech.includes(id)!==fit)return
  if(fit){
    if((wing?f.wings||!f.spec.plane:f.drive>=id+1)||!spend(save,q.fit))return
    if(wing)fitWingTanks(f)
    else {f.drive=id+1;f.limit=spaceLimit(f)}
  }else{
    if(!wing&&id&&!save.tech.includes(id-1)||id===1&&!save.ports.includes(1)||id===2&&!save.ports.includes(4)||
      freeResearch(save)<q.rp||!spend(save,q.cost))return
    save.tech.push(id);save.committedRP+=q.rp
  }
  audio.play('buy')
  portPanel(q.name+(fit?' installed.':' researched. Fit it below.'),2)
}
const atBerth=()=>f?.phase==='space'&&f.dock!=null&&show==='port'
const plantCost=id=>id===0?14500:id<=2?6800:9000
const synthesisCost=id=>id===0?3800:1900
function portWorks(){
  const id=f.dock,plant=save.plants.includes(id),slots=dockLimit(save,id),supply=save.depots[id]||0
  const buy=(a,name,cost)=>button(a,name+' · '+cost+' cr','',save.credits>=cost?'':'disabled')
  const project=id===1?'Ice works':id===2?'Methane plant':id===4?'Cloud refinery':id===0?'Fuel terminal':'Cracking plant'
  const note=id===1?'The crater holds water ice. Split it to supply Red Mesa.':id===2?'Turn atmospheric carbon dioxide into propellant for the belt.':
    id===4?'The Courier relays charted a calm layer above the storm. Build a floating pad here.':'Produce propellant for this port without another launch.'
  return '<div class="dispatch"><div><b>'+project+'</b><span>'+note+'</span><span>Depot · '+dvText(supply)+' available to all ships here.</span></div>'+
    (plant?buy('synthesize','Make 3 km/s',synthesisCost(id)):buy('plant','Build',plantCost(id)))+'</div>'+
    (id===4&&!save.landed.includes(4)?'<div class="dispatch"><div><b>Gale launch platform</b><span>Launch from the clouds. Reach 440 km and 4.4 km/s. Bring a tuned rocket.</span></div>'+buy('platform','Build',8400)+'</div>':'')+
    '<div class="dispatch"><div><b>Dock extension</b><span>'+dockCount(save,id)+' / '+slots+' berths occupied</span></div>'+(slots<5?buy('expand','Add berth',expansionCost(save,id)):'Fully built')+'</div>'+
    '<div class="dispatch"><div><b>Convert to tanker</b><span>Retire this ship and transfer its remaining '+dvText(f.dv)+' to the depot.</span></div>'+
    (f.story||f.freight?'Mission active':f.dv?button('tanker','Retire ship'):'Empty tanks')+'</div>'
}
function construct(a){
  if(!atBerth())return
  const id=f.dock
  if(a==='platform'&&id===4&&!save.landed.includes(id)&&spend(save,8400))save.landed.push(id)
  else if(a==='expand'&&dockLimit(save,id)<5&&spend(save,expansionCost(save,id)))save.extensions[id]=(save.extensions[id]||0)+1
  else if(a==='plant'&&!save.plants.includes(id)&&spend(save,plantCost(id)))save.plants.push(id)
  else if(a==='synthesize'&&save.plants.includes(id)&&(save.depots[id]||0)<=997000&&spend(save,synthesisCost(id)))save.depots[id]=(save.depots[id]||0)+3000
  else return
  audio.play('buy');portPanel(a==='synthesize'?'3 km/s added to the depot.':'Construction complete.',3)
}
function retireTanker(confirm){
  if(!f||f.dock==null||f.story||f.freight||!f.dv)return
  if(!confirm&&atBerth())return modal('tanker','Retire '+frameName(f)+'?',
    '<p>This permanently removes the ship. Its '+dvText(f.dv)+' will be available to any ship at '+bodies[f.dock].port+'. Your equipment licenses stay with you.</p>'+
    '<footer>'+button('portBack','Cancel','yellow')+button('donate','Retire and deposit')+'</footer>','orbitalDesk','portBack')
  if(!confirm||show!=='tanker')return
  const id=f.dock
  if((save.depots[id]||0)+f.dv>1000000)return portPanel('Depot full.',3)
  save.depots[id]=(save.depots[id]||0)+f.dv
  save.tankerCount++;castOff(f);award(save);write()
  hangar();fleetPanel()
}
function portOverview(){
  const w=bodies[f.dock],fuel=serviceCost(false),repair=serviceCost(true)
  const land=w.land!=null&&(!f.dock||f.spec.plane)&&!f.freight&&!f.story
  const mission=f.story>1&&f.dock===f.story-1
  const shop=(cost,a,txt,full)=>button(a,cost?txt+' · '+cost+' cr':full,'',!cost||cost>save.credits?'disabled':'')
  const note=f.freight?f.freight.name+' loaded. Deliver to '+bodies[f.freight.to].port+'.':
    mission?route[f.story].goal:f.story?'Mission · Fly to '+bodies[f.story-1].port+'.':
    !save.ports.includes(1)&&f.dock===0?'First trip · Plan a transfer to the Moon. One launch has enough propellant.':
    !save.landed.includes(1)&&f.dock===1?'Establish a lunar base. Land a spaceplane or deploy a Cricket.':
    f.dock===1&&!save.plants.includes(1)?'The crater has water ice. Build Ice works here for the next expedition to Mars.':
    f.dock===4&&!save.landed.includes(4)?'The relays found calm air above the storm. Build the Gale platform here to launch closer to the outer planets.':w.desc
  return '<p>'+note+'</p><div class="command-grid">'+
    (mission?button('encounter',route[f.story].name+' · Begin','yellow'):'')+
    button('planner',f.freight?'Plan delivery':'Plan transfer',mission?'':'yellow')+
    (land?button('land',f.spec.plane&&f.dock!==1?'Fly runway approach':'Land on '+w.name):'')+
    (f.bay?button('deploy','Deploy '+craftTypes[f.bay].name):'')+
    shop(fuel,'refuel','Refuel','Local tank full')+shop(repair,'repair','Repair','Hull intact')+'</div>'+
    (land&&f.dock===1?'<p>For a 50 km lunar descent, take at least 70 fuel.</p>':'')+
    (f.dock===0?'<p class="fineprint">Government launch subsidy complete. Future Cape Sol launches cost 350 cr. A shortfall is covered.</p>':'')
}
function portPanel(message='',tab=0){
  if(f?.dock==null)return
  if(!moor(f))return
  const id=f.dock,w=bodies[id]
  const nav=['Dock','Freight','Research','Build',...(frontier[id]?['Colony']:[])].map((name,i)=>'<button data-action="portTab" data-id="'+i+'" aria-pressed="'+(tab===i)+'">'+name+'</button>').join('')
  modal('port',w.port+' <span class="ledgerCr">'+save.credits.toLocaleString('en-US')+' cr</span>',
    '<div class="port-id">'+orbIcon(w)+'<div><small>'+w.name+' · '+dockCount(save,id)+' / '+dockLimit(save,id)+' berths</small><h3>'+frameName(f)+'</h3><span>'+motorFor(f).fuel+' · '+tankName(f)+'</span></div>'+
    '<b>Δv '+dvText(f.dv)+'<br>Fuel '+Math.ceil(f.fuel)+' / '+Math.round(f.capacity)+'<br>Hull '+Math.ceil(f.hp)+' / '+f.spec.maxHp+'</b></div>'+
    '<nav>'+nav+'</nav>'+(message?'<p class="dispatchNote" role="status">'+message+'</p>':'')+
    (!canSave?'<p>Storage unavailable. Ships last for this session only.</p>':'')+
    [portOverview,cargoDesk,fleetLab,portWorks,colonyDesk][tab]()+
    (canSave&&tab===0?'<p class="fineprint">Saved here. Undocking or landing releases the berth. Dock again to save the next leg.</p>':'')+
    '<footer>'+button('park','Save & return to pad','yellow')+button('undock','Undock manually')+'</footer>','orbitalDesk','park')
}
function routeProblem(plan){
  if(plan.blocked)return plan.blocked+'. Open Research to fit it.'
  if(plan.to>=6&&plan.error>(f.wideWindow?.72:.36))return 'Outer transfer window closed. Advance to alignment below.'
  const short=plan.need-f.dv-(save.depots[f.dock]||0)
  if(short>0)return 'Short by '+dvText(short)+'. Launch another ship here and retire it under Build, or build a local fuel plant.'
  if(plan.fuel>f.fuel+f.kick)return 'Need '+plan.fuel+' local fuel. Refuel or upgrade the ship.'
  if(!berthOpen(save,plan.to))return 'No vacant berth. Resume a ship there to expand the dock or move it.'
  return ''
}
function planner(to){
  if(!f||f.dock==null)return
  const from=f.dock
  if(!bodies[to]||from===to)to=from===0?1:0
  f.target=to;moor(f)
  const plan=flightPlan(f,to),best=legQuote(f,to,f.epoch+plan.wait)
  const w=bodies[to],stop=routeProblem(plan),stock=save.depots[from]||0
  const routes=bodies.map((b,i)=>i===from?'':'<button data-action="destination" data-id="'+i+'" aria-pressed="'+(i===to)+'">'+b.name+'</button>').join('')
  const savings=plan.need-best.need
  const quote=plan.need>f.dv?' · '+dvText(plan.need-f.dv)+' from depot':''
  const time=plan.duration
  const supply=plan.need>f.dv+stock&&!plan.blocked&&save.landed.includes(from)&&berthOpen(save,from)
  modal('planner','Plan transfer',
    '<div class="destinations">'+routes+'</div><div class="port-id">'+orbIcon(w)+'<div><small>'+bodies[from].port+' → '+w.name+'</small><h3>'+w.port+'</h3>'+
    '<span>'+motorFor(f).fuel+' · '+Math.ceil(time)+' s at 1× · '+Math.ceil((time-12)/16+12)+' s at 16×</span></div></div>'+
    '<div class="destinations cadence">'+[false,true].map(fast=>'<button data-action="cadence" data-id="'+Number(fast)+'" aria-pressed="'+(!!f.express===fast)+'">'+(fast?'Express':'Standard')+' · '+flightPlan({...f,express:fast},to).fuel+' fuel</button>').join('')+'</div>'+
    '<div class="budget"><span>Ship Δv<b>'+dvText(f.dv)+'</b></span><span>Depot<b>'+dvText(stock)+'</b></span><span>Required<b>'+dvText(plan.need)+'</b></span></div>'+
    '<div class="dispatch"><div><b>'+(plan.error<.01?'Aligned':'Phase error '+Math.round(plan.error*180/Math.PI)+'°')+'</b>'+
    '<span>'+(savings>0?'Best window in '+Math.ceil(plan.wait/3600)+' map hours · save '+dvText(savings):'Efficient window open')+'</span></div>'+
    (savings>0||plan.error>.36?button('align','Advance to window'):'')+'</div>'+
    '<p class="'+(stop?'holdNotice':'dispatchNote')+'">'+(stop||'Ready · '+plan.fuel+' local fuel'+quote+'. Automatic braking on arrival.')+'</p>'+
    (supply?'<div class="dispatch"><div><b>Supply from '+bodies[from].name+'</b><span>Park this ship and prepare a free flight. Dock the new ship here, then choose Build → Retire ship.</span></div>'+button('supply','Prepare tanker')+'</div>':'')+
    (stop?'':'<p class="fineprint">Departure releases this berth. Dock on arrival to save again.</p>')+
    '<footer>'+button('portBack','Back to dock')+button('depart','Depart for '+w.name,'yellow',stop?'disabled':'')+'</footer>','orbitalDesk','portBack')
}
function alignRoute(){
  if(show!=='planner'||f?.dock==null)return
  const {wait}=legQuote(f,f.target)
  f.epoch+=wait;f.worlds=ephemeris(f.epoch);holdOrbit(f,f.dock)
  planner(f.target)
}
function depart(){
  if(show!=='planner'||f?.dock==null||f.dock===f.target)return
  const plan=flightPlan(f,f.target)
  if(routeProblem(plan))return planner(f.target)
  const take=Math.max(0,plan.need-f.dv)
  if(take){save.depots[f.dock]-=take;f.dv+=take}
  castOff(f);beginTransfer(f,plan)
  closePanel();audio.mode('orbit');audio.play('latch');hud()
}
function fleetCommand(a,i){
  switch(a){
    case 'study':fundStudy(i);break
    case 'settle':case 'extract':developSite(a==='extract',i);break
    case 'fleet':fleetPanel();break
    case 'haul':
      if(!f&&show==='manifest'){
        boardShip(i)
        if(atBerth())portPanel('',1)
      }
      break
    case 'board':boardShip(i);break
    case 'freights':chart(5);break
    case 'freightBrief':freightBrief(i);break
    case 'park':if(atBerth()){moor(f);hangar()}break
    case 'portTab':if(atBerth()&&([0,1,2,3].includes(i)||i===4&&frontier[f.dock]))portPanel('',i);break
    case 'portBack':if(f?.dock!=null)portPanel();break
    case 'research':case 'fitTech':fundTech(i,a==='fitTech');break
    case 'expand':case 'platform':case 'plant':case 'synthesize':construct(a);break
    case 'tanker':case 'donate':retireTanker(a==='donate');break
    case 'planner':if(atBerth())planner(f.freight?.to??(f.story?f.story-1:f.target));break
    case 'cadence':if(show==='planner'&&f?.dock!=null){f.express=!!i;planner(f.target)}break
    case 'destination':if(show==='planner')planner(i);break
    case 'align':alignRoute();break
    case 'supply':
      if(show==='planner'&&f?.dock!=null&&save.landed.includes(f.dock)&&berthOpen(save,f.dock)){
        save.origin=f.dock;save.mode='open';moor(f);hangar()
      }
      break
    case 'depart':depart();break
    case 'warp':if(!show)cycleWarp(f);break
    case 'skipOrbit':if(f?.cinema)endInsertion();break
    case 'addBerth':{
      if(show!=='capacity')return
      const id=portStatus(f).w.id
      if(dockLimit(save,id)<5&&spend(save,expansionCost(save,id))){
        save.extensions[id]=(save.extensions[id]||0)+1
        closePanel();berth()
      }
      break
    }
  }
}

// A port's stock is shared by the local fleet. Building and extraction are
// explicit transactions. No timers run in the background or across saves.
const frontier={
  1:['Ice bore','lunar ice',4,'Ice feeds the crew and supplies the launch rail.'],
  2:['Regolith mill','iron ore',5,'Smelt local iron for a cable up to Red Mesa.'],
  3:['Nickel mine','nickel',7,'Anchor the habitat to open a low-gravity mass driver.'],
  4:['Cloud skimmer','hydrogen',6,'Refine hydrogen from the cloud bands for Gale Station.']
}
const settlement=id=>save.colonies.find(c=>c.id===id)||{id,level:0,stock:0}
function addStock(id,count){
  if(!frontier[id])return
  const site=settlement(id)
  if(!save.colonies.includes(site))save.colonies.push(site)
  site.stock=Math.min(999,site.stock+count)
}
const extraction=id=>frontier[id][2]+(save.studies.includes(2)?3:0)
function settlementStep(id,level){
  return [
    [frontier[id][0],1600,0,'Run a shift for 320 cr to extract '+extraction(id)+' units.'],
    ['Habitat',2300,4,'House 12 settlers. Halves local refueling and repair costs.'+(id===3?' Opens the Ore Exchange launch rail.':'')],
    [id===2?'Space elevator':id===1?'Launch rail':id===3?'Ore sling':'Balloon lift',4600,8,'Cut departure Δv 20% and halve local launch fees.'],
    ['Orbital shipyard',6200,12,'Assemble new ships in port using your current Workshop design.'],
    ['Commission ship',1800,8,'Add a fully fueled '+catalog[10][save.parts[10]][0]+' with 3.35 km/s to Fleet. Requires a vacant berth.']
  ][level]
}
function colonyDesk(){
  const id=f.dock,site=settlement(id),[tool,resource,,note]=frontier[id]
  const [name,price,stock,benefit]=settlementStep(id,site.level)
  const block=site.level===4&&!berthOpen(save,id)?'Add a berth under Build first.':
    site.stock<stock?'Need '+(stock-site.stock)+' more units.':save.credits<price?'Need '+(price-save.credits)+' more credits.':''
  const done=Array.from({length:site.level},(_,i)=>settlementStep(id,i)[0])
  return '<div class="budget"><span>Stock<b>'+site.stock+' units</b></span><span>Settlers<b>'+(site.level>=2?12:0)+'</b></span><span>Built<b>'+site.level+' / 4</b></span></div>'+
    '<p>'+note+' Inbound freight brings 4 units. '+(done.length?'Online · '+done.join(' · '):'Build the '+tool.toLowerCase()+' to start extracting '+resource+'.')+'</p>'+
    (site.level?'<div class="dispatch"><div><b>'+tool+'</b><span>Extract '+extraction(id)+' units of '+resource+'.</span></div>'+
      button('extract','Run shift · 320 cr','',save.credits<320||site.stock>999-extraction(id)?'disabled':'')+'</div>':'')+
    '<div class="dispatch"><div><b>'+name+' · '+stock+' units</b><span>'+benefit+'</span>'+
    (block?'<span>'+block+'</span>':'')+'</div>'+button('settle',(site.level===4?'Assemble':'Build')+' · '+price+' cr','yellow','data-id="'+site.level+'" '+(block?'disabled':''))+'</div>'+
    '<p class="fineprint">Local industry · Extraction → Habitat → Lift → Shipyard. Orders use this port’s stock only.</p>'
}
function developSite(extract,step){
  if(!atBerth()||!frontier[f.dock])return
  const id=f.dock,site=settlement(id)
  if(extract){
    if(!site.level||site.stock+extraction(id)>999||!spend(save,320))return
    addStock(id,extraction(id))
    return portPanel('Recovered '+extraction(id)+' units of '+frontier[id][1]+'.',4)
  }
  if(step!==site.level)return
  const [name,price,units]=settlementStep(id,site.level)
  if(site.stock<units||step===4&&!berthOpen(save,id)||!spend(save,price))return
  if(!save.colonies.includes(site))save.colonies.push(site)
  site.stock-=units
  let message=name+' online.'
  if(step<4){
    site.level++
    if(id===3&&site.level===2&&!save.landed.includes(3))save.landed.push(3)
    useDiscoveries(f)
  }else{
    const v=cruiseFlight(save.parts,id,id===1?0:1,null,flightSeed())
    v.rig=rigCopy(save.rig);v.spec=stats(v.parts,v.rig)
    v.capacity=v.fuel=v.spec.tank;v.spare=v.spec.reserve;v.hp=v.spec.maxHp
    v.serial=save.nextHull++;v.dock=id;v.epoch=f.epoch;v.stage=v.spec.stages
    save.fleet.push(manifest(v))
    message=frameName(v)+' commissioned. Save & return to pad → Fleet to board.'
  }
  audio.play('buy');portPanel(message,4)
}

const fieldStudies=[
  ['Closed-cycle thrusters',750,3900,'Deliver a freight order or survey the Moon.','Spend 14% less maneuvering fuel across the fleet.',v=>v.cycles>0||v.scans.includes(1)],
  ['Skip guidance',520,2700,'Climb out of one low approach. Hold ↑ during entry.','Double atmospheric braking efficiency and reduce climb fuel 32% on Earth and Mars.',v=>v.skims.length>0],
  ['Optical sorting',900,5400,'Open a habitat or survey the asteroid belt.','Recover 3 more units from every extraction shift.',v=>v.colonies.some(c=>c.level>=2)||v.scans.includes(3)],
  ['Solar navigation',1300,8100,'Survey two worlds or reach three different colonies with extraction.','Expand the outer departure window from 21° to 41°.',v=>v.scans.length>=2||v.colonies.filter(c=>c.level).length>=3]
]
function fieldDesk(){
  return '<h3>Field research</h3><p>Gather flight data to unlock fleet-wide upgrades. No refit needed.</p>'+
    fieldStudies.map(([name,rp,price,task,effect,ready],id)=>{
      const done=save.studies.includes(id),data=ready(save)
      return '<div class="dispatch"><div><b>'+name+'</b><span>'+effect+'</span><span>'+
        (done?'Operational':(data?'Data ready':task)+' · '+rp+' RP · '+price+' cr')+'</span></div>'+
        (done?'':button('study','Research','yellow','data-id="'+id+'" '+(!data||price>save.credits||rp>freeResearch(save)?'disabled':'')))+'</div>'
    }).join('')
}
function useDiscoveries(v){
  v.recovery=save.studies.includes(0);v.aerobrake=save.studies.includes(1)
  v.wideWindow=save.studies.includes(3)
  v.lift=settlement(v.dock??v.origin).level>=3
}
function fundStudy(id){
  if(!atBerth()||!fieldStudies[id]||save.studies.includes(id))return
  const [name,rp,cost,,,ready]=fieldStudies[id]
  if(!ready(save)||rp>freeResearch(save)||!spend(save,cost))return
  save.committedRP+=rp;save.studies.push(id);useDiscoveries(f)
  audio.play('buy');portPanel(name+' active on the whole fleet.',2)
}
