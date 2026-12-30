// Run with node --test tests/*.mjs. No browser or packages required.
import test from 'node:test'
import {missionPilot} from '../tools/course-pilot.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const load = path => readFileSync(new URL('../../public/is4/'+path,import.meta.url),'utf-8')
const rules = new Function('document','innerWidth','innerHeight','devicePixelRatio','addEventListener',
  ['art','flight','career','voyage','orbital'].map(x=>load(x+'.js')).join('\n')+
  '\nreturn {localOrbit,holdOrbit,flightPlan,conditions,movingPay,recordFlight,climbRating,shearAt,entryLimit,tuningOffer,pickup,extendSky,mastered,loadCareer,logAscent,careerStart,waypointX,gatePay,flight,route,tick,stats,limits,closest,dist,catalog,gateKm,cruiseFlight,ephemeris,portStatus,beginLanding,releasePort,trajectory,collide,service,transferFuel,field,approachSpeed,seedSectors,projects,pickupTier,pickupAmount,destructFlight,assignTest,testFlights,testStatus}')(
  {querySelector:()=>({getContext:()=>({setTransform(){}})})},1366,768,1,()=>{})
const {route,tick,stats,limits,closest,dist,catalog,gateKm,ephemeris,portStatus,beginLanding,releasePort,trajectory,collide,service,transferFuel,field,approachSpeed,seedSectors,projects,pickupTier,pickupAmount,destructFlight,assignTest,testFlights,testStatus}=rules
// Keep physics regression courses replayable. Production rolls on every launch.
const flight=(id,parts,phase,check,seed=250805,rig)=>rules.flight(id,parts,phase,check,seed,rig)
const cruiseFlight=(parts,origin,target,climb)=>rules.cruiseFlight(parts,origin,target,climb,climb?.seed??250805)
const stock=Array(15).fill(0)
const advanced=[8,9,4,9,9,0,8,8,0,8,9,6,8,6]
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function pilot(f){
  const cmd={}
  if(f.phase==='rise'){
    const target=f.id===0?92:115
    const desired=clamp((target-f.x-.82*f.vx)*.0042,-.44,.44)
    const error=desired-(f.tilt+.19*f.omega)
    if(Math.abs(error)>.042)cmd[error>0?'right':'left']=true
    // Countersteer using the measured pitch and turn rate.
    if(f.vy>f.limit*.989)cmd.down=true
    cmd.boost=f.awaiting
  }else if(f.phase==='free'){
    const q=closest(f),dx=q.x-f.x,dy=q.y-f.y
    cmd.boost=q.dock&&dist(f,q)<104
    if(!cmd.boost){
      cmd.left=dx-f.vx*.33< -16;cmd.right=dx-f.vx*.33>16
      cmd.up=dy-f.vy*.33< -16;cmd.down=dy-f.vy*.33>16
    }
  }else{
    const moon=f.id===2,aim=f.y>1550&&!moon?-100:f.pad
    const error=aim-f.x-f.vx*1.04
    const goal=clamp(error*.006-f.wind*.004,-.45,.45)
    const heading=f.tilt+f.omega*.16
    cmd.right=heading<goal-.035;cmd.left=heading>goal+.035
    cmd.up=f.vy>Math.min(f.limit*.9,(moon?17:15)+f.y*(moon?.103:.09))
  }
  return cmd
}
function simulate(f,control=pilot,on=()=>{}){
  let key={}
  for(let n=0;n<120*600;n++){
    if(n%12===0)key=control(f)
    const result=tick(f,key,1/120,on)
    if(result)return result
  }
  throw Error('Mission timed out')
}
for(const [id,m] of route.entries())test(m.name+' completes its flight objectives with qualified hardware',()=>{
  let f=flight(id,advanced)
  f.items=f.items.filter(it=>it.k==='ring')
  let gates=[],stages=[]
  const result=simulate(f,pilot,n=>{if(n==='separate')stages.push(f.stage);if(n==='checkpoint')gates.push(f.m.gates[f.gates-1])})
  assert.deepEqual(gates,m.gates)
  assert.deepEqual(stages,Array.from({length:f.stage-1},(_,i)=>i+2))
  assert.ok(f.vx>=m.orbitSpeed)
  if(m.origin==='earth')assert.ok(f.time>=265&&f.time<305)
  else assert.ok(f.time>65&&f.time<245)
  assert.ok(f.banked>=m.gatePay)
  assert.equal(result,'space')
  if(id===0){assert.equal(f.win,true);return}
  const encounter=flight(id,advanced,id===2||id===3?'land':'free',{...f,reserve:f.fuel/f.capacity})
  assert.equal(encounter.hp,f.hp);assert.equal(encounter.total,f.total)
  assert.equal(simulate(encounter),'win',encounter.reason)
})
function coast(f,cmd,s){
  for(let i=0;i<120*s&&!f.ended;i++)tick(f,cmd,1/120)
}
test('pitch persists on release, with no reset key or two-key shortcut',()=>{
  const f=flight(0,stock)
  coast(f,{right:true},.41);coast(f,{},1)
  const angle=f.tilt
  assert.ok(angle>.24)
  coast(f,{},1)
  assert.ok(Math.abs(f.tilt-angle)<.003)
  coast(f,{level:true},1/120);coast(f,{},.7)
  coast(f,{left:true,right:true},1)
  assert.ok(Math.abs(f.tilt-angle)<.003)
  coast(f,{left:true},.41);coast(f,{},1)
  assert.ok(Math.abs(f.tilt)<.003)
})
test('glancing contact turns both ways and transfers momentum to a moving object',()=>{
  for(const d of [-1,1]){
    let f=flight(0,stock)
    f.y=25000;f.vy=3300
    const j={k:'rock',x:39*d,y:27560,r:33,vx:-15*d}
    const px=1.64*f.vx+1.75*j.vx,py=1.64*f.vy
    assert.ok(collide(f,j,j.x,128,()=>{}))
    assert.ok(Math.abs(1.64*f.vx+1.75*j.vx-px)<1e-6)
    assert.ok(Math.abs(1.64*f.vy+1.75*j.vy-py)<1e-6)
    assert.ok(f.omega*d<0&&j.vx*d>0)
    assert.ok(f.hp<100&&f.vy<3300)
  }
})
test('light balloons yield, rocks take more speed, centered hits apply no torque',()=>{
  const results=['balloon','rock'].map(k=>{
    const f=flight(0,stock);f.vy=4000
    const j={k,x:0,y:0,r:33}
    collide(f,j,0,140,()=>{})
    assert.equal(f.omega,0)
    assert.ok(j.vy>0)
    return f
  })
  assert.ok(results[0].hp>results[1].hp&&results[0].vy>results[1].vy)
})
test('stages can only be released early with a depleted tank',()=>{
  const f=flight(0,[0,0,0,1])
  f.y=27000; f.vy=388
  coast(f,{boost:true},.1);assert.equal(f.stage,1)
  coast(f,{},.1)
  f.fuel=2
  coast(f,{boost:true},.2);assert.equal(f.stage,2)
  assert.equal(f.fire,0)
  coast(f,{},1)
  assert.ok(f.fire>0)
})
test('coasting in orbit keeps moving and manual braking holds station',()=>{
  const f=flight(1,stock,'free')
  f.items=[];f.targets[0].x=-495
  coast(f,{},5)
  assert.ok(Math.hypot(f.vx,f.vy)>=84.9)
  coast(f,{boost:true},1.6)
  assert.ok(Math.hypot(f.vx,f.vy)<1)
  coast(f,{},1.1)
  assert.ok(Math.hypot(f.vx,f.vy)>82)
})
test('missed signal cannot unlock the next flight, cash already banked is safe',()=>{
  const f=flight(0,advanced)
  f.items=f.items.filter(j=>j.k!=='ring'&&j.k!=='rock'&&j.k!=='blimp'&&j.k!=='jet'&&j.k!=='scrap'&&j.k!=='sat')
  f.centerItems=f.centerItems.filter(j=>j.k!=='ring')
  assert.equal(simulate(f,()=>({})),'space')
  assert.equal(f.win,false)
  assert.equal(f.gates,12)
  assert.ok(f.banked>=60)
  const amount=f.banked
  tick(f,{},1/120)
  assert.equal(f.banked,amount)
  assert.equal(flight(0,stock).banked,0)
})
test('landing load, tilt, drift and pad misses are evaluated independently',()=>{
  for(const id of [2,3])for(const [vx,vy,degrees,dx,expected] of [
    [0,12,0,0,'win'],[0,39,0,0,'loss'],[32,12,0,0,'loss'],[0,12,37,0,'loss'],[0,12,0,-103,'loss']]){
    const f=flight(id,stock,'land')
    Object.assign(f,{vx,vy,x:f.pad+dx,y:.01,tilt:degrees*Math.PI/180})
    assert.equal(simulate(f,()=>({})),expected)
  }
  assert.ok(limits(flight(2,[0,0,1,0],'land')).y>limits(flight(2,stock,'land')).y)
})
test('a ballistic descent or a dry tank cannot survive either world',()=>{
  for(const id of [2,3]){
    for(const dry of [true,false]){
      const f=flight(id,stock,'land')
      if(dry)f.fuel=0
      assert.equal(simulate(f,dry?pilot:()=>({})),'loss')
    }
  }
})
test('overspeed raises heat, coasting cools and shielding slows heating',()=>{
  for(const phase of ['rise','land']){
    const a=flight(3,stock,phase),b=flight(3,[0,0,4,0],phase)
    for(const f of [a,b]){f.items=[];f.vy=phase==='rise'?630:f.limit*1.25;coast(f,{},.65)}
    assert.ok(a.heat>b.heat&&b.heat>0)
    const peak=a.heat
    a.vy=50;coast(a,{},.4)
    assert.ok(a.heat<peak)
  }
})
test('each core rocket stack has the right number of stages',()=>{
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)for(let l=0;l<=1;l++){
    const f=flight(0,[i,j,k,l?3:0])
    assert.equal(f.burns.length,l+2)
    assert.ok(Object.values(f.spec).every(v=>typeof v==='boolean'||Number.isFinite(v)))
  }
})

