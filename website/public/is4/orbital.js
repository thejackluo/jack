'use strict'
// Distinct from the local RCS fuel gauge. Store delta-v in integer m/s so
// combining two tankers and saving repeatedly cannot introduce rounding gain.
const padIds=[0,1,2,3,4]
const dvText=n=>(n/1000).toFixed(2)+' km/s'
const padNumber=m=>padIds.find(n=>bodies[n].art===m.origin)
function launchPrice(v,id=v.mode==='open'?v.origin:v.mode==='story'?padNumber(launchRoute(v.current)):0){
  const lift=v.colonies?.some(c=>c.id===id&&c.level>=3)
  return v.commercial?Math.min(Math.max(0,v.credits-100),[350,140,240,80,410][id]*(lift?.5:1)):0
}
const launchText=(v,id)=>v.commercial?'Launch · '+launchPrice(v,id)+' cr':'Launch'
const researchPlans=[
  {name:'Cryogenic feed',fuel:'Hydrolox',cost:5200,rp:600,fit:1150,eff:1.16,speed:1.20,
   text:'Insulated plumbing. A lighter burn for the inner planets.'},
  {name:'Ion drive',fuel:'Xenon',cost:10500,rp:1250,fit:2400,eff:1.52,speed:1.55,
   text:'Low thrust, long endurance. Opens Neptune and Uranus.'},
  {name:'Nuclear thermal',fuel:'Hydrogen',cost:17600,rp:2100,fit:4200,eff:1.82,speed:2.05,
   text:'A hot hydrogen core for fast outer transfers. Opens Pluto.'},
  {name:'Lifting body',cost:6400,rp:800,fit:1700,
   text:'Wing tanks add 25% local fuel. Trim tabs cut glide drag and widen the flare envelope.'}
]
const standardMotor={name:'Chemical',fuel:'Kerolox',eff:1,speed:1}
const motorFor=v=>researchPlans[v.drive-1]||standardMotor
const freeResearch=v=>Math.max(0,v.research-v.committedRP)
const dockLimit=(v,id)=>2+(v.extensions[id]||0)
const localFleet=(v,id)=>v.fleet.filter(a=>a.port===id)
const dockCount=(v,id)=>localFleet(v,id).length
const expansionCost=(v,id)=>2000*(1+(v.extensions[id]||0))
const berthOpen=(v,id)=>dockCount(v,id)<dockLimit(v,id)
const hasOrbit=v=>v.commercial||v.medals.includes(9)
const frameName=a=>(a.craft===2?'Peregrine':catalog[10][a.parts[10]][0])+' '+String(a.serial).padStart(2,'0')
const tankName=v=>v.kick>0?'II + III':'Upper stage'
const spaceLimit=v=>Math.round(v.spec.speed*1.65*motorFor(v).speed)
function rigCopy(rig){
  return {levels:[...rig.levels],chips:[...rig.chips],perks:[...rig.perks]}
}
function validShip(a){
  const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
  const amt=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max
  const ids=(arr,ref)=>Array.isArray(arr)&&arr.every(i=>int(i,999)&&ref[i]!=null)
  return a&&int(a.serial,1e9)&&a.serial>0&&int(a.port,bodies.length-1)&&int(a.target,bodies.length-1)&&
    int(a.story,7)&&int(a.bay,3)&&[0,2].includes(a.craft)&&int(a.drive,3)&&typeof a.wings==='boolean'&&
    int(a.dv,1000000)&&amt(a.kick,500)&&amt(a.fuel,1500)&&amt(a.spare,200)&&amt(a.hp,1000)&&amt(a.heat,100)&&
    amt(a.epoch,1e12)&&Number.isSafeInteger(a.seed)&&typeof a.vented==='boolean'&&
    (a.cargo===-1||int(a.cargo,freights.length-1))&&Array.isArray(a.parts)&&a.parts.length===catalog.length&&
    catalog.every((row,i)=>int(a.parts[i],row.length-1))&&
    a.rig?.levels?.length===upgrades.length&&Array.isArray(a.rig.levels)&&a.rig.levels.every(n=>int(n,5))&&
    ids(a.rig.chips,programs)&&new Set(a.rig.chips).size===a.rig.chips.length&&!chipConflict(a.parts,a.rig.chips)&&ids(a.rig.perks,precisionAwards)&&
    new Set(a.rig.perks).size===a.rig.perks.length
}
function fleetDefaults(){
  return {colonies:[],skims:[],studies:[],fleet:[],extensions:[],depots:[],plants:[],tech:[],committedRP:0,nextHull:1,commercial:false,
    wingLandings:0,arrivals:0,tankerCount:0,epoch:0}
}
function validFleet(v){
  const count=(n,max=1e9)=>Number.isSafeInteger(n)&&n>=0&&n<=max
  if(!['committedRP','nextHull','wingLandings','arrivals','tankerCount'].every(k=>count(v[k]))||
    !Number.isFinite(v.epoch)||v.epoch<0||v.epoch>1e12||typeof v.commercial!=='boolean')return false
  for(const [key,max] of [['extensions',3],['depots',1000000],['tech',3],['plants',bodies.length-1]]){
    const indexed=key==='extensions'||key==='depots',arr=v[key]
    if(!Array.isArray(arr)||arr.length>(indexed?bodies.length:max+1)||
       !arr.every(n=>indexed&&n==null||count(n,max))||!indexed&&new Set(arr).size!==arr.length)return false
  }
  for(const [key,max] of [['skims',2],['studies',3]]){
    const list=v[key]
    if(!Array.isArray(list)||list.length>max+1||!list.every(i=>count(i,max))||new Set(list).size!==list.length)return false
  }
  if(!Array.isArray(v.colonies)||v.colonies.length>4||
    !v.colonies.every(c=>c&&count(c.id,4)&&c.id>=1&&count(c.level,4)&&count(c.stock,999))||
    new Set(v.colonies.map(c=>c.id)).size!==v.colonies.length)return false
  return Array.isArray(v.fleet)&&v.fleet.length<=bodies.length*5&&v.fleet.every(validShip)&&
    new Set(v.fleet.map(a=>a.serial)).size===v.fleet.length&&bodies.every((_,i)=>dockCount(v,i)<=dockLimit(v,i))
}
// Persist only dock manifests. Never serialize a live simulation or trust
// imported physics, UI strings, timers, payouts or object references.
function manifest(v){
  return {serial:v.serial,parts:[...v.parts],rig:rigCopy(v.rig),port:v.dock,seed:v.seed,
    target:v.target,story:v.story||0,bay:v.bay||0,craft:v.craft||0,cargo:v.freight?.id??-1,
    drive:v.drive||0,wings:!!v.wings,kick:v.kick||0,dv:v.dv,fuel:v.fuel,spare:v.spare,
    hp:v.hp,heat:v.heat,epoch:v.epoch,vented:!!v.sortie.reserveSpent}
}
function rebuildShip(a,clock){
  const v=cruiseFlight(a.parts,a.port,a.target,null,a.seed)
  v.rig=rigCopy(a.rig)
  v.spec=stats(v.parts,v.rig)
  v.capacity=v.spec.tank
  v.stage=a.kick?2:v.spec.stages
  Object.assign(v,{serial:a.serial,dock:a.port,story:a.story,freight:freights[a.cargo]||null,
    drive:a.drive,kick:a.kick,dv:a.dv,epoch:Math.max(clock,a.epoch),heat:a.heat})
  v.worlds=ephemeris(v.epoch)
  if(a.bay)fitBay(v,a.bay)
  if(a.craft===2)configurePlane(v)
  if(a.wings)fitWingTanks(v)
  v.fuel=Math.min(a.fuel,v.capacity)
  v.spare=a.vented?0:Math.min(a.spare,v.spec.reserve)
  v.sortie.reserveSpent=a.vented
  v.hp=Math.min(a.hp,v.spec.maxHp)
  v.visits.add(a.port)
  v.limit=spaceLimit(v)
  holdOrbit(v,a.port)
  v.startX=v.x;v.startY=v.y
  return v
}
function fitWingTanks(v){
  if(v.wings||!v.spec.plane)return
  v.wings=true
  v.capacity=Math.round(v.capacity*1.25)
}
function setOrbitPoint(v,w,angle){
  const radius=w.b.r+parkingHeight(w),speed=Math.sqrt(w.b.mu/radius)
  const x=Math.sin(angle),y=-Math.cos(angle)
  v.x=w.x+radius*x;v.y=w.y+radius*y
  v.vx=w.vx-speed*y;v.vy=w.vy+speed*x
  v.tilt=angle+Math.PI/2
}
function holdOrbit(v,id,angle=0){
  v.holding=id;v.orbitAngle=angle;v.orbitTrim=0;v.omega=0;v.departure=0;v.warp=1
  v.fire=0;v.retro=false;v.trail=[];v.predicted=null;v.entry=null;v.drawRate=0;v.warn=''
  setOrbitPoint(v,v.worlds[id],angle)
}
function holdTick(v,key,dt){
  // Let the pilot aim without dropping off the parking orbit into gravity.
  const side=key.axis??(+!!key.right- +!!key.left)
  v.orbitTrim+=side*1.72*dt
  v.orbitAngle=(v.orbitAngle+.026*dt)%TAU
  // Slow the parking clock, keeping position and inertial velocity consistent.
  const w=v.worlds[v.holding]
  v.epoch+=dt*.026*Math.sqrt((w.b.r+parkingHeight(w))**3/w.b.mu);v.worlds=ephemeris(v.epoch)
  setOrbitPoint(v,v.worlds[v.holding],v.orbitAngle)
  v.tilt+=v.orbitTrim
  v.timer-=dt
}
// Estimate the ideal departure phase with the half-period of a transfer
// ellipse. The player can phase forward in port without running the clock.
const orbitRate=b=>b.orbit?Math.sqrt(bodies[5].mu/b.orbit**3):0
function alignment(from,to,epoch){
  const a=bodies[from===1?0:from],b=bodies[to===1?0:to]
  if(a===b||!a.orbit||!b.orbit)return {error:0,wait:0}
  const rate=orbitRate(b)-orbitRate(a)
  const half=Math.PI*Math.sqrt(((a.orbit+b.orbit)/2)**3/bodies[5].mu)
  const angle=b.angle-a.angle+rate*epoch-(Math.PI-orbitRate(b)*half)
  const offset=Math.atan2(Math.sin(angle),Math.cos(angle))
  const period=TAU/Math.abs(rate)
  return {error:Math.abs(offset),wait:((-offset/rate)%period+period)%period}
}
// A scaled arcade budget. Adjacent stopovers and lighter cargo lower the
// requirement. Manual captures and planned legs share this exact quote.
function legQuote(v,to,epoch=v.epoch,from=v.dock??v.origin){
  const {error,wait}=alignment(from,to,epoch)
  const engine=motorFor(v)
  const inner=from<=1&&to<=1
  const radius=[0,0,5400,6550,8400,5800,15600,10700,13000,19900]
  const base=inner?1200:Math.max(2200,Math.abs(radius[to]-radius[from]))
  const window=1+.48*(1-Math.cos(error))/2
  const need=Math.ceil(base*(1+(v.freight?.mass||0))*window*(v.lift?.8:1)/engine.eff/10)*10
  const gate=to===9?3:to===6||to===8?2:0
  const blocked=v.drive<gate?researchPlans[gate-1].name+' required':''
  return {need:from===to?0:need,blocked,wait,error,from,to}
}
function flightPlan(v,to){
  const q=legQuote(v,to)
  const speed=.86*v.limit*(v.express?1.55:1)
  let duration=dist(v.worlds[q.from],v.worlds[to])/speed+12
  for(let i=0;i<3;i++){
    const end=ephemeris(v.epoch+duration)[to]
    duration=dist(v.worlds[q.from],end)/speed+12
  }
  const fuel=Math.ceil(((v.express?38:14)+duration*.009)*v.spec.flow*(v.wings?.8:1)*(1+(v.freight?.mass||0)))
  return {...q,duration,fuel}
}
function beginTransfer(v,plan){
  const {from,to,duration,need,fuel}=plan
  const start=v.worlds[from],end=ephemeris(v.epoch+duration)[to]
  const a=Math.atan2(end.y-start.y,end.x-start.x)
  const offset=(w,sign)=>({x:w.x+sign*Math.cos(a)*(w.b.r+parkingHeight(w)),y:w.y+sign*Math.sin(a)*(w.b.r+parkingHeight(w))})
  const p=offset(start,1),q=offset(end,-1)
  // Plot a shallow arc, bowing away from the Sun on conjunction routes.
  const side=Math.sign(p.y*Math.cos(a)-p.x*Math.sin(a))||1
  const bend=side*dist(p,q)*.056
  v.plan={from,to,duration,p,q,bx:-Math.sin(a)*bend,by:Math.cos(a)*bend,elapsed:0,fuel}
  v.express=false;v.target=to;v.dv-=need;v.dock=null;v.holding=null;v.warp=1
  v.x=p.x;v.y=p.y;v.departure=0;v.trail=[];v.predicted=null;v.timer=0
}
function coursePoint(plan,t){
  const {duration,p,q,bx,by}=plan
  const burn=12,remain=duration-t
  const u=(t<burn?t*t/(2*burn):remain<burn?duration-burn-remain*remain/(2*burn):t-burn/2)/(duration-burn)
  const arch=4*u*(1-u)
  return {x:mix(p.x,q.x,u)+bx*arch,y:mix(p.y,q.y,u)+by*arch}
}
function transferTick(v,dt,signal){
  const leg=v.plan,step=Math.min(dt,leg.duration-leg.elapsed)
  v.epoch+=step;v.time+=step;v.total+=step;v.worlds=ephemeris(v.epoch)
  leg.elapsed+=step
  const p=coursePoint(leg,leg.elapsed)
  v.vx=(p.x-v.x)/step;v.vy=(p.y-v.y)/step
  v.km+=dist(p,v);v.x=p.x;v.y=p.y
  v.best=Math.max(v.best,Math.hypot(v.x-v.startX,v.y-v.startY))
  // Spend most of the quote in the two powered intervals.
  const overlap=(a,b)=>Math.max(0,Math.min(leg.elapsed,b)-Math.max(leg.elapsed-step,a))
  const powered=overlap(0,12)+overlap(leg.duration-12,leg.duration)
  const spent=leg.fuel*(.8*powered/24+.2*step/leg.duration)
  v.drawRate=spent/step
  const aux=Math.min(v.kick,spent)
  v.kick-=aux
  if(aux&&!v.kick){v.stage=v.spec.stages;signal('separate')}
  v.fuel=Math.max(0,v.fuel+aux-spent)
  v.tilt=Math.atan2(v.vx,-v.vy);v.fire=leg.elapsed<12?1:0
  v.retro=leg.duration-leg.elapsed<12
  if(v.retro)v.warp=1
  if(leg.elapsed>=leg.duration){
    v.plan=null;v.captured=leg.to
    const w=v.worlds[leg.to]
    holdOrbit(v,leg.to,Math.atan2(v.x-w.x,w.y-v.y))
    signal('arrival')
    tip(v,'Stable orbit · Dock at '+w.b.port,5)
  }
}
function cycleWarp(v){
  if(!v||v.phase!=='space'||v.entry||v.dock!=null||v.holding!=null||v.ended||v.retro)return
  if(!v.plan&&portStatus(v).d<3000)return tip(v,'Clear the port by 3,000 km for time warp.',2)
  v.warp=({1:2,2:4,4:8,8:16,16:1})[v.warp||1]||1
}

