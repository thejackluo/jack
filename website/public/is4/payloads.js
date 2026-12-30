'use strict'
// A payload license survives separation. One actual vehicle rides the Kick stage.
const craftTypes=[
  {name:'Empty bay',kg:0,cost:0,km:0,role:'Lightweight',text:'Leave the mounting rail empty for maximum climb performance.'},
  {name:'Kite',kg:16,cost:360,km:32,role:'Relay satellite',text:'Release above 145 km during ascent, or near any world. Earn 600 credits and 120 RP. Save 25% on local port services permanently.'},
  {name:'Peregrine',kg:46,cost:1780,km:145,role:'Spaceplane',text:'Take the controls in orbit. Use 20% less cruise fuel and brake 25% harder. Carry 85% of the main tank and up to 150 kg of freight. Land on any surface pad.'},
  {name:'Cricket',kg:38,cost:1150,km:95,role:'Surface lander',text:'Dock at Earth, the Moon or Mars and fly the lander down. Its wide legs tolerate 25% more landing speed. Carry up to 82 fuel. Open a base with a safe touchdown.'}
]
const bayOpen=v=>v.bestAlt>=32000||triple(v.parts)||v.payloads.length>1
const bayFor=(v,parts=v.parts)=>triple(parts)&&v.payloads.includes(v.payload)?v.payload:0
const bayMass=(v,parts)=>craftTypes[bayFor(v,parts)].kg/1000
const bayUnlocked=(v,id)=>craftTypes[id]&&(v.payloads.includes(id)||v.bestAlt>=craftTypes[id].km*1000)
const badgeCraft=id=>'<canvas width="220" height="160" data-craft="'+id+'" aria-label="'+craftTypes[id].role+'"></canvas>'
function bayPanel(){
  if(f||launching||!bayOpen(save))return
  const ready=triple(save.parts)
  const list=[1,3,2,0].filter(id=>bayUnlocked(save,id)).map(id=>{
    const item=craftTypes[id],owned=save.payloads.includes(id),chosen=save.payload===id
    const enabled=ready&&!chosen&&(owned||save.credits>=item.cost)
    const caption=chosen?'Fitted':owned?(id?'Equip':'Unload'):(save.credits>=item.cost?'Buy · '+item.cost+' cr':'Need '+(item.cost-save.credits)+' cr')
    return '<article class="bay-card '+(chosen?'fitted':'')+'"><div>'+badgeCraft(id)+
      button('equipBay',!ready?(owned?'Owned':item.cost+' cr'):caption,enabled?'yellow':'','data-id="'+id+'" '+(enabled?'':'disabled'))+
      '</div><div><small>'+item.role+' · '+item.kg+' kg</small><h3>'+item.name+'</h3><p>'+item.text+'</p></div></article>'
  }).join('')
  const next=[1,3,2].find(id=>!bayUnlocked(save,id))
  const status=ready?'Free flight · One release per launch. All purchases are reusable.':'Fit a Kick interstage in Lower stage to carry a payload.'
  modal('payloads','Stage III <span class="money">'+svg('coin')+save.credits+'</span>',
    '<p>'+status+'</p>'+(!ready?'<div class="switches">'+button('kick','Choose interstage','yellow')+'</div>':'')+
    '<div class="bay-list">'+list+'</div>'+
    (next?'<p>Next payload at '+craftTypes[next].km+' km.</p>':'')+
    (save.relays.length?'<p>Active relays · '+save.relays.map(i=>bodies[i].name).join(', ')+'</p>':'')+
    '<footer>'+button('workshop','Workshop')+button('close','To pad','yellow')+'</footer>','payload-panel','workshop')
}
function equipBay(id){
  if(show!=='payloads'||f||launching||!Number.isInteger(id)||!triple(save.parts)||!bayUnlocked(save,id))return
  const owned=save.payloads.includes(id)
  if(!owned){
    if(!spend(save,craftTypes[id].cost))return
    save.payloads.push(id)
  }
  save.payload=id
  award(save);write();homeInfo();audio.play(owned?'fit':'buy');bayPanel()
}
function fitBay(v,id){
  if(!id||!v.open||v.sim||v.story||!triple(v.parts)||v.bay||v.craft)return
  v.bay=id
  v.spec.mass+=craftTypes[id].kg/1000
}
const bayInReach=v=>!!(v?.open&&v.bay&&!v.sim&&!v.story&&!v.ended&&!v.wreck&&
  (v.phase==='space'||v.phase==='rise'&&v.stage===3))