test('gate spacing expands throughout the climb with higher pay at altitude',()=>{
  const delta=gateKm.map((v,i)=>v-(gateKm[i-1]||0))
  assert.ok(delta.every((v,i)=>!i||v>delta[i-1]))
  assert.equal(gateKm.at(-1),400)
  const pay=gateKm.map((km,i)=>rules.gatePay(route[0],i+1))
  assert.deepEqual(pay,[14,20,28,40,56,78,110,156,218,308,434,614])
  for(const m of route)assert.equal(m.gatePay,1038*m.bounty)
})
test('all three free pads lead into the same system and require no story objective',()=>{
  for(const [origin,id] of [0,3,4].entries()){
    const climb=flight(id,advanced)
    climb.open=true;climb.items=[]
    assert.equal(simulate(climb,pilot),'space',climb.reason)
    assert.equal(climb.gates,gateKm.length)
    const v=cruiseFlight(advanced,origin,6,climb)
    assert.equal(v.hp,climb.hp)
    assert.equal(v.total,climb.total)
    assert.ok(Math.abs(v.fuel-v.capacity*(climb.stage===3?.7+.3*climb.fuel/climb.capacity:1))<1e-8)
    assert.equal(v.worlds.length,10)
    assert.equal(v.target,6)
    assert.equal(portStatus(v).w.id,origin)
  }
})
test('ballistic preview follows free coast and selecting a target applies no forces',()=>{
  const v=cruiseFlight(stock,0,1),b=cruiseFlight(stock,0,6)
  const prediction=trajectory(v,20,.1)
  const moonStart=v.worlds[1]
  coast(v,{},2);coast(b,{},2)
  assert.ok(dist(v,prediction.at(-1))<.5)
  assert.equal(dist(v,b),0)
  assert.ok(dist(moonStart,v.worlds[1])>10)
  assert.ok(v.km>90)
})
test('port access requires both distance and relative speed, with conservation across descent',()=>{
  const v=cruiseFlight(advanced)
  const home=v.worlds[0]
  assert.equal(portStatus(v).ready,false)
  v.vx=home.vx;v.vy=home.vy
  assert.ok(portStatus(v).ready)
  v.x+=600
  assert.equal(portStatus(v).ready,false)
  for(const id of [0,1,2]){
    const w=v.worlds[id]
    Object.assign(v,{x:w.x,y:w.y-w.b.r-175,vx:w.vx,vy:w.vy,spare:9,fuel:94,hp:79})
    assert.equal(portStatus(v).w.id,id)
    const l=beginLanding(v,w)
    assert.equal(l.fuel,94)
    assert.equal(l.hp,79)
    assert.equal(l.spare,9)
    assert.equal(simulate(l,pilot),'win',l.reason)
  }
})
test('vacuum engine, secondary tank, ram scoop and dry-tank drift affect actual fuel',()=>{
  const a=cruiseFlight(stock),b=cruiseFlight([0,0,0,0,0,0,4,7])
  coast(a,{up:true},.5);coast(b,{up:true},.5)
  assert.ok(b.fuel>a.fuel)
  b.fuel=60;transferFuel(b,()=>{})
  assert.equal(b.fuel,72);assert.equal(b.spare,0)
  transferFuel(b,()=>{});assert.equal(b.fuel,72)
  const c=cruiseFlight([0,0,0,0,0,0,0,6])
  c.x=1300;c.y=0;c.fuel=65
  coast(c,{},1)
  assert.ok(c.fuel>66&&c.heat>0)
  const empty=cruiseFlight(stock)
  Object.assign(empty,{x:18002,y:0,vx:15,vy:0,fuel:0,items:[]})
  seedSectors(empty);empty.items=[]
  coast(empty,{up:true},1)
  assert.ok(empty.x>18010&&!empty.ended)
  coast(empty,{},15)
  assert.ok(empty.ended&&!empty.win)
})
test('the simulation continues outside Neptune and never creates an invisible wall',()=>{
  const f=cruiseFlight(stock)
  Object.assign(f,{x:-654500,y:12000,vx:-220,vy:90})
  coast(f,{},1.9)
  assert.ok(f.x< -654700&&f.best>654500&&!f.ended)
  assert.ok(f.sectors.size>=9)
})
// A virtual pilot makes steering decisions every tenth of a second. It has no
// direct access to the ship's position setters, thrust or orbital trajectory.
function navigate(f,goal,maxTime=2500){
  const start=f.time
  let key={}
  let hits=0
  for(let n=0;n<maxTime*120;n++){
    const near=portStatus(f),w=f.worlds[goal]
    if(near.ready&&near.w.id===goal)return [true,hits,(f.time-start).toFixed(1),Math.round(f.fuel)]
    if(n%12===0){
      let x=w.x-f.x,y=w.y-f.y,d=Math.hypot(x,y)
      // Clear the departure body tangentially before turning toward the next port.
      if(near.w.id===5&&goal!==5&&near.d<1400){
        const nx=f.x-near.w.x,ny=f.y-near.w.y
        if(nx*x+ny*y<0&&Math.abs(nx*y-ny*x)<d*(near.w.b.r+380)){
          const turn=nx*y>ny*x?1:-1
          x=.54*nx-turn*ny;y=.54*ny+turn*nx;d=Math.hypot(x,y)+w.b.r+350
        }
      }
      const obstruction=f.items.some(j=>!j.used&&!j.loose&&['rock','scrap'].includes(j.k)&&
        (j.x-f.x)*x+(j.y-f.y)*y>0&&Math.abs((j.x-f.x)*y-(j.y-f.y)*x)<d*114&&dist(f,j)<360)
      const speed=Math.min(obstruction?82:near.d<2000&&[4,7,8].includes(near.w.id)?178:Math.min(426,f.limit*.84), Math.sqrt(2*125*Math.max(0,d-w.b.r-187)))
      const desiredX=w.vx+x/d*speed-f.vx,desiredY=w.vy+y/d*speed-f.vy
      const angle=Math.atan2(desiredX,-desiredY)-f.tilt-f.omega*.13, a=Math.atan2(Math.sin(angle),Math.cos(angle))
      const nearing=near.w.id===goal&&d-w.b.r<Math.max(260,near.speed**2/380+175)
      key={left:a<-.082&&Math.hypot(desiredX,desiredY)>21,right:a>.082&&Math.hypot(desiredX,desiredY)>21,up:Math.abs(a)<.29&&Math.hypot(desiredX,desiredY)>21,boost:nearing||Math.hypot(f.vx,f.vy)>(obstruction?93:f.limit*.96)}
    }
    const result=tick(f,key,1/120,e=>{if(e==='hit')hits++})
    if(result)return [false,goal,f.reason,hits,Math.round(f.fuel),Math.round(f.time-start)]
  }
  return [false,goal,'timed out']
}
test('a Moon transfer takes minutes and allows a return trip to Earth',()=>{
  const f=cruiseFlight(advanced)
  let last=0
  for(const goal of [1,0]){
    const [reached,hits,duration,left]=navigate(f,goal)
    console.log('Transfer to',goal, duration, 'seconds',hits,'contacts',left,'fuel')
    assert.ok(reached,'Could not reach '+goal+' '+f.reason)
    assert.equal(portStatus(f).w.id,goal)
    assert.ok(portStatus(f).ready)
    assert.ok(f.time-last>=180)
    last=f.time
    service(f);service(f,true)
    releasePort(f,f.worlds[goal])
    assert.equal(portStatus(f).ready,false)
  }
  assert.ok(f.best>58000&&f.km>116000)
})
test('all pairwise equipment choices retain physical values across 15 racks',()=>{
  assert.equal(catalog.length,15)
  for(const [j,row] of catalog.entries()){
    assert.equal(row.length,10)
    for(let k=j+1;k<catalog.length;k++)for(let a=0;a<10;a++)for(let b=0;b<10;b++){
      const parts=stock.slice();parts[j]=a;parts[k]=b
      const s=stats(parts)
      assert.ok([s.turn,s.mass,s.tank,s.thrust,s.flow,s.vac,s.maxHp,s.drag,s.burn].every(x=>Number.isFinite(x)&&x>0))
    }
  }
})

