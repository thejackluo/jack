'use strict';
// Flight rules are independent of the canvas and run at a fixed 120 Hz.
const route = [
  {name:'First Light',place:'Earth',goal:'Catch a gold ring and climb to 400 km.',body:'earth',
    brief:'An old receiver at Cape Sol picked up three notes from the sky. Fly through any gold ring to lock onto the signal. Each extra ring earns 15 credits.',win:'Three notes, eleven seconds apart. The signal is coming from beyond the Moon. We need a permanent ear in the sky.'},
  {name:'Sky Harbor',place:'Earth orbit',goal:'Climb 400 km and dock the station core.',body:'earth',
    brief:'The telescope needs a home. Carry its core into orbit and choose Dock at Sky Harbor. The crew will attach it when you arrive.',win:'Sky Harbor is online. Its telescope found a matching signal under the dust of a lunar crater. Launch the lunar lander from Cape Sol. The station will guide it in.'},
  {name:'Moonfall',place:'Moon',goal:'Land the first lunar base on the marked pad.',body:'moon',
    brief:'Fly to the Moon, then set the base down on the striped pad. Dodge the rocks and brake in pulses. Touch down below 26 m/s with less than 22 m/s of drift. Landing legs add margin.',win:'The base is standing. Inside the crater we found an empty case marked COURIER. The next transmission came from Mars.'},
  {name:'Red Thread',place:'Mars',goal:'Deliver a space elevator to Mars.',body:'mars',
    brief:'Launch from the Moon with the cable spool and land in the Martian wind. Fly the runway in gusting winds. Keep 58 to 98 m/s, then hold Up below 32 m to flare.',win:'The first elevator car has left the ground. We found three splinters of a radio antenna in the tracking data. They are drifting in the asteroid belt.'},
  {name:'Rock Garden',place:'Asteroid belt',goal:'Collect three antenna fragments.',body:'belt',
    brief:'Launch from Mars and collect all three yellow fragments. Watch for drifting rocks. A magnet can pull fragments in from farther away.',win:'The antenna fits together perfectly. A recording plays, signed by the crew of the lost survey ship Courier. A storm on Jupiter is masking the rest.'},
  {name:'Storm Chaser',place:'Jupiter',goal:'Service two relays in the jet streams.',body:'jupiter',
    brief:'Keep your speed low in both relay rings while the crosswinds push you sideways. Braking and short bursts work well here.',win:'The last words are clear now. “Follow the light home.” The two relays point back toward the Sun.'},
  {name:'Sundiver',place:'Sun',goal:'Recover three solar readings before overheating.',body:'sun',
    brief:'Collect the three gold readings. Blue coolant cells reset your heat. A thermal shield buys extra time at the cost of handling.',win:'Sunlight reveals a hidden message in the recordings. The Courier left a final beacon above Neptune. Nobody has answered it yet.'},
  {name:'Blue Echo',place:'Neptune',goal:'Reach the lost ship and answer its call.',body:'neptune',
    brief:'Steer through the ice, tune the two yellow transmitters, then slow to a stop next to the Courier. The old ship has waited long enough.',win:'You answer with the three notes from Cape Sol. A light flickers in the dark. After thirty years in the cold, the Courier turns for home.'}
];
// The first burns mark short hops. Later checkpoints spread out across the climb.
const gateKm=[5,15,32,51,72,95,121,152,192,244,312,400]
const stamps=['Cloud deck','Jet stream','High winds','Shear layer','Blue hour','Twilight','First satellite','Polar lights','Night watch','Relay belt','Cargo lane','Transfer']
// Cargo markings and values change together at the original hardware milestones.
function pickupTier(y){return y>=145000?3:y>=58000?2:y>=15000?1:0}
const supplyValues={coin:[6,18,65,192],gas:[2,4,6,8]}
function pickupAmount(k,y){return supplyValues[k]?.[pickupTier(y)]||0}
const aircraftKinds=['balloon','blimp','heli','jet']
const aircraftScale=k=>aircraftKinds.includes(k)?1.30:k==='sat'?1.5:1
// Keep the first payout familiar as the gaps and bounties grow.
const gateWeights=gateKm.map((_,i)=>Math.round(7*1.41**i))
const cruise=gateKm.at(-1)*1000
const gatePay=(m,n)=>m.bounty*gateWeights[n-1]
// Surface pads, never a midair respawn.
const corridors={
  earth:[400,4000],moon:[80,1400],mars:[250,2800],belt:[40,850],jupiter:[440,4400]
}
// Preserve the Earth tape and the number of ranks at every port.
function flightProfile(m){
  ;[m.peak,m.orbitSpeed]=corridors[m.origin]
  m.turn=m.peak*750
  m.gates=gateKm.map(km=>Math.round(km*m.peak/400*10)*100)
  m.gatePay=m.gates.reduce((sum,h,k)=>sum+gatePay(m,k+1),0)
  return m
}
const galePad=flightProfile({origin:'jupiter',from:'Gale platform',name:'Cloud launch',body:'jupiter',bounty:3})
const orePad=flightProfile({origin:'belt',from:'Ore Exchange',name:'Mass driver',body:'belt',bounty:1})
const launchRoute=id=>id===9?orePad:id===8?galePad:route[id]
const localStamps={
  moon:'Rim|Basalt|South ridge|Radio link|Far side|Crater rim|Low orbit|Earthrise|Beacon|Relay|Transfer|Tranquility',
  mars:'Dust line|Thin air|Red flats|Canyon rim|Phobos track|Quiet sky|Relay|Red limb|High arc|Cable tip|Insertion|Red Mesa',
  belt:'Launch rail|Mine shaft|Iron cliff|Ore bins|Outcrop|Free drift|Survey arc|Sunward|Rock field|Upper relay|Ore sling|Exchange',
  jupiter:'Lower deck|Updraft|Amber band|Anvil|Shear|Great storm|White belt|Cloud tops|Wake|Clear sky|Relay|Gale Station'
}
const checkpointName=(m,i)=>localStamps[m.origin]?.split('|')[i]||stamps[i]
route.forEach((m,i)=>{
  m.origin=['earth','earth','earth','moon','mars','mars','moon','mars'][i]
  m.from={earth:'Cape Sol',moon:'Lunar base',mars:'Mars base'}[m.origin]
  m.pay=[90,145,220,300,415,540,720,950][i]
  m.bounty=m.origin==='earth'?2:3
  flightProfile(m)
})
const reward=(id,cleared)=>Math.round(route[id].pay*(cleared?.25:1))
// The same part number selects the shop preview, performance and flight assembly.
// Each rack has five pairs. Odd variants trade one strength for another.
const slots=['Main engine','Propellant','Payload','Interstage','Airframe','Fins','Transfer drive','Feed system','Paint','Boosters','Command module','Avionics','Thermal skin','RCS','Science']
const departments=[['Lower stage',0,1,3,4,7],['Upper stage',10,6,2,11,12,13,14],['Fins',5],['Boosters',9],['Paint',8]]
const grades=['I','II','III','IV','V']
const grade=i=>Math.floor((i||0)/2)
const triple=parts=>parts[3]>=2&&!!(parts[3]%2)
const liveries=[['#df3a31','#fff0d6'],['#2269b6','#a8f4ff'],['#edaf27','#292439'],['#16846c','#eeffc1'],['#754797','#ffb9cf'],['#343349','#f5bd4a'],['#eb6318','#255360'],['#1f6261','#ffd282'],['#423d4a','#f7f1cf'],['#951f37','#ffdc78']]
const priceBands=[0,224,585,1340,2890]
function family(names,factor,design){
  return names.split('|').map((name,i)=>{
    const g=grade(i),b=i%2
    const [desc,changes,cost]=design(g,b,i)
    return [name,cost??(i===0?0:Math.round((g?priceBands[g]*(1+.17*b):85)*factor)),desc,changes]
  })
}
const jetsPlural=i=>i===2||i>3
const catalog=[
 family('Kestrel|Wren|Twin Bell|Vernier|Osprey|Falcon|Hercules|Cyclone|Atlas|Vulcan',1.25,(g,b,i)=>[
  (b?'Gimballed. More control, less thrust. ':'Fixed mount. More thrust per burn. ')+([1,1,2,1,2,2,3,2,3,3][i])+(jetsPlural(i)?' nozzles.':' nozzle.'),
  {engine:g,turn:b?1.13:1,thrust:b?.975:1,burn:b?.955:1,mass:.009*g}]),
 family('Tin drum|Light alloy|Saddle|Foam core|Dewar|Spheroid|Cryogenic|Slush cell|Helix|Hydra',1,(g,b)=>[
  b?'An insulated tank extends the first burn. Extra mass slows steering.':'A short, light tank gets the stack off the pad faster.',
  {tanks:g,volume:b?1.07:1,mass:(b?.044:0)+g*.008,tank:72+g*15+b*8}]),
 family('Fairing|Skids|Flux magnet|Legs|Ablator|Tractor|Heat tiles|Shock feet|Flux array|Cargo cradle',.62,(g,b,i)=>{
  const kit=[0,1,2,1,3,2,3,1,2,4][i]
  return [['Low drag nose cone.','Shock struts widen the safe touchdown envelope.','Extends the reach of your pickup magnet.','Heat-resistant tiles protect against reentry and impacts.','Freight latch for heavy shipments. Includes landing struts.'][kit],
    {kit,magnet:kit===2?54+g*17:0,shield:+(kit===3),soft:kit===1||kit===4?1.15+.09*g:1,mass:kit*.012,drag:kit?1:.91,protection:.03*g}]
 }),
 family('Clamp|Shear pin|Sleeve|Kick S|Coupler|Kick M|Split ring|Kick L|Mag lock|Kick XL',.75,(g,b)=>{
   const three=g&&b,extra=[0,30,44,68,103][g]
   return [three?'Third stage. Middle tank rated for '+extra+' units before stack weight and tuning.':'Two stages. A lighter joint cuts separation delay and air resistance.',
    {stages:three?3:2,extra:three?extra:0,mass:three?.045:-.005*g,delay:three?.86:.91-.115*g-.09*b,airframe:1-.025*g}]
 }),
 family('Aluminium|Ribbed|Kevlar|Steel|Carbon|Titanium|Monocoque|Ceramic|Aerogel|Inconel',.58,(g,b)=>[
  b?'Reinforced ribs absorb collisions and resist impact spin.':'A lightweight shell gives the controls a faster response.',
  {mass:b?.055:-.01*g,armor:g*(b?18:8)+b*18,inertia:1+.16*g+.22*b,turn:b?.97:1+.017*g}]),
 family('Straight|Swept|Split|Rudder|Arrow|Airbrakes|Gull|Scissor|Canard|Petal',.51,(g,b)=>[
  b?'Broad steering surfaces. Hold coast to deploy airbrakes.':'Knife edge. Less drag and faster lateral response.',
  {air:b?1.08:1-.075*g,turn:1+.06*g+.13*b,brakes:b,steer:1+.126*g+.08*b}]),
 family('Cold gas|Kicker|Ion|Vector|Arc jet|Plasma|Pulsar|Solar jet|Fusion|Torch',1.65,(g,b)=>[
  (b?'High thrust for fast course changes. ':'Economical drive for coasting. ')+Math.round(1.65*[175,245,325,430,515][g])+' km/s guided cruise rating.',
  {vac:.67+.12*g+.26*b,flow:1.55-.18*g+.14*b,rot:1+.07*g,brake:1+.12*g+.17*b,speed:[175,245,325,430,515][g]}]),
 family('Feed pump|Backup|Recycler|Reserve|Turbopump|Bladder|Ram scoop|Duo cell|Solar sail|Cryo vault',.62,(g,b)=>[
  b?'Tap Reserve or press R to pump '+(5+6*g)+' units from the spare tank.':'More efficient flow.'+(g>=3?' Harvest fuel while coasting near the Sun.':''),
  {reserve:b?5+6*g:0,burn:1-.014*g-.012*(!b&&g>0),scoop:+(!b&&g>=3),mass:b?.022:0}]),
 family('Test red|Pacific|Hornet|Jade|Orchid|Midnight|Ember|Aurora|Eclipse|Royale',.11,(g,b)=>['Enamel, contrasting trim and matching wing panels. Cosmetic only.',{}]),
 family('Bare rails|Sparklers|Pair 12|Pair 15|Torches|Flare|Thunder|Typhoon|Mammoth|Goliath',.94,(g,b)=>[
  !g&&!b?'No strap-on motors. The lightest launch configuration.':b?'Longer burning side motors. Extra weight costs steering.':'Short high-pressure strap-ons accelerate the first stage.',
  {aux:g,pods:g||b?1:0,auxBurn:g*(b?3:2)+b*1.3,auxPower:g*(b?1.25:1.65)+b*.7,mass:g*.009+b*.014}]),
 family('Pioneer|Scout|Beacon|Gemini|Surveyor|Oriole|Voyager|Explorer|Skylark|Albatross',1.2,(g,b)=>[
  g===4?'Spaceplane. Wing lift, landing gear, base kits and '+(b?'heavy':'light')+' freight capability.':
  (b?'Extended upper motor. Extra fuel, heavier shell.':'Compact upper motor with a lighter cockpit.'),
  {upper:g,plane:g===4,heavyFreight:g===4&&!!b,upperFuel:b?1.07:1,mass:.009*g+b*.016}]),
 family('Compass|Beacon|Sweep|Doppler|Relay|Survey|Tracker|Mapper|Distant|Parallax',.58,(g,b)=>[
  (!g&&!b?'Basic compass and altimeter.':'Radar and drift telemetry. ')+(g>=2?'Extra flight computer capacity. ':'')+(b?'Improves survey income.':''),
  {radar:!!(g||b),auto:true,research:1+.05*g+.08*b,mass:.003*g+.003*b}]),
 family('Primer|Enamel|Cork|Foil|Silica|Ceramic|Tiles|Quartz|Carbon X|Tungsten',.54,(g,b)=>[
  b?'Dense thermal barrier. Slows heating on entry and under radiation.':'Light skin, tuned for fast cooling between burns.',
  {insulation:1-.10*g-.08*b,cooling:1+.07*g*(b?1:2),mass:g*(b?.016:.006)+.009*b}]),
 family('Flywheel|Cold jets|Vane|Quad jet|Vortex|Octet|Pulsed|Viper|Linear|Swarm',.56,(g,b)=>[
  b?'High impulse jets. Quicker turns in vacuum, more propellant per correction.':'Trim jets reduce fuel use while maneuvering in space.',
  {rcs:1+.06*g+.22*b,trimCost:1-.12*g+.2*b,mass:.004*g+.005*b}]),
 family('Empty bay|Camera|Altimeter|Photometer|Imager|Radargram|Lidar|Spectrometer|Polarimeter|Deep array',.69,(g,b,i)=>[
  !i?'An empty instrument bay keeps takeoff mass low.':b?'Image gold survey rings for '+(6+3*g)+' extra RP each.':'Map a moving orbital target on a slow flyby. Hold velocity below '+(70+20*g)+' km/s.',
  {science:i,rangeScan:b?0:70+g*20,ringRP:b?6+3*g:0,mass:i?.01+.014*g:0}])
]
// The high-output stacks invest in endurance as well as thrust. Each new
// engine raises the rated speed, with diminishing returns near orbital flight.
const ascentTuning={
  ratedSpeed:rating=>455+302*rating-26.75*rating*rating,
  economyStart:27000,economyFull:53000,maxSavings:.40,
  slipstreamHeight:95000,slipstreamSeconds:7,slipstreamFlow:.5
}
// Hardware stays fitted independently of the workshop upgrades.
// Each program occupies one socket and draws power from the avionics.
const upgrades=[
  ['Fuel tanks','fuel',1.14,'Add 5% capacity per rank to all fitted stages and the transfer tank.'],
  ['Aerodynamics','wing',.88,'Cut air drag by 8% and raise rated climb speed by 2.5% per rank.'],
  ['Pickup magnet','magnet',.92,'Reach 24 m farther per rank. Pull in fuel, cash and power-ups. Gates still require steering.'],
  ['Weight reduction','weight',1.12,'Shed 30 kg per rank. The rocket accelerates and reacts to steering faster.'],
  ['Hull plating','hull',.78,'Add 14 hull points and absorb another 4% of impact damage per rank.'],
  ['Booster fuel','booster',.83,'Add 2 seconds and 4% more thrust per rank to the first-stage side motors.'],
  ['Middle tank','fuel',1.06,'Fit a three-stage Kick interstage. Each rank adds 6% to its middle tank, on top of Fuel tanks.']
]
const programs=[
  ['Economy','fuel',0,1,'Save 13% fuel per burn. Engines deliver 5% less thrust.',s=>{s.burn*=.87;s.thrust*=.95}],
  ['Vector lock','wing',0,1,'Turn 32% faster and stop rotating 55% faster on release. Drag increases 10%.',s=>{s.turn*=1.32;s.damping*=1.55;s.drag*=1.1}],
  ['Tractor beam','magnet',1,2,'Extend pickup range by 80 m. Power draw raises fuel use by 5%.',s=>{s.reach+=80;s.burn*=1.05}],
  ['Load shedding','weight',2,1,'Strip 105 kg of armor for faster acceleration. Lose 19 hull points.',s=>{s.mass-=.105;s.maxHp-=19}],
  ['Impact guard','hull',2,2,'Add 35 hull points and absorb 15% more damage. Adds 65 kg.',s=>{s.maxHp+=35;s.protection+=.15;s.mass+=.065}],
  ['Overdrive','booster',3,2,'Raise boost thrust by 35%. The motors drain 30% faster.',s=>{s.boostPower*=1.35;s.boostSeconds/=1.3}],
  ['Data relay','relay',4,1,'Earn 35% more climb research. The antenna adds 8% drag.',s=>{s.research*=1.35;s.drag*=1.08}],
  ['Heat sink','cooler',5,3,'Reduce incoming heat by 40%. Cooling equipment adds 42 kg.',s=>{s.insulation*=.60;s.mass+=.042}]
]
// Keyed by stable contract ID. Accuracy awards install once per career,
// survive part changes and draw neither watts nor a computer socket.
const precisionAwards={
  0:{hits:2,name:'Trim jets',effect:'30% faster turn cutoff',apply:s=>s.damping*=1.3},
  1:{hits:2,name:'Injector',effect:'6% lower fuel use',apply:s=>s.burn*=.94},
  8:{hits:3,name:'Field coil',effect:'+35 m pickup range',apply:s=>s.reach+=35},
  12:{hits:3,name:'Fast ignition',effect:'35% shorter stage delay',apply:s=>s.delay*=.65},
  14:{hits:4,name:'Ram nozzle',effect:'+7% rated climb speed',apply:s=>s.redline*=1.07},
  19:{hits:6,name:'Cruise drive',effect:'+10% guided cruise speed',apply:s=>s.speed*=1.1},
  22:{kills:4,name:'Scout plating',effect:'+12 hull points',apply:s=>s.maxHp+=12},
  23:{kills:6,name:'Ceramic skin',effect:'16% less incoming heat',apply:s=>s.insulation*=.84},
  24:{hits:3,seconds:43,name:'Hot start',effect:'+2 s of booster fuel',apply:s=>{if(s.pods)s.boostSeconds+=2}},
  25:{hooks:3,name:'Reserve collars',effect:'+4 units on spare tanks',apply:s=>{if(s.reserve)s.reserve+=4}}
}
function masteryGoal(prize){
  if(prize.kills)return 'All '+prize.kills+' UFOs'
  if(prize.hooks)return prize.hooks+' gold hookups'
  return prize.hits+' gold centers'+(prize.seconds?' in ≤ '+prize.seconds+' s':'')
}
function mastered(prize,pass){
  if(prize.kills)return pass.kills>=prize.kills
  if(prize.hooks)return pass.goldHooks>=prize.hooks
  return pass.centers>=prize.hits&&(!prize.seconds||pass.time<=prize.seconds+1e-6)
}
function computer(parts){
  const g=grade(parts[11])
  return {sockets:Math.min(3,g+1),watts:2+g}
}
const drawWatts=chips=>chips.reduce((sum,id)=>sum+programs[id][3],0)
function chipConflict(parts,chips){
  const cpu=computer(parts)
  if(chips.length>cpu.sockets)return 'Remove a module to free a socket.'
  if(drawWatts(chips)>cpu.watts)return 'Power limit exceeded. Remove a module or upgrade avionics.'
  if(chips.includes(5)&&!parts[9])return 'Overdrive requires side boosters.'
  return ''
}
function stats(parts,rig){
  let s={mass:1,thrust:1,burn:1,turn:1,drag:1}
  catalog.forEach((row,i)=>{
    const v=(row[parts[i]]||row[0])[3]
    for(const [k,x] of Object.entries(v)){
      if(k==='mass')s.mass+=x
      else if(['turn','burn','thrust'].includes(k))s[k]*=x
      else s[k]=x
    }
  })
  s.drag*=s.air*s.airframe
  s.maxHp=63+s.armor
  s.boostSeconds=s.pods?3+2*s.aux+(parts[9]%2?3:0):0
  s.boostPower=s.pods?(parts[9]%2?1.36:1.64):1
  s.reach=0;s.damping=1
  s.rating=.33*s.engine+.26*s.tanks+.27*s.upper+.14*s.aux
  s.redline=ascentTuning.ratedSpeed(s.rating)
  if(rig){
    const [fuel,aero,magnet,mass,hull,boost]=rig.levels
    const capacity=1+fuel*.05
    s.volume*=capacity;s.upperFuel*=capacity;s.tank*=capacity
    s.extra*=capacity*(1+.06*(rig.levels[6]||0))
    s.drag*=1-.08*aero;s.redline*=1+.025*aero
    s.reach=24*magnet;s.mass-=.030*mass
    s.maxHp+=14*hull;s.protection+=.04*hull
    if(s.pods){s.boostSeconds+=2*boost;s.boostPower*=1+.04*boost}
    for(const id of rig.chips)programs[id][5](s)
    for(const id of new Set(rig.perks))precisionAwards[id]?.apply(s)
  }
  s.collect=(s.magnet||31)+s.reach
  s.spaceCollect=(s.magnet||40)+s.reach
  s.rot*=s.rcs
  if(s.plane)s.soft=Math.max(1.2,s.soft)
  s.speed=Math.round(s.speed)
  return s
}
const orbitPoints={
  1:[[410,-240]],2:[[-500,-260]],4:[[420,240],[-570,-280],[580,-344]],
  5:[[-585,150],[565,-350]],6:[[540,-180],[-530,-320],[-510,332]],7:[[-533,300],[485,215],[105,-405]]
};
// Capacity is in seconds at standard flow. The upper motor and liquid tank
// progress separately. The Kick stack trades some outer volume for a full middle tank.
function stageBurns(s){
  const first=([17,30,44,68,101][s.tanks]*s.volume+s.auxBurn)
  const upper=[22,25,42,69,105][s.upper]*s.upperFuel
  return s.stages===3?[first,s.extra,upper].map(n=>n*.78):[first,upper]
}
function launchScale(f){
  return .068+.187*Math.exp(-Math.max(0,f.y)/23000)
}
function ascentDistance(alt,h){
  return (alt-h)*.068+4301*(Math.exp(-h/23000)-Math.exp(-alt/23000))
}
// Roll once at liftoff. Sector streams use this value for the entire trip.
function flightSeed(){return Math.floor(Math.random()*4294967296)}
function flight(id,parts,phase=null,checkpoint=null,seed=checkpoint?.seed??flightSeed(),rig=checkpoint?.rig){
  const m=launchRoute(id),spec=stats(parts,rig)
  const f={id,m,spec,seed,rig,parts:[...parts],phase:phase||'rise',gates:0,omega:0,stage:1,detached:[],coast:0,banked:checkpoint?.banked||0,altitude:checkpoint?.altitude||0,time:0,total:checkpoint?.total||0,loot:checkpoint?.loot||0,
    x:0,y:0,vx:0,vy:0,tilt:0,fuel:spec.tank,hp:100,boost:100,heat:0,power:0,inv:0,shake:0,found:0,hold:0,pad:0,
    items:[],targets:[],ended:false,fire:0,delta:0,notice:'',timer:0};
  const rand=random(seed^(50+id*877));
  f.warn='';f.low=false;f.limit=0;f.wind=0;f.fault=0;f.events=0
  f.spent=new Set();f.partialCells=new Map()
  f.hp=checkpoint?.hp??spec.maxHp
  f.spare=checkpoint?.spare??spec.reserve
  f.sortie=checkpoint?.sortie||{seconds:0,cells:0}
  f.heat=(checkpoint?.heat||0)*.35
  f.gates=checkpoint?.gates||0
  f.sim=checkpoint?.sim||false
  f.reserve=checkpoint?.reserve??1
  if(f.phase==='rise'){
    f.burns=stageBurns(spec)
    Object.assign(f,{maxSide:0,maxSpeed:0,maxClimb:0,cans:0,coins:0,damage:0,inverted:false,burnTime:0,coasted:0,cutTime:0,dropTime:0,airtime:0,timePay:0,acePay:0,aces:0,gatePay:0})
    f.boostMax=f.boost=spec.boostSeconds
    f.fuel=f.capacity=f.burns[0]
    ascentTraffic(f,rand)
  }else if(f.phase==='free'){
    f.stage=spec.stages
    f.vx=id%2?100:-100;f.vy=-110;f.tilt=Math.atan2(f.vx,-f.vy)
    f.capacity=spec.tank;f.fuel=f.capacity*(.74+.26*f.reserve)
    f.limit=330
    f.y=280;f.targets=orbitPoints[id].map(([x,y],i)=>({x,y,done:false,
      dock:id===1||id===5||(id===7&&i===2),end:id===7&&i===2}));
    const side=rand()<.5?1:-1
    f.items=[{x:rand()*220-110,y:-80+rand()*120,k:'gas',r:28},
      {x:side*(250+rand()*160),y:-415+rand()*180,k:'coin',r:26},
      {x:-side*(215+rand()*160),y:85+rand()*150,k:'coin',r:26}]
    if(id===6)for(let [x,y] of [[-290,-154],[5,-405],[351,142],[-303,399]])f.items.push({x,y,k:'cool',r:30});
    for(let i=0;i<(id<4?2:id===4?13:9);i++){
      const x=rand()*1630-815,y=rand()*900-450;
      if([...f.targets,...f.items,{x:0,y:280}].some(q=>Math.hypot(x-q.x,y-q.y)<152))continue;
      f.items.push({x,y,k:id===1?'scrap':'rock',r:30+rand()*19,dx:45+rand()*61})
    }
  }else{
    descent(f,rand)
  }
  return f
}
const hazards=['rock','blimp','balloon','sat','scrap','jet','heli','ufo']
const hitObject=j=>hazards.includes(j.k)
const pitchDeg=f=>Math.round(f.tilt*180/Math.PI)
const isMoon=f=>f.id===2
const isEarth=f=>f.id===0&&f.phase==='land'
const limits=f=>({x:(isMoon(f)?22:isEarth(f)?20:17)*f.spec.soft,y:(isMoon(f)?26:isEarth(f)?23:20)*f.spec.soft,w:isMoon(f)?83:isEarth(f)?94:65,angle:f.spec.soft>1?24:16})
// The thin-air ceiling is a continuous speed curve, including between stages.
function climbRating(f){
  const u=clamp((f.y-52000)/348000,0,1)
  return f.spec.redline*(1+.94*u)
}
// The high approach is an energy corridor. The last kilometres use the
// tighter flare envelope, including landing-gear bonuses at touchdown.
function entryLimit(f){
  const moon=isMoon(f),h=Math.max(0,f.y),low=moon?174:220
  const flare=Math.min(low,limits(f).y+h*(moon?.10:.083))
  if(isEarth(f))return flare
  return Math.sqrt(flare*flare+Math.max(0,h-(moon?1900:2700))*(moon?11:13))
}
const vLimit=f=>f.phase==='land'?entryLimit(f):
  f.phase==='rise'&&f.y>=f.m.turn?Math.hypot(climbRating(f),f.m.orbitSpeed)*1.06:
  f.phase==='rise'?Math.min(climbRating(f)+45,520+Math.max(0,f.y)*.035):330
