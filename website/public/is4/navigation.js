'use strict';
const brass='#ffdc59',chalk='#f5fbff',signalBlue='#6cfcff'
function starsheet(w,h,seed=421){
  const rand=random(seed)
  for(let i=0;i<320;i++){
    const x=rand()*w,y=rand()*h
    if(i%27===0)star(x,y,rand()*3+2,'#fffae5',null,0,4,.22)
    else o(x,y,.4+rand()*.95,i%2?'#9cc8daac':'#f9ffffc4')
  }
}
function drawMap(el,flight,target,small=false){
  if(!el?.getContext)return
  const old=c;c=el.getContext('2d')
  const w=el.width,h=el.height,sky=flight?.worlds||ephemeris(save.epoch||0)
  c.lineCap=c.lineJoin='round'
  r(0,0,w,h,grad(0,0,w,h,'#101428','#203457','#101427'))
  starsheet(w,h)
  if(!flight&&!save.medals.includes(9)){
    const x=w*.24,y=h*.58,tx=w*.81,ty=h*.38
    c.setLineDash([6,7])
    o(x,y,h*.34,null,'#89b2cd88',2)
    p('M'+x+' '+y+'Q'+(w*.46)+' '+(h*.11)+' '+tx+' '+ty,null,'#e2cb79',2.4)
    c.setLineDash([])
    planet(x,y,h*.245,'earth');planet(tx,ty,h*.105,'moon')
    const u=Math.min(1,Math.sqrt(save.bestAlt/cruise))
    o(x+h*(.25+.09*u),y,5,brass,ink,2)
    const size=small?19:27
    label('EARTH',x,y+h*.33,size,paper)
    label('MOON',tx,ty+h*.19,size,paper)
    label(bodies[1].orbit.toLocaleString('en-US')+' km',w*.60,h*.80,size,brass)
    c=old;return
  }
  const centerY=h*.50,centerX=w*.50
  const far=flight?Math.max(17300*mapScale,Math.hypot(flight.x,flight.y)*1.13):17300*mapScale
  const scale=h*.5/far
  const stretch=small?1.52:1.04
  const sx=x=>centerX+scale*x*stretch,sy=y=>centerY+scale*y
  const sizes=small?[7,4,6,6,14,14,10,11,8,6]:[16,9,13,10,21,21,17,16,14,12]
  const points=sky.map(q=>({x:sx(q.x),y:sy(q.y),id:q.id}))
  for(let i=0;i<16;i++){
    const x=i*w/16
    r(x,0,1.3,h,'#82aaba21');r(0,i*h/16,w,1.3,'#82aaba21')
  }
  for(const q of sky){
    if(q.id===5)continue
    const base=points[0],x=q.id===1?base.x:centerX,y=q.id===1?base.y:centerY
    const radius=q.b.orbit*scale
    if(q.id===1)c.setLineDash([3,5])
    o(x,y,radius*stretch,null,'#83adc770',small?1:1.8,radius)
    c.setLineDash([])
  }
  const rng=random(249)
  for(let i=0;i<165;i++){
    const a=TAU*rng(),d=bodies[3].orbit+(rng()-.5)*1220*mapScale
    o(sx(Math.cos(a)*d),sy(Math.sin(a)*d),rng()*1.7+.3,'#d7cdb078')
  }
  const dest=points[target]
  if(flight){
    const px=sx(flight.x),py=sy(flight.y)
    c.setLineDash([6,8])
    p('M'+px+' '+py+'L'+dest.x+' '+dest.y,null,brass,2)
    c.setLineDash([])
    const curve=trajectory(flight,160,flight.plan?(flight.plan.duration-flight.plan.elapsed)/160:.26)
    c.beginPath();c.moveTo(px,py)
    for(const z of curve)c.lineTo(sx(z.x),sy(z.y))
    c.setLineDash([3,6]);c.strokeStyle=signalBlue;c.lineWidth=2.6;c.stroke();c.setLineDash([])
  }
  const occupied=[]
  if(flight)occupied.push([sx(flight.x)-13,sy(flight.y)-15,sx(flight.x)+13,sy(flight.y)+15])
  for(const q of sky){
    const {x,y,id}=points[q.id],size=sizes[id]
    if(id===target)o(x,y,size+8,null,brass,small?2:3)
    planet(x,y,size,q.b.art)
    const radius=size+(id===target?9:4)
    occupied.push([x-radius,y-radius,x+radius,y+radius])
  }
  if(!small){
    // Place text after the bodies so moving moons never obscure a destination name.
    c.font='bold 19px Panel, Flight, sans-serif'
    const order=[sky[target],...sky.filter(q=>q.id!==target)]
    for(const q of order){
      const {x,y,id}=points[q.id],size=sizes[id]+(id===target?14:9)
      const width=c.measureText(q.b.name).width
      const dir=x<=centerX?-1:1
      let place=null
      for(const gap of [0,20,45,75,105,135]){
        for(const [a,b] of [[dir,0],[-dir,0],[0,-1],[0,1],[dir,-1],[-dir,-1],[dir,1],[-dir,1]]){
          const xx=x+a*(size+gap+width/2),yy=y+b*(size+gap+10)
          const box=[xx-width/2-4,yy-13,xx+width/2+4,yy+13]
          if(box[0]<5||box[1]<5||box[2]>w-5||box[3]>h-35)continue
          if(occupied.some(t=>box[0]<t[2]&&box[2]>t[0]&&box[1]<t[3]&&box[3]>t[1]))continue
          place={xx,yy};occupied.push(box);break
        }
        if(place)break
      }
      if(place)label(q.b.name,place.xx,place.yy,19,id===target?brass:chalk,'center','#0d1225',5)
    }
  }
  if(flight){
    at(sx(flight.x),sy(flight.y),1,flight.tilt)
    p('M0 -14L10 11L0 6L-10 11Z',signalBlue,carbon,2.4);end()
  }
  if(!small){
    label('SOL  /  04',18,24,17,'#90c0d8','left')
    label(flight?'PREDICTED COAST':'ORBITAL CHART',18,h-20,15,signalBlue,'left')
    label('◎  '+bodies[target].name.toUpperCase(),w-18,h-20,16,brass,'right')
    el.onclick=event=>{
      const box=el.getBoundingClientRect()
      const x=(event.clientX-box.left)*w/box.width,y=(event.clientY-box.top)*h/box.height
      const near=points.sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0]
      if(Math.hypot(x-near.x,y-near.y)<47)action('plot',near.id)
    }
  }
  c=old
}
function drawSpace(f,t){
  if(f.entry)return approachScene(f,t)
  const closest=closestWorld(f),distance=rangeTo(f,closest)
  // Blend toward a wider, world-centred camera near the parking ring.
  // Fade back to the ship on departure, including at the end of time warp.
  const orbit=closest.b.r+parkingHeight(closest)
  const focus=1-ease(orbit*1.08,orbit*2.35,distance+closest.b.r)
  const normal=clamp(W/1370,.58,.88)
  const s=mix(normal,Math.min(1.25,Math.min(W*.343,H*.295)/orbit),focus)
  const cx=W*.5+(f.x-closest.x)*s*.50*focus,cy=H*.518+(f.y-closest.y)*s*.50*focus
  r(0,0,W,H,grad(0,0,W*.5,H,'#060915','#10213f','#13112a'))
  const fog=colors[closest.b.art][1]
  const dx=closest.x-f.x,dy=closest.y-f.y
  const glow=c.createRadialGradient(cx+dx*.13,cy+dy*.13,4,cx+dx*.13,cy+dy*.13,Math.max(W,H)*.8)
  glow.addColorStop(0,fog+'46');glow.addColorStop(1,fog+'00')
  c.save();c.globalAlpha=clamp(1-distance/3800,0,1)
  r(0,0,W,H,glow);c.restore()
  const rng=random(6349^f.seed)
  const mod=(a,b)=>((a%b)+b)%b
  for(let i=0;i<300;i++){
    const z=.03+rng()**4*.7
    const x=mod(rng()*W-f.x*z,W+30)-15,y=mod(rng()*H-f.y*z,H+30)-15
    if(i%27===0)star(x,y,3.8+1.6*Math.sin(t+i),paper,null,0,4,.18)
    else if(z>.5){
      at(x,y,1,Math.atan2(f.vy,f.vx))
      r(0,0,1.7+Math.min(96,Math.hypot(f.vx,f.vy)*.031),1.56,'#beddfbba');end()
    }else o(x,y,.7+z*2,i%3?'#afcfecab':paper)
  }
  // Local material orbits with the nearby world. The belt is denser than open space.
  if(distance<1520){
    const id=closest.id
    const px=cx+dx*s,py=cy+dy*s,rad=closest.b.r*s
    c.save()
    c.globalAlpha=clamp(1.3-distance/1220,0,1)*.70
    if(id===5){
      for(let j=0;j<90;j++){
        const a=j*2.39,range=rad+((t*64+j*97)%1070)
        at(px+Math.cos(a)*range,py+Math.sin(a)*range,1,a)
        r(0,0,20+(j%8)*6,2,'#ffb13b8a');end()
      }
    }else if(id===4||id===6||id===3){
      for(let j=0;j<153;j++){
        const d=rad+19+(j*739.11)%841,a=j*2.39+t*(8250/(d*d))
        const x=px+Math.cos(a)*d,y=py+Math.sin(a)*d*.92
        if(id===4){at(x,y,1,a);r(0,0,1.8,12+j%17,'#ffc177a6');end()}
        else star(x,y,1.9+(j%3)*1.3,id===6?'#7bdced':'#b89b8e',null,0,4,.65,a)
      }
    }
    c.restore()
  }
  const screenX=q=>cx+(q.x-f.x)*s,screenY=q=>cy+(q.y-f.y)*s
  for(const w of f.worlds){
    const x=screenX(w),y=screenY(w),R=w.b.r*s
    if(x<-R-330||x>W+R+330||y<-R-330||y>H+R+330)continue
    const isTarget=f.target===w.id
    const halo=R+portRadius(w)*s
    c.setLineDash([12,10])
    o(x,y,halo,'#ffdf7207',isTarget?brass:'#d9e3ed75',2.5)
    c.setLineDash([])
    if(w.id!==5){
      o(x,y,R+5,null,colors[w.b.art][0]+'69',6)
      const path=ephemeris(f.epoch+7)[w.id]
      c.setLineDash([4,12]);p('M'+x+' '+y+'L'+screenX(path)+' '+screenY(path),null,'#ffffff8a',2);c.setLineDash([])
    }
    planet(x,y,R,w.b.art)
    if(w.id===4||w.id===6){
      at(x,y,1,-.28)
      for(let j=0;j<4;j++)o(0,0,R*(1.3+j*.045),null,colors[w.b.art][0]+'8e',2,R*.22+j*4)
      end()
    }
    if(w.id===2){
      at(x,y,1,-.38)
      r(-3,-R-148,6,149,steel,carbon,2)
      r(-1,-R-148,2,149,ivory)
      r(-18,-R-155,36,13,gold,carbon,2)
      r(-11,-R-14-(t*26)%128,22,18,ice,carbon,2,3)
      end()
    }
    label(w.b.name,x,y,23,isTarget?brass:paper,'center',carbon,5)
    const a=t*.053+w.id*2.7
    const u=x+Math.cos(a)*(R+91*s),v=y+Math.sin(a)*(R+91*s)
    if(save.relays.includes(w.id))drawCraft(1,x-Math.cos(a)*(R+126*s),y-Math.sin(a)*(R+126*s),.35,a*.65,t,0)
    station(u,v,.33,t)
    label(w.b.port,u,v+42,16,ivory,'center',carbon,4)
  }
  if(!f.plan&&f.holding==null)for(const j of f.items){
    const x=cx+(objX(j,f.time)-f.x)*s,y=screenY(j)
    if(!j.used&&x>-80&&x<W+80&&y>-80&&y<H+80)
      drawItem(j,x,y,s*(hitObject(j)?j.r/37:1),t)
  }
  if(f.scan&&!f.surveyed.has(f.target)){
    const x=screenX(f.scan),y=screenY(f.scan),angle=Math.atan2(y-cy,x-cx)
    if(Math.hypot(x-cx,y-cy)<1800){
      if(f.target===4){planet(x,y,54*s,'moon');label('Europa',x,y+79*s,19,paper,'center',carbon,3)}
      o(x,y,155*s,'#7ddbff0a',signalBlue,2.6)
      label('SCAN  '+Math.round(100*f.scanTime/1.8)+'%',x,y-164*s,19,signalBlue,'center',carbon,4)
      at(cx,cy,1,angle);p('M174 0L163 -8V8Z',signalBlue,carbon,2);end()
    }
  }
  for(const [i,z] of f.trail.entries())o(screenX(z),screenY(z),1.1+2*i/f.trail.length,'#f9f9e580')
  f.localPath=null
  if(!f.plan&&distance<2400&&(f.holding!=null||closest.id!==8)){
    f.localPath=localOrbit(f,closest)
    orbitTrace(f.localPath,screenX(closest),screenY(closest),s)
  }else{
    if(!f.predicted||f.epoch>f.nextPath){
      f.predicted=trajectory(f,55,.16);f.nextPath=f.epoch+.07
    }
    for(const z of f.predicted)o(screenX(z),screenY(z),2.65,signalBlue,'#0e454f',1)
  }
  const dest=f.worlds[f.target],theta=Math.atan2(dest.y-f.y,dest.x-f.x)
  const v=Math.hypot(f.vx,f.vy)
  if(v>4){
    at(cx,cy,1,Math.atan2(f.vy,f.vx))
    p('M98 -8L116 0L98 8L103 0Z',paper,carbon,2);end()
  }
  at(cx,cy,1,theta)
  p('M126 -13L156 0L126 13L132 0Z',brass,carbon,3);end()
  if(f.inv>0)c.globalAlpha=.68+.25*Math.sin(t*46)
  if(f.release)separationScene(f,cx,cy,rocketScale(),t)
  at(cx,cy,rocketScale(),f.tilt)
  if(f.retro)side(()=>{at(36,-73,.37,Math.PI-.30);plume(0,0,1,t,1.24);end()})
  if(f.craft)drawCraft(f.craft,0,0,1.16,0,t,f.fire)
  else ship(0,53,1,0,f.parts,f.stage,t,f.fire,false,f.bay)
  end();c.globalAlpha=1
  impact(f,cx,cy,t)
}
function spaceInstruments(f){
  if(f.entry)return
  const mob=W/H<.92,touch=isTouchDeck()
  const k=mob?.72:1,base=H-(touch?(keyStrip||82)/scale:21)
  const q=f.worlds[f.holding??f.target],rel=approachSpeed(f,q),here=portStatus(f)
  at((mob?16:27)+deckSide,16+deckTop,k)
  sprite('cash',0,0,43,41)
  label(save.credits.toLocaleString('en-US'),49,21,28,'#defca5','left',carbon,5)
  label(Math.floor(f.km).toLocaleString('en-US')+' km flown',1,59,19,paper,'left',carbon,4)
  face(84,166,81,'#121d32e0')
  at(84,166)
  for(let i of [25,49,71])o(0,0,i,null,'#98c6ce81',1.2)
  p('M0 -74V74 M-74 0H74',null,'#98c6ce81',1.3)
  if(f.localPath)orbitDial(f,here.w,f.localPath)
  else{
  if(!f.plan&&f.holding==null)for(const a of f.items){
    const x=(objX(a,f.time)-f.x)*.055,y=(a.y-f.y)*.055
    if(a.used||Math.hypot(x,y)>72)continue
    if(hitObject(a))o(x,y,3.2,'#fc6554')
    else if(a.k==='coin')label('$',x,y,15,brass)
    else r(x-3,y-5,7,11,a.k==='gas'?'#ff8266':signalBlue)
  }
  for(const a of f.worlds){
    const x=a.x-f.x,y=a.y-f.y,d=Math.hypot(x,y),z=Math.min(.055,68/d)
    if(a.id===f.target)o(x*z,y*z,10,null,brass,2.8)
    if(d<1450||a.id===f.target)o(x*z,y*z,clamp(a.b.r*.04,4,11),colors[a.b.art][1],paper,1.2)
  }
  at(0,0,1,f.tilt);p('M0 -11 L8 9L0 4L-8 9Z',paper,carbon,2);end()
  }
  end()
  const path=f.localPath
  const altitude=path?path.intercept?'Entry · '+here.w.b.name:!Number.isFinite(path.ap)?'Escape · '+here.w.b.name:
    Math.abs(path.ap-path.pe)<1?'Orbit · '+Math.round(path.pe)+' km':'Pe '+Math.round(path.pe)+' · Ap '+Math.round(path.ap):''
  label(altitude||f.visits.size+' / '+bodies.length+' ports',0,273,altitude?17:20,path?signalBlue:paper,'left',carbon,4)
  label('Δv  '+dvText(f.dv),0,303,18,ice,'left',carbon,4)
  label('Flow  '+(f.drawRate||0).toFixed(1)+' / s',0,332,18,ice,'left',carbon,4)
  if(f.kick>0)label('Stage II  '+f.kick.toFixed(1),0,420,18,lime,'left',carbon,4)
  if(f.freight)label('Cargo to '+bodies[f.freight.to].name,0,361,18,brass,'left',carbon,4)
  else if(f.story)label('Dock at '+bodies[f.story-1].name,0,361,18,brass,'left',carbon,4)
  if(f.sortie.timePay)label('Time  +'+f.sortie.timePay+' cr',0,f.freight||f.story?390:361,18,'#c8fa95','left',carbon,4)
  end()
  const center=mob?W*.61:W/2
  if(f.spec.radar&&!f.plan&&f.holding==null){
    const dx=q.x-f.x,dy=q.y-f.y,d=Math.max(.1,Math.hypot(dx,dy)),vx=f.vx-q.vx,vy=f.vy-q.vy
    const closing=(dx*vx+dy*vy)/d,cross=(dy*vx-dx*vy)/d
    const eta=closing>1?Math.max(0,Math.round((d-q.b.r-portRadius(q))/closing)):null
    const estimate=eta===null?'Diverging':Math.floor(eta/60)+'m '+String(eta%60).padStart(2,'0')+'s'
    label('ETA  '+estimate+'   ·   Drift  '+cross.toFixed(1),center,(mob?211:120)+deckTop,18,paper,'center',carbon,4)
    if(f.scan&&!f.surveyed.has(f.target)&&d<2050)label('Blue ring  ·  below '+f.spec.rangeScan+' km/s',center,(mob?235:166)+deckTop,17,signalBlue,'center',carbon,3)
  }
  at(center,(mob?154:53)+deckTop,mob?.69:1)
  steelBox(-171,-36,342,83)
  r(-164,-29,328,69,'#172431')
  label(q.b.name+(f.holding==null?'   '+Math.round(Math.max(0,rangeTo(f,q)))+' km':' · Stable orbit'),0,-10,23,brass)
  label('Relative speed   '+rel.toFixed(0)+' km/s',0,20,17,rel<=82||f.holding!=null?lime:paper)
  end()
  hullControls((mob?12:26)+deckSide,base,k,153)
  at((mob?12:26)+deckSide,base,k)
  meter(0,-153,56,153,'HULL',f.hp/f.spec.maxHp,lime,14)
  meter(63,-126,56,126,'HEAT',f.heat/100,f.heat>60?'#ff6048':gold,12)
  end()
  at(W-(mob?15:24)-deckSide,base,k)
  speedometer(-164,-89,.87,f)
  meter(-59,-172,58,172,'FUEL',f.fuel/f.capacity,f.fuel<.2*f.capacity?'#f75b38':gold,15)
  label(f.fuel.toFixed(1),-26,-193,21,paper,'center',carbon,5)
  end()
  if(f.plan){transitTape(f);return}
  if(f.holding!=null){
    const line=f.timer>0?f.notice:'Dock to save · Burn to depart'
    label(line,W/2,mob?H*.275:145,Math.min(22,W*1.66/line.length),brass,'center',carbon,4)
    return
  }
  const range=here.d<portRadius(here.w)+170&&f.departure<0
  let msg=f.transferNote?.until>f.time?f.transferNote.text:f.timer>0&&f.notice?f.notice:f.dry>0?'Tanks dry  ·  '+Math.ceil(15-f.dry)+' s':f.warn==='heat'?'Heat critical  ·  leave the hot zone':
    range?(here.ready?'Docking clearance  ·  '+here.w.b.name:here.speed>approachLimit?here.w.b.name+'  ·  Brake below 82 km/s':'Enter the ring  ·  '+Math.ceil(here.d-portRadius(here.w))+' km'):
    f.harvest?'Scoop active  +'+(2.45-.168*f.spec.flow*f.spec.burn).toFixed(1)+'/s':f.timer>0?f.notice:
    f.fuel<f.capacity*.18?(f.spare>0?'Low fuel  ·  transfer reserve':'Low fuel  ·  find a red can'):''
  if(msg)label(msg,W/2,mob?base-210:150,Math.min(22,W*1.52/msg.length),f.warn?'#ff9572':range?brass:paper,'center',carbon,5)
}