test('stock burns are limited even with clean piloting and upper-stage separation',()=>{
  let v=flight(0,stock)
  v.open=true;v.manual=true
  assert.equal(simulate(v,()=>({})),'loss')
  assert.ok(v.altitude>3000&&v.altitude<5000)
  assert.match(v.reason,/Staging missed/)
  v=flight(0,stock);v.open=true
  assert.equal(simulate(v,()=>({})),'loss')
  assert.ok(v.altitude>10000&&v.altitude<15000)
  assert.ok(v.time>55&&v.maxSpeed<400&&v.gates===1)
  assert.equal(v.stage,2)
})
test('continuous steering can fly inverted, recover, and leave the old range',()=>{
  const f=flight(0,stock);f.items=[]
  coast(f,{},10)
  const start=f.vy
  coast(f,{left:true},2.75)
  assert.ok(Math.abs(f.tilt)>2.94)
  assert.ok(f.vy<start)
  coast(f,{right:true},2.75)
  coast(f,{},1)
  assert.ok(Math.abs(f.tilt)<.04)
  const g=flight(0,stock);g.items=[]
  coast(g,{},8);coast(g,{left:true},.66);coast(g,{},5)
  assert.ok(g.x< -500&&g.vx< -50)
  coast(g,{right:true},.66)
  assert.ok(g.vx< -40)
  console.log('West maneuver',Math.round(g.x),'m, lateral speed',Math.round(g.vx),'m/s')
})
test('booster thrust requires hardware and never regenerates on release',()=>{
  const a=flight(0,stock),p=stock.slice()
  p[9]=2
  const b=flight(0,p)
  coast(a,{up:true},3);coast(b,{up:true},3)
  assert.ok(b.vy>a.vy*1.35)
  assert.equal(a.boost,0)
  const reserve=b.boost
  coast(b,{},1)
  assert.equal(b.boost,reserve)
  coast(b,{up:true},5)
  assert.equal(b.boost,0)
})
test('all deep space ports can be visited in a continuous trip with port service',()=>{
  const f=cruiseFlight(advanced)
  for(const id of [1,2,3,7,8,6,4,5,0]){
    const [arrived,b,c,d]=navigate(f,id,3800)
    assert.ok(arrived,'Failed to reach '+id+' / '+[b,c,d,f.fuel,f.hp,f.time,f.heat].join(', '))
    assert.equal(portStatus(f).w.id,id)
    service(f);service(f,true)
    releasePort(f,f.worlds[id])
  }
})


test('no wall in either direction at high crossrange in any flight mode',()=>{
  for(const sign of [-1,1]){
    for(const [id,mode] of [[0,'rise'],[1,'free'],[2,'land']]){
      const f=flight(id,stock,mode)
      f.x=sign*100000;f.vx=sign*190;f.items=[]
      f.y=mode==='land'?f.startHeight+120:mode==='free'?sign*50000:7600
      f.vy=mode==='land'?-47:sign*100
      const x=f.x,y=f.y
      coast(f,{},.21)
      assert.ok((f.x-x)*sign>25&&f.vx*sign>0,mode)
      if(mode==='free')assert.ok((f.y-y)*sign>10)
      if(mode==='land')assert.ok(f.y>y)
    }
  }
})
test('streamed flight lanes remove distant geometry and remember spent items',()=>{
  const f=flight(0,advanced)
  const target=f.items.find(item=>item.band===0&&item.k==='coin')
  f.x=target.x;f.y=target.y;tick(f,{},1/120)
  assert.ok(f.spent.has(target.tag))
  for(let n=-20;n<30;n++){
    f.x=n*1050;tick(f,{},1/120)
    assert.ok(f.lanes.size<=5&&f.items.length<=f.centerItems.length*5)
  }
  f.x=0;tick(f,{},1/120)
  assert.ok(f.items.some(item=>item.band===0))
  assert.ok(!f.items.find(item=>item.tag===target.tag))
})
test('crossrange changes the launch point and sideways velocity at orbital handoff',()=>{
  const a=flight(0,advanced),b=flight(0,advanced)
  Object.assign(a,{x:-40000,vx:-129,vy:1900})
  Object.assign(b,{x:40000,vx:129,vy:1900})
  const left=cruiseFlight(a.parts,0,1,a),right=cruiseFlight(b.parts,0,1,b)
  assert.ok(left.x<right.x-76&&left.vx<right.vx-55)
})
test('unpowered orbital surveys require an instrument, proximity and time on station',()=>{
  const part=advanced.slice()
  part[14]=6
  const f=cruiseFlight(part)
  f.target=1
  tick(f,{},1/120)
  const w=f.worlds[1]
  f.x=f.scan.x;f.y=f.scan.y;f.vx=w.vx;f.vy=w.vy
  const events=[]
  for(let n=0;n<600;n++)tick(f,{},1/120,k=>events.push(k))
  assert.equal(events.filter(x=>x==='survey').length,1)
  assert.ok(f.surveyed.has(1))
})


const coursePilot=f=>missionPilot(f,rules.waypointX)
const tier2=[2,3,0,3,0,2,0,2,0,2,3,2,0,0,0]
const tier3=[4,5,4,5,4,2,0,4,0,4,5,4,0,0,0]
test('fly the return course in both directions across multiple scenery boundaries',()=>{
  const signs=[]
  for(const seed of [13,250805]){
    const f=flight(0,seed===13?tier3:advanced,null,null,seed)
    assignTest(f,projects[21])
    signs.push(Math.sign(f.course[0].x))
    assert.ok(['win','space'].includes(simulate(f,coursePilot))&&f.testPass,f.testFail||f.reason)
    assert.ok(f.returned&&f.maxSide>=5000&&f.altitude>=55000)
    assert.equal(f.cleared,4)
  }
  assert.deepEqual(signs,[1,-1])
})

test('peak speed includes sideways movement like the flight dial',()=>{
  const f=flight(0,stock)
  coast(f,{},6)
  coast(f,{left:true},1.47)
  coast(f,{},4)
  assert.ok(f.maxSpeed>f.maxClimb+60)
  assert.ok(f.maxSpeed>=Math.hypot(f.vx,f.vy)-.01)
})

test('upper-atmosphere slipstreams conserve propellant for seven seconds',()=>{
  for(const height of [60000,100000]){
    const a=flight(0,advanced),b=flight(0,advanced)
    for(const f of [a,b]){
      f.y=height;f.vy=1200
      f.items=f===a?[]:[{x:0,y:height,r:24,k:'dash'}]
      coast(f,{},2)
    }
    const ratio=b.burnTime/a.burnTime
    if(height===60000){
      assert.ok(ratio>.9&&b.power<=0)
    }else{
      assert.ok(ratio>.47&&ratio<.53)
      assert.ok(b.power>4.99&&b.power<5.02)
      coast(b,{},5.1)
      assert.ok(b.power<0)
    }
  }
})