const isDocked=f=>Math.hypot(f.vx,f.vy)<70
const burnCost=f=>f.spec.burn*(1+f.id*.024)

const atmospheres={
  belt:{gravity:.62,drag:0,scale:1},jupiter:{gravity:11,drag:.000032,scale:15500},earth:{gravity:9.81,drag:.000043,scale:19300},moon:{gravity:2.4,drag:0,scale:1},mars:{gravity:4.7,drag:.000018,scale:14500}
}
const zones=['Lower air','Jet stream','Stratosphere','Mesosphere','Thermosphere','Suborbital','Orbital approach','High orbit']
function conditions(f){
  const h=Math.max(0,f.y),origin=f.m.origin,airframe=atmospheres[origin],t=f.time
  const air=!airframe.drag?0:Math.exp(-h/airframe.scale)
  const storm=(f.weather||0)*air
  const wind=(origin==='jupiter'?air*34*Math.cos(h/6200+t*.27):origin==='mars'?air*16*Math.sin(t*.43):0)+storm*(Math.sin(t*1.57)+.45*Math.sin(.82*t))*12
  const temp=origin==='belt'?-104:origin==='moon'?-142:Math.round((origin==='mars'?-52:15)-Math.min(69,h*.0064)+Math.sin(h/5700)*8)
  const zone=!airframe.drag?'Vacuum':origin==='jupiter'&&h<59000?'Cloud bands':origin==='mars'&&h<18000?'Dust layer':zones[[5000,15000,50000,85000,145000,211000,295000,Infinity].findIndex(x=>h<x)]
  return {zone,temp,air,wind,drag:airframe.drag*air*f.spec.drag*(1+.07*storm)}
}
// Long alternating gusts in a seeded corridor. Wind acts on velocity, never pitch.
function shearAt(f,h){
  if(f.m.origin!=='earth'||h<=50000||h>=100000)return 0
  const side=f.seed&1?1:-1
  const front=(h-50000)/50000
  const strength=Math.min(1,front*12,(1-front)*12)
  return side*strength*(46+9*(f.weather||0))*Math.sin(front*6*Math.PI+f.time*.14+(f.seed%17)*.2)
}
function ascentTraffic(f,rand){
  const ringHeights=[3680,11200,27300,50200,91200,181600,281000,360000]
  if(!f.id)ringHeights.forEach((base,i)=>{
    const y=base*(.91+.18*rand()),x=(rand()<.5?-1:1)*(i?70+rand()*161:64+rand()*63)
    f.items.push({x,y,r:67,k:'ring'})
  })
  // Deal a shuffled bag per stretch, keeping the opening fuel and cash
  // within reach while varying side, spacing, clusters and power-ups.
  const bag=[]
  for(let y=880+rand()*495;y<cruise-1800;y+=Math.min(6930,1380+y*.137)*(.82+.36*rand())){
    if(!bag.length)bag.push('coin','coin','gas','coin','dash',rand()<.75?'coin':'dash')
    const k=bag.splice(Math.floor(rand()*bag.length),1)[0]
    const x=(rand()-.5)*(y<5000?390:645)
    f.items.push({x,y,k,r:25})
    if(k==='coin'&&rand()<.35){
      const step=rand()<.5?-36:36
      for(const j of [1,2])f.items.push({x:x+j*step,y:y+j*Math.min(1400,465+y*.045),k:'coin',r:22})
    }

  }
  for(let i=0,y=1850+rand()*650;y<cruise-1800;i++,y+=Math.min(9460,2440+y*.218)*(.84+.32*rand())){
    const earth=f.m.origin==='earth',air=earth&&y<89000
    const fleet=earth&&y<156000?['sat','scrap','ufo']:['rock','sat','scrap','ufo']
    const k=air?aircraftKinds[Math.floor(rand()*4)]:fleet[Math.floor(rand()*fleet.length)]
    const direction=rand()<.5?1:-1
    const dx=k==='jet'?88+rand()*38:k==='ufo'?100+rand()*65:rand()*43+10
    const radius=(k==='blimp'||k==='heli'||k==='sat'||k==='ufo'||k==='jet'?48:33)*aircraftScale(k)
    // A clear launch corridor before the first gate, then occasional
    // crossings down the centre. Leave room to steer into the survey rings.
    let x=direction*(i<2?radius+dx+60+rand()*135:i===2||rand()<.22?rand()*109:170+rand()*220)
    if(f.items.some(o=>o.k==='ring'&&Math.abs(ascentDistance(o.y,y))<155&&Math.abs(o.x-x)<radius+dx+55))
      x=-Math.sign(x)*345
    f.items.push({x,y,k,r:radius,dx})
    if(i>4&&rand()<.16&&(!earth||y>156000))f.items.push({x:-direction*(238+rand()*128),y:y+1440,k:'rock',r:34,dx:38})
  }
  // Scout patrols cross the route even outside the two cannon contracts.
  for(let base=104000;base<cruise-32000;base+=56000){
    const y=base+rand()*26000
    if(!f.items.some(q=>q.k==='ufo'&&Math.abs(q.y-y)<10000))
      f.items.push({x:(rand()<.5?-1:1)*(122+rand()*142),y,k:'ufo',r:48,dx:100+rand()*65})
  }
  // Filter after dealing the deck so a new ceiling never reshuffles early flight.
  const taper=random(f.seed^17011)
  f.items=f.items.filter(q=>q.y<f.m.turn&&(!hitObject(q)||taper()>(q.y/f.m.turn-.8)*5))
  if(f.m.origin!=='earth'){
    const world=f.m.origin,rate={moon:.15,belt:.20,mars:.38,jupiter:.26}[world]
    const keep=random(f.seed^9053)
    f.items=f.items.filter(q=>!hitObject(q)||keep()<rate)
    for(const q of f.items)if(hitObject(q)){
      q.k=world==='jupiter'?'sat':world==='mars'&&q.k==='sat'?'scrap':'rock'
      q.r=q.k==='rock'?32:44
      q.dx=world==='belt'?14:world==='jupiter'?75:24
    }
  }
  f.centerItems=f.items.map((q,i)=>{
    q.band=0;q.tag='0:'+i
    return {...q}
  })
  f.lanes=new Set([0])
  extendSky(f)
}
// Stream nearby strips instead of recycling the rocket back to the middle.
// The session retains only spent object IDs. Returning cannot mint another pickup.
// Reserve a clear opening around a mission beacon, including the full
// sweep of a moving aircraft. Ordinary Free Flight remains untouched.
function clearOfGates(f,q){
  if(!f.course)return true
  if(q.k==='ring')return false
  if(!hitObject(q))return true
  // A controlled lane protects the instrument flight. A pilot cutting
  // too far outside an alternating turn can still strike crossing traffic.
  if(f.job.id===29&&Math.abs(q.x)<266+(q.dx||0))return false
  const margin=q.r+(q.dx||0)+70
  if(f.job.id===5&&q.y>=7800&&q.y<=11200&&Math.abs(q.x-f.dropX)<135+margin)return false
  return !f.course.some(g=>Math.abs(g.x-q.x)<g.r+g.wave+margin&&Math.abs(ascentDistance(q.y,g.y))<222+clamp((g.y-100000)*.0017,0,470))
}
function extendSky(f){
  const lane=Math.round(f.x/1050)
  if(lane===f.lane)return
  f.lane=lane
  for(const n of f.lanes)if(Math.abs(n-lane)>2)f.lanes.delete(n)
  f.items=f.items.filter(q=>q.band===undefined||f.lanes.has(q.band))
  for(let j=lane-2;j<=lane+2;j++){
    if(f.lanes.has(j))continue
    f.lanes.add(j)
    const rng=random(f.seed^Math.imul(j,1656019337)^71)
    for(const [i,o] of f.centerItems.entries()){
      const offset=clamp(o.y*.13,350,2400)
      const y=j?o.y+(rng()-.5)*offset:o.y
      const tag=j+':'+i
      const x=j?j*1050+(rng()-.5)*740:o.x
      const item={k:o.k,x,y,dx:o.dx||0,r:o.r,tag,band:j}
      if(y<f.m.turn&&!f.spent.has(tag)&&clearOfGates(f,item))f.items.push(restoreSupply(f,item))
    }
  }
}
// Local stations and descent pads are landmarks in an open plane. Generate
// surrounding salvage and traffic from world coordinates, including negatives.
function localTraffic(f){
  const land=f.phase==='land',w=1650,h=land?2900:1390
  const cx=Math.round(f.x/w),cy=Math.round(f.y/h),id=cx+'/'+cy
  if(f.neighborhood===id)return
  f.neighborhood=id
  f.regions??=new Set()
  f.items=f.items.filter(o=>{
    if(!o.region||Math.abs(o.u-cx)<=1&&Math.abs(o.v-cy)<=1)return true
    f.regions.delete(o.region);return false
  })
  // Drop empty sectors too, so very long flights have bounded active geometry.
  for(const key of f.regions){
    const [u,v]=key.split('/').map(Number)
    if(Math.abs(u-cx)>1||Math.abs(v-cy)>1)f.regions.delete(key)
  }
  for(let x=cx-1;x<=cx+1;x++)for(let y=cy-1;y<=cy+1;y++){
    const region=x+'/'+y
    if(f.regions.has(region)||land&&y<0)continue
    f.regions.add(region)
    const rng=random(f.seed^Math.imul(397151,x)^Math.imul(904833,y)^(f.id+17)*3457)
    for(let i=0;i<5;i++){
      const xx=(x+rng()-.5)*w,yy=(y+rng()-.5)*h
      if(land?(yy<240||Math.abs(xx)<700):(Math.abs(xx)<1260&&Math.abs(yy)<920))continue
      // Sample the entire object before culling so a spent pickup cannot
      // change the positions of later landmarks on the return trip.
      const dx=23+rng()*30, r=i<2?24:29+rng()*9
      const tag=region+':'+i
      const k=i===0&&rng()<.22?'gas':i<2?'coin':(land&&isEarth(f)||!land&&f.id===1)?'balloon':i===3?'scrap':'rock'
      if(f.spent.has(tag)||Math.abs(xx-f.x)<160&&Math.abs(yy-f.y)<220)continue
      f.items.push(restoreSupply(f,{x:xx,y:yy,region,u:x,v:y,k,tag,dx,r:r*aircraftScale(k)}))
    }
  }
}
function descent(f,rand){
  const moon=isMoon(f),earth=isEarth(f)
  f.stage=f.spec.stages
  f.y=f.startHeight=moon?50000:earth?2670:150000
  f.vy=moon?650:earth?171:1260
  f.x=moon?-138:148;f.pad=moon?136:-118
  f.capacity=earth?.71*f.spec.tank:f.spec.tank
  f.fuel=f.capacity*(.72+.28*f.reserve)
  f.limit=vLimit(f)
  // The landing corridors narrow at the original final-approach markers.
  const path=moon?[[5,1930],[-183,1480],[170,1100],[-25,643],[285,370]]:
    [[-54,3000],[170,2520],[-231,2010],[32,1610],[-200,1190],[30,805],[-279,451]]
  if(earth){f.x=96;f.pad=-84;path.splice(0,path.length,[-135,2290],[190,1960],[-13,1540],[120,930],[-202,530])}
  f.items=path.map(([x,y],i)=>{
    const k=earth?i%2?'balloon':'jet':moon||i%2===0?'rock':'scrap'
    return {x:x+rand()*96-48,y:y+rand()*110-55,k,r:(30+i%3*4)*aircraftScale(k),dx:(moon?12:32)+rand()*20}
  })
  if(!earth)for(let y=5350;y<f.y-2800;y+=2200+Math.sqrt(y)*14){
    // Leave room for the flare. Track the pad between staggered debris fields.
    const side=rand()<.5?1:-1
    f.items.push({k:moon||rand()<.4?'rock':'scrap',x:f.pad+side*(172+rand()*160),
      y,r:35+rand()*17,dx:26+rand()*36})
    if(rand()<.38)f.items.push({k:'coin',x:f.pad-side*(85+rand()*180),y:y+1300,r:23})
  }
  f.items.push({x:(rand()<.5?-1:1)*(54+rand()*100),y:(moon?1525:2120)+rand()*270-135,k:'gas',r:23})
  if(!moon&&!earth)f.items.push({x:rand()*270-135,y:1220+rand()*300,k:'cool',r:22})
}
function liveTargets(f){return f.targets.filter(t=>!t.done&&(!t.end||f.found>=2))}
function dist(f,j){return Math.hypot(f.x-j.x,f.y-j.y)}
function closest(f){return liveTargets(f).sort((a,b)=>dist(f,a)-dist(f,b))[0]}
function tip(f,s,d=1.2){f.notice=s;f.timer=d}
function objX(j,t){return j.x+(j.dx?Math.sin(t*.73+j.y)*j.dx:0)}
// Both the tanker and field cells use the fitted hardware. Fuel pumped
// straight from a hose does not grant a collectible or its medal progress.
function refuel(f,units){
  if(f.disabled)return
  const main=Math.min(units,Math.max(0,f.capacity-f.fuel))
  const amount=main
  if(amount<Math.min(.05,units)-1e-8||amount<=0)return
  f.fuel=Math.min(f.capacity,f.fuel+main)
  f.low=f.fuel<.18*f.capacity
  if(main>0){f.awaiting=false;f.falling=false;f.cutTime=0;f.dropTime=0;f.waitDry=0}
  return {main,amount}
}
// Streamed terrain restores the unspent contents by cell ID. One physical
// cell can supply multiple stages but has one sound, magnet pull and credit.
function restoreSupply(f,item){
  if(item.k==='gas'&&f.partialCells.has(item.tag))item.remaining=f.partialCells.get(item.tag)
  return item
}
function catchCell(f,j,signal){
  const first=j.remaining==null
  const units=j.remaining??(f.phase==='rise'?pickupAmount('gas',j.y):8)
  const flow=refuel(f,units)
  if(!flow)return
  const {main,amount}=flow
  f.recoveredFuel=(f.recoveredFuel||0)+amount
  j.remaining=Math.max(0,units-amount)
  j.used=j.remaining<1e-8
  if(j.tag){
    if(j.used){f.spent.add(j.tag);f.partialCells.delete(j.tag)}
    else f.partialCells.set(j.tag,j.remaining)
  }
  if(first){
    f.cans=(f.cans||0)+1
    signal('gas')
  }
  // Update the same readout during one continuous pass. A second
  // approach starts a fresh subtotal without replaying the collection.
  const log=f.cellFlow
  const same=log?.item===j&&f.time-log.t<.25
  const a=main+(same?log.main:0)
  const msg='Fuel +'+a.toFixed(1)
  if(!same||f.notice===log.text)tip(f,msg)
  f.cellFlow={item:j,main:a,t:f.time,text:msg}
  return first
}
function pickup(f,j,signal){
  if(j.used||hitObject(j))return
  if(j.k==='gas')return catchCell(f,j,signal)
  j.used=true;if(j.tag)f.spent.add(j.tag)
  if(j.k==='ring'){
    if(f.open||f.job){f.found++;f.loot+=10;signal('link');tip(f,'Survey ring  +10',1.25);return}
    f.found++;signal('link');
    if(f.found>1)f.loot+=15;
    tip(f,f.found===1?'Signal locked!  Climb to 400 km.':'Extra signal  +15',1.55);return
  }
  signal(j.k==='dash'?'dash':j.k==='cool'?'link':'coin')
  if(j.k==='dash'){
    const high=f.y>=ascentTuning.slipstreamHeight
    f.power=high?ascentTuning.slipstreamSeconds:1.38
    tip(f,high?'Slipstream  ·  Half fuel flow for '+f.power+' s':'Slipstream!',high?2.3:1.2)
  }
  if(j.k==='coin'){
    const orbital=f.phase==='space'
    const credits=f.phase==='rise'?pickupAmount('coin',j.y):orbital?supplyValues.coin.at(-1):5
    f.coins=(f.coins||0)+1;f.loot+=credits
    tip(f,orbital?'Salvage  +'+credits:'+'+credits+' credits',orbital?1.5:.8)
  }
  if(j.k==='cool'){f.heat=0;tip(f,'Systems cooled')}
  return true
}

