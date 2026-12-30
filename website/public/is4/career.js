'use strict'
// Flight qualifications use both a peak and accumulated flight research.
// No unlock uses a clock or the number of times a button was pressed.
const licenses=[
  {peak:0,data:0},{peak:5,data:16},{peak:25,data:240},{peak:70,data:1150},{peak:165,data:4600}
]
const medals=[
 ['Cloudbreaker','Reach 5 km',v=>v.bestAlt>=5000,15],
 ['Flight test','Reach 10 km',v=>v.bestAlt>=10000,25],
 ['Stratosphere','Reach 15 km',v=>v.bestAlt>=15000,35],
 ['Sounding rocket','Reach 32 km',v=>v.bestAlt>=32000,70],
 ['Night sky','Reach 58 km',v=>v.bestAlt>=58000,120],
 ['Thin air','Reach 95 km',v=>v.bestAlt>=95000,200],
 ['Suborbital','Reach 145 km',v=>v.bestAlt>=145000,280],
 ['Above the aurora','Reach 211 km',v=>v.bestAlt>=211000,350],
 ['High road','Reach 295 km',v=>v.bestAlt>=295000,500],
 ['Orbit','Reach the 400 km transfer line',v=>v.bestAlt>=400000,800],
 ['Steady hand','Reach 8 km with a pristine hull',v=>v.clean,40],
 ['Right side up','Recover from inversion above 3 km',v=>v.recovered,110],
 ['Pure liquid','Reach 58 km without boosting',v=>v.noBoost,120],
 ['Triple play','Separate two stages and reach 80 km',v=>v.triple,210],
 ['Test pilot','Complete four different test contracts',v=>v.jobs.length>=4,160],
 ['Station keeper','Construct Sky Harbor in the campaign',v=>v.progress>=2,800],
 ['Tranquility','Dock in lunar orbit',v=>v.ports.includes(1),1000],
 ['Moonbase','Install a lunar outpost',v=>v.landed.includes(1),1400],
 ['Red frontier','Build Red Mesa on Mars',v=>v.landed.includes(2),2100],
 ['Courier','Make a freight delivery',v=>v.shipments.length>0,700],
 ['Sample return','Bring lunar rock back to Sky Harbor',v=>v.shipments.includes(1),1400],
 ['Deep field','Visit five ports',v=>v.ports.length>=5,2600],
 ['Frugal orbit','Reach 400 km on under 222 fuel units',v=>v.frugal,1200],
 ['Last beacon','Answer the Courier at Neptune',v=>v.progress>=8,4500],
 ['Field scientist','Finish three orbital surveys',v=>v.scans.length>=3,2100],
 ['Ace pilot','Pass three checkpoints undamaged in one flight',v=>v.bestAce>=3,55],
 ['First refit','Purchase an equipment upgrade',v=>v.owned.some((list,i)=>i!==8&&list.length>1),15],
 ['Machinist','Buy three tuning ranks',v=>v.rig.levels.reduce((a,b)=>a+b,0)>=3,45],
 ['Flight engineer','Fit two computer modules together',v=>v.rig.chips.length>=2,75],
 ['Master mechanic','Reach rank V in any tuning category',v=>v.rig.levels.includes(5),150],
 ['Full load','Fly with three programs and reach 95 km',v=>v.fullLoad,200]
]
// Append-only IDs protect qualification gates and saves from earlier games.
// The first rank-V medal already exists at 29. Show it as the first step
// of the mastery track, without ever issuing a second copy.
const milestoneStart=medals.length
const maxedCount=v=>v.rig.levels.filter(n=>n===5).length
const milestoneTracks=[
  {name:'Longest flight',icon:'clock',unit:'time',value:v=>v.totals.longest,
    goals:[[90,'Hang time',55,'Stay airborne for 90 seconds'],
      [180,'Long haul',140,'Fly for 3 minutes in one launch'],
      [300,'High endurance',350,'Fly for 5 minutes in one launch']]},
  {name:'Speed record',icon:'speed',unit:'m/s',value:v=>v.topSpeed,
    goals:[[400,'Afterburner',60,'Reach 400 m/s on ascent'],
      [750,'Hot streak',130,'Reach 750 m/s on ascent'],
      [1000,'Four digits',275,'Reach 1,000 m/s on ascent'],
      [1300,'Redline pilot',650,'Reach 1,300 m/s on ascent']]},
  {name:'Fuel cells',icon:'cell',unit:'cells',value:v=>v.totals.cells,
    goals:[[10,'Tank hunter',50,'Collect 10 fuel cells'],
      [50,'Fuel runner',160,'Collect 50 fuel cells'],
      [200,'Flying tanker',600,'Collect 200 fuel cells']]},
  {name:'Credits spent',icon:'cash',unit:'cr',value:v=>v.totals.spent,
    goals:[[1000,'Big spender',75,'Spend 1,000 credits'],
      [10000,'Fleet buyer',450,'Spend 10,000 credits'],
      [40000,'Space tycoon',1750,'Spend 40,000 credits']]},
  {name:'Rank V tuning',icon:'tools',unit:'maxed',value:maxedCount,first:29,
    goals:[[3,'Chief engineer',550,'Max out 3 tuning categories'],
      [6,'Fully loaded',2000,'Max out 6 tuning categories']]},
  {name:'Career airtime',icon:'hours',unit:'time',value:v=>v.totals.seconds,
    goals:[[1800,'Half an hour',150,'Log 30 minutes of flight time'],
      [7200,'Veteran pilot',650,'Log 2 hours of flight time']]},
  {name:'Cells in one flight',icon:'stack',unit:'cells',value:v=>v.totals.bestCells,
    goals:[[8,'Fuel convoy',220,'Collect 8 cells in one flight']]},
  {name:'Ace pilot',icon:'wing',unit:'gates',value:v=>v.bestAce,first:25,firstTarget:3,
    note:'Pass successive checkpoints in one ascent without taking damage. Repairs do not reset hits.',
    goals:[[5,'Silk gloves',170,'Cross five gates clean'],[8,'Needle threader',370,'Cross eight gates clean'],
      [11,'Eleventh hour',750,'Cross eleven gates clean'],[12,'Glass hull',1200,'Reach orbit with twelve clean gates']]},
  {name:'Flight tests',icon:'clock',unit:'tests',value:v=>testFlights.filter(j=>v.jobs.includes(j.id)).length,first:14,firstTarget:4,
    note:'Complete different Cape Sol tests. Replays improve times but count only once.',
    goals:[[8,'Check pilot',480,'Pass eight different tests'],[12,'Instructor',950,'Pass twelve tests'],[14,'Chief pilot',2200,'Pass fourteen different tests']]},
  {name:'Freight routes',icon:'stack',unit:'routes',value:v=>v.shipments.length,first:19,
    note:'Each new cargo route counts once, when you dock at the destination.',
    goals:[[3,'Mail run',620,'Deliver on three routes'],[6,'Longshore',1100,'Serve six routes'],[11,'Full manifest',2700,'Complete all eleven deliveries']]},
  {name:'Orbital fleet',icon:'tools',unit:'ships',value:v=>v.fleet.length,
    note:'Park ships at any combination of ports. Earned medals survive a later retirement.',
    goals:[[2,'Formation',400,'Keep two ships docked'],[4,'Squadron',920,'Keep four ships docked'],[8,'Flotilla',1800,'Keep eight ships docked']]},
  {name:'Port construction',icon:'tools',unit:'plants',value:v=>v.plants.length,
    note:'Build a permanent propellant plant in a port. A plant can serve every ship in the fleet.',
    goals:[[1,'First fuel',350,'Build a fuel plant'],[3,'Supply chain',900,'Build three fuel plants'],[6,'Industrial orbit',1900,'Build six fuel plants']]},
  {name:'Runway landings',icon:'wing',unit:'landings',value:v=>v.wingLandings,
    note:'Flare a spaceplane inside the marked strip on Earth or Mars. Simulator runs do not count.',
    goals:[[1,'Wheels down',480,'Land on a runway'],[3,'Test captain',900,'Make three runway landings'],[10,'Feather touch',2100,'Make ten runway landings']]},
  {name:'Exploration',icon:'wing',unit:'ports',value:v=>v.ports.length,first:21,firstTarget:5,
    note:'Discover all ten ports, including Heart Station beyond Neptune.',
    goals:[[7,'Far horizons',1300,'Dock at seven ports'],[9,'Deep sky',2000,'Dock at nine ports'],[10,'Grand tour',4000,'Visit every port']]},
  {name:'Propulsion lab',icon:'cell',unit:'projects',value:v=>v.tech.length,
    note:'Fund research in port. Each project unlocks hardware for every ship.',
    goals:[[2,'Propulsion engineer',440,'Complete two projects'],[4,'Flight director',1350,'Complete the research program']]},
  // Additions to the original altitude row must not shift older IDs.
  {name:'Altitude record',icon:'wing',unit:'km',value:v=>v.bestAlt/1000,
    goals:[[200,'Halfway to orbit',180,'Reach 200 km above Cape Sol']]}
]
const milestoneById=new Map()
for(const track of milestoneTracks){
  track.steps=[]
  if(track.first!=null)track.steps.push({id:track.first,target:track.firstTarget||1})
  for(const [target,name,pay,goal] of track.goals){
    const id=medals.length
    medals.push([name,goal,v=>track.value(v)>=target,pay])
    track.steps.push({id,target})
    milestoneById.set(id,{track,target,rank:track.steps.length})
  }
}
function emptyTotals(){return {longest:0,seconds:0,spent:0,cells:0,bestCells:0}}
const tuningPrice=(id,rank)=>Math.round([84,195,460,990,2040][rank]*upgrades[id][2])
function spend(v,price){
  if(!Number.isSafeInteger(price)||price<0||price>v.credits)return false
  v.credits-=price
  v.totals.spent+=price
  return true
}
// Before lifetime counters existed only the last 50 reports, owned inventory,
// completed ranks and buildings survived. Do not guess missing service fees.
function importTotals(v,raw){
  const n=x=>Math.max(0,Math.floor(Number(x)||0))
  const t=emptyTotals()
  if(raw?.totals){
    for(const k of Object.keys(t))t[k]=n(raw.totals[k])
  }else{
    for(const row of v.history){
      t.seconds+=n(row.sec);t.cells+=n(row.cells)
      t.longest=Math.max(t.longest,n(row.sec))
      t.bestCells=Math.max(t.bestCells,n(row.cells))
    }
    v.owned.forEach((items,j)=>{
      for(const i of items)if(i)t.spent+=n(catalog[j]?.[i]?.[1])
    })
    v.rig.levels.forEach((level,i)=>{
      for(let k=0;k<level;k++)t.spent+=tuningPrice(i,k)
    })
    for(const id of new Set(v.buildings))t.spent+=n(workshops[id]?.[2])
  }
  v.topSpeed=Math.max(n(v.topSpeed),...v.history.map(row=>n(row.speed)))
  return t
}
// One sortie spans all stages, orbit, docking and landings. Time comes from
// the simulated flight clock. Count accepted cells once per phase and keep
// the running total across handovers, even when returning to a parent ship.
function recordFlight(v,f){
  if(!f||f.sim)return false
  const sortie=f.sortie,t=v.totals
  // Ascent pay settles in logAscent. Later phases share a monotonic receipt.
  const due=f.phase!=='rise'?(sortie.timePay||0)-(sortie.timePaid||0):0
  if(due>0){
    v.credits+=due
    sortie.timePaid=sortie.timePay
    sortie.transferPay=(sortie.transferPay||0)+due
    if(f.report){
      f.report.transferPay=sortie.transferPay
      f.report.earned+=due
    }
  }
  const seconds=Math.floor(f.total+1e-6)
  const delta=Math.max(0,seconds-sortie.seconds)
  const cells=Math.max(0,(f.cans||0)-(f.loggedCells||0))
  const speed=f.phase==='rise'?Math.floor(f.maxSpeed):0
  if(f.phase==='rise')f.previousSpeed??=v.topSpeed
  if(!cells&&!delta&&speed<=v.topSpeed)return due>0
  t.seconds+=delta;sortie.seconds+=delta
  t.longest=Math.max(t.longest,sortie.seconds)
  f.loggedCells=f.cans||0
  t.cells+=cells;sortie.cells+=cells
  t.bestCells=Math.max(t.bestCells,sortie.cells)
  v.topSpeed=Math.max(v.topSpeed,speed)
  const won=award(v,milestoneStart)
  if(won.length){
    if(f.phase==='rise')f.liveAwards=(f.liveAwards||[]).concat(won)
    else sortie.afterLaunch=(sortie.afterLaunch||[]).concat(won)
  }
  return !!(won.length||cells||delta&&seconds%15===0)
}
// The art plate and the save file use permanent IDs. Display numbers follow
// the shorter flight-test program. Retired entries remain in old logbooks.
const retiredTests={2:'Black box',3:'West range',4:'Penny pincher',6:'Recovery crew',7:'Hot fire',9:'Quiet climb',
  11:'Camera crate',13:'Long burn',15:'Crown survey',16:'Relay lift',17:'Clean room',20:'Outer marker'}