test('upper-atmosphere contracts remain reachable under the revised governor',()=>{
  for(const id of [14,18,19]){
    const f=flight(0,advanced)
    assignTest(f,projects[id])
    assert.ok(['win','space'].includes(simulate(f,coursePilot))&&f.win,f.job.name+' '+(f.testFail||f.reason))
    assert.equal(f.cleared,f.course.length)
    if(id===14)assert.ok(f.maxSpeed>=1200)
    if(id===18)assert.ok(f.testPass.burnTime<=210)
    if(id===19)assert.ok(f.stage===3&&f.fuel>=10&&f.time>=260)
  }
})

test('coast bleeds speed promptly and lateral travel responds symmetrically to taps',()=>{
  const f=flight(0,stock)
  Object.assign(f,{items:[],y:7200,vy:360})
  coast(f,{down:true},3)
  assert.ok(f.vy>215&&f.vy<255)
  assert.equal(f.burnTime,0)
  for(const sign of [-1,1]){
    const g=flight(0,stock);g.items=[]
    coast(g,{},8);coast(g,{[sign<0?'left':'right']:true},.65);coast(g,{},5)
    assert.ok(g.x*sign>860&&g.vx*sign>205)
  }
})
test('running out of fuel at altitude leaves a visible fall to the ground',()=>{
  for(const h of [9000,354000]){
    const f=flight(0,stock)
    Object.assign(f,{y:h,vy:48,fuel:0,stage:2,items:[],gates:gateKm.filter(k=>1000*k<=h).length})
    while(!f.falling&&f.time<15)tick(f,{},1/120)
    assert.equal(f.falling,true)
    assert.equal(f.ended,false)
    const peak=f.altitude,start=f.time
    coast(f,{},2)
    assert.ok(!f.ended&&f.y>0&&f.y<peak)
    assert.equal(simulate(f,()=>({})),'loss')
    assert.ok(h<10000?f.time-start>10&&f.time-start<21:f.time-start>42&&f.time-start<61)
    assert.ok(f.altitude>=h&&f.y===0&&f.vy<0)
    assert.match(f.reason,/Ground impact/)
  }
})
test('manual stage separation and reserve transfer can recover a falling rocket',()=>{
  for(const useSpare of [true,false]){
    const f=flight(0,stock)
    Object.assign(f,{y:3000,vy:-2,manual:true,stage:useSpare?2:1,spare:useSpare?4:0,fuel:0,items:[]})
    coast(f,{},.55)
    assert.equal(f.falling,true)
    coast(f,useSpare?{transfer:true}:{boost:true},.1)
    assert.equal(f.falling,false)
    coast(f,{},2.6)
    assert.ok(f.fire>0&&f.vy>0)
    assert.equal(f.stage,2)
  }
})
test('a destroyed hull or overheated rocket cannot relight or end the ascent in midair',()=>{
  for(const mode of ['thermal','hull']){
    const f=flight(0,stock)
    Object.assign(f,{y:9000,vy:mode==='thermal'?640:10,heat:mode==='thermal'?99.99:0,hp:mode==='hull'?0:63,items:[]})
    tick(f,{},1/120)
    assert.ok(f.disabled&&!f.ended&&!f.fire)
    const fuel=f.fuel
    assert.equal(simulate(f,()=>({up:true,boost:true,transfer:true})),'loss')
    assert.equal(f.fuel,fuel)
    assert.equal(f.y,0)
    assert.match(f.reason,/Ground impact/)
  }
})
test('self-destruct preserves flight data and cannot settle twice',()=>{
  for(const f of [flight(0,stock),flight(2,stock,'land'),flight(1,stock,'free'),cruiseFlight(advanced)]){
    Object.assign(f,{altitude:12345,banked:39,fire:1})
    assert.equal(destructFlight(f),'loss')
    assert.ok(f.ended&&f.selfDestruct&&!f.win&&!f.fire)
    assert.equal(f.banked,39)
    assert.equal(f.altitude,12345)
    assert.equal(destructFlight(f),undefined)
    assert.equal(tick(f,{},1/120),undefined)
  }
})
test('every supply tier grants distinct money and fuel at its checkpoint',()=>{
  for(const [tier,h] of [1100,15000,58000,145000].entries()){
    const f=flight(0,advanced)
    const cash=[6,18,65,192][tier],fuel=[2,4,6,8][tier]
    assert.equal(pickupTier(h),tier)
    if(tier)assert.equal(pickupTier(h-1),tier-1)
    assert.equal(pickupAmount('gas',h),fuel)
    assert.equal(pickupAmount('coin',h),cash)
    // Let the pickup overlap the nose while still below the stripe.
    Object.assign(f,{y:h-1,vy:30,fuel:10,gates:gateKm.filter(k=>1000*k<h).length,extraFuel:tier?0:3})
    f.items=['gas','coin'].map(k=>({x:0,y:h,r:25,k}))
    tick(f,{down:true},1/120)
    assert.equal(f.fuel,10+fuel)
    assert.equal(f.loot,cash)
    assert.equal(f.cans,1)
    assert.equal(f.coins,1)
    const extra=f.fuel
    for(const delta of [15,-10,5]){f.y=h+delta;tick(f,{down:true},1/120)}
    assert.equal(f.fuel,extra)
    assert.equal(f.cans,1)
    assert.equal(f.coins,1)
  }
})
test('aircraft radii increase 30 percent and satellites grow by 50 percent on every lane',()=>{
  const items=[250805,42,15,28].flatMap(seed=>flight(0,stock,null,null,seed).items)
  for(const [k,r] of Object.entries({balloon:33,blimp:48,jet:48,heli:48,rock:33,sat:48})){
    const objects=items.filter(t=>t.k===k)
    assert.ok(objects.length>=5)
    assert.ok(objects.every(o=>k==='rock'?[33,34].includes(o.r):o.r===r*(k==='sat'?1.5:1.3)),k)
  }
})

test('upper and final stages pass through zero at a consistent rate after cutoff',()=>{
  for(const parts of [stock,[0,0,0,3]])for(const stage of parts[3]?[2,3]:[2]){
    const f=flight(0,parts)
    Object.assign(f,{y:10000,vy:360,fuel:0,manual:true,stage,items:[],gates:1})
    const t=[]
    for(let i=0;i<120*8&&t.length<3;i++){
      const before=f.y
      tick(f,{},1/120)
      assert.ok(Math.abs((f.y-before)*120-f.vy)<1e-6,'vertical speed follows distance')
      if(f.vy<=[100,0,-100][t.length])t.push(f.time)
    }
    assert.equal(t.length,3)
    assert.ok(t[1]<5.5)
    assert.ok(Math.abs((t[2]-t[1])-(t[1]-t[0]))<.06)
  }
})
test('new launches reroll supplies, obstacles and orbit while a single flight retains its sectors',()=>{
  const launches=Array.from({length:12},()=>rules.flight(0,stock))
  const signature=xs=>JSON.stringify(xs.map(j=>[j.k,j.x,j.y]))
  for(const group of [['coin'],['gas'],['ring'],['jet','heli','blimp','balloon'],['rock','sat','scrap']]){
    const records=launches.map(f=>signature(f.items.filter(j=>group.includes(j.k))))
    assert.equal(new Set(records).size,launches.length)
  }
  for(const f of launches){
    const first=f.centerItems.filter(j=>j.y<5200)
    assert.ok(first.some(j=>j.k==='ring'))
    assert.ok(first.every(j=>!['heli','jet','blimp','balloon'].includes(j.k)||Math.abs(j.x)-j.dx-j.r>45))
    const loaded=rules.flight(0,stock,null,null,f.seed)
    assert.equal(signature(loaded.items),signature(f.items))
  }
  const [a,b]=launches.map(f=>rules.cruiseFlight(f.parts,0,1,f))
  assert.equal(a.seed,launches[0].seed)
  assert.notEqual(signature(a.items),signature(b.items))
  // Some random departure sectors have no fuel. Use a known mixed
  // sector for eviction, keeping the launch diversity checks above random.
  const trip=cruiseFlight(stock)
  const taken=trip.items.find(j=>j.k==='gas'),other=trip.items.find(j=>j.k==='coin')
  assert.ok(taken&&other)
  trip.usedPacks.add(taken.tag)
  trip.x+=20000;seedSectors(trip);trip.x-=20000;seedSectors(trip)
  assert.ok(!trip.items.some(j=>j.tag===taken.tag))
  assert.equal(trip.items.find(j=>j.tag===other.tag).x,other.x)
  const land=beginLanding(a,a.worlds[1]),again=beginLanding(b,b.worlds[1])
  assert.equal(land.seed,a.seed)
  assert.notEqual(signature(land.items),signature(again.items))
})
test('the six original tuning tracks affect flight and the modules travel through orbit and landing',()=>{
  const parts=stock.slice()
  parts[9]=2;parts[11]=6
  const bare=flight(0,parts)
  const rig={levels:[2,2,2,2,2,2],chips:[0,1,2]}
  const f=flight(0,parts,null,null,250805,rig)
  assert.equal(f.hp,bare.hp+28)
  assert.equal(f.boostMax,bare.boostMax+4)
  assert.ok(f.capacity>bare.capacity)
  assert.ok(f.spec.mass<bare.spec.mass)
  assert.ok(stats(parts,{...rig,chips:[]}).drag<bare.spec.drag)
  assert.equal(f.spec.collect,bare.spec.collect+48+80)
  assert.ok(f.spec.burn<bare.spec.burn&&f.spec.thrust<bare.spec.thrust)
  assert.ok(f.spec.turn>bare.spec.turn)
  for(const ship of [bare,f]){
    ship.y=2400
    ship.items=[{k:'coin',x:115,y:2400,r:23}]
    tick(ship,{},1/120)
  }
  assert.equal(bare.coins,0)
  assert.equal(f.coins,1)
  const trip=cruiseFlight(f.parts,0,1,f)
  const landing=beginLanding(trip,trip.worlds[1])
  for(const ship of [trip,landing]){
    assert.equal(ship.spec.maxHp,f.spec.maxHp)
    assert.equal(ship.spec.collect,f.spec.collect)
    assert.equal(ship.spec.mass,f.spec.mass)
    assert.equal(ship.spec.turn,f.spec.turn)
  }
  const power=stats(parts,{...rig,chips:[5]})
  assert.ok(power.boostSeconds<f.spec.boostSeconds&&power.boostPower>f.spec.boostPower)
})

