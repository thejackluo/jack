'use strict';
const carbon='#241e29',paper='#fffdf2',lime='#9bff62'
function steelBox(x,y,w,h){
  r(x,y+3,w,h,'#4e4b54',carbon,3,7)
  r(x,y,w,h,grad(x,y,x+w,y+h,'#ffffff','#bfbec3','#fff9ec','#86808a'),carbon,3,6)
  r(x+4,y+4,w-8,h-8,null,'#5f5865',1.8,3)
}
function face(x,y,R,fill){
  o(x,y,R+1,grad(x-R,y-R,x+R,y+R,'#fffdf4','#87838b','#e6dec3','#ffe8a0','#776d67'),carbon,3)
  o(x,y,R-5,fill,carbon,2)
}
function speedometer(x,y,s,f){
  at(x,y,s)
  const descent=f.phase==='land',vacuum=f.phase==='space'
  const speed=descent?Math.abs(f.vy):Math.hypot(f.vx,f.vy)
  const max=descent?Math.max(280,Math.ceil(entryLimit(f)/200)*200):vacuum?100*2**Math.max(0,Math.ceil(Math.log2(Math.max(1,speed)/94))):f.phase==='free'?400:f.y>=f.m.turn?Math.ceil(vLimit(f)/500)*500:Math.ceil((climbRating(f)+45)/400)*400
  const limit=vacuum?Infinity:f.limit||vLimit(f)
  face(0,0,103,grad(0,-95,0,100,'#e7e1d4','#fffef7','#fffbdc'))
  const sweep=1.48*Math.PI,angle=t=>Math.PI*.76+t*sweep
  for(let i=0;i<=40;i++){
    const a=angle(i/40)
    at(0,0,1,a)
    r(84,-3,9,6,i*max/40>=limit?'#dd4025':i*max/40>limit*.74?'#5ea548':'#d6cbb8')
    r(i%5===0?74:81,-1, i%5===0?18:11,i%5===0?3.4:2,carbon)
    end()
    if(i%5===0)label(Math.round(i*max/40),Math.cos(a)*56,Math.sin(a)*58,max>500?11:13,carbon)
  }
  if(!vacuum){
    at(0,0,1,angle(clamp(limit/max,0,1)))
    p('M98 -6L82 0L98 6Z','#e33027',carbon,1.3);end()
  }
  o(0,0,31,'#36516b',carbon,2.4)
  miniShip(f,0,0,.148)
  at(0,0,1,angle(clamp(speed/max,0,1)))
  p('M-16 -4 L83 0 L-16 4Z','#fc3526','#731a20',1.6);end()
  o(0,0,5,'#fbedd1',carbon,2)
  r(-42,45,84,28,ink,carbon,2,4)
  label(Math.round(speed),0,59,22,speed>limit?'#ff8b67':paper)
  label(f.phase==='space'?'km/s':descent?(f.vy<0?'↑ m/s':'↓ m/s'):'m/s',0,83,14,carbon)
  end()
}
function altimeter(x,y,h,f){
  const max=f.phase==='land'?f.startHeight:f.m.peak*1000
  const alt=clamp(f.phase==='free'?max:f.y,0,max)
  steelBox(x,y,59,h)
  const left=x+10,top=y+10,height=h-20
  r(left,top,39,height,grad(0,top,0,top+height,'#010309','#0b1233','#184986','#68adf7','#d6f1ff'),carbon,3)
  c.save();c.beginPath();c.rect(left+1,top+1,37,height-2);c.clip()
  for(let i=0;i<32;i++)o(left+2+(i*19.56)%36,top+8+(i*53.14)%(height*.46),.9,'#ffffffd6')
  if(f.phase==='land')planet(left+20,top+height-18,21,f.m.body)
  else planet(left+20,top+20,14,'moon')
  if(f.phase!=='land'&&atmospheres[f.m.origin].drag)for(let i=0;i<4;i++)cloudTile(left+(i%2)*37,top+height*(.94-i*.047),57,i,.94)
  p('M'+left+' '+(top+height-21)+'l10 -7 12 9 10 -12 12 5v31h-46Z','#bf8d6a',carbon,1)
  for(let j=1;j<25;j++)r(left,top+height*j/25,j%5===0?10:4,1.5,'#f5edd4')
  const tape=h=>f.phase==='rise'?Math.pow(h/max,.61):h/max
  if(f.phase==='rise')for(let gate of f.m.gates){
    const finished=gate<=f.altitude
    r(left,top+height-18-(height-36)*tape(gate)-1.5,39,[32000,95000,211000,400000].includes(gate)?4.5:2.5,finished?'#91dc71':'#ffdb19','#624519',.85)
  }
  c.restore()
  const position=top+height-18-(height-36)*tape(alt)
  miniShip(f,left+19,position,.096)
  // Blue is the moving vehicle. Red is always the previous launch record.
  if(f.phase==='rise'){
    const record=f.previousBest||Math.max(0,f.altitude)
    const high=top+height-18-(height-36)*tape(Math.min(record,max))
    const yTab=clamp(high,top+66,y+h-191)
    // Keep the flag above the fuel tank on low flights. The leader stays
    // on the steel edge, with the line fixed to the true altitude.
    const tip=x-9
    r(tip-2,Math.min(yTab,high),5,Math.abs(yTab-high)+1,'#ff3342','#5e121b',1.7)
    r(tip-2,high-4,70,8,'#fb2738','#520d14',2.2)
    r(tip,high-2,66,2,'#ffb294')
    p('M'+(x+69)+' '+(high-10)+'l-15 10 15 10Z','#ff4146','#4c101b',2.2)
    if(f.y<f.m.turn||W/H>=.92){
      at(tip,yTab)
      p('M0 0L-13 -21H-126V21H-13Z',grad(0,-21,0,21,'#ee5350','#c12125','#8d171e'),'#411625',2.6)
      p('M-122 -17H-14L-5 -3',null,'#ffae90',1.6)
      label(f.previousBest?'RECORD':'PEAK',-69,-8,12,'#ffdeb2')
      label(kmText(record),-69,8,17,paper,'center','#6c111a',2)
      end()
    }
  }
  p('M'+(x-5)+' '+(position-9)+'l17 9 -17 9Z','#7eeeff',carbon,2)
  steelBox(x-92,y+h+2,151,53)
  const land=f.phase==='land'&&alt<10000
  const number=land?String(Math.floor(alt)).padStart(4,'0'):String(Math.floor(alt/100)).padStart(4,'0')
  for(let i=0;i<4;i++){
    const dx=x-84+i*23+(!land&&i===3?11:0)
    r(dx,y+h+11,23,35,grad(0,y+h+11,0,y+h+45,'#a5a19b','#fffcdf','#e8e4d7'),carbon,2)
    label(number[i],dx+11,y+h+29,24,carbon)
    if(i===3&&!land)o(dx-5.5,y+h+41,4.7,carbon,ivory,.9)
  }
  label(land?'m':'km',x+35,y+h+31,17,carbon)
}
function meter(x,y,w,h,title,fraction,fill,segments){
  steelBox(x,y,w,h)
  label(title,x+w/2,y+20,15,carbon)
  const dy=(h-39)/segments
  r(x+8,y+30,w-16,h-37,carbon)
  for(let j=0;j<segments;j++){
    const active=fraction*segments>j+.001
    r(x+10,y+h-8-(j+1)*dy,w-20,dy-1.6,active?fill:'#424451')
    if(active)r(x+12,y+h-8-(j+1)*dy,w-24,1.7,'#ffffff99')
  }
}
function radar(f){
  face(88,174,79,'#202639bc')
  at(88,174)
  for(let i of [25,49,71])o(0,0,i,null,'#d7e5ef91',1.3)
  p('M-74 0H74 M0 -74V74',null,'#deeaff92',1.5)
  at(0,0,1,f.time*1.6)
  p('M0 0 L70 -19 Q75 -12 73 0Z','#94fcce2c',null)
  r(0,0,73,1,'#b7ffe780');end()
  if(f.phase==='land')r((f.pad-f.x)*.074-8,59,16,5,lime,carbon,1)
  for(let j of [...f.items,...f.targets]){
    if(j.used||j.done)continue
    const n=f.phase==='rise',xx=(objX(j,f.time)-f.x)*(n?.078:.058),yy=(j.y-f.y)*(n?-.0054:f.phase==='land'?-.063:.058)
    if(Math.hypot(xx,yy)>69)continue
    if(j.k==='coin')label('$',xx,yy,17,'#ffe45e','center',carbon,2.6)
    else if(j.k==='ring'||!j.k)o(xx,yy,7,null,'#ffdc2f',3.3)
    else if(['gas','cool','dash'].includes(j.k))r(xx-4,yy-5,8,11,j.k==='gas'?'#ff8266':'#7dfaff',carbon,1)
    else if(j.k==='ufo')o(xx,yy,7,'#89fbdf',carbon,1.4,3.8)
    else o(xx,yy,4.7,'#ff675d',carbon,1.4)
  }
  at(0,0,1,f.tilt);p('M0 -10 L7 7L0 4L-7 7Z',paper,carbon,2);end()
  end()
}
function checkmark(y,done,str){
  r(12,y-10,20,20,'#fffdf2e0',carbon,2,2)
  if(done){at(22,y);p('M-11 -1L-2 8L13 -12',null,carbon,8);p('M-11 -1L-2 8L13 -12',null,lime,5);end()}
  label(str,43,y,19,done?'#d6ff9e':paper,'left',carbon,4)
}
// Compare splits with the best complete run on this save. An escaped
// scout has no split, so it never looks like a faster kill.
function paceStrip(f,prize){
  if(f.testFail)return
  const best=f.personalBest,pass=f.testPass
  const last=f.splits.length-1,split=f.splits[last],prior=best?.splits[last]
  let text,color=ice
  if(pass){
    const t=Math.round(pass.time*100),record=best&&t<best.finish
    text=(record?'New best ':'Clear ')+courseTime(t)
    if(record)color=lime
  }else if(split!=null&&prior!=null&&(!prize?.seconds||f.time-split/100<2)){
    const gap=split-prior
    text='Split '+(last+1)+'   '+(gap>0?'+':gap<0?'−':'')+courseTime(Math.abs(gap))
    color=gap<=0?lime:'#ffc68a'
  }else if(prize?.seconds&&!f.rig?.perks?.includes(f.job.id)){
    const left=prize.seconds-f.time
    text=left>0?'Upgrade   '+left.toFixed(1)+' s left':'Upgrade time up'
    color=left>0?gold:ice
  }else if(best)text='Best   '+courseTime(best.finish)
  if(!text)return
  r(-111,44,222,31,'#15283a',ink,3,4)
  label(text,0,59,17,color)
}
function waypointDial(f,mobile){
  const next=f.course[f.cleared],award=precisionAwards[f.job.id]
  const compact=!mobile&&innerHeight<=520
  at(mobile?W-190:W*.5,(mobile?222:compact?135:120)+deckTop,mobile?.84:compact?1.26:1)
  steelBox(-137,-43,274,88)
  r(-130,-36,260,74,'#15283a',carbon,1,3)
  const progress=f.cleared+'/'+f.course.length
  const quota=(count,goal)=>count>=goal?count+' ✓':count+'/'+goal
  const left=f.hunt?'UFO '+quota(f.hunt.kills,f.hunt.need):f.hoses?'Hoses '+quota(f.hoses.count,3):'Gates '+progress
  const right=f.hunt?'Lock '+Math.floor(100*f.hunt.lock/f.hunt.dwell)+'%':
    f.hoses?'Gold '+quota(f.hoses.gold,award.hooks):'Gold '+(award?quota(f.centers,award.hits):f.centers)
  label(left,-117,-19,18,paper,'left')
  label(right,116,-19,18,'#ffdd67','right')
  paceStrip(f,award)
  if(!next||f.testFail||f.testPass){
    label(f.testFail?'Test missed':f.testPass?'Test passed':'Course clear',0,13,20,f.testFail?'#ff9983':lime)
  }else{
    const dx=waypointX(next,f.time)-f.x
    const toGo=next.y-f.y,k=Math.min(.35,61/next.r)
    const width=next.r*k,core=next.core*k
    r(-118,0,236,7,'#485a6f',ink,1)
    r(-width,-1,width*2,9,'#52dce7')
    if(f.hoses?.ready)r(-width,-1,width*2,9,lime)
    if(!f.hunt)r(-core,-1,core*2,9,'#ffbe3d')
    else if(f.hunt.inRange)r(-width,-1,width*2*f.hunt.lock/f.hunt.dwell,9,'#b1ff77')
    const offset=clamp(-dx*k,-116,116)
    at(offset,3)
    p('M-7 -10L0 -4L7 -10V10L0 5L-7 10Z',paper,carbon,1.8)
    end()
    const offsetText=Math.abs(dx)<1?'On center':Math.round(Math.abs(dx))+' m '+(dx<0?'W':'E')
    label((toGo<1000?Math.round(toGo)+' m':(toGo/1000).toFixed(1)+' km')+' up',-117,24,17,ice,'left')
    label(offsetText,117,24,17,Math.abs(dx)<=next.core?'#ffde63':Math.abs(dx)<=next.r?lime:paper,'right')
  }
  end()
}
// The HTML touch targets follow the exact canvas origin, including safe insets.
function hullControls(x,base,k,h){
  const node=$('hullButtons')
  const left=Math.round(Math.max(4,(x+28*k)*scale-22))
  const bottom=Math.round(innerHeight-(base-h*k)*scale+6)
  if(node.style.left!==left+'px')node.style.left=left+'px'
  if(node.style.bottom!==bottom+'px')node.style.bottom=bottom+'px'
}
function instruments(f){
  if(f.strip){runwayInstruments(f);return}
  if(f.phase==='space'){spaceInstruments(f);return}
  const mobile=W/H<.92,touch=isTouchDeck(),compact=touch&&!mobile&&innerHeight<=520
  const k=mobile?.74:compact?1.09:1,base=H-(touch?(keyStrip||82)/scale:17),margin=(mobile?13:24)+deckSide
  at(margin,17+deckTop,k)
  sprite('cash',4,-5,46,43)
  label((save.credits+f.loot-f.banked+(f.timePay||0)+(f.skillPay||0)).toLocaleString('en-US'),59,17,31,'#defca5','left',carbon,5)
  o(25,62,15,paper,carbon,2);r(21,41,8,5,steel,carbon,1)
  at(25,62);c.rotate(f.total*TAU/60);p('M0 2V-12',null,carbon,2);end()
  p('M25 62L34 64',null,carbon,2)
  label(Math.floor(f.total/60)+':'+String(Math.floor(f.total%60)).padStart(2,'0'),59,62,30,paper,'left',carbon,5)
  if(f.sortie.timePay)label('+'+f.sortie.timePay+' cr',156,62,18,'#c8fa95','left',carbon,4)
  if(f.spec.radar||f.phase!=='rise')radar(f)
  else{
    label(f.zone||'On pad',10,128,22,ivory,'left',carbon,4)
    label('Peak  '+(f.altitude/1000).toFixed(2)+' km',10,164,20,paper,'left',carbon,4)
    label('Climb  '+Math.round(f.vy)+' m/s',10,196,20,paper,'left',carbon,4)
    label(f.disabled?'Disabled':f.fire?'Engine on':f.awaiting?'Stage dry':f.falling?'Falling':'Coasting',10,228,20,f.fire?lime:gold,'left',carbon,4)
  }
  const land=f.phase==='land',rise=f.phase==='rise'
  // Short screens put the objectives beside the radar. Leave the strip
  // immediately above Hull clear for the two 44 px controls.
  if(compact)at(195,-179)
  label(f.sim?'Simulator':f.job?f.job.name:f.open?(land?bodies[f.port].name:'Free flight'):f.m.name,10,282,24,paper,'left',carbon,5)
  if(rise){
    if(f.job){
      checkmark(318,f.altitude>=f.job.h*1000,'Reach '+f.job.h+' km')
      label(testStatus(f),10,350,18,f.testPass?lime:f.testFail?'#ff8b79':gold,'left',carbon,4)
    }else if(f.open){
      label('Gate  '+f.gates+' / '+gateKm.length,10,318,21,paper,'left',carbon,4)
      label('Drift  '+Math.round(f.vx)+' m/s',10,350,19,ice,'left',carbon,4)
    }else{
      checkmark(318,f.gates===gateKm.length,'Checkpoints '+f.gates+'/'+gateKm.length)
      if(!f.id)checkmark(350,!!f.found,'Catch a gold ring')
      checkmark(f.id?350:382,f.y>=f.m.peak*1000,'Reach '+f.m.peak+' km')
    }
    const yy=f.id||f.open||f.job?385:417
    const next=f.m.gates[f.gates]/1000
    if(next)label('Next  '+next+' km  +'+gatePay(f.m,f.gates+1),10,yy,18,'#ffeb88','left',carbon,4)
    if(f.shear)label('Wind '+(f.shear>0?'→':'←')+' '+Math.round(Math.abs(f.shear))+' m/s²',10,yy+32,19,'#acf8ff','left',carbon,4)
    else if(f.recordAt)label('New best  '+kmText(f.altitude),10,yy+32,18,'#ff9b94','left','#500d1c',4)
    if(Math.abs(f.x)>100){
      const offset=Math.abs(f.x)
      label((offset<1000?Math.round(offset)+' m':(offset/1000).toFixed(2)+' km')+(f.x<0?' west':' east'),10,yy+(f.recordAt||f.shear?64:32),18,ivory,'left',carbon,4)
    }
  }else if(!land){
    const q=closest(f)
    checkmark(318,!f.sim||!!q&&dist(f,q)<105,f.sim?'Approach station':'Reach '+f.m.peak+' km')
    checkmark(350,isDocked(f)&&q?.dock&&dist(f,q)<105,q?.dock?'Brake under 70 m/s':f.id===2?'Reach the Moon':'Targets '+f.found+'/'+f.targets.length)
    if(q)label(Math.round(dist(f,q))+' m  to target',12,385,20,'#ffe58f','left',carbon,4)
  }else{
    const v=limits(f)
    if(!isEarth(f))label(f.y>12000?(isMoon(f)?'Orbital descent':'Atmospheric entry'):f.y>2800?'Braking corridor':'Final approach',12,511,19,gold,'left',carbon,4)
    checkmark(317,Math.abs(f.x-f.pad)<=v.w,'Over landing pad')
    checkmark(347,Math.abs(f.vx)<v.x,'Drift < '+Math.floor(v.x)+' m/s')
    checkmark(377,Math.abs(pitchDeg(f))<=v.angle,'Tilt ≤ '+v.angle+'°')
    if(f.y>2800)checkmark(407,Math.abs(f.vy)<=f.limit,'Stay under '+Math.floor(f.limit)+' m/s')
    else checkmark(407,f.vy<=v.y,'Land < '+Math.floor(v.y)+' m/s')
    label('Drift  '+Math.round(f.vx)+' m/s',12,446,19,paper,'left',carbon,4)
    if(!isMoon(f))label('Wind  '+(f.wind>0?'→':'←')+' '+Math.round(Math.abs(f.wind)),12,477,19,'#ffd092','left',carbon,4)
  }
  if(compact)end()
  end()
  at(W-margin,base,k)
  const mapHeight=(base-(compact?135:93)-deckTop)/k-58
  altimeter(-59,-mapHeight-57,mapHeight,f)
  const fuel=f.fuel/(f.capacity||f.spec.tank)
  meter(-121,-192,57,132,'FUEL',fuel,fuel<.2?'#ff5743':'#ecac32',12)
  label(Math.ceil(f.fuel)+' / '+Math.ceil(f.capacity),-95,-211,17,paper,'center',carbon,4)
  speedometer(-245,-87,.84,f)
  end()
  hullControls(margin,base,k,164)
  at(margin,base,k)
  meter(0,-164,56,164,'HULL',f.hp/f.spec.maxHp,f.hp>25?'#67d64a':'#ff5743',15)
  if(f.phase==='rise'){
    if(f.boostMax)meter(62,-125,61,125,'BOOST',f.boost/f.boostMax,'#57d6ff',10)
    label('STAGE '+f.stage+'/'+f.spec.stages,64,-146,19,paper,'left',carbon,4)
  }
  if(!rise||f.heat>1)meter(rise?130:62,-125,56,125,'HEAT',f.heat/100,f.heat>65?'#ff4f3c':'#f1a94b',10)
  end()
  const checkpoint=rise&&f.time-f.cross<1.6
  const precise=f.job?.id===12&&!f.testFail&&stageReady(f)
  const notice=f.transferNote?.until>f.time?f.transferNote.text:precise?(touch?'Tap the bolt now!':'Separate now!'):f.disabled?'Ship disabled · Falling to ground':f.awaiting?(touch?'Stage empty! Tap the bolt':'Stage empty! Press Space to separate'):f.warn==='heat'?(land?'HOT!  Brake now':f.id===6&&!rise?'HEAT  ·  Find coolant':'HOT!  Coast to cool'):
    f.warn==='speed'?(land?'Brake now':rise?'Over speed  ·  Coast':'Over speed  ·  Brake'):
    rise&&f.falling&&f.dropTime>2.4?(f.spare>0?'Falling · Transfer reserve fuel':'Falling · '+kmText(f.y)+' to ground'):checkpoint?checkpointName(f.m,f.gates-1)+'  +'+f.prize+(f.aceBonus?'   Ace +'+f.aceBonus:' banked'):rise&&f.recordAt&&f.time-f.recordAt<1.65?'New altitude record!':f.timer>0?f.notice:
    stageReady(f)&&f.manual?(touch?'Tap the bolt to stage':'Space to separate'):''
  if(notice){
    const textScale=Math.min(1,(W*.70)/(notice.length*14))
    // On portrait displays, clear both the tank readout and the repair switch.
    const bottomY=mobile?Math.min(base-276*k,H*.645):base-218*k
    label(notice,W/2,rise?(mobile?H*.425:f.job?(compact?264:224):137):bottomY,25*textScale,f.warn?'#ffbb86':checkpoint?'#ffed46':paper,'center',carbon,5*textScale)
  }
  if(f.course)waypointDial(f,mobile)
  // Gyro card and the next limit are visible without moving a hand off the controls.
  const hudScale=mobile?.70:compact?1.21:1
  const besidePump=mobile&&f.spare>=.001
  at(W*(besidePump?.45:.5),(mobile?129:45)+deckTop,hudScale)
  if(besidePump)c.scale(.86,1)
  if(rise&&f.y>=f.m.turn){
    const speed=f.vx/1000,target=f.m.orbitSpeed/1000
    steelBox(-157,-27,314,101)
    r(-148,-19,296,85,'#162433')
    label('ORBIT   /   '+f.m.peak+' KM',0,-2,18,ice)
    label(speed.toFixed(2)+' / '+target.toFixed(1)+' km/s →',0,26,23,speed>=target?lime:gold)
    r(-131,47,262,7,'#3b4e60');r(-131,47,262*clamp(speed/target,0,1),7,speed>=target?lime:gold)
  }else if(land||rise){
    const degrees=pitchDeg(f)
    steelBox(-119,-27,238,54)
    r(-111,-19,222,39,'#272d36',carbon,1,2)
    for(let i=-5;i<=5;i++)r(i*11-54,-8,1.5,i%5?7:15,paper)
    const v=-54+clamp(degrees/45,-1,1)*52
    p('M'+v+' -2l-6 14h12Z',land&&Math.abs(degrees)>limits(f).angle?'#ff6459':gold,null)
    label((degrees>0?'+':'')+degrees+'°',55,1,24,'#ffdc83')
  }else{
    label(closest(f)?.dock?'HOLD BRAKE TO DOCK':'TRACK THE BEACON',0,3,20,ivory,'center',carbon,5)
  }
  if(land||f.warn)label('Limit  '+Math.floor(f.limit)+' m/s',0,47,19,f.warn?'#ffc383':paper,'center',carbon,4)
  end()
}