// Continuous camera pullback. The flight clock and the receipt stay still.
function insertionShot(v){
  const shot=v.cinema,t=shot.age,u=ease(0,3.8,t),world=bodies[v.origin]
  const wide=W/H>1,unit=Math.min(W,H)
  r(0,0,W,H,grad(0,0,W*.4,H,'#050a1b','#112442','#254b66'))
  at(-u*125,0);starsheet(W+160,H,v.seed);end()
  const size=unit*mix(2.6,.33,u)
  const bx=W*(.60-.25*u),by=size+H*(.7-.28*u)
  const glow=c.createRadialGradient(bx,by,size*.92,bx,by,size*1.19)
  glow.addColorStop(0,'#ffffff00');glow.addColorStop(.38,colors[world.art][0]+'dd');glow.addColorStop(1,'#6adaff00')
  o(bx,by,size*1.19,glow)
  at(bx,by,1,-.38*u);planet(0,0,size,world.art);end()
  const rad=size+unit*mix(.24,.14,u),theta=Math.asin(unit*mix(-.105,.425,u)/rad)
  const x=bx+Math.sin(theta)*rad,y=by-Math.cos(theta)*rad
  c.save();c.globalAlpha=ease(.3,1.8,t)
  c.beginPath();c.arc(bx,by,rad,-Math.PI,theta-Math.PI/2)
  c.strokeStyle='#ffdc73';c.lineWidth=2.3;c.stroke()
  c.setLineDash([6,9]);c.beginPath();c.arc(bx,by,rad,theta-Math.PI/2,.72)
  c.strokeStyle='#b8e4eb';c.stroke();c.restore()
  ship(x,y,mix(1.25,.25,u)*(wide?1:.72),Math.PI/2+theta,v.parts,v.stage,t,1-ease(.7,1.75,t),false,v.bay)
  const edge=H*.085
  r(0,0,W,edge,'#050918');r(0,H-edge,W,edge,'#050918')
  label(world.name.toUpperCase()+'   /   '+shot.height+' KM',30,edge*.5,19,ice,'left')
  label('ORBIT ESTABLISHED',W*.5,H-edge*.5,Math.min(26,W/25),brass)
  if(t>1.3){
    c.save();c.globalAlpha=ease(1.3,1.93,t)
    label(dvText(shot.speed)+'   ·   '+world.port,W*.5,H*.83,Math.min(23,W/24),paper,'center',ink,4)
    c.restore()
  }
}
function transitTape(v){
  const leg=v.plan,w=Math.min(W*.52,570),y=H*(W/H>1.8?.61:.66)
  const u=leg.elapsed/leg.duration,left=leg.duration-leg.elapsed
  const caption=v.retro?'BRAKING':v.fire?'DEPARTURE':'COAST'
  at(W*.5,y)
  r(-w/2,-27,w,61,'#101b2af0','#7497b2',2,5)
  label(caption+'   ·   '+Math.ceil(Math.max(0,left-12)/v.warp+Math.min(left,12))+' s   ·   ×'+v.warp,0,-6,Math.min(w/14,20),paper)
  r(-w*.44,14,w*.88,5,'#476379');r(-w*.44,14,w*.88*u,5,brass)
  o(w*.88*(u-.5),16,6,paper,carbon,1.5)
  end()
}