function releaseCheck(v){
  const result=(reason,world)=>({ready:!reason,reason,world})
  if(v?.plan)return result('Wait for orbital insertion.')
  if(!bayInReach(v))return result('Separate the lower stages first.')
  if(v.disabled||v.hp<=0)return result('Hull disabled.')
  if(v.freight)return result('Deliver your freight first.')
  if(v.heat>65)return result('Cool below 65% heat.')
  if(v.bay===1){
    const rising=v.phase==='rise',port=rising?null:portStatus(v)
    const id=rising?v.origin:v.dock??port.w.id
    if(save.relays.includes(id))return result('Relay already online at '+bodies[id].name+'. Fly to another world.')
    if(rising){
      if(v.y<145000||v.vy<0)return result('Climb past 145 km while gaining altitude.')
      if(Math.abs(pitchDeg(v))>22)return result('Steady the nose within 22° of vertical.')
    }else if(v.dock==null&&(port.d>950||port.speed>110))return result('Approach within 950 km and slow below 110 km/s, or dock.')
    return result('',id)
  }
  if(v.phase!=='space')return result('Reach the '+v.m.peak+' km transfer line.')
  if(v.bay===3){
    if(v.dock==null||bodies[v.dock].land===undefined)return result('Dock at Sky Harbor, Tranquility or Red Mesa first.')
    if(v.fuel<20)return result('Refuel to at least 20 units before separating.')
  }
  return result('',v.dock)
}
function deploymentPanel(){
  if(!bayInReach(f)||show&&show!=='port')return
  const item=craftTypes[f.bay],check=releaseCheck(f),back=show==='port'?'portBack':'close'
  const text=f.bay===1?'Link '+bodies[check.world]?.name:f.bay===2?'Fly spaceplane':'Begin descent'
  modal('deployment',item.name+' · Stage III',
    '<div class="craft-plate">'+badgeCraft(f.bay)+'</div><p>'+item.text+'</p>'+
    '<div class="goal">'+(check.reason||(f.bay===3?'Descent fuel · '+Math.floor(Math.min(f.fuel,82))+' / 82':'Ready to separate'))+'</div>'+
    '<footer>'+button(back,'Cancel')+(check.ready?button('releaseCraft',text,'yellow'):'')+'</footer>','payload-panel',back)
}
function configurePlane(v){
  const s=v.spec
  v.craft=2;s.plane=true;s.heavyFreight=false;s.turn*=1.15;s.soft=Math.max(s.soft,1.2)
  if(v.phase==='space'){
    s.flow*=.8;s.brake*=1.25
    v.capacity=Math.floor(v.capacity*.85);v.fuel=Math.min(v.fuel,v.capacity)
  }
}
function releaseCraft(){
  if(show!=='deployment')return
  const check=releaseCheck(f)
  if(!check.ready)return
  const id=f.bay,docked=f.dock!=null
  f.bay=0;f.spec.mass-=craftTypes[id].kg/1000
  if(f.report){
    f.report.released=id
    if(id===1)f.report.relayWorld=check.world
  }
  audio.play('separate')
  if(id===3){
    castOff(f)
    const land=beginLanding(f,f.worlds[f.dock])
    land.craft=3;land.spec.plane=false;land.spec.mass*=.82;land.spec.soft*=1.25
    land.capacity=82;land.fuel=Math.min(land.capacity,land.fuel);land.spare=0;land.spec.reserve=0
    write();closePanel();f=land;audio.mode('survey');audio.play('land')
    tip(f,'Cricket free · Use short burns to slow your descent.',3.8);hud();return
  }
  let message
  if(id===1){
    const w=check.world,pay=600
    save.relays.push(w);save.credits+=pay;save.research+=120
    f.loot+=pay;f.banked+=pay;f.paid=(f.paid||0)+pay;f.relayPay=pay
    if(f.report){
      f.report.relayPay=pay;f.report.banked+=pay;f.report.earned+=pay
    }
    award(save);write();audio.play('link')
    message=bodies[w].name+' relay online · +600 cr · +120 RP'
  }else{
    configurePlane(f);f.kick=0;f.stage=f.spec.stages;write()
    message='Peregrine free · Flight controls transferred'
  }
  f.release={id,time:f.time}
  if(docked)return portPanel(message)
  closePanel();tip(f,message,4);hud()
}
function supplyGuide(){
  const icons=(kind,i)=>'<canvas width="90" height="90" data-kind="'+kind+'" data-supply="'+i+'" aria-hidden="true"></canvas><b>+'+supplyValues[kind][i]+(kind==='coin'?' cr':' fuel')+'</b>'
  return '<div class="supply-guide">'+['Ground','15 km','58 km','145 km'].map((h,i)=>'<div><small>'+h+'</small>'+icons('coin',i)+icons('gas',i)+'</div>').join('')+'</div>'
}