const testFlights=[
 [0,'Weather desk',0,6,'Intact · finish within 8°',f=>!f.damage&&f.y>=6000&&Math.abs(pitchDeg(f))<=8,64,0,
  'The weather station lost its pressure sensor in a squall. Fly the slalom, then steady the dial within 8° of vertical above 6 km. A single hit spoils the reading.'],
 [1,'Cutoff drill',0,5,'Coast for 3 s in the blue band',f=>f.quietScan,85,0,
  'The seismograph can hear the engines. Hold Down for three uninterrupted seconds between 1 and 5 km. Relight before you lose too much lift.'],
 [24,'Switchback',1,12,'Score 2 gold centers',f=>f.centers>=2,165,0,
  'Weave through five alternating gates. Hit at least two gold centers. Start the turn back before the rocket crosses each gate.'],
 [5,'Air mail',1,10,'Coast over the drop zone',f=>!!f.delivery,165,.085,
  'A stranded airship needs its repair kit. Follow the orange marker. Between 8 and 11 km, stay inside the marked lane and hold Down for half a second to drop the 85 kg parcel.'],
 [22,'Saucer patrol',2,19,'Destroy 3 of 4 UFOs',f=>f.hunt.kills>=3,245,0,
  'Four scout ships are raiding the weather stations. Line up below a scout and hold your nose within 20° of vertical for half a second. The cannon fires automatically.'],
 [8,'Radio rescue',2,21,'Intercept both moving radios',f=>f.radios===2,225,0,
  'Two distress beacons are drifting. Time your approach to the moving receivers at gates 2 and 4. Fly through both to recover their radios.'],
 [25,'Tanker run',2,22,'Make 3 of 4 fuel hookups',f=>f.hoses.count>=3,295,0,
  'Four tankers are drifting over Cape Sol. When COAST appears, hold Down or drag down for half a second and keep holding through the gate. A green light means the hose is ready. Each hookup delivers up to 4 fuel units.'],
 [10,'Crosswind test',3,35,'Stay inside the 900 m lane',f=>f.maxSide<=450,310,0,
  'A storm has closed the civilian air lanes. Fly through the moving gates. Stay inside the red lines, 450 m either side of the tower. Countersteer before the gust reverses.'],
 [12,'Third bell',4,65,'Make 2 precise separations',f=>f.cleanStages===2,440,0,
  'Fit a three-stage Kick interstage. Release each of the first two stages at 5% fuel or less, or within 0.8 seconds of running dry. Automatic staging is off for this test.'],
 [23,'Night raid',4,68,'Destroy 5 of 6 UFOs',f=>f.hunt.kills>=5,555,0,
  'An armored squadron is closing in. Track each moving saucer from below. Hold the nose within 14° of vertical for 0.8 seconds to punch through its shield.'],
 [21,'Return bearing',5,55,'Fly 5 km out and back',f=>f.returned,630,0,
  'Calibrate the long-range antenna. Follow the gates 5 km out, turn back toward the tower and return within 250 m. Reach 55 km on the same flight.',5000],
 [14,'Plasma trail',5,96,'Hit 1,200 m/s · cool below 60',f=>f.maxSpeed>=1200&&f.y>=96000&&f.heat<60,690,0,
  'Light a plasma trail for the spectrometer. Reach 1,200 m/s, then bring heat below 60 above 96 km. Sideways speed counts too.'],
 [18,'Upper limit',8,290,'Use ≤ 210 fuel units',f=>f.burnTime<=210,1120,0,
  'The transfer cell is sealed for the deep-space fleet. Stay under budget by gliding near redline and intercepting slipstreams. Collecting fuel cannot reset the meter.'],
 [19,'Beacon drop',9,400,'Retain 10 upper-stage fuel',f=>f.stage===f.spec.stages&&f.fuel>=10,1750,.05,
  'Complete the relay chain. Reach the transfer line on the final stage with 10 fuel units left to deploy the 50 kg navigation beacon. Watch the reserve gauge.'],
 [26,'Switchback II',4,43,'Score 4 gold centers',f=>f.centers>=4,460,0,
  'The weather crew moved the flags out beyond the tower. Catch four centers over seven turns. Start each reversal as you cross the last gate.'],
 [27,'Switchback III',6,119,'Score 5 moving centers',f=>f.centers>=5,975,0,
  'Nine alternating gates drift across the climb. Lead the blue bar, cross every gate and hit five gold centers.'],
 [28,'Eclipse patrol',6,124,'Destroy 7 of 8 UFOs',f=>f.hunt.kills>=7,1060,0,
  'Eight ships sweep across the night side. Hold a steady lock for 0.9 seconds within 12° of vertical. A second escape ends the test.'],
 [29,'Clock drift',7,171,'Collect 4 moving radios intact',f=>f.radios===4&&!f.damage,1190,.04,
  'Carry the observatory clock through eight gates. The moving receivers are on even gates. One impact invalidates the clock.']
].map(([id,name,badge,h,task,test,pay,load,brief,turnAt],i)=>({id,number:i+1,name,badge,h,task,test,pay:Math.round(pay*1.25),load,brief,turnAt}))
const projects=Object.fromEntries(testFlights.map(j=>[j.id,j]))
// Half aperture in metres, nominal lateral offset and crossing altitudes
// in km. Horizontal variations belong to this launch, never to the camera.
const patrols={
  22:{need:3,dwell:.5,angle:20,range:2000,wave:51,pay:15},
  28:{need:7,dwell:.9,angle:12,range:5300,wave:86,pay:48},
  23:{need:5,dwell:.8,angle:14,range:3700,wave:78,pay:35}
}
const testRoutes={
  26:[78,217,2.1,5.8,10,16,23,31,42],
  27:[74,230,3,8.5,16,26,38,53,71,93,117],
  28:[82,244,6,16,29,44,61,79,99,122],
  29:[78,233,4.2,12,24,46,71,98,131,169],
  24:[85,175,1.4,3.8,6.1,8.9,11.65],
  25:[91,202,2.7,7.3,13.3,21.1],
  22:[88,193,3.5,7.8,12.5,17.8],
  23:[70,238,5.4,14.6,25.8,38.2,51.9,66],
  0: [106,151,1.35,3.4,5.55],
  1: [95,144,1.18,3.06,4.7],
  5: [88,168,1.85,4.6,7.6],
  8: [85,192,2.4,6.6,12.4,20],
  10:[80,236,3.2,8.6,14.4,23.5,33.5],
  12:[80,210,4.3,12.8,24.5,39.5,60],
  21:[220,0,8,24,39,54],
  14:[72,233,6.1,17.4,27.5,47,69,92],
  18:[65,232,4.2,13,25,48,66,103,127,164,203,247,284],
  19:[59,251,5.8,16,27,42,63,87,111,132,169,199,234,264,298]
}
function buildCourse(f,id){
  const [radius,offset,...heights]=testRoutes[id]
  const rng=random(f.seed^Math.imul(id+11,0x735a2d97))
  const sign=rng()<.5?-1:1
  const outbound=[1610,5130,2740,0]
  return heights.map((h,i)=>{
    const special=id===21
    const base=offset*(i%2?-1:1)*(.84+rng()*.33)
    const x=special?sign*outbound[i]:id===5&&i===2?f.dropX:Math.round(sign*base)
    const radio=(id===8||id===29)&&i%2===1
    const wave=patrols[id]?patrols[id].wave:id===27?46:radio?52:id===25?44:id===10?38:id===19&&i%3===2?45:0
    return {x,y:Math.round(h*1000),r:radius,core:Math.round(radius*.45),radio,wave,phase:rng()*TAU}
  })
}
function waypointX(q,t){return q.x+q.wave*Math.sin(t*.64+q.phase)}
// Cue by time to contact so following the prompt in a slow ship does
// not cause a stall. Only actual flow is logged, even on a full tank.
const hoseLead=1.35,hoseDelay=.5
function approachHose(f,key,dt){
  const q=f.course[f.cleared],h=f.hoses
  h.near=!!q&&q.y-f.y<=Math.max(120,f.vy*hoseLead)
  h.hold=h.near&&key.down?Math.min(hoseDelay,h.hold+dt):0
  h.ready=h.hold>=hoseDelay-1e-6
}
function hookUp(f,gold){
  const h=f.hoses,ready=h.ready
  h.ready=h.near=false;h.hold=0
  if(!ready)return 'Dry gate'
  h.count++
  if(gold)h.gold++
  const fuel=refuel(f,4)?.amount||0
  h.fuel+=fuel
  return (gold?'Gold hookup':'Hookup')+(fuel?' +'+Number(fuel.toFixed(1))+' fuel':' · Full')
}
// Gate decisions use the rocket's center at the time it crosses the altitude.
// A magnet, a late sideways correction and a second pass cannot clear a miss.
function scoreWaypoints(f,signal){
  const q=f.course[f.cleared]
  if(!q||f.testFail||f.testPass)return
  const prev=f.lastFix
  if(prev.y<q.y&&f.y>=q.y){
    const u=(q.y-prev.y)/(f.y-prev.y)
    const x=mix(prev.x,f.x,u),target=waypointX(q,mix(prev.t,f.time,u))
    const dx=x-target,error=Math.abs(dx)
    if(error>q.r){
      f.testFail='Gate '+(f.cleared+1)+' missed by '+Math.ceil(error-q.r)+' m '+(dx<0?'west':'east')+'.'
      tip(f,f.testFail,3);signal('brake')
    }else{
      const gold=error<=q.core
      if(gold)f.centers++
      const pay=(gold?7:3)*(1+pickupTier(q.y))
      f.skillPay=(f.skillPay||0)+pay
      if(q.radio)f.radios++
      const note=f.hoses?hookUp(f,gold):q.radio?'Radio locked':gold?'Bullseye':'Gate clear'
      f.splits.push(Math.round(100*mix(prev.t,f.time,u)))
      f.cleared++
      f.crossing={t:f.time,gold,x:target,y:q.y,r:q.r}
      signal('link')
      tip(f,note+'  ·  '+f.cleared+' / '+f.course.length+'   +'+pay,1.3)
    }
  }
  prev.x=f.x;prev.y=f.y;prev.t=f.time
}
// A single pass per target. The cannon needs a continuous lock, independent
// of pickup radius. Acquiring it never takes the player's steering finger.
function trackUfo(f,dt,signal){
  const h=f.hunt,q=f.course[f.cleared]
  if(!q)return
  const gap=q.y-f.y,x=waypointX(q,f.time)
  h.inRange=gap>0&&gap<=h.range
  h.onAxis=Math.abs(f.x-x)<=q.r
  h.upright=Math.abs(pitchDeg(f))<=h.angle
  h.lock=h.inRange&&h.onAxis&&h.upright?h.lock+dt:0
  if(h.lock>=h.dwell-1e-6){
    f.splits.push(Math.round(100*f.time))
    h.kills++
    h.shot={x,y:q.y,t:f.time}
    f.skillPay=(f.skillPay||0)+h.pay
    signal('hit')
    tip(f,(h.kills>h.need?'Perfect patrol':'UFO destroyed  ·  '+h.kills+' / '+h.need)+'   +'+h.pay,1.5)
  }else if(gap>0)return
  else{
    signal('brake')
    f.splits.push(null)
    tip(f,'UFO escaped',1.5)
  }
  f.cleared++
  h.lock=0;h.inRange=false
  if(f.course.length-f.cleared+h.kills<h.need){
    f.testFail='Too many UFOs escaped.'
    tip(f,f.testFail,2.4)
  }
}
function assignTest(f,j,best){
  f.job=j
  f.personalBest=best
  f.splits=[]
  if(j.id===25)f.hoses={count:0,gold:0,fuel:0,hold:0,near:false,ready:false}
  if(j.id===0)f.weather=1.7
  if(j.id===10)f.weather=3
  if(j.id===5){
    const roll=random(f.seed^918361)
    f.dropX=(roll()>.5?1:-1)*Math.round(198+roll()*124)
    f.dropHold=0
  }
  if(j.id===12){f.manual=true;f.cleanStages=0}
  if(patrols[j.id])f.hunt={...patrols[j.id],kills:0,lock:0}
  f.course=buildCourse(f,j.id)
  f.lastFix={x:f.x,y:f.y,t:f.time}
  f.centers=0;f.cleared=0;f.radios=0
  f.items=f.items.filter(q=>clearOfGates(f,q))
}
const jobComplete=f=>!f.testFail&&!!f.course&&f.cleared===f.course.length&&
  f.altitude>=f.job.h*1000&&f.job.test(f)