// Angular damping slows a turn but never points the vehicle upright.
function steer(f,key,side,dt){
  const land=f.phase==='land'
  const desired=side*(land?.87:f.stage===1?1.19:1.42)*f.spec.turn/f.spec.mass
  f.omega+=(desired-f.omega)*(1-Math.exp(-dt*(side?6.6:8*f.spec.damping)))
  f.tilt=Math.atan2(Math.sin(f.tilt+f.omega*dt),Math.cos(f.tilt+f.omega*dt))
}
function thermal(f,speed,dt,signal){
  const excess=Math.max(0,speed/f.limit-1)
  const mars=f.phase==='land'&&!isMoon(f)
  const sun=f.phase==='free'&&f.id===6
  const rate=sun?6.3:excess>0?(mars?11:5)+excess*(f.phase==='rise'?116:31):-(mars?7:12)
  f.heat=Math.max(0,f.heat+rate*dt*(rate>0?f.spec.insulation*(f.spec.shield?.54:1):f.spec.cooling))
  const alert=f.heat>65?'heat':excess>.025?'speed':''
  if(alert&&alert!==f.warn&&f.events<=0){
    signal(alert);f.events=6
  }
  f.warn=alert
}
// Only revisit the full, five-strip object list after a change of sector or
// 1.2 km of vertical travel. Keep loose debris alive until its animation ends.
function nearbyAscentObjects(f){
  const verticalStep=1200
  if(f.cachedItems!==f.items||f.cachedLength!==f.items.length||Math.abs(f.y-f.cachedHeight)>=verticalStep){
    f.cachedItems=f.items;f.cachedLength=f.items.length;f.cachedHeight=f.y
    f.nearby=f.items.filter(j=>!j.used&&(j.loose||Math.abs(j.y-f.y)<=6700+verticalStep))
  }
  return f.nearby
}
// The player may end a flight at will. Route the result through the same
// settlement code as a crash, preserving checkpoint money and peak altitude.
function destructFlight(f){
  if(!f||f.ended)return
  f.selfDestruct=true;f.ended=true;f.win=!!f.testPass;f.fire=0
  f.reason='Self-destruct activated.'
  return f.win?'win':'loss'
}
function disableShip(f,cause){
  if(f.disabled)return
  f.disabled=true;f.cause=cause;f.fire=0;f.awaiting=false
  f.warn='';f.hp=Math.max(0,f.hp);f.heat=Math.min(100,f.heat)
  tip(f,cause,2.4)
}
// Coast in real simulation time. Blend in a downward force after cutoff,
// with a short grace period for manual staging. It passes through zero
// velocity without a mode switch. Atmospheric drag opposes either direction.
function cutoffBrake(f,h,firing,dt){
  const dry=f.disabled||f.fuel<=0
  f.falling=dry&&f.vy<0
  // Catching a fuel can during the drop must not turn terminal velocity
  // into a speed achievement or overheat the relit motor.
  f.returning=f.vy<0&&(dry||f.returning)
  if(f.falling&&!f.dropTime&&!f.disabled&&!f.awaiting)tip(f,'Out of fuel. Falling back to the surface.',2.4)
  f.dropTime=f.falling?f.dropTime+dt:0
  const cutoff=!firing&&!f.coast
  f.cutTime=cutoff?f.cutTime+dt:0
  if(!cutoff)return 0
  if(!dry&&f.stage===1)return Math.max(f.vy,0)*.095
  const u=clamp((f.cutTime-(f.awaiting?.75:0))/.55,0,1)
  const brake=(f.stage===1?22:74)+h*.00064
  return brake*u*u*(3-2*u)
}
function stageReady(f){
  const precise=f.job?.id===12&&!f.testFail
  return f.phase==='rise'&&!f.disabled&&f.stage<f.spec.stages&&f.fuel/f.capacity<=(precise?.05:.2)
}
// The sortie follows the player across ascent, ports, encounters and landing.
// Use the local frame near a port so being parked beside a moving world pays zero.
function movingPay(f,dt){
  if(f.sim||f.disabled||f.dock!=null||f.holding!=null||f.phase==='rise'&&f.y<=0)return
  let speed=Math.hypot(f.vx,f.vy)
  if(f.phase==='space'){
    const near=closestWorld(f)
    if(rangeTo(f,near)<1000)speed=approachSpeed(f,near)
  }
  if(speed<1)return
  const log=f.sortie
  // Pay for pilot time, not accelerated simulation. Keep the original curve
  // through ascent. Cap the transfer rate to avoid a runaway multihour annuity.
  const space=f.phase==='space'
  log.motion=(log.motion||0)+dt/(space?f.warp||1:1)
  const seconds=Math.floor(log.motion+1e-6)
  if(seconds!==(log.paySeconds||0)){
    const curve=n=>{
      const m=Math.floor(n/60)
      return 30*m*(m+1)+(n%60)*(m+1)
    }
    const before=log.paySeconds||0
    const gross=space?n=>curve(Math.min(n,600))+10*Math.max(0,n-600):curve
    log.tenths=(log.tenths||0)+(gross(seconds)-gross(before))*(space?8:10)
    log.paySeconds=seconds
    log.timePay=Math.floor(log.tenths/10)
  }
  log.timePay??=0
  if(f.phase==='rise'){f.airtime=log.motion;f.timePay=log.timePay}
}
function tick(f,key,dt,signal=()=>{}){
  if(f.ended)return
  movingPay(f,dt)
  if(f.strip)return glideTick(f,key,dt)
  if(f.phase==='space')return spaceTick(f,key,dt,signal)
  const done=(win,reason)=>{f.ended=true;f.win=win;f.reason=reason;return win?'win':'loss'}
  if(f.disabled)key={}
  const side=key.axis??(+!!key.right- +!!key.left),vertical=+!!key.down- +!!key.up
  const s=f.spec
  f.total+=dt;f.time+=dt;f.timer-=dt;f.inv-=dt;f.fault-=dt;f.events-=dt;f.power-=dt;f.shake*=Math.exp(-dt*7)
  if(key.transfer&&!f.pump)transferFuel(f,signal)
  f.pump=!!key.transfer
  const mass=s.mass+.0014*(f.fuel-50)
  f.limit=vLimit(f)
  if(f.phase==='rise'){
    const m=f.m,h=Math.max(f.y,0),burnLeft=f.fuel/f.capacity
    const boost=!!key.up&&f.stage===1&&f.boost>0&&f.fuel>0&&!key.down&&!f.coast
    f.boosting=boost
    if(boost){if(!f.boostUsed)signal('dash');f.boostUsed=true;f.boost=Math.max(0,f.boost-dt)}
    const power=boost?s.boostPower:f.power>0?1.16:1
    const last=f.stage===s.stages
    f.awaiting=!f.disabled&&!last&&f.fuel<=0
    if(f.job?.id===12&&f.awaiting){
      f.waitDry=(f.waitDry||0)+dt
      if(f.waitDry>.8)f.lateSeparation=true
    }
    if(!last&&!f.disabled&&((f.awaiting&&s.auto&&!f.manual)||(key.boost&&!f.pressed&&burnLeft<=.2))){
      if(f.job?.id===12){
        if(burnLeft<=.05&&!f.lateSeparation)f.cleanStages=(f.cleanStages||0)+1
        else f.lateSeparation=true
        f.waitDry=0
      }
      f.awaiting=false
      f.detached.push({stage:f.stage,t:f.time,x:f.x,y:f.y,angle:f.tilt,vx:f.vx,vy:f.vy})
      f.stage++;f.coast=s.delay;f.boost=f.boostMax=0
      f.fuel=f.capacity=f.burns[f.stage-1]
      signal('separate');tip(f,'Stage '+(f.stage-1)+' away',1.25)
    }
    f.pressed=!!key.boost
    f.coast=Math.max(0,f.coast-dt)
    const firing=!f.disabled&&f.fuel>0&&!key.down&&f.coast===0
    f.fire=firing?power:0
    const turning=h>=m.turn&&!f.disabled
    if(turning){
      if(!f.guided)tip(f,'Pitch program · Keep burning to build orbital speed',3)
      f.guided=true
      const u=clamp((h-m.turn)/(m.peak*1000-m.turn),0,1)
      // A progressive gravity turn with ±20 degrees of manual trim.
      const aim=u*(2-u)*Math.PI/2+side*.35
      f.omega=clamp((aim-f.tilt)*2.1,-.95,.95)
      f.tilt+=dt*f.omega
    }else steer(f,key,side,dt)
    const heavy=f.stage===1
    const localMass=(1+(s.mass-1)*(heavy?1:.59)+(f.delivery?0:f.job?.load||0))*(1-(1-f.fuel/f.capacity)*(heavy?.13:.10))
    const gravity=atmospheres[m.origin].gravity/(1+h/900000)**2
    const weather=conditions(f)
    const drag=weather.drag*(1+Math.abs(Math.sin(f.tilt))*.78)
    f.air=weather.air;f.temp=weather.temp;f.zone=weather.zone
    // A single, distant discharge in a storm, with no random damage.
    if(!f.flashAt&&m.origin==='earth'&&f.weather>=1&&h>=6200+((f.seed>>>0)%4200)&&h<13000){
      f.flashAt=f.time;signal('lightning')
    }
    const force=heavy?23.2+3.45*s.engine+s.auxPower:23+3.55*s.upper
    const unloaded=1+.22*clamp((h-52000)/195000,0,1)
    const push=firing?force*s.thrust*power*unloaded/localMass:0
    const pressure=drag*f.vy*Math.abs(f.vy)*(key.down&&s.brakes?4.8:1)
    // The regulator decreases thrust near rated speed. It never adds lift.
    const verticalThrust=Math.cos(f.tilt)*push
    const recovery=cutoffBrake(f,h,firing,dt)
    const regulator=clamp((climbRating(f)-Math.abs(f.vy))/145,0,1)
    const governor=verticalThrust*f.vy<0?1:regulator
    f.vy+=dt*(verticalThrust*governor-gravity-pressure-recovery)
    f.wind=atmospheres[m.origin].drag&&h>4200&&h<100000?Math.sin(f.time*.43+f.id)*Math.min(26,h/1800)+weather.wind:0
    f.shear=shearAt(f,h)
    if(f.shear)f.wind=f.shear
    // Lateral control jets act through the heading. Releasing a key arrests
    // rotation only. No spring to upright and no invisible range wall.
    const sideForce=Math.sin(f.tilt)*(push*8.6+(f.fuel>0&&!f.disabled?44:0))*s.steer
    if(turning){
      // In thin air the jets no longer cancel tangential velocity. Ease the
      // vertical component out near insertion. No horizontal gain on cutoff.
      const lateral=push*Math.sin(f.tilt)*3.9
      f.vx=Math.min(m.orbitSpeed*1.04,f.vx+lateral*dt)
      if(f.vy>0){
        const distance=Math.max(0,m.peak*1000-h)
        f.vy=Math.min(f.vy,Math.sqrt(150*distance+480**2))
      }
      if(h>=m.peak*1000&&f.vx<m.orbitSpeed){
        f.y=m.peak*1000
        f.vy=Math.min(0,f.vy)
        if(firing)f.vy=0
      }
    }else f.vx+=dt*(sideForce+f.wind-f.vx*(.58+.21*Math.exp(-h/55000)))
    f.maxSide=Math.max(f.maxSide,Math.abs(f.x))
    if(f.job?.turnAt&&!f.returned){
      if(f.maxSide>=f.job.turnAt&&!f.outbound){
        f.outbound=true;signal('link');tip(f,'Beacon logged. Turn back toward the pad.',3)
      }
      if(f.outbound&&Math.abs(f.x)<=250){
        f.returned=true;signal('link');tip(f,'Back over Cape Sol',2)
      }
    }
    const speed=Math.hypot(f.vx,f.vy)
    if(!f.returning&&!f.disabled&&f.vy>=0)f.maxSpeed=Math.max(f.maxSpeed,speed)
    f.maxClimb=Math.max(f.maxClimb,f.vy)
    if(Math.abs(f.tilt)>2.94&&f.y>3000)f.inverted=true
    if(f.inverted&&Math.abs(f.tilt)<.2&&f.vy>0)f.recovered=true
    if(firing){
      // At altitude a throttled engine uses less propellant. A heavy turn
      // or collision costs speed, and returning to cruise demands a full burn.
      const a=ascentTuning
      const thin=clamp((h-a.economyStart)/(a.economyFull-a.economyStart),0,1)
      const metering=1-a.maxSavings*thin*(1-governor)
      const slip=f.power>0&&h>=a.slipstreamHeight?a.slipstreamFlow:1
      // A correctly aligned burn throttles back as the arc flattens.
      const guidance=turning?.61+.27*Math.abs(side):1
      const flow=dt*burnCost(f)*(boost?1.14:1)*metering*slip*guidance
      f.fuel=Math.max(0,f.fuel-flow)
      f.burnTime+=flow
    }
    if(key.down)f.coasted+=dt
    if(!turning)extendSky(f)
    if(!f.disabled&&!f.returning)thermal(f,speed,dt,signal)
    if(f.heat>=100)disableShip(f,'Overspeed. Ease off the booster and coast to cool the hull.')
    const inserted=!f.disabled&&f.y>=m.peak*1000&&f.vx>=m.orbitSpeed
    f.altitude=Math.max(f.altitude,Math.min(m.peak*1000-(inserted?0:1),f.y))
    if(!f.disabled&&f.gates<m.gates.length && f.altitude>=m.gates[f.gates]){
      f.gates++
      f.cross=f.time
      f.prize=gatePay(m,f.gates)
      f.gatePay+=f.prize
      f.aceBonus=!f.sim&&!f.damage&&f.hp>=s.maxHp?Math.ceil(f.prize/2):0
      if(f.aceBonus){f.aces++;f.acePay+=f.aceBonus}
      f.loot+=f.prize+f.aceBonus
      f.banked=f.loot
      signal('checkpoint')
    }
    // Capture the qualifying conditions once. Keep flying for records,
    // cash and altitude without risking the contract already earned.
    if(!f.disabled&&f.job)testProgress(f,key,dt,signal)
    if(!f.disabled&&f.job&&!f.testPass&&jobComplete(f)){
      f.testPass={time:f.time,altitude:f.altitude,burnTime:f.burnTime,centers:f.centers,
        kills:f.hunt?.kills,goldHooks:f.hoses?.gold}
      tip(f,'Test passed! Keep flying for a new record.',3)
      signal('win')
    }
    if(inserted){
      // A missed contract changes the receipt, never the transfer trajectory.
      if(f.job)f.win=!!f.testPass
      if(!f.open&&!f.job&&f.id===0)f.win=f.found>0
      return 'space'
    }
  }else if(f.phase==='free'){
    const braking=key.boost, steering=!!(side||vertical)
    const force=f.fuel>0?346*s.turn*s.thrust*s.vac/mass:0
    const wind=f.id===5?Math.sin(f.time*1.21)*102:f.id===7?Math.sin(f.time*.75)*66:0
    const drag=braking?7.3*s.brake:steering?.89:.14
    f.vx+=dt*((braking?0:side*force)+wind-f.vx*drag)
    f.vy+=dt*((braking?0:vertical*force)-f.vy*drag)
    const speed=Math.hypot(f.vx,f.vy)
    if(!braking){
      // A flywheel-like cruise floor keeps a released craft moving on the last vector.
      if(speed>380){f.vx*=380/speed;f.vy*=380/speed}
      if(!steering&&speed<85){
        const heading=speed<5?f.tilt:Math.atan2(f.vx,-f.vy)
        const v=Math.min(85,speed+105*dt)
        f.vx=Math.sin(heading)*v;f.vy=-Math.cos(heading)*v
      }
      const a=steering?Math.atan2(side,-vertical):Math.atan2(f.vx,-f.vy)
      if(steering)f.tilt+=Math.atan2(Math.sin(a-f.tilt),Math.cos(a-f.tilt))*dt*8*s.rot
    }
    f.tilt+=f.omega*dt;f.omega*=Math.exp(-dt*3.1)
    f.fire=braking?0:steering?.96:.29
    f.fuel=Math.max(0,f.fuel-dt*(braking?3.3:steering?3.7:.48)*s.burn*s.flow)
    thermal(f,speed,dt,signal)
    const goal=closest(f),d=dist(f,goal)
    f.hold=goal.dock&&d<105&&isDocked(f)?f.hold+dt:0
    if((goal.dock&&f.hold>.52)||(!goal.dock&&d<(f.id===2?109:s.magnet?136:72))){
      goal.done=true;f.found++;f.hold=0;signal('link')
      if(f.found===f.targets.length)return f.id===2?'land':done(true)
      tip(f,f.id===7&&f.found===2?'Courier located!':'Signal acquired',1.2)
    }
    if(f.fuel<=0)return done(false,'Fuel depleted. Coast between targets and brake in the ring.')
  }else{
    const thrust=(key.up||key.boost)&&f.fuel>0
    const moon=isMoon(f)
    steer(f,key,side,dt)
    const earth=isEarth(f),height=Math.max(0,f.y)
    const gravity=(moon?13.5:22.3)/(1+height/13000)**2
    const entry=earth?0:clamp((height-2500)/7500,0,1)
    const density=earth?1:Math.exp(-Math.max(0,height-2600)/(moon?2100:13800))
    f.wind=moon?0:isEarth(f)?Math.sin(f.time*.68)*9:(Math.cos(f.time*.83+1)*20+Math.sin(f.time*.32)*7)*Math.sqrt(density)
    f.vx+=dt*((f.fuel>0?(side*24+Math.sin(f.tilt)*(thrust?171:106))*s.turn/mass:0)+f.wind-f.vx*(moon?.94:1.12))
    const drag=(moon?.009:.035)*(s.brakes&&!moon?1.65:1)*density
    const braking=thrust?((moon?58:81)+entry*35)*Math.cos(f.tilt)*s.thrust/mass:0
    f.vy+=dt*(gravity+(key.down?26:0)-braking-f.vy*drag)
    if(s.plane&&f.vy>0&&density>.03){
      const lift=Math.min(11,Math.abs(f.vx)*.125+f.vy*.022)*density*Math.max(0,Math.cos(f.tilt))
      f.vy-=dt*lift;f.vx+=dt*Math.sin(f.tilt)*lift*1.8
    }
    f.fire=thrust?.96:0
    f.fuel=Math.max(0,f.fuel-dt*((thrust?4.1-2.95*entry:.055)+(side?.38:0)+Math.abs(Math.sin(f.tilt))*.26)*s.burn)
    if(!f.disabled)thermal(f,Math.abs(f.vy),dt,signal)
    if(f.heat>=100)disableShip(f,'Approach too fast. Pulse thrust before the needle reaches red.')
    if(f.y<=0){
      f.y=0
      if(f.disabled)return done(false,f.cause+' Ground impact.')
      const v=limits(f)
      if(Math.abs(f.pad-f.x)>v.w)return done(false,'Missed the platform. Line up over the striped deck first.')
      if(f.vy>v.y||Math.abs(f.vx)>v.x)return done(false,'Hard landing. Keep descent below '+Math.floor(v.y)+' m/s and drift below '+Math.floor(v.x)+' m/s.')
      if(Math.abs(pitchDeg(f))>v.angle)return done(false,'Tipped on touchdown. Level the capsule before landing.')
      return done(true)
    }
  }
  if(f.heat>=100&&f.phase==='free')return done(false,f.id===6?'Overheated. Fly through blue coolant cells.':'Overspeed. Coast to cool the hull.')
  if(!f.disabled&&f.fuel/f.capacity<.18&&!f.low&&f.stage===s.stages){signal('low');f.low=true}
  f.x+=f.vx*dt;f.y+=f.vy*dt*(f.phase==='land'?-1:1)
  if(f.phase==='rise'&&f.y<=0&&f.vy<0){
    f.y=0
    const cause=f.cause||(f.awaiting?'Staging missed. Release the dry stage with Space or the bolt.':f.fuel<=0?'Fuel exhausted.':'Watch your pitch and vertical speed.')
    return done(!!f.testPass,'Ground impact. '+cause)
  }
  if(f.disabled)return
  if(f.phase!=='rise')localTraffic(f)
  const candidates=f.phase==='rise'?(f.y>=f.m.turn?[]:nearbyAscentObjects(f)):f.items
  for(const j of candidates){
    if(j.used)continue
    if(j.loose){driftDebris(f,j,dt);continue}
    const rise=f.phase==='rise',land=f.phase==='land'
    if(rise&&(Math.abs(j.y-f.y)>6700||Math.abs(j.x-f.x)>495))continue
    const dy=rise?ascentDistance(j.y,f.y):(j.y-f.y)*(land?.75:1)
    if(Math.abs(dy)>Math.max(242,s.collect+210))continue
    const dx=objX(j,f.time)-f.x
    if(j.k==='heli'&&!j.heard&&Math.abs(dx)<375&&dy<225){
      j.heard=true
      signal('helicopter')
    }
    if(j.k==='ring'){
      if(Math.abs(dx)<j.r&&Math.abs(dy)<56)pickup(f,j,signal)
      continue
    }
    const hazard=hitObject(j)
    if(hazard){
      if(!collide(f,j,dx,dy,signal)&&rise&&!j.near&&Math.abs(dy)<8&&Math.abs(dx)<105&&f.y<94000){j.near=true;signal('near')}
      continue
    }
    // Project the contact point onto the remaining length of the rocket.
    let gap=Math.hypot(dx,dy)
    if(rise){
      const a=Math.sin(f.tilt),b=Math.cos(f.tilt)
      const tail=f.stage===s.stages?24:f.stage===1&&s.stages===3?164:96
      const extent=clamp(dx*a+dy*b,-tail,96)
      gap=Math.hypot(dx-a*extent,dy-b*extent)
    }
    if(gap<j.r+s.collect){
      const first=pickup(f,j,signal)
      if(first&&rise&&gap>j.r+31){
        f.pulled=(f.pulled||0)+1
        f.beam={x:objX(j,f.time),y:j.y,t:f.time,k:j.k}
      }
    }
  }
  if(f.hp<=0){
    const reason='Hull breached. Dodge hazards or equip a heat shield.'
    if(f.phase==='free')return done(false,reason)
    disableShip(f,reason)
  }
}