test('eighteen flight tests retain stable IDs with distinct objectives and live guidance',()=>{
  assert.equal(testFlights.length,18)
  assert.equal(new Set(testFlights.map(j=>j.id)).size,18)
  for(const [index,job] of testFlights.entries()){
    const f=flight(0,advanced)
    assignTest(f,job)
    assert.equal(job.number,index+1)
    assert.equal(typeof testStatus(f),'string')
    assert.ok(testStatus(f).length>2)
    assert.equal(f.job.id,job.id)
    assert.equal(projects[job.id],job)
  }
})
test('coast must be continuous and entirely in the instrument band',()=>{
  const f=flight(0,stock)
  assignTest(f,projects[1])
  Object.assign(f,{y:1050,vy:270,items:[],cleared:f.course.length})
  coast(f,{down:true},1.7)
  coast(f,{},.2)
  coast(f,{down:true},1.6)
  assert.ok(!f.quietScan)
  coast(f,{down:true},1.5)
  assert.equal(f.quietScan,true)
  f.y=5001;tick(f,{},1/120)
  assert.ok(f.testPass&&!f.ended)
})
test('the mail drop requires horizontal alignment and a half-second coast in the release zone',()=>{
  for(const offset of [0,190]){
    const f=flight(0,stock)
    assignTest(f,projects[5])
    Object.assign(f,{y:8270,x:f.dropX+offset,vy:302,items:[],cleared:f.course.length})
    coast(f,{},.55)
    assert.equal(f.delivery,undefined)
    coast(f,{down:true},.6)
    assert.equal(!!f.delivery,offset===0)
    f.y=11100;tick(f,{},1/120)
    assert.equal(!!f.testPass,offset===0)
    assert.equal(!!f.testFail,offset!==0)
    assert.ok(!f.ended)
  }
})
test('two radios, the wind corridor and manual staging each depend on actual flying',()=>{
  const rescue=flight(0,stock);assignTest(rescue,projects[8])
  rescue.items=[]
  for(const q of rescue.course){
    rescue.y=q.y;rescue.x=rules.waypointX(q,rescue.time+1/120)
    tick(rescue,{},1/120)
  }
  rescue.y=21100;tick(rescue,{},1/120)
  assert.ok(rescue.testPass&&rescue.radios===2&&rescue.centers===4)
  const wind=flight(0,advanced)
  assignTest(wind,projects[10])
  wind.x=451;tick(wind,{},1/120)
  wind.x=0;wind.y=36000;tick(wind,{},1/120)
  assert.ok(wind.testFail&&!wind.testPass)
  for(const early of [false,true]){
    const f=flight(0,advanced);assignTest(f,projects[12])
    assert.equal(f.manual,true)
    f.y=13000;f.vy=500;f.items=[];f.cleared=f.course.length
    for(let i=0;i<2;i++){
      f.fuel=f.capacity*(early?.06:.04)
      tick(f,{boost:true},1/120);tick(f,{},1/120)
    }
    f.y=66000;tick(f,{},1/120)
    assert.equal(f.stage,3)
    assert.equal(!!f.testPass,!early)
    assert.equal(!!f.testFail,early)
  }
})

test('climb through every early and midgame course from the ground on obtainable parts',()=>{
  for(const [id,parts] of [[0,stock],[1,stock],[5,tier2],[24,tier2],[8,tier2],[25,tier2],[22,tier2],[10,tier3],[12,tier3],[23,tier3],[26,tier3],[27,advanced],[28,advanced]]){
    const f=flight(0,parts)
    assignTest(f,projects[id])
    for(let n=0,key={};n<120*240&&!f.testPass&&!f.ended&&!f.testFail;n++){
      if(n%12===0)key=coursePilot(f)
      tick(f,key,1/120)
    }
    assert.ok(f.testPass,f.job.name+' '+(f.testFail||f.reason))
    assert.equal(f.cleared,f.course.length)
    assert.ok(f.hunt?f.hunt.kills>=f.hunt.need:f.centers>=2)
  }
})
test('unsteered flights cannot pass any test, even with max magnet and powered flight',()=>{
  for(const j of testFlights){
    const f=flight(0,advanced,null,null,23,{chips:[2],levels:[5,5,5,5,5,5]})
    assignTest(f,j)
    f.items=[]
    coast(f,{},f.hunt?70:33)
    assert.ok(f.testFail&&!f.testPass,j.name)
    assert.equal(f.hunt?f.hunt.kills:f.cleared,0)
    assert.ok(!f.ended)
  }
})
test('gates vary by launch, measure the crossing, and cannot be recollected or fixed after a miss',()=>{
  function course(seed){
    const f=flight(0,stock,null,null,seed);assignTest(f,projects[0])
    f.items=[]
    return f
  }
  const f=course(1),q=f.course[0]
  assert.deepEqual(f.course,course(1).course)
  assert.notDeepEqual(f.course,course(2).course)
  Object.assign(f.lastFix,{x:q.x+q.r+2,y:q.y-1})
  Object.assign(f,{x:q.x+q.r-2,y:q.y+7,vy:400})
  tick(f,{},1/120)
  assert.match(f.testFail,/Gate 1 missed by 2 m east/)
  f.y=q.y-10;f.x=q.x;tick(f,{},1/120)
  f.y=q.y;tick(f,{},1/120)
  assert.equal(f.cleared,0)
  const g=course(1)
  g.x=q.x+q.core+1;g.y=q.y;tick(g,{},1/120)
  assert.equal(g.cleared,1);assert.equal(g.centers,0)
  g.y-=4;tick(g,{},1/120)
  g.y=q.y;g.x=q.x;tick(g,{},1/120)
  assert.equal(g.cleared,1);assert.equal(g.centers,0)
})
test('earned precision rewards affect active stages, persist on other hardware and never stack twice',()=>{
  const rig={levels:[0,0,0,0,0,0],chips:[],perks:[0,1,1,8,12,14,19]}
  for(const parts of [stock,advanced]){
    const a=stats(parts),b=stats(parts,rig)
    assert.equal(b.burn,a.burn*.94)
    assert.equal(b.damping,1.3)
    assert.equal(b.delay,a.delay*.65)
    assert.equal(b.redline,a.redline*1.07)
    assert.equal(b.collect,a.collect+35)
    assert.equal(b.speed,Math.round(a.speed*1.1))
  }
  const f=flight(0,stock,null,null,3,rig)
  const trip=cruiseFlight(f.parts,0,1,f)
  assert.equal(trip.limit,Math.round(1.65*f.spec.speed))
  assert.equal(beginLanding(trip,trip.worlds[1]).spec.burn,f.spec.burn)
})
test('each new tuning rank produces a measurable improvement in its target system',()=>{
  const pods=stock.slice();pods[9]=1
  const base=stats(pods)
  for(let i=0;i<6;i++){
    const levels=Array(6).fill(0);levels[i]=1
    const s=stats(pods,{levels,chips:[]})
    assert.ok([
      s.volume/base.volume>=1.05&&s.upperFuel/base.upperFuel>=1.05,
      s.drag<base.drag&&s.redline>base.redline,
      s.collect-base.collect===24,
      s.mass<=base.mass-.029,
      s.maxHp-base.maxHp===14&&s.protection>=.04,
      s.boostSeconds-base.boostSeconds===2&&s.boostPower>base.boostPower
    ][i])
  }
})