function testProgress(f,key,dt,signal){
  if(f.testFail||f.testPass)return
  if(f.hoses)approachHose(f,key,dt)
  if(f.hunt)trackUfo(f,dt,signal)
  else scoreWaypoints(f,signal)
  if(f.testFail)return
  const fail=reason=>{f.testFail=reason;tip(f,reason,3)}
  switch(f.job.id){
    case 0:
      if(f.damage)fail('The pressure sensor took a hit.')
      break
    case 1:
      if(f.quietScan)break
      if(f.y>5000){fail('Missed the 3 s quiet window.');break}
      f.quietTime=key.down&&f.y>=1000?(f.quietTime||0)+dt:0
      if(f.quietTime>=3-1e-6){
        f.quietScan=true;signal('link');tip(f,'Scan complete. Climb to 5 km.',2)
      }
      break
    case 5:
      if(f.delivery)break
      if(f.y>11000){fail('The mailbag missed the drop zone.');break}
      const ready=f.y>=8000&&Math.abs(f.x-f.dropX)<=135&&key.down
      f.dropHold=ready?(f.dropHold||0)+dt:0
      if(f.dropHold>=.5-1e-6){
        f.delivery={t:f.time,x:f.x,y:f.y}
        signal('link');tip(f,'Parcel away! Reach 10 km.',2)
      }
      break
    case 25:
      if(f.hoses.count+f.course.length-f.cleared<3)fail('Two dry gates. Hold Down through the gate until you cross.')
      break
    case 29:
      if(f.damage)fail('The clock took a hit.')
      break
    case 26:case 27:
      if(f.centers+f.course.length-f.cleared<(f.job.id===26?4:5))fail('Too few gold centers left.')
      break
    case 24:
      if(f.centers+f.course.length-f.cleared<2)fail('Two gold centers needed.')
      break
    case 10:
      if(f.maxSide>450)fail('Outside the flight corridor.')
      break
    case 12:
      if(f.lateSeparation)fail('Missed the separation window.')
      break
    case 18:
      if(f.burnTime>210)fail('Transfer fuel budget exceeded.')
      break
  }
}
function testStatus(f){
  if(f.testPass)return 'Test passed'
  if(f.testFail)return 'Test missed'
  const bearing=dx=>Math.round(Math.abs(dx))+' m '+(dx<0?'west':'east')
  switch(f.job.id){
    case 0:return f.damage?'Sensor damaged':'Intact · tilt '+Math.abs(pitchDeg(f))+'° / 8°'
    case 1:return f.quietScan?'Quiet scan complete':f.y<1000?'Cut off at 1 km':'Coast '+(f.quietTime||0).toFixed(1)+' / 3 s'
    case 5:return f.delivery?'Parcel away':Math.abs(f.x-f.dropX)>135?bearing(f.dropX-f.x):f.y<8000?'Hold lane to 8 km':'Coast '+f.dropHold.toFixed(1)+' / 0.5 s'
    case 25:return f.cleared===f.course.length?'Climb to 22 km':f.hoses.ready?'Ready · Hold Down':f.hoses.near?'COAST · Hold Down':'Gate '+(f.cleared+1)+' of 4'
    case 24:return f.centers<2?'Pass · '+f.centers+' / 2 gold':'Pass · Gold secured'
    case 26:case 27:return f.centers+' / '+(f.job.id===26?4:5)+' gold centers'
    case 29:return f.radios+' / 4 receivers · Clock intact'
    case 22:case 23:case 28:{
      const h=f.hunt
      if(f.cleared===f.course.length)return 'Climb to '+f.job.h+' km'
      if(!h.inRange)return 'Track the next UFO'
      return !h.onAxis?'Align with the UFO':!h.upright?'Tilt ≤ '+h.angle+'° to fire':'Holding lock…'
    }
    case 8:return f.radios+' / 2 radios'
    case 10:return Math.max(0,Math.floor(450-Math.abs(f.x)))+' m to boundary'
    case 12:return f.stage===3?'Stages clear':f.fuel/f.capacity<=.05?'Separate now!':(f.cleanStages||0)+'/2 · Stage at 5%'
    case 21:return f.returned?'Back over Cape Sol':f.outbound?bearing(-f.x):Math.floor(f.maxSide)+' / 5,000 m out'
    case 14:return f.maxSpeed>=1200?'Heat '+Math.ceil(f.heat)+' / 60':Math.floor(f.maxSpeed)+' / 1,200 m/s'
    case 18:return Math.max(0,210-f.burnTime).toFixed(1)+' fuel left to spend'
    case 19:return f.stage===f.spec.stages?'Fuel '+f.fuel.toFixed(1)+' / 10':'Reach final stage'
  }
}
const jobReward=(v,j)=>Math.round(j.pay*(v.jobs.includes(j.id)?.25:1))
const storyBadges=[6,9,15,17,18,18,18,21]
const eligible=(v,id)=>!!route[id]&&id<=v.progress&&v.medals.includes(storyBadges[id])
const jobAllowed=(v,id)=>!!projects[id]&&v.medals.includes(projects[id].badge)
const qualified=(v,grade)=>v.bestAlt>=licenses[grade].peak*1000&&v.research>=licenses[grade].data
const canTrain=v=>v.medals.includes(3)
const catalogCost=(slot,i)=>catalog[slot][i][1]
function lockReason(v,j,i){
  if(v.owned[j].includes(i))return ''
  const g=grade(i),q=licenses[g]
  if(v.bestAlt<q.peak*1000)return 'Reach '+q.peak+' km'
  if(v.research<q.data)return 'Earn '+(q.data-v.research)+' research'
  if(g>1&&!v.owned[j].some(k=>grade(k)>=g-1))return 'Own a tier '+grades[g-1]+' '+slots[j].toLowerCase()
  if(j===10&&g===4&&!v.medals.includes(7))return 'Reach 211 km'
  if(j===6&&g===3&&!v.medals.includes(9))return 'Reach the 400 km line'
  if(j===6&&g===4&&!v.medals.includes(16))return 'Dock at the Moon'
  return ''
}
// Ranks are permanent. Modules are licensed by medals and free to swap.
function tuningOffer(v,id){
  const rank=v.rig.levels[id]
  if(rank>=5)return {reason:'Fully upgraded',price:0}
  const badge=[0,2,3,5,7][rank]
  const price=tuningPrice(id,rank)
  const reason=!v.medals.includes(badge)?medals[badge][1]:id===5&&!v.parts[9]?'Fit boosters first':id===6&&!triple(v.parts)?'Fit a Kick interstage first':
    v.credits<price?'Need '+(price-v.credits)+' more credits':''
  return {price,reason}
}
function benchChange(v,mode,id){
  if(!v.medals.includes(0)||!Number.isInteger(id))return
  const rig={levels:[...v.rig.levels],chips:[...v.rig.chips],perks:[...v.rig.perks]}
  if(mode==='tune'&&upgrades[id]){
    const offer=tuningOffer(v,id)
    if(rig.levels[id]<5)rig.levels[id]++
    return {...offer,rig}
  }
  if(mode!=='cpu'||!programs[id]||!v.medals.includes(programs[id][2]))return
  const remove=rig.chips.includes(id)
  if(remove)rig.chips=rig.chips.filter(k=>k!==id)
  else rig.chips.push(id)
  return {rig,price:0,remove,reason:chipConflict(v.parts,rig.chips)}
}
function award(v,from=0){
  const gained=[]
  medals.forEach(([name,desc,pass,cash],i)=>{
    if(i>=from&&!v.medals.includes(i)&&pass(v)){
      v.medals.push(i);v.credits+=cash;gained.push({name,cash})
    }
  })
  return gained
}
// A record belongs to the surface pad. Preserve the Earth qualification
// independently from off-world launches and migrate earlier recorded peaks.
function padBest(v,origin){
  if(origin==='earth')return v.bestAlt
  const pad=origin==='moon'?1:origin==='mars'?2:origin==='belt'?3:4
  return Math.max(v.padPeaks?.[origin]||0,launchRoute([0,3,4,9,8][pad]).gates[(v.openGates[pad]||0)-1]||0,
    ...v.history.filter(r=>r.origin===origin).map(r=>r.peak))
}
function careerStart(){
  return {...fleetDefaults(),version:5,localTape:true,gateSchema:6,repairKit:false,payload:0,payloads:[0],relays:[],credits:0,totals:emptyTotals(),bestAce:0,rig:{levels:upgrades.map(()=>0),chips:[],perks:[]},parts:catalog.map(()=>0),owned:catalog.map(()=>[0]),mode:'open',origin:0,target:1,
    ports:[],landed:[0],bestRange:0,openGates:[],noMusic:false,progress:0,records400:[],gateRecords:[],current:0,mute:false,
    voice:84,music:61,effects:65,shake:true,medals:[],jobs:[],courseBests:{},shipments:[],padPeaks:{},bestAlt:0,topSpeed:0,flights:0,
    research:0,history:[],contract:0,fast:false,manual:false,buildings:[],scans:[],cycles:0}
}
function loadCareer(raw,legacy){
  const v=careerStart()
  if(raw){
    Object.assign(v,raw)
    if(raw.gateSchema!==6){
      const old=[0,5,15,32,58,95,145,211,295,400]
      const convert=n=>gateKm.filter(k=>k<=(old[n]||0)).length
      // Preserve exact pad records before projecting them onto the new tape.
      v.padPeaks={...v.padPeaks}
      for(const [i,pad] of ['earth','moon','mars'].entries())
        v.padPeaks[pad]=Math.max(v.padPeaks[pad]||0,(old[v.openGates[i]]||0)*1000)
      v.gateRecords=v.gateRecords.map(convert)
      v.openGates=v.openGates.map(convert)
      v.gateSchema=6
    }
  }
  else if(legacy){
    const map=[[0,2,3,8],[0,2,1,6],[0,3,2,4],[0,3],[0,1,4,5],[0,1,2,5],[0,2,3,5],[0,3,6,2],[0,1,2,3,4,5]]
    for(const k of ['credits','landed','ports','bestRange','progress','current','origin','target','records400','mute','voice','music','effects','noMusic','shake'])if(legacy[k]!=null)v[k]=legacy[k]
    map.forEach((ids,j)=>{
      v.parts[j]=ids[legacy.parts?.[j]]||0
      v.owned[j]=[...new Set([0,v.parts[j],...(legacy.owned?.[j]||[]).map(i=>ids[i]||0)])]
    })
    const old=[0,4,9,16,26,40,58,81,110,146,191,246,314,400]
    const height=n=>legacy.gateSchema===4?(old[n]||0):Math.min(400,(n||0)*20)
    const convert=n=>gateKm.filter(k=>k<=height(n)).length
    v.openGates=(legacy.openGates||[]).map(convert)
    v.gateRecords=(legacy.gateRecords||[]).map(convert)
    v.bestAlt=1000*Math.max(v.progress?400:0,height(legacy.openGates?.[0]),height(legacy.gateRecords?.[0]))
    v.research=Math.round(v.bestAlt/1000)
    if(v.progress>=3&&!v.landed.includes(1))v.landed.push(1)
    if(v.progress>=4&&!v.landed.includes(2))v.landed.push(2)
    if(v.progress>=3&&!v.ports.includes(1))v.ports.push(1)
    // Honour previously completed routes without giving credits for migrating.
    v.medals=medals.flatMap((m,i)=>m[2](v)?[i]:[])
    if(legacy.mode==='story'&&eligible(v,v.current))v.mode='story'
  }
  if(!raw?.localTape){
    for(const [id,pad] of [[1,'moon'],[2,'mars']]){
      const height=Math.max(v.padPeaks[pad]||0,1000*(gateKm[v.openGates[id]-1]||0))
      if(height)v.padPeaks[pad]=height
      if(v.openGates[id])v.openGates[id]=launchRoute(id===1?3:4).gates.filter(h=>h<=height).length
    }
    route.forEach((m,i)=>{
      if(v.gateRecords[i]&&m.origin!=='earth'){
        const height=1000*(gateKm[v.gateRecords[i]-1]||0)
        v.gateRecords[i]=m.gates.filter(h=>h<=height).length
      }
    })
    v.localTape=true
  }
  for(const [j,row] of catalog.entries()){
    if(!row[v.parts[j]])v.parts[j]=0
    v.owned[j]=Array.from(new Set([0,v.parts[j],...(v.owned[j]||[]).filter(i=>row[i])]))
  }
  const uniqueIds=(ids,max)=>[...new Set(Array.isArray(ids)?ids:[])].filter(i=>Number.isInteger(i)&&i>=0&&i<=max)
  v.payloads=uniqueIds([0,...(Array.isArray(v.payloads)?v.payloads:[])],3)
  if(!v.payloads.includes(v.payload))v.payload=0
  v.relays=uniqueIds(v.relays,9)
  if(!validFleet(v))Object.assign(v,fleetDefaults())
  v.nextHull=Math.max(1,v.nextHull,...v.fleet.map(a=>a.serial+1))
  v.commercial||=v.medals.includes(9)||v.bestAlt>=cruise
  v.landed=uniqueIds(v.landed,4).filter(i=>padIds.includes(i))
  // Import only complete records for known, completed tests. Old debriefs
  // contain the duration through impact, so cannot establish a course time.
  const records=v.courseBests
  v.courseBests={}
  for(const {id} of testFlights){
    const pb=records?.[id]
    if(!v.jobs.includes(id)||!Number.isSafeInteger(pb?.finish)||pb.finish<1)continue
    const splits=testRoutes[id].slice(2).map((_,i)=>{
      const t=pb.splits?.[i]
      return Number.isSafeInteger(t)&&t>0&&t<=pb.finish?t:null
    })
    v.courseBests[id]={finish:pb.finish,splits}
  }
  const oldRig=v.rig
  v.rig={levels:upgrades.map((_,i)=>clamp(Math.trunc(Number(oldRig?.levels?.[i])||0),0,5)),chips:[]}
  v.rig.perks=[...new Set(Array.isArray(oldRig?.perks)?oldRig.perks:[])]
    .filter(id=>Number.isInteger(id)&&precisionAwards[id]&&v.jobs.includes(id))
  for(const id of new Set(Array.isArray(oldRig?.chips)?oldRig.chips:[])){
    if(Number.isInteger(id)&&programs[id]&&v.medals.includes(programs[id][2])&&
       !chipConflict(v.parts,[...v.rig.chips,id]))v.rig.chips.push(id)
  }
  v.totals=importTotals(v,raw)
  if(!v.landed.includes(v.origin))v.origin=0
  if(v.mode==='test'&&!jobAllowed(v,v.contract)||v.mode==='story'&&!eligible(v,v.current))v.mode='open'
  return v
}
const workshops=[
 ['Recovery shed',0,180,'Recover spent hardware after each flight for 12% of the flight fee.'],
 ['Tracking dish',3,640,'Relay flight telemetry for 20% more research every launch.'],
 ['Payload lab',5,1550,'Earn 35% more from test payloads and commercial freight.'],
 ['Orbital depot',15,3400,'Cut orbital refueling and repair charges in half.']
]
function jobFee(v,j){return Math.round(jobReward(v,j)*(v.buildings.includes(2)?1.35:1))}
const unlockedCount=v=>testFlights.filter(j=>jobAllowed(v,j.id)).length+route.filter((_,i)=>eligible(v,i)).length
const clearance=v=>licenses.filter((_,g)=>qualified(v,g)).length
const originalHeights=[5,10,15,32,58,95,145,211,295,400]
const altitudeTrack=milestoneTracks.find(track=>track.unit==='km')
altitudeTrack.steps.push(...originalHeights.map((target,id)=>({target,id})))
altitudeTrack.steps.sort((a,b)=>a.target-b.target)
const altitudeAwards=altitudeTrack.steps.map(step=>step.target*1000)
// A gate can unlock a medal while the rocket is still in the air.
// Store that payment once and carry its receipt forward to the debrief.
function earnAltitude(v,f){
  if(f.sim||f.phase!=='rise'||f.m.origin!=='earth'||f.altitude<v.bestAlt)return false
  f.nextMedal??=altitudeAwards.find(h=>h>v.bestAlt)??Infinity
  if(f.altitude<f.nextMedal)return false
  f.startCount??=unlockedCount(v)
  f.startClearance??=clearance(v)
  v.bestAlt=Math.max(v.bestAlt,Math.floor(f.altitude))
  f.nextMedal=altitudeAwards.find(h=>h>v.bestAlt)??Infinity
  const won=award(v)
  f.liveAwards=(f.liveAwards||[]).concat(won)
  return true
}
// Course clocks use centiseconds of simulation time. Only compare with
// the single fastest clear, including its splits, even after 50 launches.
const courseTime=t=>(t/100).toFixed(2)+' s'
const recordFee=j=>Math.round(j.pay*.30)
function timeCourse(v,f){
  if(!f.job||!f.testPass||!f.win)return
  const id=f.job.id,finish=Math.round(f.testPass.time*100),prior=v.courseBests[id]?.finish
  if(!Number.isSafeInteger(finish)||finish<1)return
  const faster=prior==null||finish<prior
  if(faster)v.courseBests[id]={finish,splits:f.splits.slice()}
  const extra=prior!=null&&prior-finish>=100?recordFee(f.job):0
  return {finish,prior,extra}
}
function logAscent(v,f){
  if(!f||f.phase!=='rise'||f.sim||f.report)return f?.report
  recordFlight(v,f)
  const peak=Math.round(f.altitude),km=peak/1000,old=f.previousBest??padBest(v,f.m.origin)
  v.padPeaks[f.m.origin]=Math.max(old,peak)
  const oldGrade=f.startClearance??clearance(v)
  const oldJobs=f.startCount??unlockedCount(v)
  const data=Math.floor((km+f.found*(2+f.spec.ringRP)+(f.job&&f.win?f.job.h*.42:0))*f.spec.research*(v.buildings.includes(1)?1.2:1))
  const fee=Math.floor(km*1.8+Math.max(0,km-22)*.75),salvage=v.buildings.includes(0)?Math.floor(fee*.12):0
  // Exiting to the pad after a pass also banks the completed test.
  if(f.job&&f.testPass)f.win=true
  const race=timeCourse(v,f)
  const bonus=f.job&&f.win?jobFee(v,f.job):0
  if(bonus&&!v.jobs.includes(f.job.id))v.jobs.push(f.job.id)
  if(f.m.origin==='earth'){
    v.bestAlt=Math.max(v.bestAlt,peak)
    v.clean||=km>=8&&!f.damage
    v.recovered||=!!(f.inverted&&peak>=3000&&f.recovered)
    v.noBoost||=km>=58&&!f.boostUsed
    v.triple||=km>=80&&f.stage===3
    v.frugal||=km>=400&&f.burnTime<=222
  }
  v.bestAce=Math.max(v.bestAce||0,f.aces)
  v.fullLoad||=km>=95&&f.rig?.chips.length===3
  v.flights++;v.research+=data
  const found=[...(f.liveAwards||[]),...award(v)]
  const cash=fee+salvage+bonus+(race?.extra||0)+f.timePay+(f.skillPay||0)
  v.credits+=cash
  f.sortie.timePaid=f.timePay
  const unlockedJobs=unlockedCount(v)-oldJobs,unlockedParts=clearance(v)>oldGrade
  const row={n:v.flights,peak,unlockedJobs,unlockedParts,parts:f.parts.slice(),origin:f.m.origin,job:f.job?.id,climb:Math.round(f.maxClimb),speed:Math.floor(f.maxSpeed),sec:Math.round(f.time),distance:Math.round(f.maxSide),
    fuel:Math.round(f.burnTime),data,earned:cash+f.banked+found.reduce((x,y)=>x+y.cash,0),salvage,bonus,
    gained:found.map(a=>a.name),delta:peak-old,hits:f.damage,failure:f.faultName||'',stage:f.stage}
  row.outcome=f.selfDestruct?'Self-destruct':f.win?'Test passed':f.ended&&f.y<=0?'Ground impact':peak>=f.m.peak*1000?'Transfer':'Flight ended'
  row.gates=f.gates;row.coinCount=f.coins||0;row.cells=f.cans||0
  row.speedRecord=row.speed>(f.previousSpeed||0)
  row.fuelCollected=f.recoveredFuel||0
  row.medalPay=found.reduce((x,y)=>x+y.cash,0)
  row.banked=f.banked
  row.seed=f.seed
  row.rig=f.rig?{levels:[...f.rig.levels],chips:[...f.rig.chips],perks:[...(f.rig.perks||[])]}:null
  row.pulled=f.pulled||0;row.skillPay=f.skillPay||0;row.pumped=f.pumped||0
  if(f.job&&f.course){
    if(f.hunt){row.kills=f.hunt.kills;row.quota=f.hunt.need}
    else{row.waypoints=f.cleared;row.routeLength=f.course.length;row.centers=f.centers}
    if(f.hoses){
      row.hookups=f.hoses.count
      row.goldHooks=f.hoses.gold
      row.hoseFuel=f.hoses.fuel
    }
    if(race)row.race=race
    const id=f.job.id,prize=precisionAwards[id]
    if(f.win&&f.testPass&&prize&&mastered(prize,f.testPass)&&!v.rig.perks.includes(id)){
      // Preserve the exact build in the log. Fit the reward on the next launch.
      v.rig={...v.rig,perks:[...v.rig.perks,id]}
      row.perk=id
    }
  }
  row.launchFee=f.launchFee||0
  row.acePay=f.acePay;row.aces=f.aces;row.gatePay=f.gatePay
  row.altitudePay=fee;row.timePay=f.timePay
  if(f.relayPay){row.released=1;row.relayWorld=f.origin}
  row.relayPay=f.relayPay||0;row.pickupPay=Math.max(0,f.banked-f.gatePay-f.acePay-row.relayPay)
  v.history.unshift(row);v.history.length=Math.min(50,v.history.length)
  return f.report=row
}