// One body-relative forecast drives the line in the window and the small,
// fitted orbit display. The white marker is the ship, gold marks an intercept.
function orbitTrace(path,x,y,scale,small=false){
  const pts=path.pts
  if(pts.length<2)return
  c.save()
  c.beginPath()
  c.moveTo(x+pts[0].x*scale,y+pts[0].y*scale)
  for(const z of pts)c.lineTo(x+z.x*scale,y+z.y*scale)
  c.strokeStyle='#071327aa';c.lineWidth=small?4:6;c.stroke()
  c.strokeStyle=signalBlue;c.lineWidth=small?1.8:2.6;c.stroke()
  for(let i=small?32:22;i<pts.length;i+=small?90:48){
    const a=pts[i-1],z=pts[i]
    at(x+z.x*scale,y+z.y*scale,small?.48:.93,Math.atan2(z.y-a.y,z.x-a.x))
    p('M-8 -7L9 0L-8 7L-4 0Z',signalBlue,carbon,1.3);end()
  }
  if(path.intercept){
    const last=pts.at(-1),xx=x+last.x*scale,yy=y+last.y*scale
    o(xx,yy,small?4:7,brass,carbon,1.6)
    if(!small)label('ENTRY',xx,yy+22,16,brass,'center',carbon,4)
  }
  c.restore()
}
function orbitDial(v,w,path){
  const k=70/path.extent,pt=path.pts[0]
  c.save();c.beginPath();c.arc(0,0,74,0,TAU);c.clip()
  o(0,0,Math.max(3,k*w.b.r),colors[w.b.art][1],colors[w.b.art][0],1.2)
  orbitTrace(path,0,0,k,true)
  at(pt.x*k,pt.y*k,1,v.tilt);p('M0 -9L6 7L0 4L-6 7Z',paper,carbon,1.5);end()
  c.restore()
}
function approachScene(v,t){
  const q=v.entry,id=q.id,moon=id===1,body=bodies[id],h=(1-q.depth)*entryHeight(id)*1000
  const k=Math.min(W/720,H/605,1),x=W*.47,y=H*(.4+q.depth*.12)
  atmosphere(h/(launchRoute(body.pad).peak*1000),h,t,v.time*150,body.art,v.seed)
  const radius=H*(1.9+q.depth),horizon=H*(.88-.21*q.depth)
  if(!moon)o(W*.5,horizon+radius,radius+8,id===0?'#84ddff':'#ffb582')
  planet(W*.5,horizon+radius,radius,body.art)
  const hot=!moon&&q.speed>100
  if(hot){
    at(x,y,k);c.globalAlpha=Math.min(.91,q.speed/430)
    for(let i=-3;i<=3;i++){
      const len=195+28*Math.cos(t*18+i)+i*10
      o(-43,i*11,len,grad(-len,0,112,0,'#ff553300','#ff602c8c','#ffea95'),null,0,10)
    }
    end()
  }
  at(x,y,k,Math.PI*.5-(v.fire?.54:v.retro?.21:.06))
  if(v.craft)drawCraft(v.craft,0,0,1.03,0,t,v.fire)
  else ship(0,47,1,0,v.parts,v.stage,t,v.fire,false,v.bay)
  end()
  const u=Math.min(W/580,H/445,1)
  at(W*.5,deckTop+H*.22,u)
  steelBox(-241,-32,482,102);r(-233,-24,466,86,'#13263a')
  label(moon?'MOON   /   POWERED DESCENT':body.name.toUpperCase()+'   /   REENTRY',0,-2,21,brass)
  label((h/1000).toFixed(1)+' km   ·   '+Math.round(q.speed)+' km/s   ·   Fuel '+(v.fuel+v.kick).toFixed(1),0,26,18,paper)
  r(-210,46,420,6,'#506478');r(-210,46,420*clamp(q.depth,0,1),6,lime)
  end()
  at(W*.5,H*.683,u)
  const out=q.sink<0
  label(out?'CLIMBING TO ORBIT':v.fuel+v.kick>0?'HOLD ↑ TO REGAIN ORBIT':'NO FUEL · DESCENDING',0,-10,24,out?lime:brass,'center',carbon,5)
  label(isTouchDeck()?'Slide up to climb · Down to descend · Bolt to brake':'↓ Continue descent    ·    Space to brake',0,20,19,paper,'center',carbon,4)
  end()
}