test('reserve transfer ignores exhausted recovery budget, conserves fuel and relights a dry stage',()=>{
  const parts=[...stock];parts[7]=3
  const f=flight(0,parts)
  assert.equal(f.spare,11)
  const sounds=[]
  const pump=()=>transferFuel(f,s=>sounds.push(s))
  assert.equal(pump(),0)
  assert.match(f.transferNote.text,/full/)
  assert.equal(f.spare,11)
  Object.assign(f,{extraFuel:0,y:5500,stage:2,fuel:0,capacity:f.burns[1],items:[],vy:-1,cutTime:4,dropTime:3,awaiting:true,falling:true})
  assert.equal(pump(),11)
  assert.equal(f.fuel,11)
  assert.equal(f.extraFuel,0)
  assert.equal(f.pumped,11)
  assert.equal(f.spare,0)
  assert.equal(f.dropTime+f.cutTime,0)
  assert.ok(!f.falling&&!f.awaiting)
  assert.match(f.transferNote.text,/Transferred 11/)
  tick(f,{},1/120)
  assert.ok(f.fire>0&&f.vy> -1)
  assert.equal(pump(),0)
  assert.match(f.transferNote.text,/empty/)
  assert.deepEqual(sounds,['latch'])
  Object.assign(f,{spare:5,fuel:f.capacity-1.25,extraFuel:7})
  assert.equal(pump(),0)
  assert.equal(f.spare,5)
  assert.equal(f.extraFuel,7)
  assert.equal(f.fuel,f.capacity-1.25)
  f.disabled=true;f.fuel=0
  assert.equal(pump(),0)
  assert.equal(f.spare,5)
})
test('UFO lock needs uninterrupted tracking with an upright nose, and each target pays at most once',()=>{
  const f=flight(0,tier2)
  assignTest(f,projects[22])
  const q=f.course[0]
  q.wave=0
  Object.assign(f,{y:q.y-1200,x:q.x,vy:85,items:[],wind:0})
  coast(f,{},.35)
  assert.ok(f.hunt.lock>.3&&!f.hunt.kills)
  f.tilt=.45;tick(f,{},1/120)
  assert.equal(f.hunt.lock,0)
  f.tilt=0;coast(f,{},.3)
  f.x=q.x+103;tick(f,{},1/120)
  assert.equal(f.hunt.lock,0)
  f.x=q.x;coast(f,{},.5)
  assert.equal(f.hunt.kills,1)
  assert.equal(f.cleared,1)
  assert.equal(f.skillPay,15)
  assert.ok(f.hunt.shot)
  coast(f,{},.6)
  assert.equal(f.skillPay,15)
  for(const i of [1,2]){
    f.y=f.course[i].y+1
    tick(f,{},1/120)
    if(i===1)assert.ok(!f.testFail)
  }
  assert.match(f.testFail,/escaped/)
  assert.ok(!f.testPass&&!f.ended)
})
test('Switchback requires two gold centers even when passing inside each gate',()=>{
  const f=flight(0,tier2)
  assignTest(f,projects[24])
  for(const q of f.course){
    Object.assign(f,{y:q.y,vy:80,x:q.x+q.core+10,items:[]})
    Object.assign(f.lastFix,{x:f.x,y:f.y-1})
    tick(f,{},1/120)
    if(f.testFail)break
  }
  assert.match(f.testFail,/gold centers/)
  assert.equal(f.centers,0)
  assert.equal(f.skillPay,12)
  assert.ok(!f.ended)
})

test('cells fill only the active tank, never the spent reserve, without a collection cap',()=>{
  const parts=[...stock];parts[7]=3
  const f=flight(0,parts)
  const sounds=[]
  const pass=j=>{f.items=[j];tick(f,{down:true},1/120,id=>sounds.push(id))}
  const cell=()=>({k:'gas',x:0,y:1850,r:24})
  Object.assign(f,{manual:true,y:1850,vy:50,fuel:0})
  assert.equal(transferFuel(f),11)
  for(let n=0;n<14;n++)pass(cell())
  assert.equal(f.recoveredFuel,6)
  assert.equal(f.cans,3)
  assert.equal(f.fuel,f.capacity)
  assert.equal(f.spare,0)
  const last={...cell(),tag:'missed-can'}
  pass(last)
  assert.ok(!last.used&&!f.spent.has(last.tag))
  f.fuel-=1.5
  pass(last);pass(last)
  assert.equal(last.remaining,.5)
  assert.equal(f.spare,0)
  f.fuel-=.5;pass(last)
  assert.ok(last.used&&f.spent.has(last.tag))
  assert.equal(sounds.filter(x=>x==='gas').length,4)
  for(let i=0;i<100;i++){
    f.fuel-=2
    pass(cell())
    assert.equal(f.fuel,f.capacity)
  }
  assert.equal(f.cans,104)
  assert.equal(f.recoveredFuel,208)
  assert.equal(f.spare,0)
})
test('fall speed cannot set a climb speed record even when the tank contains fuel',()=>{
  const f=flight(0,stock)
  Object.assign(f,{y:7600,vy:-505,items:[],fuel:9,stage:2,maxSpeed:301})
  tick(f,{},1/120)
  assert.equal(f.maxSpeed,301)
})
test('the 1300 m/s speed medal can be earned in a real ascent on upgraded hardware',()=>{
  const f=flight(0,advanced,null,null,250805,{levels:[5,5,5,5,5,5],chips:[],perks:[14]})
  f.open=true
  simulate(f,pilot)
  assert.ok(f.maxSpeed>=1300,String(f.maxSpeed))
})