// Final approach uses ground range in metres and positive sink in m/s.
// Pitch trades speed for lift. The throttle can rescue an early flare.
function prepareStrip(v,carrier){
  v.strip=true;v.wings=!!carrier?.wings
  v.x=-5600;v.y=v.startHeight=750;v.pad=0
  v.vx=80;v.vy=10;v.tilt=0;v.wind=0;v.limit=98
  v.items=[];v.targets=[]
}
const flareLimit=v=>v.wings?7:5
function glideTick(v,key,dt){
  v.time+=dt;v.total+=dt;v.timer-=dt
  const side=key.axis??(+!!key.right- +!!key.left)
  const flare=key.up||key.boost
  const setting=flare?.18:key.down?-.16:0
  v.tilt+=(setting-v.tilt)*(1-Math.exp(-dt*2.7))
  const burn=v.fuel>0?Math.max(0,side):0
  v.fire=burn;v.fuel=Math.max(0,v.fuel-dt*burn*.47)
  v.wind=v.id===3?Math.sin(v.time*.32+v.seed%6)*3:0
  const drag=(v.wings?.16:.21)*(80-v.vx)
  v.vx=clamp(v.vx+dt*(drag+burn*6+Math.min(side,0)*7-v.tilt*13),37,127)
  const stall=clamp((62-v.vx)/10,0,1)
  const sink=10+(80-v.vx)*.10-v.tilt*45*(1-stall)+stall*13
  v.vy+=(sink-v.vy)*(1-Math.exp(-dt*1.65))
  v.x+=(v.vx+v.wind)*dt;v.y-=v.vy*dt
  const finish=(win,reason)=>{v.win=win;v.reason=reason;v.ended=true;return win?'win':'loss'}
  if(v.x>1450)return finish(false,'Runway overrun. Start the flare closer to the threshold.')
  if(v.y>0)return
  v.y=0
  if(v.x<0)return finish(false,'Short of the runway. Keep more speed or start the flare earlier.')
  if(v.vx<58||v.vx>98)return finish(false,'Unsafe airspeed. Touch down between 58 and 98 m/s.')
  if(v.vy>flareLimit(v))return finish(false,'Hard touchdown. Pull up just before the wheels meet the runway.')
  return finish(true,'Wheels down. Runway secure.')
}