// Resolve contact in visible coordinates. Altitude is compressed on ascent.
const material={
  balloon:[.10,.28,4],blimp:[.53,.32,9],heli:[.53,.32,9],jet:[1.32,.42,16],
  scrap:[.42,.51,12],sat:[.74,.44,15],ufo:[.69,.55,13],rock:[1.75,.65,20]
}
function transferFuel(f,signal=()=>{}){
  if(!f||f.ended)return 0
  // Opening the sealed bottle is irreversible. Only fuel that fits is usable.
  const room=Math.max(0,f.capacity-f.fuel)
  const n=Math.min(f.spare,room)
  let message
  if(f.disabled)message='Pump offline · ship disabled'
  else if(f.sortie.reserveSpent||f.spare<.001)message='Reserve empty'
  else if(room<.05)message='Active tank full'
  else{
    f.fuel=Math.min(f.capacity,f.fuel+n)
    f.spare=0;f.sortie.reserveSpent=true
    f.low=f.fuel/f.capacity<.18
    f.awaiting=false;f.falling=false;f.cutTime=0;f.dropTime=0;f.waitDry=0
    if(f.phase==='space')f.dry=0
    f.pumped=(f.pumped||0)+n
    signal('latch')
    message='Transferred '+n.toFixed(1)+' · Reserve spent'
    f.transferNote={text:message,until:f.time+1.9}
    tip(f,message,1.9)
    return n
  }
  f.transferNote={text:message,until:f.time+1.5}
  tip(f,message,1.5)
  return 0
}
function driftDebris(f,j,dt){
  j.x+=j.vx*dt;j.y+=j.vy*dt
  j.spin+=j.rot*dt
  if((j.life-=dt)<0)j.used=true
}
function drawItem(j,x,y,s,t){
  // Landing and space renders already derive sprite size from the collision radius.
  const scale=j.band==null?s:s*aircraftScale(j.k)
  at(x,y,1,j.spin||0);token(0,0,j.k,scale,t,false,j.band==null?-1:pickupTier(j.y),j.remaining);end()
}
function collide(f,j,dx,dy,signal){
  const rise=f.phase==='rise',land=f.phase==='land'
  const scaleY=rise?launchScale(f):land?.75:1, sign=rise?-1:1
  const ax=Math.sin(f.tilt),ay=-sign*Math.cos(f.tilt)
  const long=rise&&f.stage<f.spec.stages
  const nose=rise?98:land?39:37
  const tail=long?(f.stage===1&&f.spec.stages===3?179:99):rise?15:36
  const arm=clamp(dx*ax+dy*ay,-tail,nose)
  const rx=arm*ax,ry=arm*ay
  const length=Math.hypot(dx-rx,dy-ry),radius=j.r+(long?25:23)
  if(length>=radius||j.loose)return false
  const nx=length?(dx-rx)/length:ax,ny=length?(dy-ry)/length:ay
  const [mass,bounce,damage]=material[j.k]
  const vehicle=f.spec.mass*(long?1.64:1)
  const inertia=vehicle*f.spec.inertia*((nose+tail)**2/12+450)
  const lever=sign*((arm-(nose-tail)*.5)*(ax*ny-ay*nx))
  const ux=j.vx??(j.dx?Math.cos(f.time*.73+j.y)*.73*j.dx:0)
  const uy=(j.vy||0)*scaleY
  const closing=(f.vx-ux)*nx+(f.vy*scaleY-uy)*ny+lever*f.omega
  if(closing<=0)return false
  if(j.tag)f.spent.add(j.tag)
  const impulse=(1+bounce)*closing/(1/vehicle+1/mass+lever*lever/inertia)
  f.vx-=impulse*nx/vehicle
  f.vy-=impulse*ny/(vehicle*scaleY)
  f.omega-=impulse*lever/inertia
  const t=(f.vx-ux)*ny-(f.vy*scaleY-uy)*nx
  Object.assign(j,{x:objX(j,f.time),dx:0,loose:true,life:5,spin:0,
    rot:clamp(t/(j.r*2),-4,4),vx:ux+impulse*nx/mass,vy:(uy+impulse*ny/mass)/scaleY})
  if(f.inv<=0){
    const severity=clamp(closing/110,.28,2.4)*(1+Math.abs(arm)/180)*(1+.22*(1-f.hp/f.spec.maxHp))
    f.damage=(f.damage||0)+1;f.hp-=Math.ceil(damage*severity*(f.spec.shield?.5:1)*(1-f.spec.protection))
    f.inv=.54;f.shake=5+7*severity;f.fault=.42
    f.contact=[rx+nx*21,sign*(ry+ny*21)]
    if(severity>1.16){
      f.faultName=arm<0?'Motor damaged':'Steering damaged'
      // A damaged gimbal can still fight a gust. Repeated hits cost hull
      // but never remove the last bit of control before the hull fails.
      f.nominal??={thrust:f.spec.thrust,turn:f.spec.turn}
      if(arm<0)f.spec.thrust=Math.max(f.nominal.thrust*.70,f.spec.thrust*.87)
      else f.spec.turn=Math.max(f.nominal.turn*.62,f.spec.turn*.82)
    }
    signal('hit');tip(f,severity>1.16?f.faultName:j.k==='balloon'?'Balloon clipped':'Contact  ·  '+j.k,1)
  }
  return true
}