test('partially drained cells survive leaving a lane, changing stage and returning',()=>{
  const parts=[...stock];parts[7]=3
  const f=flight(0,parts)
  const sounds=[]
  const cell=f.items.find(j=>j.band===0&&j.k==='gas'&&j.y>145000)
  const {tag}=cell
  const receive=j=>rules.pickup(f,j,k=>sounds.push(k))
  const reload=()=>{
    f.x=6600;rules.extendSky(f)
    assert.ok(!f.items.some(j=>j.tag===tag))
    f.x=0;rules.extendSky(f)
    return f.items.find(j=>j.tag===tag)
  }
  receive(cell)
  assert.equal(f.cans,0)
  f.fuel-=.25
  receive(cell)
  assert.equal(cell.remaining,7.75)
  assert.equal(f.cans,1)
  assert.equal(f.fuel,f.capacity)
  assert.equal(f.spare,11)
  const back=reload()
  assert.equal(back.remaining,7.75)
  f.stage=2;f.fuel=0;f.capacity=f.burns[1]
  receive(back);receive(back)
  assert.equal(f.fuel,7.75)
  assert.equal(f.recoveredFuel,8)
  assert.equal(f.cans,1)
  assert.deepEqual(sounds,['gas'])
  assert.equal(f.partialCells.size,0)
  assert.equal(reload(),undefined)
})
test('a stream of tiny top-ups counts as one physical cell and cannot grant extra medals',()=>{
  const f=flight(0,stock),v=rules.careerStart()
  const signals=[]
  const j={x:0,y:1850,r:23,k:'gas',tag:'funnel'}
  Object.assign(f,{y:1850,vy:0,items:[j],fuel:f.capacity-.125})
  for(let n=0;n<100;n++)tick(f,{},1/120,id=>signals.push(id))
  assert.equal(f.cans,1)
  assert.equal(signals.filter(s=>s==='gas').length,1)
  assert.ok(j.remaining>0&&j.remaining<1.875)
  assert.ok(Math.abs(j.remaining+f.recoveredFuel-2)<1e-8)
  const row=rules.logAscent(v,f)
  assert.equal(row.cells,1)
  assert.equal(v.totals.cells,1)
  assert.equal(v.totals.bestCells,1)
})
test('orbital caches keep their remaining propellant across sector eviction',()=>{
  const f=cruiseFlight(advanced,0,1)
  const cell=f.items.find(j=>j.k==='gas'),x=f.x,y=f.y
  assert.ok(cell)
  f.fuel=f.capacity-3
  rules.pickup(f,cell,()=>{})
  assert.equal(cell.remaining,5)
  f.x+=20000;seedSectors(f)
  assert.ok(!f.items.some(q=>q.tag===cell.tag))
  f.x=x;f.y=y;seedSectors(f)
  const back=f.items.find(q=>q.tag===cell.tag)
  assert.equal(back.remaining,5)
  f.fuel-=23
  rules.pickup(f,back,()=>{})
  assert.equal(f.cans,1)
  assert.equal(f.recoveredFuel,8)
  assert.equal(f.fuel,f.capacity-18)
})
test('a tanker grants fuel only on a continuous coast through its moving gate',()=>{
  function cross(early,release,offset=0){
    const f=flight(0,tier2)
    assignTest(f,projects[25])
    const q=f.course[0]
    q.wave=0
    Object.assign(f,{x:q.x+offset,y:q.y-220,vy:240,fuel:5,items:[]})
    for(let n=0;n<180&&!f.cleared&&!f.testFail;n++){
      const cut=n>=early&&n!==release
      tick(f,{down:cut},1/120)
    }
    return f
  }
  const clean=cross(0,-1)
  assert.equal(clean.cleared,1)
  assert.equal(clean.hoses.count,1)
  assert.equal(clean.hoses.gold,1)
  assert.equal(clean.hoses.fuel,4)
  assert.equal(clean.fuel,9)
  assert.equal(clean.cans,0)
  assert.equal(clean.hoses.hold,0)
  assert.equal(cross(0,89).hoses.count,0)
  assert.equal(cross(99,-1).hoses.count,0)
  const edge=cross(0,-1,62)
  assert.equal(edge.hoses.count,1)
  assert.equal(edge.hoses.gold,0)
  const outside=cross(0,-1,125)
  assert.match(outside.testFail,/Gate 1 missed/)
  assert.equal(outside.hoses.fuel,0)
})
test('two dry gates fail the contract even if the ship scores every center',()=>{
  const f=flight(0,tier2)
  assignTest(f,projects[25])
  f.items=[]
  for(const q of f.course.slice(0,2)){
    q.wave=0
    Object.assign(f,{y:q.y,x:q.x,vy:90})
    tick(f,{},1/120)
  }
  assert.equal(f.centers,2)
  assert.equal(f.hoses.count,0)
  assert.match(f.testFail,/Two dry gates/)
  assert.ok(!f.testPass&&!f.ended)
})
test('Switchback, both hunts and Tanker run can each unlock their actual hardware from liftoff',()=>{
  const v=rules.careerStart()
  for(const [id,p] of [[24,tier2],[22,tier2],[25,tier2],[23,tier3]]){
    const f=flight(0,p,null,null,250805,v.rig)
    assignTest(f,projects[id])
    for(let n=0,key={};n<120*240&&!f.testPass&&!f.ended&&!f.testFail;n++){
      if(n%12===0)key=coursePilot(f)
      tick(f,key,1/120)
    }
    assert.ok(f.testPass,f.job.name)
    const finish=f.time
    coast(f,{},6)
    destructFlight(f)
    const row=rules.logAscent(v,f)
    assert.equal(row.perk,id,f.job.name)
    assert.ok(!row.rig.perks.includes(id))
    assert.equal(row.race.finish,Math.round(finish*100))
    assert.equal(v.courseBests[id].splits.length,f.course.length)
    assert.equal(row.race.extra,0)
    if(id===25){
      assert.ok(row.goldHooks>=3)
      assert.ok(row.hoseFuel>0&&row.hoseFuel<=16)
      assert.equal(row.fuelCollected,f.recoveredFuel||0)
    }
  }
  const restored=rules.loadCareer(JSON.parse(JSON.stringify(v)))
  assert.deepEqual(restored.courseBests,v.courseBests)
  assert.deepEqual(restored.rig.perks,[24,22,25,23])
  const p=tier2.slice();p[7]=3
  const before=stats(p),after=stats(p,restored.rig)
  assert.equal(after.boostSeconds,before.boostSeconds+2)
  assert.equal(after.maxHp,before.maxHp+12)
  assert.equal(after.insulation,before.insulation*.84)
  assert.equal(after.reserve,before.reserve+4)
  assert.equal(stats(stock,restored.rig).reserve,0)
  assert.equal(stats(stock,restored.rig).boostSeconds,0)
})

test('altitude progressively lifts the redline and a Kick tank can be tuned independently',()=>{
  const base=flight(0,advanced),v=rules.careerStart()
  assert.equal(base.burns.length,3)
  assert.ok(Math.max(...base.burns)/Math.min(...base.burns)<1.15)
  const rating=y=>{base.y=y;return rules.climbRating(base)/base.spec.redline}
  assert.equal(rating(52000),1)
  assert.ok(Math.abs(rating(226000)-1.47)<1e-6)
  assert.ok(Math.abs(rating(400000)-1.94)<1e-6)
  v.medals=[0,2,3,5,7];v.credits=50000
  assert.match(rules.tuningOffer(v,6).reason,/Kick/)
  v.parts=advanced
  for(let i=0;i<5;i++){
    assert.equal(rules.tuningOffer(v,6).reason,'')
    v.rig.levels[6]++
    const {burns}=flight(0,advanced,null,null,1,v.rig)
    assert.equal(burns[0],base.burns[0]);assert.equal(burns[2],base.burns[2])
    assert.ok(Math.abs(burns[1]/base.burns[1]-1-.06*(i+1))<1e-6)
  }
  assert.match(rules.tuningOffer(v,6).reason,/Fully/)
})
test('Earth shear alternates at 50 to 100 km without changing pitch, and a storm only flashes once',()=>{
  const f=flight(0,advanced),moon=flight(3,advanced)
  for(const height of [0,50000,100000,250000])assert.equal(rules.shearAt(f,height),0)
  assert.equal(rules.shearAt(moon,65000),0)
  const gusts=Array.from({length:50},(_,i)=>rules.shearAt(f,50000+i*1000))
  assert.ok(Math.max(...gusts)>40&&Math.min(...gusts)<-40)
  Object.assign(f,{items:[],y:50000+1000*gusts.indexOf(Math.max(...gusts)),vy:300})
  coast(f,{},.4)
  assert.ok(f.vx>10);assert.equal(f.tilt,0)
  for(const weather of [1.3,.3]){
    const a=flight(0,stock),events=[]
    Object.assign(a,{y:10600,weather,items:[]})
    for(let i=0;i<120;i++)tick(a,{},1/120,e=>events.push(e))
    assert.equal(events.filter(e=>e==='lightning').length,weather>1?1:0)
  }
})
test('each Earth sky contains patrols, large satellites, scarce cans and a clear lower atmosphere',()=>{
  let sats=0
  for(let seed=0;seed<64;seed++){
    const a=flight(0,stock,null,null,seed)
    assert.ok(a.items.every(j=>j.k!=='rock'||j.y>150000))
    const kind=k=>a.centerItems.filter(j=>j.k===k)
    assert.ok(kind('ufo').length>=2)
    assert.ok(a.items.every(j=>j.y<300000))
    assert.ok(kind('gas').length*3<kind('coin').length)
    for(const j of kind('sat')){assert.equal(j.r,72);sats++}
  }
  assert.ok(sats>100)
})
test('ports and fuel cells cannot replenish a vented reserve across a shared flight',()=>{
  const parts=advanced.slice();parts[7]=7
  const a=flight(0,parts)
  assert.ok(a.spare>1)
  assert.equal(transferFuel(a),0)
  a.fuel-=1
  assert.equal(transferFuel(a),1)
  assert.equal(a.spare,0)
  a.fuel-=10
  rules.pickup(a,{k:'gas',y:360000},()=>{})
  assert.equal(a.fuel,a.capacity-2)
  const orbit=cruiseFlight(parts,0,1,a)
  service(orbit)
  const land=beginLanding(orbit,orbit.worlds[1])
  for(const ship of [orbit,land]){
    assert.equal(ship.spare,0);ship.fuel-=8
    assert.equal(transferFuel(ship),0)
  }
  assert.ok(flight(0,parts).spare>0)
})
test('motion credits follow one receipt through ascent, relative motion in orbit and landing',()=>{
  const v=rules.careerStart(),a=flight(0,advanced)
  a.y=40;rules.movingPay(a,20)
  assert.equal(a.timePay,0)
  a.vy=160;a.sim=true;rules.movingPay(a,20)
  a.sim=false;a.disabled=true;rules.movingPay(a,20)
  a.disabled=false;rules.movingPay(a,60)
  assert.equal(a.timePay,60)
  const report=rules.logAscent(v,a),prior=v.credits,earned=report.earned
  const orbit=cruiseFlight(advanced,0,1,a)
  orbit.report=report
  const w=orbit.worlds[0]
  Object.assign(orbit,{vx:w.vx,vy:w.vy})
  rules.movingPay(orbit,20)
  orbit.vy+=50;orbit.dock=0;rules.movingPay(orbit,20)
  orbit.dock=null;rules.movingPay(orbit,60)
  rules.recordFlight(v,orbit);rules.recordFlight(v,orbit)
  assert.equal(v.credits,prior+96)
  const land=beginLanding(orbit,w)
  rules.movingPay(land,1)
  rules.recordFlight(v,land);rules.recordFlight(v,orbit)
  assert.equal(v.credits,prior+99)
  assert.equal(report.earned,earned+99)
  assert.equal(report.transferPay,99)
  assert.equal(orbit.sortie.timePaid,159)
})
test('long lunar and Martian approaches reward controlled braking and punish an unattended descent',()=>{
  for(const [id,h,min] of [[2,50000,120],[3,150000,200]]){
    const a=flight(id,advanced,'land')
    assert.equal(a.y,h)
    assert.ok(rules.entryLimit(a)>a.vy)
    assert.equal(simulate(a),'win')
    assert.ok(a.time>min)
    assert.equal(simulate(flight(id,advanced,'land'),()=>({})),'loss')
  }
})

