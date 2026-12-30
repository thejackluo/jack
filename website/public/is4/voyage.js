'use strict';
// A single inertial plane. Distances and time are compressed for arcade flight.
// Each moving port shares the velocity of its parent body. The Moon orbits Earth.
const bodies=[
  {name:'Earth',art:'earth',port:'Sky Harbor',orbit:2350,angle:0,r:202,mu:1800000,pad:0,land:0,desc:'Blue atmosphere, light crosswinds. Return to Cape Sol or service the ship at Sky Harbor.'},
  {name:'Moon',art:'moon',port:'Tranquility',orbit:1370,angle:-Math.PI/2,r:112,mu:525000,pad:3,land:2,desc:'Low gravity. Use a powered descent to settle on the crater floor.'},
  {name:'Mars',art:'mars',port:'Red Mesa',orbit:5940,angle:-.52,r:167,mu:1050000,pad:4,land:3,desc:'Gusts reverse over the mesa. Save propellant for braking and lateral corrections.'},
  {name:'Asteroid belt',art:'belt',port:'Ore Exchange',orbit:6710,angle:.96,r:126,mu:90000,desc:'A moving mining depot and staging point for the giant planets.'},
  {name:'Jupiter',art:'jupiter',port:'Gale Station',orbit:7520,angle:-2.42,r:335,mu:6800000,pad:8,desc:'The strongest planetary pull. Skim the outer edge to bend your course toward Neptune.'},
  {name:'Sun',art:'sun',port:'Helios Array',orbit:0,angle:0,r:437,mu:5350000,desc:'Inside 1,650 km the hull heats up. A ram scoop gathers fuel from the solar wind while coasting.'},
  {name:'Neptune',art:'neptune',port:'Cold Storage',orbit:12620,angle:2.28,r:263,mu:2840000,desc:'The Courier’s final beacon. Fit nuclear propulsion here to reach Pluto.'},
  {name:'Saturn',art:'saturn',port:'Cassini Pier',orbit:9180,angle:-1.49,r:295,mu:4250000,desc:'A hydrogen supply stop on the road to Neptune.'},
  {name:'Uranus',art:'uranus',port:'Tilt Station',orbit:10850,angle:.48,r:242,mu:2100000,desc:'A slanted magnetic field pushes you sideways. Countersteer through the final approach.'},
  {name:'Pluto',art:'pluto',port:'Heart Station',orbit:15700,angle:-.84,r:94,mu:380000,desc:'At the far edge of the survey, a pale heart of nitrogen ice. A nuclear thermal drive is required.'}
]
// Scale the transfer distances, leaving the final approach at local flight scale.
const mapScale=60
for(const body of bodies)body.orbit*=mapScale
function ephemeris(t){
  const pos=[]
  for(let i=0;i<bodies.length;i++){
    const b=bodies[i],d=b.orbit,base=i===1?pos[0]:null
    const rate=d?Math.sqrt((i===1?bodies[0].mu:bodies[5].mu)/(d*d*d)):0
    const a=b.angle+t*rate,x=d*Math.cos(a),y=d*Math.sin(a)
    pos.push({id:i,b,x:x+(base?.x||0),y:y+(base?.y||0),
      vx:-y*rate+(base?.vx||0),vy:x*rate+(base?.vy||0)})
  }
  return pos
}
function field(x,y,worlds){
  let ax=0,ay=0
  for(const w of worlds){
    const dx=w.x-x,dy=w.y-y
    const d2=dx*dx+dy*dy
    const a=w.b.mu/(Math.max(d2,w.b.r*w.b.r)**1.5)
    ax+=a*dx;ay+=a*dy
  }
  return [ax,ay]
}
const rangeTo=(f,w)=>dist(f,w)-w.b.r
const approachSpeed=(f,w)=>Math.hypot(f.vx-w.vx,f.vy-w.vy)
const closestWorld=f=>f.worlds.reduce((p,w)=>rangeTo(f,p)<rangeTo(f,w)?p:w)
const captureRadius=315, approachLimit=82
function portStatus(f){
  const w=closestWorld(f),speed=approachSpeed(f,w),d=rangeTo(f,w)
  return {w,speed,d,ready:d<=captureRadius&&speed<=approachLimit&&d>0}
}
function cruiseFlight(parts,origin=0,target=1,climb=null,seed=climb?.seed??flightSeed()){
  const f=flight(1,parts,'free',null,seed,climb?.rig),s=f.spec
  // The unlit transfer cell holds 70%. The upper stage can supply the other 30%.
  const kick=climb&&s.stages===3&&climb.stage<=2?Math.max(0,climb.stage===2?climb.fuel:climb.burns[1]):0
  const fraction=climb&&climb.stage===s.stages?climb.fuel/climb.capacity:1
  const worlds=ephemeris(climb?.epoch||0),home=worlds[origin]
  const bearing=(climb?.x||0)/1000/(home.b.r+314)
  const angle=(climb?.tilt||0)+bearing
  const speed=climb?clamp(climb.vy*.02,54,143):113
  const radius=home.b.r+314
  Object.assign(f,{open:true,phase:'space',id:origin,worlds,origin,target,epoch:climb?.epoch||0,
    x:home.x+radius*Math.sin(bearing),y:home.y-radius*Math.cos(bearing),
    vx:home.vx+Math.sin(bearing)*speed+Math.cos(bearing)*(climb?.vx||0)*.24,
    vy:home.vy-Math.cos(bearing)*speed+Math.sin(bearing)*(climb?.vx||0)*.24,tilt:angle,omega:climb?.omega||0,
    hp:climb?.hp??s.maxHp,heat:climb?.heat||0,spare:climb?.spare??s.reserve,
    capacity:s.tank,fuel:s.tank*(.7+.3*fraction),limit:s.speed,total:climb?.total||0,
    gates:climb?.gates||0,targets:[],items:[],trail:[],sampleAt:0,recordAt:0,usedPacks:new Set(),
    sectors:new Map(),visits:new Set(),km:0,best:0,dry:0,departure:2.8,
    loot:climb?.loot||0,banked:climb?.banked||0,paid:climb?.paid||0})
  if(climb?.sortie)f.sortie=climb.sortie
  if(climb?.origin!=null)f.launchPad=climb.origin
  f.kick=kick;f.stage=kick?2:s.stages
  f.dv=3000+Math.round(350*fraction)+Math.round(kick*8)
  f.bay=0;f.drive=0;f.warp=1;f.limit=spaceLimit(f)
  if(climb?.guided)holdOrbit(f,origin)
  f.startX=f.x;f.startY=f.y
  f.scanTime=0;f.surveyed=new Set()
  f.notice='Gold points to '+bodies[target].name+'. White shows your velocity.';f.timer=4
  seedSectors(f)
  return f
}
// Repeatable supply caches even beyond the last orbit. No collidable traffic.
// Reconstructing a sector cannot respawn a collected cache on the same voyage.
function seedSectors(f){
  const size=1310,cx=Math.floor(f.x/size),cy=Math.floor(f.y/size)
  if(f.cell===cx+','+cy)return
  f.cell=cx+','+cy
  for(const [id,q] of f.sectors)if(Math.abs(q.x-cx)>2||Math.abs(q.y-cy)>2)f.sectors.delete(id)
  f.items=f.items.filter(j=>f.sectors.has(j.cell)&&!j.used)
  for(let x=cx-1;x<=cx+1;x++)for(let y=cy-1;y<=cy+1;y++){
    const cell=x+','+y
    if(f.sectors.has(cell))continue
    f.sectors.set(cell,{x,y})
    const rnd=random(f.seed^Math.imul(4784713,x)^Math.imul(96627301,y)^94164)
    const belt=Math.abs(Math.hypot(x+.5,y+.5)*size-bodies[3].orbit)<910
    const local=f.worlds.some(w=>Math.hypot(w.x-(x+.5)*size,w.y-(y+.5)*size)<2090)
    const rings=Math.hypot(f.worlds[7].x-(x+.5)*size,f.worlds[7].y-(y+.5)*size)<1720
    const density=rings?11:belt?8:local?5:rnd()>.994?5:rnd()<.29?2:0
    for(let i=0;i<density;i++){
      const tag=cell+'/'+i,xx=(x+rnd())*size,yy=(y+rnd())*size
      if(i>=4)break
      const k=i===0&&rnd()<.30?'gas':i<3?'coin':'cool'
      const j={x:xx,y:yy,cell,tag,k,r:23,dx:10+rnd()*29}
      if(!f.usedPacks.has(tag)&&Math.hypot(xx-f.startX,yy-f.startY)>250)f.items.push(restoreSupply(f,j))
    }
  }
}
function service(f,repair=false){
  if(repair)f.hp=f.spec.maxHp
  else {f.fuel=f.capacity;f.low=false;f.dry=0}
}
function releasePort(f,w){
  f.dock=null;f.holding=null;f.warp=1
  const a=Math.atan2(f.y-w.y,f.x-w.x),r=w.b.r+captureRadius+6
  f.x=w.x+Math.cos(a)*r;f.y=w.y+Math.sin(a)*r
  f.vx=w.vx+Math.cos(a)*109;f.vy=w.vy+Math.sin(a)*109
  f.omega=0;f.tilt=a+Math.PI/2;f.departure=2;f.heat*=.33;f.warn=''
  f.trail=[];f.timer=0
}
// Forecast from current velocity alone, using the same moving attractors as the flight.
function trajectory(f,steps=50,dt=.19){
  const out=[]
  if(f.plan){
    for(let i=1;i<=steps;i++)out.push(coursePoint(f.plan,Math.min(f.plan.duration,f.plan.elapsed+i*dt)))
    return out
  }
  if(f.holding!=null){
    for(let i=1;i<=steps;i++){
      const point={}
      setOrbitPoint(point,ephemeris(f.epoch+i*dt)[f.holding],f.orbitAngle+.026*i*dt)
      out.push(point)
    }
    return out
  }
  let {x,y,vx,vy}=f
  for(let i=0;i<steps;i++){
    const worlds=ephemeris(f.epoch+i*dt)
    const [gx,gy]=field(x,y,worlds)
    x+=vx*dt+gx*dt*dt*.5;y+=vy*dt+gy*dt*dt*.5
    vx+=gx*dt;vy+=gy*dt;out.push({x,y})
    if(worlds.some(w=>Math.hypot(x-w.x,y-w.y)<w.b.r+23))break
  }
  return out
}
function spaceTick(f,key,dt,signal){
  if(f.dock!=null)return
  if(f.plan)return transferTick(f,dt,signal)
  if(f.holding!=null){
    if(!key.up&&!key.down&&!key.boost)return holdTick(f,key,dt)
    f.departedAt=f.epoch;f.holding=null;f.predicted=null
  }
  const s=f.spec
  f.time+=dt;f.total+=dt;f.epoch+=dt;f.timer-=dt;f.fault-=dt;f.inv-=dt
  f.departure-=dt;f.shake*=Math.exp(-dt*7);f.events-=dt
  f.worlds=ephemeris(f.epoch)
  const near=closestWorld(f),sun=Math.hypot(f.x,f.y)
  if(f.warp>1&&(rangeTo(f,near)<Math.max(3000,approachSpeed(f,near)*9)||key.up||key.down||key.boost||key.left||key.right||key.axis))f.warp=1
  if(s.science&&s.rangeScan){
    const target=f.worlds[f.target],point=scanBeacon(target,f.epoch)
    f.scan=point
    f.scanTime=dist(f,point)<155&&approachSpeed(f,target)<s.rangeScan?f.scanTime+dt:0
    if(f.scanTime>=1.8&&!f.surveyed.has(target.id)){
      f.surveyed.add(target.id);signal('survey')
    }
  }
  if(key.transfer&&!f.pump)transferFuel(f,signal)
  f.pump=!!key.transfer
  const steering=key.axis??(+!!key.right- +!!key.left)
  const burn=f.fuel+f.kick>0?(+!!key.up- +!!key.down):0,brake=key.boost&&f.fuel+f.kick>0
  f.omega+=(steering*2.05*s.rot*s.turn/s.mass-f.omega)*(1-Math.exp(-dt*7.5*(steering?1:s.damping)))
  f.tilt+=f.omega*dt
  let [gx,gy]=field(f.x,f.y,f.worlds)
  if(near.id===8&&rangeTo(f,near)<2200)gx+=Math.cos(f.epoch*.69)*16
  const force=(burn===1?121:89)*s.vac*s.thrust/(s.mass+(f.freight?.mass||0))
  if(brake){
    const w=rangeTo(f,near)<1000?near:null
    const rx=f.vx-(w?.vx||0),ry=f.vy-(w?.vy||0)
    const fraction=Math.min(1,dt*209*s.brake/Math.max(.01,Math.hypot(rx,ry)))
    f.vx-=rx*fraction;f.vy-=ry*fraction
    gx=0;gy=0
  }else{
    f.vx+=Math.sin(f.tilt)*burn*force*dt
    f.vy-=Math.cos(f.tilt)*burn*force*dt
  }
  f.vx+=gx*dt;f.vy+=gy*dt
  f.fire=!brake&&burn>0?1:0;f.retro=burn<0||brake
  const speed=Math.hypot(f.vx,f.vy)
  // The high-energy drives reduce hotel loads during long, unpowered transfers.
  const rate=s.flow*s.burn*(s.speed>=410?.79:1)*(brake?3.5:burn?3.1:s.speed>=410?.023:.088)*(1+(f.freight?.mass||0))+(steering?.24*s.trimCost:0)
  f.harvest=s.scoop&&sun<1650&&!burn&&!brake
  const draw=dt*rate/motorFor(f).eff
  const aux=Math.min(f.kick,draw)
  f.kick-=aux
  if(aux&&!f.kick){f.stage=f.spec.stages;signal('separate');tip(f,'Stage II empty · Stage III online',2)}
  f.fuel=clamp(f.fuel+aux-draw+(f.harvest?2.45*dt:0),0,f.capacity)
  const solar=clamp((1650-sun)/1150,0,1)*16.8
  const stress=Math.max(0,(speed-f.limit)*.31)
  const radiation=near.id===4?clamp((2000-rangeTo(f,near))/1600,0,1)*7:0
  const heating=(stress+solar+radiation)*(s.shield?.51:1)*s.insulation
  f.heat=Math.max(0,f.heat+dt*(heating||-8))
  const alert=f.heat>=66?'heat':speed>f.limit?'speed':''
  if(alert&&alert!==f.warn&&f.events<=0){signal(alert);f.events=4}
  f.warn=alert
  if(f.fuel<.18*f.capacity&&!f.low){signal('low');f.low=true}
  f.x+=f.vx*dt;f.y+=f.vy*dt
  f.km+=speed*dt
  f.best=Math.max(f.best,Math.hypot(f.x-f.startX,f.y-f.startY))
  if(f.time>=f.sampleAt){
    f.sampleAt=f.time+.16;f.trail.push({x:f.x,y:f.y})
    if(f.trail.length>110)f.trail.shift()
  }
  if(f.time>=f.recordAt){signal('range');f.recordAt=f.time+3}
  seedSectors(f)
  for(const j of f.items){
    if(j.used)continue
    if(j.loose){driftDebris(f,j,dt);continue}
    const dy=j.y-f.y
    if(Math.abs(dy)>Math.max(180,s.spaceCollect+j.r))continue
    const dx=objX(j,f.time)-f.x
    if(Math.abs(dx)>Math.max(180,s.spaceCollect+j.r))continue
    if(hitObject(j)){
      if(collide(f,j,dx,dy,signal))f.usedPacks.add(j.tag)
    }else if(Math.hypot(dx,dy)<j.r+s.spaceCollect){
      pickup(f,j,signal)
      if(!j.used)continue
      f.usedPacks.add(j.tag)
      if(j.k==='coin'){f.banked=f.loot;signal('salvage')}
    }
  }
  f.dry=f.fuel+f.kick>0||f.spare>0?0:f.dry+dt
  const cause=f.hp<=0?'Hull breached. Reinforce the hull.':
    f.heat>=100?(solar?'Solar heat breached the hull. Approach from farther out.':'Velocity too high. Brake before the needle reaches red.'):
    rangeTo(f,near)<20?'Impact with '+near.b.name+'. Brake in the yellow ring and request docking.':
    f.dry>15?'Tanks dry. Look for fuel on radar, carry a reserve or refuel in port.':''
  if(cause){f.ended=true;f.reason=cause;f.win=false;return 'loss'}
}
function beginLanding(voyage,w){
  const land=flight(w.b.land,voyage.parts,'land',null,voyage.seed,voyage.rig)
  land.open=true;land.parent=voyage;land.port=w.id;land.sortie=voyage.sortie;land.report=voyage.report
  land.fuel=voyage.fuel;land.capacity=voyage.capacity;land.spare=voyage.spare
  land.hp=voyage.hp;land.heat=voyage.heat*.55;land.total=voyage.total
  land.gates=voyage.gates
  // Entry velocity depends on how closely the pilot matched the local orbit.
  land.vy+=approachSpeed(voyage,w)*.14
  land.vx=(voyage.vx-w.vx)*.21
  return land
}

// A station-keeping target outside each capture ring, including a moon of Jupiter.
function scanBeacon(w,t){
  const a=w.id*.82+t*(w.id===4?.037:.021),radius=w.b.r+(w.id===4?810:590)
  return {x:w.x+radius*Math.cos(a),y:w.y+radius*Math.sin(a)}
}
