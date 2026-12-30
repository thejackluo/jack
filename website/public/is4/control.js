'use strict'
const kmText=n=>(n/1000).toFixed(2)+' km'
const needsBadge=i=>'Requires '+medals[i][0]
const storyReady=id=>!(id===2||id===3)||stats(save.parts).plane
function openShop(){
  shelf=departments.findIndex(group=>group.includes(slot))
  trial=save.parts[slot]
  audio.mode('shop');shop()
}
// Mark natural line breaks for the narrow, five-column workshop.
const tileNames=Object.fromEntries(['Mono-coque','Alu-minium','Cryo-genic','Turbo-pump','Air-brakes','Alba-tross','Her-cules','Alti-meter','Photo-meter','Radar-gram','Spectro-meter','Polari-meter','Spark-lers','Par-allax','Survey-or','Tung-sten','Mid-night'].map(name=>[name.replace('-',''),name.replace('-','&shy;')]))
// Category discovery is independent of the tier license. A previously purchased
// module keeps its rack open, including equipment imported from older careers.
const rackBadge={
  0:null,1:null,5:null,8:null,        // engine, tanks, fins and paint
  3:0,4:0,9:0,10:0,11:0,            // 5 km
  2:2,7:2,14:2,                      // 15 km
  12:3,                              // 32 km
  6:5,13:5                           // 95 km
}
function rackAvailable(v,j){
  return Object.hasOwn(rackBadge,j)&&(rackBadge[j]===null||v.medals.includes(rackBadge[j])||v.owned[j].some(i=>i>0))
}
function canInspect(v,j,i){
  return rackAvailable(v,j)&&!!catalog[j]?.[i]&&!lockReason(v,j,i)
}
function rackHint(){
  const next=grades.findIndex((g,k)=>!canInspect(save,slot,2*k)&&!canInspect(save,slot,2*k+1))
  if(next<0)return ''
  const q=licenses[next]
  const requirements=[]
  if(save.bestAlt<1000*q.peak)requirements.push('Reach '+q.peak+' km')
  if(save.research<q.data)requirements.push('Earn '+(q.data-save.research).toLocaleString('en-US')+' more RP')
  return '<div class="rack-hint">'+svg('lock')+'<b>Tier '+grades[next]+'</b><span>'+
    (requirements.join(' · ')||lockReason(save,slot,2*next))+'</span></div>'
}
const patchCost=160
function buyPatch(){
  if(show!=='workshop'||f||launching||save.repairKit||!spend(save,patchCost))return
  save.repairKit=true;award(save);write();audio.play('buy');homeInfo();shop()
}
function usePatch(){
  if(!f||f.ended||f.sim||f.disabled||show||!save.repairKit||f.dock!=null)return
  const fitted=f.nominal||f.spec
  const amount=Math.min(40,f.spec.maxHp-f.hp)
  if(amount<=0&&f.spec.thrust>=fitted.thrust&&f.spec.turn>=fitted.turn){
    tip(f,'Hull intact · Kit saved');return
  }
  f.hp+=amount;f.spec.turn=fitted.turn;f.spec.thrust=fitted.thrust
  f.fault=0;f.faultName='';f.nominal=null
  f.sortie.repaired=true;save.repairKit=false
  write();audio.play('fit');tip(f,'Repaired  +'+amount+' hull · Controls restored',2.4)
}
function shop(){
  if(!rackAvailable(save,slot)){
    slot=departments[shelf]?.slice(1).find(j=>rackAvailable(save,j))??0
    trial=save.parts[slot]
  }
  if(!canInspect(save,slot,trial))trial=save.parts[slot]
  shelf=departments.findIndex(group=>group.includes(slot))
  const item=catalog[slot][trial],own=save.owned[slot].includes(trial),active=save.parts[slot]===trial
  const poor=!own&&save.credits<item[1]
  const parts=[...save.parts];parts[slot]=trial
  const now=stats(parts,save.rig),was=stats(save.parts,save.rig)
  const conflict=chipConflict(parts,save.rig.chips)
  const detail=slot===7&&now.reserve?'One use per launch. Reserve adds up to '+now.reserve+' units. Excess is vented.':
    slot===3&&now.stages===3?'Fuel by stage · '+stageBurns(now).map(x=>Math.round(x)).join(' / ')+' units. Upgrade the middle tank in Tuning.':
    slot===9&&now.pods?item[2]+' Boost lasts '+Number(now.boostSeconds.toFixed(1))+' s.':item[2]
  const display=s=>[Math.round(1000*s.mass),Math.round((23.2+3.45*s.engine+s.auxPower)*s.thrust*100)/100,
    Math.round(stageBurns(s).reduce((a,b)=>a+b)/s.burn),Math.round(s.turn*100/s.mass),s.maxHp,
    Math.round(s.drag*100),Math.round(s.tank+s.reserve),spaceLimit({spec:s})]
  now.mass+=bayMass(save,parts);was.mass+=bayMass(save,save.parts)
  const scores=display(now),before=display(was)
  const groups=departments.map(group=>group.slice(1).filter(j=>rackAvailable(save,j)))
  const tabs='<nav>'+departments.map(([name],i)=>groups[i].length?
    '<button data-action="shopTab" data-id="'+i+'" class="'+(shelf===i?'on':'')+'">'+name+'</button>':'').join('')+(bayOpen(save)?'<button class="cargo-tab" data-action="payloads">Stage III</button>':'')+'</nav>'
  const row=groups[shelf]
  const sub=row.length>1?'<nav class="racktabs">'+row.map(j=>'<button data-action="slot" data-id="'+j+'" class="'+(j===slot?'on':'')+'">'+slots[j]+'</button>').join('')+'</nav>':''
  const tiles=catalog[slot].map(([n,price],i)=>{
    if(!canInspect(save,slot,i))return ''
    const equipped=save.parts[slot]===i,owned=save.owned[slot].includes(i)
    const status=equipped?'Fitted':owned?'Owned':price+' credits'
    return '<button class="tile '+(i===trial?'selected':'')+'" data-action="try" data-slot="'+slot+'" data-id="'+i+'" title="'+n+'" aria-label="'+n+' · '+status+'" aria-pressed="'+(i===trial)+'"><canvas width="120" height="120" data-slot="'+slot+'" data-part="'+i+'"></canvas><span>'+(tileNames[n]||n)+'</span><small>'+(owned?status:svg('coin')+price)+'</small></button>'
  })
  const tiers=grades.flatMap((g,i)=>{
    const pair=tiles[2*i]+tiles[2*i+1]
    return pair?['<div class="tier"><b>'+g+'</b>'+pair+'</div>']:[]
  })
  const cost=active?'Fitted':conflict?'Check computer':own?'Equip':poor?'Need '+(item[1]-save.credits)+' more':'Buy & equip'
  const options=save.medals.includes(0)?button('tune',svg('tools')+'Tuning','bay-link')+button('cpu',svg('mod-cpu')+'Flight computer','bay-link'):''
  const focus=document.activeElement?.dataset
  modal('workshop','Workshop <span class="money">'+svg('coin')+save.credits+' &nbsp; / &nbsp; '+save.research+' RP</span>',
    tabs+sub+'<div class="field-kit">'+button('buyKit',svg('tools')+(save.repairKit?'Kit packed':'Repair kit · '+patchCost+' cr'),'',
      save.repairKit||save.credits<patchCost?'disabled':'')+'<span>+40 hull · Restores controls · Single use</span></div><div class="shed"><div><div class="racks" data-ranks="'+tiers.length+'" style="--ranks:'+tiers.length+'">'+tiers.join('')+rackHint()+'</div><div class="inspect"><b>'+item[0]+' &nbsp; / &nbsp; '+grades[grade(trial)]+' &nbsp; · &nbsp; '+slots[slot]+'</b><p>'+(conflict||detail)+'</p></div></div>'+
    '<div class="assembly"><canvas id="ship" width="510" height="525"></canvas>'+
    '<div class="readings">'+['Mass kg','Lift kN','Rated s','Turn %','Hull','Drag %','Orbit fuel','Drive km/s'].map((n,i)=>'<span>'+n+' <b class="'+(before[i]===scores[i]?'':(scores[i]>before[i])!==[0,5].includes(i)?'good':'bad')+'">'+(scores[i]===before[i]?'':before[i]+'›')+scores[i]+'</b></span>').join('')+
    '</div></div></div><footer>'+button('close','To pad')+options+button('fit',cost,'yellow',active||conflict?'disabled':poor?'aria-disabled="true"':'')+'</footer>','wide garage outfitting'+(options?' expanded':''))
  if(['shopTab','slot','try'].includes(focus?.action))
    panel.querySelector('[data-action="'+focus.action+'"][data-id="'+focus.id+'"]')?.focus({preventScroll:true})
}
function prizeNote(id){
  const q=precisionAwards[id]
  if(!q)return ''
  return (save.rig.perks.includes(id)?'Earned':masteryGoal(q))+' · '+q.effect
}
function courseReward(id){
  if(!precisionAwards[id])return ''
  const q=precisionAwards[id],earned=save.rig.perks.includes(id)
  return '<div class="precision-pay">'+svg(earned?'tick':'medal')+'<span><b>'+q.name+' · '+q.effect+'</b><br>'+
    (earned?'Permanently fitted on this save.':masteryGoal(q)+' · Pass to unlock this permanent upgrade.')+'</span></div>'
}
function timeBrief(j){
  const best=save.courseBests[j.id]
  if(!best)return ''
  return '<div class="course-log"><span>Best <b>'+courseTime(best.finish)+'</b></span><span>Beat it by 1 s <b>+'+recordFee(j)+' cr</b></span></div>'
}
function timeReport(race){
  if(!race)return ''
  const {finish,prior}=race
  const gap=prior==null?null:finish-prior
  const text=gap==null?'First timed clear':gap===0?'Matched best':gap<0?'Record by '+courseTime(-gap):'Behind by '+courseTime(gap)
  return '<div class="course-log"><span>Clear <b>'+courseTime(finish)+'</b></span><span>'+text+'</span></div>'
}
function courseReport(row){
  const q=precisionAwards[row.perk]
  const points=row.quota?'<div class="course-log"><span>UFOs destroyed <b>'+row.kills+'</b></span><span>Target <b>'+row.quota+'</b></span></div>':row.routeLength?'<div class="course-log"><span>Gates <b>'+row.waypoints+' / '+row.routeLength+'</b></span><span>Gold centers <b>'+row.centers+'</b></span></div>':''
  const pulls=row.pulled?'<div class="magnet-log">'+svg('mod-magnet')+'Magnet rescued '+row.pulled+' pickup'+(row.pulled===1?'':'s')+'</div>':''
  const prize=q?'<div class="precision-pay">'+svg('medal')+'<span><b>Permanent upgrade · '+q.name+'</b><br>'+q.effect+' on every rocket</span></div>':''
  const pump=row.pumped?'<div class="magnet-log">Reserve fuel transferred · '+row.pumped.toFixed(1)+' units</div>':''
  const record=row.speedRecord?'<div class="magnet-log personal-best">'+svg('medal')+'New speed record · '+row.speed.toLocaleString('en-US')+' m/s</div>':''
  const supplies=row.fuelCollected?'<div class="magnet-log">'+svg('mod-fuel')+'Fuel collected · '+row.fuelCollected.toFixed(1)+' units from '+row.cells+' cell'+(row.cells===1?'':'s')+'</div>':''
  const tanker=row.hookups!=null?'<div class="course-log"><span>Hookups <b>'+row.hookups+'/4</b> · Gold <b>'+row.goldHooks+'</b></span><span>Fuel <b>+'+row.hoseFuel.toFixed(1)+'</b></span></div>':''
  return record+timeReport(row.race)+points+tanker+prize+pulls+supplies+pump
}
function testBrief(id){
  if(!jobAllowed(save,id))return
  const j=projects[id]
  const launchTest=id===12&&!triple(save.parts)?button('kick','Fit interstage','yellow'):button('test',save.commercial?launchText(save,0):'Launch test','yellow','data-id="'+id+'"')
  const hunt=patrols[id]
  modal('brief',j.name,'<div class="test-card">'+illustration(testArt(id),'brief-art')+'<div class="story"><div><small>Cape Sol / Test '+j.number+'</small><h3>'+jobFee(save,j)+' credits</h3></div></div></div><p>'+j.brief+'</p><div class="goal"><b>'+j.task+'</b><span>Reach '+j.h+' km</span></div>'+
    (hunt?'<div class="course-intro">Align inside the blue bar within '+(hunt.range/1000)+' km below a UFO. Hold to 100% lock for +'+hunt.pay+' credits. You can miss one.</div>':
    id===25?'<div class="course-intro"><span class="gate-sample" aria-hidden="true"><i></i></span><span>Cross all four gates. A green hookup on the gold stripe counts as gold.</span></div>':
    '<div class="course-intro"><span class="gate-sample" aria-hidden="true"><i></i></span><span>Cross all <b>'+(testRoutes[id].length-2)+' numbered gates</b> in order. Aim the middle of the rocket through the gold stripe for precision.</span></div>')+
    timeBrief(j)+courseReward(id)+'<footer>'+button('map','Missions')+launchTest+'</footer>','flight-brief')
}
// The recorder stores the flown assembly on each launch. The graph follows
// the last fifty ascents, with a second view for comparing sideways travel.
function recorder(list,side){
  if(!list.length)return ''
  const rows=list.slice().reverse()
  const values=rows.map(r=>Math.max(0,Number(side?r.distance:r.peak)||0))
  const peak=Math.max(1,...values)
  const scale=side?Math.ceil(peak/500)*500:(gateKm.find(n=>n*1000>=peak-50)||Math.ceil(peak/10000)*10)*1000
  const cells=values.map((h,i)=>{
    const pct=Math.min(100,h*100/scale)
    return '<i class="'+(rows[i].delta>0?'record':'')+'" style="height:'+pct.toFixed(2)+'%" title="Flight '+rows[i].n+' · '+kmText(h)+'"></i>'
  }).join('')
  const desc=(side?'Crossrange':'Altitude')+' · '+kmText(Math.max(...values))
  return '<div class="recorder"><div><b>'+desc+'</b><button data-action="metric" data-id="'+(side?0:1)+'">'+(side?'Show altitude':'Show crossrange')+'</button></div>'+
    '<div class="bars" role="img" aria-label="'+desc+' over '+rows.length+' flights">'+cells+'</div>'+
    '<div><span>Flight '+rows[0].n+'</span><span>Scale 0 to '+scale/1000+' km</span><span>Flight '+rows.at(-1).n+'</span></div></div>'
}
function logDetail(n){
  const i=save.history.findIndex(r=>r.n===n)
  if(i<0)return
  const r=save.history[i],prior=save.history[i+1]
  const compare=(v,unit)=>(v>0?'+':'')+v+' '+unit
  const diffs=prior&&r.parts&&prior.parts?r.parts.flatMap((id,k)=>prior.parts[k]===id?[]:[slots[k]+' · '+catalog[k][id][0]]):[]
  const title=projects[r.job]?.name||retiredTests[r.job]||({earth:'Cape Sol',moon:'Lunar base',mars:'Mars base',jupiter:'Gale platform'}[r.origin]||'Flight record')
  modal('detail','Launch '+r.n,
    '<h3>'+title+'</h3>'+reportBlock(r)+
    (prior?'<p>Since launch '+prior.n+' · '+compare((r.peak-prior.peak)/1000,'km altitude')+' · '+compare(r.distance-prior.distance,'m crossrange')+' · '+compare(r.speed-prior.speed,'m/s')+'</p>'+
      '<p>'+(diffs.length?diffs.join('<br>'):'Same equipment as the previous launch.')+'</p>':'')+
    '<div class="receipt"><span>'+r.stage+(r.stage===1?' stage':' stages')+'</span><b>'+svg('coin')+' +'+r.earned+'</b></div>'+
    '<footer>'+button('control','Flight records','yellow','data-id="4"')+'</footer>','result testresult','records')
}
// Four full-bleed plates, 12 paintings per plate. A single cell is shared
// by its selector, hover preview, brief and debrief.
const paintedSubjects=[0,1,7,9,10,14,16,17,18,19,3,20,13,12,11,23,24,24,25,30,31,27,4,29,15,7,41,43,42,44,17]
const testArt=id=>({22:48,23:49,24:50,25:51,26:50,27:50,28:49,29:8})[id]??id
function tankerPlate(){
  return '<path d="M0 128Q30 64 66 103Q85 79 120 126Q163 100 216 153L241 141V181H0Z" fill="#e1eee9" stroke="none" opacity=".6"/>'+
    '<g transform="translate(137 63) rotate(-8)"><path d="M-36 37Q-45 102 7 82Q27 75 4 57T-13 81Q-12 98 -32 95" stroke-width="9" stroke="#1b3142" fill="none"/>'+
    '<path d="M57 -12L84 -43H99L89 0L103 27H86L55 10Z" fill="#e15439"/>'+
    '<path d="M-56 14L-43 48H9L34 16Z" fill="#445f74"/><path d="M-50 30H-29V41H-45Z" fill="#93e3f9"/>'+
    '<path d="M-87 0Q-80 -43 -21 -39Q24 -42 86 0Q48 38 -27 33Q-81 32 -87 0Z" fill="#fff3cd"/>'+
    '<path d="M-86 0Q-47 10 85 0Q24 38 -27 33Q-81 32 -86 0Z" fill="#89a2ad"/>'+
    '<path d="M-59 -31Q-75 -1 -58 28L-41 31Q-55 1 -42 -37ZM31 -29Q10 -3 32 25L47 20Q27 -4 47 -22Z" fill="#d84f34"/>'+
    '<circle cx="-11" cy="-3" r="23" fill="#116154"/><path d="M-11 -18Q-32 8 -11 11Q10 10 -11 -18Z" fill="#acfa83" stroke="none"/>'+
    '<path d="M-61 -15Q-44 -33 -11 -32" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>'
}
function patrolArt(art){
  const dark=art===49
  const glow=dark?'#ff8b67':'#99fdec'
  const gate=(x,y,n)=>'<g transform="translate('+x+' '+y+')"><path d="M-39 -4H39V4H-39Z" fill="#6ef4fe"/><path d="M-16 -5H16V5H-16Z" fill="#ffc143"/><path d="M-46 -15H-36V15H-46ZM36 -15H46V15H36Z" fill="#ebf5f8"/><circle r="13" fill="#1e3349"/><text y="6" text-anchor="middle" fill="#fff3ba" stroke="none" font-family="Panel,sans-serif" font-size="17">'+n+'</text></g>'
  const ship=(x,y,k,a)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+')"><ellipse rx="47" ry="27" fill="#44576b"/><path d="M-33 -7Q-29 -68 6 -59Q34 -55 35 -7Z" fill="#357e90"/><path d="M-24 -29Q-15 -59 7 -51Q-15 -45 -17 -28Z" fill="#fff" stroke="none"/><ellipse cy="-6" rx="74" ry="19" fill="#aebdc3"/><path d="M-73 -6Q0 17 73 -6L70 4Q0 41 -70 4Z" fill="#4a5971"/><ellipse cy="-12" rx="39" ry="8" fill="#cfdce1"/>'+[-51,-27,0,27,51].map(v=>'<circle cx="'+v+'" cy="'+(15-.0035*v*v)+'" r="5" fill="'+glow+'"/>').join('')+'</g>'
  return '<svg class="patrol-art sky'+art+'" aria-hidden="true" viewBox="0 0 240 180" xmlns="http://www.w3.org/2000/svg"><g stroke="#192637" stroke-width="3" stroke-linejoin="round">'+
    (art===51?tankerPlate()+gate(79,142,1):art===50?'<path d="M129 188L72 134L171 85L85 36L129 -2" fill="none" stroke="#fff9cd" stroke-dasharray="8 5"/>'+gate(72,134,1)+gate(171,85,2)+gate(85,36,3):
    '<circle cx="158" cy="72" r="46" fill="#fee9ad" opacity=".82" stroke="none"/><path d="M28 202L110 103L36 202Z" fill="#ffef81" stroke="#ff7255"/>'+
    ship(190,49,.38,12)+ship(105,106,1.04,-10)+(dark?'<ellipse cx="104" cy="95" rx="92" ry="63" transform="rotate(-10 104 95)" fill="none" stroke="#f49773" stroke-dasharray="42 7"/>':''))+'</g></svg>'
}
function illustration(art,extra=''){
  if(art>=100){
    const {track,rank}=milestoneById.get(art-100)
    return '<span class="painting medal-art '+extra+'" aria-hidden="true">'+ribbon(track,rank)+'</span>'
  }
  const pos=(art%4*100/3).toFixed(4)+'% '+(Math.floor(art%12/4)*50)+'%'
  return '<span class="painting plate'+Math.floor(art/12)+' '+extra+'" aria-hidden="true" style="--cell:'+pos+'">'+(art>=48?patrolArt(art):'')+'</span>'
}
function requirement(i){
  return save.medals.includes(i)?'':medals[i][1]
}
// Keep catalog identifiers stable across sparse, progressively revealed grids.
// A completed entry remains in the log even after the player changes hardware.
function boardEntries(tab){
  if(tab===0)return testFlights.filter(j=>jobAllowed(save,j.id)||save.jobs.includes(j.id)).map(j=>({
    id:j.id,number:j.number,art:testArt(j.id),name:j.name,kind:'Test '+String(j.number).padStart(2,'0'),tag:j.h+' km',
    goal:(patrols[j.id]?'':(testRoutes[j.id].length-2)+' gates · ')+j.task+' · Reach '+j.h+' km',prize:prizeNote(j.id),note:(save.courseBests[j.id]?'Best '+courseTime(save.courseBests[j.id].finish)+' · ':'')+j.brief,pay:jobFee(save,j),need:requirement(j.badge),done:save.jobs.includes(j.id),action:'project'
  }))
  if(tab===1)return route.flatMap((m,i)=>eligible(save,i)||i<save.progress?[{
    id:i,art:22+i,name:m.name,kind:'Mission 0'+(i+1),tag:m.place,goal:m.goal,note:'Launch from '+m.from+'. '+(i>=2?'Climb to '+m.peak+' km and dock at '+m.place+'.':m.brief),
    pay:reward(i,i<save.progress)+m.gatePay,need:requirement(storyBadges[i])||(!storyReady(i)?'Fit a tier V spaceplane':''),
    done:i<save.progress,action:'route'
  }]:[])
  if(tab===2){
    // Display the collection and a single goal to pursue next.
    const next=medals.findIndex((_,i)=>!save.medals.includes(i))
    const project=save.medals.includes(0)?medals.findIndex((_,i)=>i>=25&&i<milestoneStart&&!save.medals.includes(i)):-1
    return medals.flatMap(([name,desc,,cash],i)=>i===next||i===project||save.medals.includes(i)?[{
      id:i,art:paintedSubjects[i]??100+i,name,kind:'Medal '+String(i+1).padStart(2,'0'),tag:'+'+cash,goal:desc,
      note:'Each achievement pays once.',pay:cash,done:save.medals.includes(i),action:'review'
    }]:[])
  }
  if(tab===3)return workshops.flatMap(([name,badge,cost,desc],i)=>save.medals.includes(badge)||save.buildings.includes(i)?[{
    id:i,art:41+i,name,kind:'Cape Sol',tag:save.buildings.includes(i)?'Built':cost+' cr',goal:desc,note:'Permanent facility',
    cost,done:save.buildings.includes(i),need:!save.buildings.includes(i)&&save.credits<cost?'Earn '+(cost-save.credits)+' more credits':'',action:'facility'
  }]:[])
  if(tab!==5)return []
  return freights.flatMap(({id,name,from,to,mass})=>{
    const done=save.shipments.includes(id)
    // Show instructions when the pickup port is known, even if the ship on
    // the pad cannot carry cargo. The right vehicle may already be docked.
    if(!done&&(requirement(9)||from!==0&&!save.ports.includes(from)))return []
    const {status,loaded}=freightMatch(id)
    return [{id,art:30+id,name,kind:'Freight '+String(id+1).padStart(2,'0'),tag:Math.round(mass*1000)+' kg',
      goal:bodies[from].port+' → '+bodies[to].port,note:status,loaded:!!loaded,
      done,action:'freightBrief'}]
  })
}
function previewEntry(entry,tab){
  const e=entry
  const badge=e.loaded?'On board':e.done?(tab===3?'Operational':tab===2?'Awarded':'Complete'):e.need?'Locked':tab===2?'Unclaimed':tab===5?'Pickup':'Available'
  const extra=tab===2?'One-time award':tab===3?'Construction':tab===1?'Mission + gates':'Test reward'
  const value=e.cost??e.pay
  const payout=tab===5?'<div class="freight-reward">'+freightPay(freights[e.id])+'</div>'+
    button('freightBrief',e.loaded?'Continue delivery':'Pickup instructions','yellow','data-id="'+e.id+'"'):
    '<div class="payout"><span>'+extra+'</span><strong>'+svg('coin')+value+'</strong></div>'
  return illustration(e.art,'dossier-art')+'<div class="dossier-copy">'+
    '<div class="callout"><span>'+e.kind+'</span><span class="'+(e.done?'success':e.need?'blocked':'ready')+'">'+badge+'</span></div>'+
    '<h3>'+e.name+'</h3><p class="objective">'+e.goal+'</p>'+
    (e.prize?'<div class="prize-tag">'+svg('medal')+e.prize+'</div>':'')+
    '<p class="mission-note">'+e.note+'</p>'+
    (e.need?'<div class="condition">'+svg('lock')+'<span>'+e.need+'</span></div>':'')+
    payout+'</div>'
}
const disciplines=[
  ['Flight control',0,1,10],['Switchbacks',24,26,27],['UFO patrol',22,23,28],
  ['Air services',5,8,25],['Propulsion',12,14,18],['Long range',21,29,19]
]
function missionBoard(tab,entries,selected){
  const cells=entries.map((e,i)=>{
    const act=e.need||e.action==='review'||tab===3&&e.done?'review':e.action
    const state=e.done?'Complete':e.need?'Locked. '+e.need:''
    return '<button class="assignment '+(e.need?'sealed ':'')+(e.done?'cleared ':'')+(i===selected?'watching':'')+'" data-index="'+i+'" data-action="'+act+'" data-id="'+e.id+'" aria-label="'+e.name+' · '+e.goal+(state?' · '+state:'')+'" aria-pressed="'+(i===selected)+'">'+
      illustration(e.art)+'<span class="stencil">'+String(e.number??e.id+1).padStart(2,'0')+'</span>'+
      (e.done||e.need?'<span class="seal">'+svg(e.done?'tick':'lock')+'</span>':'')+
      '<span class="tile-legend"><span>'+e.tag+'</span><strong>'+e.name+'</strong></span></button>'
  })
  const rows=tab===0?disciplines.map(([name,...ids])=>{
    const present=ids.map(id=>entries.findIndex(e=>e.id===id)).filter(i=>i>=0)
    if(!present.length)return ''
    return '<div class="test-line"><div class="test-group"><b>'+name+'</b><span>'+present.filter(i=>entries[i].done).length+' / '+present.length+'</span></div>'+
      present.map(i=>cells[i]).join('')+'</div>'
  }).join(''):cells.join('')
  const layout=entries.length===1?' solo':entries.length<=3?' shortlist':entries.length<=6?' compact':''
  return '<div class="assignment-board set'+tab+layout+'" data-total="'+entries.length+'"><div class="assignment-grid">'+rows+'</div><aside class="dossier" aria-live="polite" aria-atomic="true">'+previewEntry(entries[selected],tab)+'</aside></div>'
}
function bindBoard(tab,entries,current){
  const grid=panel.querySelector('.assignment-grid')
  if(!grid)return
  const preview=panel.querySelector('.dossier'),cells=grid.querySelectorAll('.assignment')
  const byIndex=i=>Array.from(cells).find(b=>+b.dataset.index===i)
  function highlight(node){
    const i=Number(node?.dataset.index)
    if(i===current||!entries[i])return
    const old=byIndex(current)
    old.classList.remove('watching');old.setAttribute('aria-pressed','false')
    node.classList.add('watching');node.setAttribute('aria-pressed','true')
    current=i
    preview.innerHTML=previewEntry(entries[i],tab)
  }
  grid.onpointerover=event=>{if(event.pointerType!=='touch')highlight(event.target.closest('.assignment'))}
  grid.onfocusin=grid.onclick=event=>highlight(event.target.closest('.assignment'))
  grid.onkeydown=event=>{
    if(tab===0){
      const here=byIndex(current),row=here.parentElement
      const next=event.key==='ArrowDown'?row.nextElementSibling:event.key==='ArrowUp'?row.previousElementSibling:null
      const arr=Array.from(row.querySelectorAll('.assignment')),idx=arr.indexOf(here)
      const other=next?.querySelectorAll('.assignment')
      const cell=other?other[Math.min(idx,other.length-1)]:arr[idx+({ArrowLeft:-1,ArrowRight:1}[event.key]??NaN)]
      if(cell){event.preventDefault();cell.focus()}
      return
    }
    const col=getComputedStyle(grid).gridTemplateColumns.split(' ').length
    const step={ArrowLeft:-1,ArrowRight:1,ArrowDown:col,ArrowUp:-col}[event.key]
    if(!step)return
    event.preventDefault()
    cells[current+step]?.focus()
  }
  if(current)grid.scrollTop=Math.max(0,byIndex(current).offsetTop-grid.clientHeight*.42)
}
function facilityBrief(i){
  const e=boardEntries(3).find(entry=>entry.id===i)
  if(!e||e.need||e.done)return
  modal('facility',e.name,illustration(e.art,'brief-art')+'<p>'+e.goal+'</p><div class="goal">Permanent facility <b>'+svg('coin')+e.cost+'</b></div><footer>'+button('control','Facilities','','data-id="3"')+button('build','Build','yellow','data-id="'+i+'"')+'</footer>','','facilities')
}
function firstQualification(){
  const peak=Math.max(0,save.bestAlt),height=gateKm[0]
  return '<div class="qualification">'+illustration(9,'first-ascent')+
    '<div class="dossier-copy"><div class="callout">'+svg('medal')+' Cape Sol qualification</div>'+
    '<h3>Reach '+height+' km</h3>'+
    '<p class="objective">Cross the first yellow line in free flight to open your first two flight tests.</p>'+
    '<div class="best-climb"><span>Best altitude</span><strong>'+kmText(peak)+'</strong></div>'+
    '<progress aria-label="Progress to first checkpoint" value="'+peak+'" max="'+height*1000+'"></progress>'+
    '<div class="payout"><span>'+medals[0][0]+' medal</span><strong>'+svg('coin')+' +'+medals[0][3]+'</strong></div></div></div>'
}
// The existing medal collection keeps its numbered artwork. New, related
// awards share enamel insignia with different ribbons for successive ranks.
const goalTracks=[altitudeTrack,...milestoneTracks.filter(track=>track!==altitudeTrack)]
function timeMark(seconds){
  const pair=n=>String(Math.floor(n)%60).padStart(2,'0')
  return seconds>=3600?Math.floor(seconds/3600)+':'+pair(seconds/60)+':'+pair(seconds):
    Math.floor(seconds/60)+':'+pair(seconds)
}
function goalValue(track,value){
  return track.unit==='time'?timeMark(value):value.toLocaleString('en-US',{maximumFractionDigits:2})
}
function ribbon(track,rank){
  const palette=['#d58448','#c3d6e0','#ffd46e','#99edec']
  const edge=palette[Math.min(rank-1,3)]
  const color={wing:'#256498',clock:'#126763',speed:'#a23429',cell:'#447148',cash:'#815b27',tools:'#485378',hours:'#634280',stack:'#416335'}[track.icon]
  const symbol={wing:'mod-wing',cell:'mod-fuel',cash:'coin',tools:'tools',stack:'mod-fuel'}[track.icon]
  const hands=track.icon==='hours'?'M40 43V31M40 43L50 49':'M40 43L46 32M40 43L33 40'
  const center=track.icon==='speed'?'<path d="M25 51A17 17 0 1 1 55 51" fill="none" stroke="#fff4d6" stroke-width="4"/><path d="M40 43L54 32" stroke="#ffb632" stroke-width="4"/><circle cx="40" cy="43" r="4" fill="#fff3ba"/>':
    symbol?'<use href="#'+symbol+'" transform="translate(23 26) scale(1.06)" stroke-width="2.4" fill="none"/>':
    '<circle cx="40" cy="43" r="16" stroke="#fff0bd" fill="#294158"/><path d="'+hands+'" stroke="white" fill="none" stroke-width="3"/><circle cx="40" cy="43" r="3" fill="#ffc650"/>'
  const n=Math.min(4,rank)
  const pips=Array.from({length:n},(_,i)=>'<circle cx="'+(40+(i-(n-1)/2)*8)+'" cy="16" r="2.2" fill="#fff5c3" stroke-width="1"/>').join('')
  return '<svg class="ribbon" viewBox="0 0 80 80" aria-hidden="true"><g stroke="#172138" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5">'+
    '<path d="M17 3H63L57 21L40 34L23 21Z" fill="'+color+'"/><path d="M25 5L29 20M55 5L51 20" stroke="#ffe8a4" stroke-width="5"/>'+
    '<path d="M33 20L40 10L47 20L59 16L61 29L74 35L67 45L73 56L60 60L56 73L44 69L35 77L26 69L13 70L13 57L3 50L10 40L7 29L21 27L23 16Z" fill="'+edge+'"/>'+
    '<circle cx="40" cy="43" r="28" fill="'+edge+'"/><path d="M15 42A25 25 0 0 1 54 22" fill="none" stroke="#fff3ca" stroke-width="2"/>'+
    '<circle cx="40" cy="43" r="22.5" fill="'+color+'"/>'+center+pips+'</g></svg>'
}
function medalTabs(collection){
  return '<div class="medal-switch"><button data-action="medals" aria-pressed="'+!collection+'">Milestones</button>'+
    '<button data-action="collection" aria-pressed="'+collection+'">Collection · '+save.medals.length+' / '+medals.length+'</button></div>'
}
function goalMeter(track,step,idx,detail=false){
  const {id,target}=step,rank=track.steps.indexOf(step)+1
  const [name,goal,,cash]=medals[id],done=save.medals.includes(id)
  const current=track.value(save)
  const units=track.unit==='time'?'':' '+track.unit
  const summary=['cash','tools','cell','hours'].includes(track.icon)?'Total':'Best'
  const progress=done?summary+' · '+goalValue(track,current)+units:goalValue(track,current)+' / '+goalValue(track,target)+units
  const ratio=done?1:Math.min(1,current/target)
  const cls='milestone'+(done?' won':'')
  return (detail?'<div class="'+cls+'">':'<button class="'+cls+'" data-action="milestone" data-id="'+idx+'" aria-label="'+track.name+' · '+name+' · '+progress+'">')+
    ribbon(track,rank)+'<span class="rank-copy"><span class="rank-label">'+(detail?name:track.name)+'<b>'+ (done?svg('tick')+' Earned':'+'+cash+' cr')+'</b></span>'+
    '<span class="rank-name">'+(detail?goal:name)+'</span>'+
    '<span class="rank-rail"><i style="width:'+(ratio*100).toFixed(2)+'%"></i></span>'+
    '<span class="rank-numbers">'+progress+'</span></span>'+(detail?'</div>':'</button>')
}
function goalList(){
  const cards=goalTracks.map((track,index)=>{
    const step=track.steps.find(s=>!save.medals.includes(s.id))||track.steps.at(-1)
    const ranks=track.steps.map((s,i)=>'<span class="rank-stamp '+(save.medals.includes(s.id)?'earned':step===s?'next':'')+'" title="'+medals[s.id][0]+'">'+
      ribbon(track,i+1)+'<b>'+goalValue(track,s.target)+'</b></span>').join('')
    const units=track.unit==='time'?'':' '+track.unit
    return '<button class="medal-row" data-action="milestone" data-id="'+index+'"><span><strong>'+track.name+'</strong><small>'+
      goalValue(track,track.value(save))+' / '+goalValue(track,step.target)+units+'</small></span><span class="rank-line">'+ranks+'</span></button>'
  }).join('')
  return '<div class="career-goals medal-lines">'+cards+'</div>'
}
function goalDetail(index){
  const track=goalTracks[index]
  if(!track||show!=='control')return
  const note=track.note||{
    wing:'Your highest flight from Cape Sol.',
    clock:'A single flight can include ascent, orbit and landing. Pauses and training do not count.',
    hours:'Time in flight across every launch on this save. The clock stops while paused or docked.',
    speed:'Your fastest ascent counts, including sideways velocity. Falling and training are excluded.',
    cash:'Parts, paint, tuning, construction, repairs and refueling count. Fitting owned equipment is free.',
    tools:'Each of the six tuning categories counts once when it reaches rank V.',
    cell:'Collect fuel cells across all flights. A cell counts once when it adds fuel to the active tank.',
    stack:'Collect cells in one flight, including any you find in orbit. Pumping a reserve adds no cells.'
  }[track.icon]
  const rows=track.steps.map(step=>goalMeter(track,step,index,true)).join('')
  modal('milestone',track.name,'<p>'+note+'</p><div class="career-goals ladder">'+rows+'</div><footer>'+button('medals','Back to medals','yellow')+'</footer>','goal-detail','medals')
}
function chart(tab=0,side=false){
  const types=['Tests','Story','Medals','Facilities','Records','Freight']
  const badges=['flag','manual','medal','tools','log','cargo']
  const boards=types.map((_,i)=>boardEntries(i))
  const visible=i=>i===0||!!boards[i]?.length||i===4&&save.history.length>0
  if(!visible(tab))tab=0
  const nav='<nav>'+types.map((name,i)=>visible(i)?'<button class="'+(i===tab?'on':'')+'" data-action="control" data-id="'+i+'" aria-pressed="'+(i===tab)+'">'+svg(badges[i])+name+'</button>':'').join('')+'</nav>'
  const heading='Mission control <span class="money">'+svg('coin')+save.credits+' &nbsp; / &nbsp; '+save.research+' RP</span>'
  const entries=boards[tab]
  const first=tab===0&&!entries.length
  const actions='<footer>'+(first?button('launch',svg('play')+'Launch','yellow'):button('open',svg('play')+'Free flight','yellow'))+button('atlas',svg('scope')+'Star chart')+'</footer>'
  if(first){
    modal('control',heading,nav+firstQualification()+actions,'wide garage logbook illustrated early')
    return
  }
  const milestones=tab===2&&(save.flights>0||save.medals.length>0)
  if(milestones&&!side){
    modal('control',heading,nav+medalTabs(false)+goalList()+actions,'wide garage logbook illustrated medal-board')
    return
  }
  if(tab===4){
    const info='Peak '+kmText(save.bestAlt)+' · '+save.topSpeed+' m/s · Range '+save.bestRange.toLocaleString('en-US')+' km'
    const rows=recorder(save.history,side)+(save.history.map(r=>'<button class="stop '+(r.delta>0?'current':'')+'" data-action="detail" data-id="'+r.n+'"><span><small>Launch '+r.n+' · '+r.sec+' s</small><b>'+kmText(r.peak)+' · '+r.speed+' m/s</b><span>+'+r.earned+' credits · +'+r.data+' research</span></span></button>').join('')||'<p>Your first flight report will appear here.</p>')
    modal('control',heading,nav+'<p class="ledger">'+info+'</p><div class="route">'+rows+'</div>'+actions,'wide garage logbook')
    return
  }
  let current=entries.findIndex(e=>e.loaded)
  if(current<0)current=entries.findIndex(e=>!e.need&&!e.done)
  if(current<0)current=Math.max(0,entries.findIndex(e=>!e.done))
  const count=entries.filter(e=>e.done).length
  const guide=['Cape Sol flight tests','The lost Courier','Achievements','Launch facilities','','Cargo routes'][tab]
  const strip=milestones?medalTabs(true):'<div class="roster"><b>'+guide+'</b><span>'+count+' / '+entries.length+'</span></div>'
  const instructions=tab===5?'<div class="freight-note">Earn credits and research by hauling cargo. Select a route to find a ship, load at the first port, then dock at the second.</div>':''
  modal('control',heading,nav+strip+instructions+missionBoard(tab,entries,current)+actions,'wide garage logbook illustrated'+(entries.length<=3?' early':''))
  bindBoard(tab,entries,current)
}
function build(id){
  const item=workshops[id]
  if(!item||!save.medals.includes(item[1])||save.buildings.includes(id)||!spend(save,item[2]))return
  audio.play('buy');save.buildings.push(id);award(save);write();homeInfo();chart(3)
}
function paySlip(row){
  if(row?.timePay==null)return ''
  const pay=[['Flight time',row.timePay],['Altitude',row.altitudePay],['Checkpoints',row.gatePay],
    ['Ace × '+row.aces,row.acePay],['Banked pickups',row.pickupPay],['Medals',row.medalPay],
    ['After ascent',row.transferPay],['First Light',row.storyPay],['Satellite',row.relayPay],['Flight skills',row.skillPay||0],['Test reward',row.bonus],['Time record',row.race?.extra],['Salvage',row.salvage]]
  return (row.launchFee?'<p>Launch fee paid at liftoff · '+row.launchFee+' cr</p>':'')+'<div class="payslip" aria-label="Flight earnings">'+pay.map(([name,total],i)=>
    i>5&&!total?'':'<span>'+name+'<b>+'+total+'</b></span>').join('')+'</div>'
}
function reportBlock(row){
  if(!row)return ''
  return '<div class="report">'+[['Peak',kmText(row.peak)],['Top speed',row.speed+' m/s'],['Crossrange',row.distance+' m'],['Duration',row.sec+' s'],['Fuel spent',row.fuel+' u'],['Contacts',row.hits],['Research','+'+row.data+' RP'],['Recovered','+'+row.salvage]].map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div>'+
    courseReport(row)+paySlip(row)+
    (row.released?'<div class="magnet-log">Stage III · '+craftTypes[row.released].name+(row.released===1?' linked to '+bodies[row.relayWorld].name+' · +120 RP':' deployed')+'</div>':'')+(row.rig?.chips.length?'<p>Computer · '+row.rig.chips.map(k=>programs[k][0]).join(' · ')+'</p>':'')+
    (row.gained?.length?'<p class="awarded">Awarded &nbsp; '+row.gained.join(' · ')+'</p>':'')+
    (row.unlockedJobs?'<p class="awarded">'+row.unlockedJobs+' new '+(row.unlockedJobs===1?'mission':'missions')+' available</p>':'')+
    (row.unlockedParts?'<p class="awarded">New equipment tier available</p>':'')+
    (row.failure?'<p>'+row.failure+'</p>':'')
}
function profileChart(f,row){
  const max=Math.max(1,row.peak),total=Math.max(f.time,.01)
  const y=h=>(80-69*h/max).toFixed(2)
  const samples=[...(f.trace||[[0,0]]),[f.time,Math.max(0,f.y)]]
  const line=samples.map(([t,h])=>(8+264*t/total).toFixed(2)+','+y(Math.min(max,h))).join(' ')
  const old=f.previousBest
  const mark=(height,color)=>'<path d="M7 '+y(height)+'H273" stroke="'+color+'" stroke-width="1.7" stroke-dasharray="6 4"/>'
  return '<svg class="profile-chart" viewBox="0 0 280 90" role="img" aria-label="Altitude over '+row.sec+' seconds. Peak '+kmText(row.peak)+'">'+
    '<path d="M8 11H272M8 34H272M8 57H272M8 80H272M74 8V82M140 8V82M206 8V82" stroke="#718fa0" stroke-opacity=".42" fill="none"/>'+
    '<polygon points="8,80 '+line+' 272,80" fill="#6ad0bb" fill-opacity=".16"/>'+
    f.m.gates.filter(g=>g<=max).map(g=>mark(g,'#efc646')).join('')+
    (old&&old<=max?mark(old,'#ff4a51'):'')+
    '<polyline points="'+line+'" stroke="#bcefb0" stroke-width="2.5" stroke-linejoin="round" fill="none"/>'+
    '<circle cx="272" cy="'+y(Math.min(max,Math.max(0,f.y)))+'" r="3.5" fill="#fff4c2"/></svg>'
}
function testReport(){
  $('hud').hidden=true
  audio.mode('base')
  const row=f.report,clear=f.win,record=row.delta>0
  if(clear&&!f.testPass)audio.play('win')
  else if(!clear&&f.job)audio.play('fail')
  else if(row.unlockedParts&&!row.gained.length)audio.play('newitem')
  else if(record&&!f.recordAt&&!row.gained.length)audio.play('record')
  const change=record?'New record  +'+kmText(row.delta):'Best  '+kmText(padBest(save,f.m.origin))
  const desc=clear?f.job.name+' passed. +'+row.bonus+' credits. '+(f.reason||''):(f.job?(f.testFail||'Test incomplete. '+f.job.task+' at '+f.job.h+' km.')+' ':'')+f.reason
  const gateKm=f.m.gates.map(h=>h/1000)
  const next=gateKm.find(n=>n*1000>row.peak)
  const gap=next?'Next checkpoint at '+next+' km (+'+gatePay(f.m,gateKm.indexOf(next)+1)+') · '+(next-row.peak/1000).toFixed(2)+' km to go':'Transfer altitude reached'
  const metrics=[['Top speed',row.speed+' m/s'],['Duration',row.sec+' s'],['Crossrange',row.distance+' m'],['Fuel spent',row.fuel+' u'],['Cash stacks',row.coinCount],['Fuel cans',row.cells],['Impacts',row.hits],['Checkpoints',f.gates+' / '+gateKm.length]]
  const prize=clear&&precisionAwards[f.job.id]
  const retryPrize=prize&&!save.rig.perks.includes(f.job.id)?
    '<div class="retry-prize"><span>'+masteryGoal(prize)+' · '+prize.effect+'</span>'+button('retest','Retry for upgrade')+'</div>':
    clear&&row.race?'<div class="retry-prize"><span>Beat '+courseTime(save.courseBests[f.job.id].finish)+' by 1 s for +'+recordFee(f.job)+' credits.</span>'+button('retest','Race again')+'</div>':''
  const medalsLine=row.gained.length?'<div class="recap-unlock">'+svg('medal')+'<b>'+row.gained.join(' · ')+'</b></div>':''
  const news=[row.unlockedJobs?row.unlockedJobs+' new mission'+(row.unlockedJobs>1?'s':''):'',row.unlockedParts?'New equipment tier':''].filter(Boolean).join(' · ')
  modal('result',clear?'Test passed':'Flight recap',
    '<div class="overview-row"><div><small>Launch '+String(row.n).padStart(2,'0')+' · Stage '+row.stage+'</small><h3>'+kmText(row.peak)+'</h3><strong>'+change+'</strong></div>'+profileChart(f,row)+'</div>'+
    '<p class="end-reason">'+desc+'</p><div class="report">'+metrics.map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div>'+
    courseReport(row)+retryPrize+paySlip(row)+medalsLine+(news?'<div class="recap-unlock">'+svg('flag')+news+'</div>':'')+
    '<div class="receipt"><span>Flight total · +'+row.data+' RP</span><b>'+svg('coin')+' +'+row.earned+'</b></div><p class="gap-to-next">'+gap+'</p>'+
    '<footer>'+button('hangar','To pad')+button('refit','Workshop')+button('chart','Missions')+button(clear?'launchAgain':'retry',clear?'Free flight':'Retry','yellow')+'</footer>','result testresult recap','hangar')
}