test('all five launch sites taper traffic and finish their own speed and altitude program',()=>{
  for(const [id,km,speed] of [[0,400,4000],[3,80,1400],[4,250,2800],[9,40,850],[8,440,4400]]){
    // A Jovian launch carries a rank II tune, well below the rank V ceiling.
    const rig=id===8?{levels:[2,2,2,2,2,2,2],chips:[],perks:[]}:undefined
    const v=flight(id,advanced,null,null,250805,rig)
    v.open=true
    assert.equal(v.m.turn,km*750)
    assert.equal(v.m.orbitSpeed,speed)
    assert.equal(simulate(v,f=>f.y>=f.m.turn?{}:pilot(f)),'space',v.m.origin)
    assert.equal(v.gates,12)
    assert.equal(v.altitude,km*1000)
    assert.ok(v.vx>=speed)
    assert.ok(v.items.every(item=>item.y<v.m.turn))
  }
})
test('an unpowered vertical crossing cannot pay the transfer gate or insert',()=>{
  const f=flight(0,advanced)
  Object.assign(f,{y:399999,altitude:399999,vx:0,vy:350,gates:11,stage:3,items:[]})
  for(let i=0;i<120;i++)assert.equal(tick(f,{down:true},1/120),undefined)
  assert.equal(f.vx,0);assert.equal(f.gates,11)
  assert.equal(f.altitude,399999)
})
test('a stable orbit is free to wait in and warp pays for real time only',()=>{
  const v=cruiseFlight(advanced,0,1,{guided:true,stage:2,fuel:8,seed:42,vy:450})
  const fuel=v.fuel
  for(let i=0;i<120*30;i++)tick(v,{},1/120)
  const trim=v.tilt
  for(let i=0;i<60;i++)tick(v,{left:true},1/120)
  assert.ok(v.tilt<trim-.5)
  assert.equal(v.holding,0);assert.equal(portStatus(v).ready,true)
  assert.equal(v.fuel,fuel);assert.equal(v.kick,8);assert.ok(!v.sortie.timePay)
  assert.ok(v.limit>v.spec.speed*1.6)
  assert.ok(v.items.every(it=>!['rock','scrap'].includes(it.k)))
  v.holding=null;v.warp=16
  for(let i=0;i<120*16*10;i++)rules.movingPay(v,1/120)
  assert.equal(v.sortie.timePay,8)
})

test('Clock drift needs an intact run and can be flown through production traffic',()=>{
  let clear=false,hit=false
  for(const seed of [250805,0,42,100,1024,23,67]){
    const f=flight(0,advanced,null,null,seed)
    assignTest(f,projects[29])
    for(let n=0,key={};n<120*285&&!f.testPass&&!f.ended&&!f.testFail;n++){
      if(n%12===0)key=coursePilot(f)
      tick(f,key,1/120)
    }
    if(f.testPass){assert.equal(f.radios,4);assert.equal(f.damage,0);clear=true}
    if(f.damage&&f.testFail)hit=true
    if(clear&&hit)break
  }
  assert.ok(clear&&hit)
})
test('speed is uncapped and acceleration is dearer than coasting or a low-speed burn',()=>{
  const burn=(speed,up)=>{
    const v=cruiseFlight(advanced)
    Object.assign(v,{x:2000000,y:500000,vx:speed,vy:0,tilt:Math.PI/2})
    const start=v.fuel
    coast(v,{up},1)
    assert.equal(v.heat,0);assert.ok(!v.ended&&!v.warn)
    if(up)assert.ok(v.vx>speed+50)
    return start-v.fuel
  }
  assert.ok(burn(3000,true)>burn(100,true)*2)
  assert.ok(burn(100,true)>burn(3000,false)*30)
  const v=cruiseFlight(advanced),a=rules.flightPlan(v,1)
  v.express=true
  const b=rules.flightPlan(v,1)
  assert.ok(b.duration<a.duration&&b.fuel>a.fuel)
})
test('the body-relative projection closes a parking ring, then distinguishes entry, ellipse and escape',()=>{
  const v=cruiseFlight(advanced)
  rules.holdOrbit(v,0)
  const w=v.worlds[0],circle=rules.localOrbit(v,w)
  assert.ok(circle.pts.length>200)
  assert.ok(dist(circle.pts[0],circle.pts.at(-1))<.001)
  assert.ok(Math.abs(circle.ap-circle.pe)<.01)
  assert.ok(Math.abs(circle.pe-400)<.01)
  const circular=v.vx-w.vx
  v.vx=w.vx+circular*.85
  const skim=rules.localOrbit(v,w)
  assert.ok(skim.pe>100&&!skim.intercept)
  v.vx=w.vx+circular*.78
  const low=rules.localOrbit(v,w)
  assert.ok(low.intercept)
  assert.ok(Math.abs(Math.hypot(low.pts.at(-1).x,low.pts.at(-1).y)-w.b.r-100)<.01)
  v.vx=w.vx+circular*1.1
  const raised=rules.localOrbit(v,w)
  assert.ok(!raised.intercept&&raised.ap>raised.pe+10)
  v.vx+=90
  assert.equal(rules.localOrbit(v,w).ap,Infinity)
})
test('entry catches a full step across the Moon and a powered skip returns to the same orbit',()=>{
  for(const id of [0,1,2]){
    const v=cruiseFlight(advanced),w=v.worlds[id],events=[]
    Object.assign(v,{x:w.x,y:w.y-700,vx:w.vx,vy:w.vy+210000,warp:16})
    const fuel=v.fuel
    tick(v,{},1/120,n=>events.push(n))
    assert.equal(v.entry.id,id);assert.equal(v.warp,1)
    assert.ok(!v.ended&&events.includes('entry'))
    for(let i=0;i<600&&v.entry;i++)tick(v,{up:true},1/120,n=>events.push(n))
    assert.equal(v.holding,id)
    assert.ok(v.fuel<fuel&&events.includes('skipOut')&&portStatus(v).ready)
  }
})
test('off-world traffic thins out and both airless pads are free of shear and drag',()=>{
  function count(id){
    const v=flight(id,advanced)
    return v.centerItems.filter(q=>['rock','scrap','sat','ufo','heli','jet','blimp','balloon'].includes(q.k)).length
  }
  for(const id of [3,4,8,9])assert.ok(count(id)<count(0)*.6)
  for(const id of [3,9]){
    const v=flight(id,advanced)
    v.weather=2;v.y=15000
    const env=rules.conditions(v)
    assert.equal(env.air,0);assert.equal(env.drag,0);assert.equal(Math.abs(env.wind),0)
  }
})