// Shared silhouettes in the workshop, separation check and actual flight.
function drawCraft(id,x,y,s,a,t,fire,gear=false,open=1){
  at(x,y,s,a)
  const edge='#182436',foil=grad(-26,0,25,0,'#915329','#ffd872','#ffc545','#b06220'),
    skin=grad(-25,0,26,0,'#8396a8','#ffefd0','#fff8e8','#c0c6c5','#5d677d'),
    glass=grad(-8,-38,10,0,'#174059','#4abada','#153354')
  if(id===1){
    side(()=>{
      r(14,-5,31,10,steel,edge,3,2)
      at(25,0,.08+.92*open,0,1)
      r(0,-27,76,54,'#a6bfd0',edge,3,3)
      for(let row=0;row<3;row++)for(let i=0;i<4;i++){
        r(4+i*17,-23+row*16,15,14,(i+row)%2?'#2c588f':'#193a72',edge,1)
        r(5+i*17,-22+row*16,13,3,'#76b3d6')
        r(11+i*17,-22+row*16,.9,12,'#e7cb9c')
      }
      end()
    })
    r(-20,-26,40,57,foil,edge,3,6)
    r(-21,-18,42,6,'#eef1dc',edge,2,2);r(-22,16,44,6,steel,edge,2,2)
    o(0,2,12,edge,ice,2);o(0,1,8,glass);o(-2,-1,3,'#bef9ff')
    p('M-9 31L-13 43H13L9 31Z',steel,edge,3)
    p('M0 -25V-37',null,edge,6)
    at(0,-37,1,.29)
    p('M-29 -12Q0 28 29 -12Z',skin,edge,3)
    p('M-28 -12Q0 -24 28 -12Q0 -4 -28 -12Z','#7a8991',edge,2)
    p('M0 -12V-29',null,edge,3);o(0,-29,4,Math.sin(t*5)>.1?gold:red,edge,2);end()
  }else if(id===2){
    side(()=>{
      if(fire)plume(13,54,.52,t,fire)
      p('M6 -31Q35 3 78 29L82 51L13 39Z',skin,edge,4)
      p('M70 24L78 29L82 51L69 48Z',red,edge,2)
      p('M26 22L70 39L69 46L26 38Z','#55667b',edge,2)
      p('M16 -8L52 21L28 9Z','#b64832',edge,2)
      p('M5 39L4 58H22L18 39Z','#536377',edge,3)
      r(4,50,19,4,ice,edge,1)
      if(gear){p('M31 26V61',null,edge,5);o(31,62,7,edge);o(31,62,3,ice)}
    })
    p('M0 -73C-13 -68 -21 -24 -20 -6L-25 28L-19 45H19L25 28L20 -6C21 -24 13 -68 0 -73Z',skin,edge,4)
    p('M-10 -56Q-1 -86 10 -56Z',red,edge,2)
    p('M-12 -22Q-8 -56 0 -50Q9 -56 12 -22L0 -30Z',glass,edge,3)
    p('M0 -49V-29',null,edge,2);p('M-8 -32L-5 -42',null,'#bdecff',2)
    r(-11,-10,22,29,'#e1d9c3',edge,2,4);rivets([-6,0,6],-5)
    p('M-5 47L0 4L5 47Z',red,edge,2.6)
    side(()=>r(13,6,7,31,'#bf4231',edge,2,2))
  }else if(id===3){
    if(fire)plume(0,48,.84,t,fire)
    p('M-12 20L-22 49H22L12 20Z',steel,edge,4);r(-21,42,42,5,ice,edge,2)
    side(()=>{
      p('M30 10L63 61M32 28L53 44',null,edge,9)
      p('M30 10L63 61M32 28L53 44',null,ice,4)
      r(48,57,30,9,steel,edge,3,4)
      r(31,-19,16,45,skin,edge,3,8)
      r(32,-3,14,10,red,edge,2,1)
      o(51,42,5,gold,edge,2)
    })
    p('M-31 8V-28L-14 -50H14L31 -28V8Z',skin,edge,4)
    p('M-21 -28L-11 -39H11L21 -28L13 -12H-13Z',glass,edge,3)
    p('M0 -40V-12',null,edge,3)
    r(-38,1,76,29,foil,edge,4,4)
    for(let i=-1;i<=1;i++)r(22*i-8,6,16,17,'#c47825',edge,2,3)
    rivets([-22,0,22],11)
    p('M-11 -51L-24 -65',null,edge,4);o(-24,-65,4,red,edge,2)
  }else{
    r(-51,-18,102,36,skin,edge,4,7)
    r(-46,-10,92,20,edge)
    for(let x=-43;x<=30;x+=18){at(x,0);p('M0 8L8 -8H16L8 8Z',gold,null);end()}
    rivets([-40,-20,0,20,40],14)
  }
  end()
}
function mountedBay(id){
  const color=['',gold,'#d9563d','#64b59a'][id]
  side(()=>{
    r(36,-64,15,30,color,ink,3,4)
    r(37,-57,14,10,id===1?'#24468a':steel,ink,1.6)
    rivets([43],-40,2)
  })
  r(-23,-34,46,15,color,ink,2.5,2)
  for(let i=-1;i<=1;i++)r(10*i-2,-31,4,9,ink)
}
function separationScene(v,x,y,scale,t){
  if(!v.release)return
  const age=v.time-v.release.time
  if(age>=3.4)return
  at(x,y,scale,v.tilt)
  c.globalAlpha=Math.max(0,Math.min(1,(3.4-age)*1.35))
  if(v.release.id===1)drawCraft(1,-37-age*123,-51-age*37,.8,-age*.24,t,0,false,Math.min(1,age*1.7))
  else{
    at(25*age,age*120,1,.38*age)
    r(-40,-18,80,41,metalColor(),ink,4,5)
    side(()=>{r(28,-24,11,28,red,ink,2,2);rivets([33],-16)})
    r(-23,-9,46,13,'#25364a',ink,2,3)
    for(let i=-2;i<=2;i++)r(8*i-2,-6,4,7,gold)
    r(-44,9,88,12,steel,ink,3,3);rivets([-31,0,31],14)
    end()
  }
  end()
}
