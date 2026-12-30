'use strict';
// Bake billowing water clouds and wind-sheared ice filaments once, in local
// coordinates. Flight, the altimeter and ground vapour all share these tiles.
const clouds=[]
const cloudNoise=(()=>{
  const rng=random(83813),grid=Float32Array.from({length:128*128},()=>rng()-.5)
  return (x,y)=>{
    const u=Math.floor(x),v=Math.floor(y),a=(u&127),b=(u+1)&127
    const top=(v&127)*128,bottom=((v+1)&127)*128
    x-=u;y-=v
    x=x*x*(3-2*x);y=y*y*(3-2*y)
    return mix(mix(grid[top+a],grid[top+b],x),mix(grid[bottom+a],grid[bottom+b],x),y)
  }
})()
function bakeCloud(index){
  const ice=index>=7, tile=document.createElement('canvas'),rnd=random(83092+index*21371)
  const w=tile.width=384,h=tile.height=ice?104:192,ctx=tile.getContext('2d')
  const pic=ctx.createImageData(w,h),pixels=pic.data,depth=new Float32Array(w*h)
  const ox=rnd()*110,oy=rnd()*110
  const head=[.62,.31,.44,.49,.59,.65,.31][index],loft=[.61,.46,.56,.63,.32,.56,.40][index]
  if(!ice){
    // Several thermals feed each bank. A common condensation level flattens
    // the underside, even on a tall, asymmetric cumulus.
    const thermal=(cx,cy,rx,ry,weight)=>{
      for(let y=Math.max(0,Math.floor(cy-ry));y<Math.min(h,cy+ry);y++){
        const level=1-((y-cy)/ry)**2
        for(let x=Math.max(0,Math.floor(cx-rx));x<Math.min(w,cx+rx);x++){
          const q=level-((x-cx)/rx)**2
          if(q>0)depth[y*w+x]+=weight*q*q
        }
      }
    }
    thermal(w*.49,h*.70,w*.47,h*.19,.39)
    for(let i=0;i<13;i++){
      const u=.105+i*.063+rnd()*.047
      const first=Math.max(0,1-Math.abs(head-u)*(index%2?4.7:3.85))
      const second=Math.max(0,1-Math.abs(1-head-u)*4.7)*(index%3===0?.12:.73)
      const lift=.104+loft*Math.max(first,second)*(.48+.52*rnd())
      thermal(w*u,(.75-lift*.45)*h,w*(.066+.122*lift),h*lift*.71,.26+rnd()*.85)
    }
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,v=y/h,i=y*w+x
    const a=ox+u*(ice?2.45:9),b=oy+v*(ice?4.6:4.5)
    let d
    if(ice){
      const warp=b+u*u*1.6+cloudNoise(a,b*.5)*1.25
      const bands=cloudNoise(a,warp)+.55*cloudNoise(a*2.7,warp*3.1)+.26*cloudNoise(a*6,warp*7.7)
      d=(bands+.19)*Math.max(0,1-((u-.5)*2)**2-((v-.5)*2)**2)
    }else{
      const warp=cloudNoise(a,b)
      const n=warp+.62*cloudNoise(a*2.2,b*2.2+warp)+.37*cloudNoise(a*4.6,b*4.6)+
        .20*cloudNoise(a*8.7,b*8.7)+.09*cloudNoise(a*18,b*18)
      const base=depth[i]
      d=Math.sqrt(base)+n*.85-.27-Math.max(0,(v-.74)*6.8)
      d*=ease(0,.05,base)
    }
    depth[i]=Math.max(0,d)*ease(0,.08,Math.min(u,v,1-u,1-v))
  }
  // Estimate scattered light at three distances towards the upper-left sun.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,d=depth[i],p=i*4
    if(!d)continue
    const near=depth[i-w*4-3]||0,mid=depth[i-w*13-10]||0,far=depth[i-w*33-25]||0
    const light=ice?.9:clamp(.13+(1-y/h)*.79+(d-near)*.38+(d-mid)*.23+.28*(1-Math.min(1,far))-.16*d,0,1)
    pixels[p]=132+132*light
    pixels[p+1]=159+100*light
    pixels[p+2]=190+62*light
    pixels[p+3]=255*(ice?.83*clamp(d,0,1):1-Math.exp(-4.4*d))
  }
  ctx.putImageData(pic,0,0)
  return tile
}
function cloudTile(x,y,width,index,opacity=1,thin=false){
  if(opacity<.003)return
  const n=thin?7+index%3:index%7
  const tile=clouds[n]??=bakeCloud(n)
  const height=width*tile.height/tile.width
  c.save();c.globalAlpha*=opacity
  c.drawImage(tile,x-width/2,y-height*.5,width,height);c.restore()
}
// Prepare the less common shapes while the pilot is on the pad, so entering
// a cloud bank never has to build a batch of new textures in a single frame.
if(typeof window!=='undefined'&&typeof window.requestAnimationFrame==='function'){
  const schedule=window.requestIdleCallback?.bind(window)||window.requestAnimationFrame.bind(window)
  const prepare=()=>{
    for(let i=0;i<10;i++)if(!clouds[i]){
      clouds[i]=bakeCloud(i)
      schedule(prepare)
      return
    }
  }
  schedule(prepare)
}

// The sky window follows the silhouette of the aerials and water tower in
// the original 1586 by 992 launch range. Leave the buildings and desert intact.
let skyWindow
function capeSky(left,top,width,height,t=0){
  skyWindow??=new Path2D('M-2 -2H1588V404H1574V330Q1594 301 1517 291V274H1483V291Q1404 302 1426 331V404H1403V460H420L340 387H110V323H117V289L92 281V276L118 282V243L97 251L73 256V280H69L69 194H71V180H61V195H64V280H49V277H59V259L44 260L17 251V287L39 280V284L14 288V325H24L19 424H-2Z')
  c.save()
  c.translate(left,top)
  c.scale(width/1586,height/992)
  c.clip(skyWindow)
  const tint=c.createLinearGradient(0,0,0,460)
  tint.addColorStop(0,'#5489c4')
  tint.addColorStop(.64,'#86afe5')
  tint.addColorStop(.86,'#8cb3e7')
  tint.addColorStop(1,'#8cb3e700')
  c.fillStyle=tint;c.fillRect(-2,-2,1590,465)
  const drift=40*Math.sin(t*.068)
  cloudTile(390+drift,177,770,0,.49,true)
  cloudTile(1160+drift,102,810,1,.6,true)
  cloudTile(226+drift,166,548,0,.91)
  cloudTile(1300+drift,235,604,5,.85)
  cloudTile(1030+drift*.7,295,430,4,.37)
  c.restore()
}

// Three independent depths carry the eye through the cloud layer. Distant
// ice filaments stay in sight after the last low banks slip below the ship.
function cloudLayers(h,t,x,origin,skySeed=0){
  if(h>84000||origin==='moon'||origin==='belt')return
  const mars=origin==='mars',size=Math.min(1,W/970),widthScale=.47+.53*size
  function layer(seed,count,base,spread,parallax,lift,wind,fade,thin){
    if(fade<.003)return
    const rng=random(seed^skySeed)
    const n=Math.ceil(count*W/widthScale*H/(1500*900))
    for(let i=0;i<n;i++){
      const depth=.78+rng()*.42
      const w=(base+spread*rng())*widthScale
      const span=W+w,period=H+w*.56
      const dx=span*rng()+depth*(wind*t-parallax*x)
      const xx=((dx%span)+span)%span-w*.5
      const yy=(rng()*period+depth*h*lift)%period-w*.28
      const alpha=fade*(.53+.47*rng())
      if(yy>-w*.25&&yy<H+w*.25)cloudTile(xx,yy,w,i,alpha,thin)
    }
  }
  layer(6348,9,550,690,.048,.011,4,(mars?.30:.6)*(1-ease(18000,mars?42000:84000,h)),true)
  if(mars)return
  layer(9383,16,226,340,.135,.041,6,.47*(1-ease(9500,34500,h)),false)
  layer(5427,9,460,466,.41,.098,11,.95*(1-ease(6600,19200,h)),false)
}
function mixColor(a,b,t){
  const rgb=v=>[parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5,7),16)];
  const end=rgb(b)
  return 'rgb('+rgb(a).map((v,i)=>Math.round(mix(v,end[i],t))).join(',')+')'
}
function ease(a,b,x){const d=clamp((x-a)/(b-a),0,1);return d*d*(3-2*d)}
function rocketScale(){
  return Math.min(.86,H/1020,W/740,W/H<.92?H/1220:1)
}
function padLayout(parts){
  const portrait=W/H<.92
  const k=rocketScale(),s=k*(triple(parts)?1.1:.99)
  return {x:W*(portrait?.53:.54),y:H*(portrait?.758:.737),s,k}
}
// A far landscape layer. Alternate reflected tiles meet at identical edges.
function rangeScenery(width,y,range,t=0){
  const offset=-range*.16,first=Math.round(-offset/width)
  for(let i=first-1;i<=first+1;i++){
    const cx=W*.5+offset+width*i
    if(cx+width*.5<0||cx-width*.5>W)continue
    at(cx,y,i%2?-1:1,0,1)
    sprite('cape',-width*.5-.5,0,width+1,H)
    capeSky(-width*.5-.5,0,width+1,H,t)
    end()
  }
}
function siteBase(id,t,x,y,s,open=0,h=0,range=0){
  const origin=launchRoute(id).origin
  if(origin==='earth'){
    const ch=H, cw=Math.max(W,H*1.42), offset=Math.min(h*.121,H);
    r(0,0,W,H,'#5489c4');
    rangeScenery(cw,offset,range,t)
    if(offset>0)r(0,offset-2,W,H*.16,grad(0,offset-2,0,offset+H*.16,'#5489c4','#5489c400'))
  }else if(origin==='belt'){
    atmosphere(0,0,t,range,origin)
    at(x,y,s)
    const rng=random(675)
    for(let i=-6;i<=6;i++){
      const left=i*134,base=112+rng()*38
      p('M'+left+' '+base+'l37 -49 63 8 48 30v780h-148Z',i%2?'#766663':'#574c50',ink,3)
      p('M'+left+' '+base+'l37 -49 63 8 -44 38Z','#ba9883',ink,2)
    }
    for(const sign of [-1,1]){
      r(sign*198-15,-140,30,241,steel,ink,4)
      for(let j=0;j<7;j++)r(sign*198-19,-138+j*30,38,10,'#7fedff',ink,2)
    }
    end()
  }else if(origin==='jupiter'){
    atmosphere(0,0,t,range,origin)
    for(let i=0;i<18;i++)cloudTile((i*.43%1)*W,H*(.55+(i%6)*.089),W*.5,i%4,.54)
    at(x,y,s)
    for(const sign of [-1,1]){
      o(200*sign,120,115,'#ebc593',ink,4,43)
      r(170*sign-7,75,14,100,steel,ink,3)
    }
    r(-370,61,740,22,metalColor(),ink,4)
    end()
  }else surface(origin==='moon'?2:3,x,y+75*s,s,t,true)
  o(x,y+100*s,s*288,'#1519314d',null,0,20*s)
  if(origin==='earth'&&save.buildings.length){
    at(x,y,s)
    if(save.buildings.includes(0)){
      r(228,-85,206,113,'#677277',ink,4)
      p('M215 -82L309 -132L450 -85Z','#8c4941',ink,4)
      for(let j=0;j<7;j++)r(243,-54+j*10,112,9,'#b5b4ac',ink,1)
      label('01',394,-37,24,ivory)
    }
    if(save.buildings.includes(1)){
      r(246,-204,13,114,steel,ink,3)
      at(252,-209,1,.55+.25*Math.sin(t*.43))
      p('M-65 -20Q0 66 66 -20Z','#c6d6d5',ink,4)
      p('M-40 -20L0 -66L40 -20',null,ink,3)
      o(0,-65,7,red,ink,3);end()
    }
    if(save.buildings.includes(2))for(let i=0;i<3;i++){r(-432+i*44,-102,41,134,metalColor(),ink,3,19);r(-432+i*44,-76,41,17,red,ink,2)}
    end()
  }
  if(origin!=='earth'){
    const region=save.colonies?.find(q=>bodies[q.id].art===origin)
    if(region?.level)colonyScene(region.level,x,y,s,t)
  }
  launchpad(x,y,s,t,open,true)
}
function exhaustCloud(x,y,s,t,strength){
  if(strength<=0)return
  for(let i=0;i<13;i++){
    const u=(i*.679+t*1.13)%1
    cloudTile(x+(i%2?1:-1)*s*(40+u*270),y+18*s-u*u*60*s,(133+u*175)*s,i,.84*strength*(1-u))
  }
}
function padScene(id,t,opening=0){
  const parts=save.parts,{x,y,s,k}=padLayout(parts)
  siteBase(id,t,x,y,s,ease(0,.72,opening))
  ship(x,y-extent(parts)*k,k,0,parts,1,t,0,false,save.mode==='open'?bayFor(save):0)
  exhaustCloud(x,y,s,t,opening)
  if(!opening){
    for(let i=0;i<5;i++){
      const u=(t*.46+i*.2)%1
      cloudTile(x-55*s-u*75*s,y-(108+u*50)*s,s*(20+65*u),0,.63*(1-u))
    }
  }
}
const firmament=[
 [0,'#317ad3','#bde8fc'],[.18,'#3f6eaa','#95ccf6'],[.36,'#133d7c','#70aae2'],
 [.55,'#071a43','#3266aa'],[.73,'#03081b','#102960'],[.92,'#01020a','#050b1e'],[1,'#010208','#020411']
]
function atmosphere(u,h,t,x,origin,seed=0){
  u=clamp(u*2.35,0,1)
  const index=Math.max(1,firmament.findIndex(a=>a[0]>=u)),a=firmament[index-1],b=firmament[index]
  const k=ease(a[0],b[0],u)
  let zen=mixColor(a[1],b[1],k),low=mixColor(a[2],b[2],k)
  if(origin==='jupiter'){zen=mixColor('#99442e','#110e1b',u);low=mixColor('#ffd382','#191328',u)}
  if(origin==='mars'){zen=mixColor('#aa564a','#03030d',ease(0,.72,u));low=mixColor('#f6b77d','#03051a',ease(.05,.87,u))}
  if(origin==='belt'){zen='#100e20';low='#231d2e'}
  if(origin==='moon'){zen='#010208';low='#060c1f'}
  r(0,0,W,H,grad(0,0,0,H,zen,low))
  const rng=random(89034^seed)
  const opacity=origin==='moon'||origin==='belt'?1:ease(.32,.68,u)
  if(opacity>0){
    c.save();c.globalAlpha*=opacity
    for(let i=0;i<Math.floor(W*H/5300);i++){
      const depth=rng(),xx=((rng()*(W+100)-x*.07)%(W+100)+W+100)%(W+100)-50,yy=(rng()*(H+50)+h*(.0017+depth*.0035))%(H+50)-22
      if(i%21===2)star(xx,yy,3+1.9*Math.sin(i+t*2),ivory,null,0,4,.21)
      else o(xx,yy,.48+1.12*depth,i%3?'#d7e5ffbd':'#fffefa')
    }
    c.globalAlpha*=opacity*.93;
    planet(W*.72-Math.tanh(x/2500)*W*.19,H*.17+h*.00032,Math.min(W*.054,68),origin==='moon'?'earth':origin==='belt'?'jupiter':origin==='mars'?'sun':'moon')
    c.restore()
  }
  if(origin==='belt'){
    for(let i=0;i<13;i++)planet((i*591+127)%W,H*(.24+.32*Math.sin(i*37))+(h%50000)*.002,6+(i*29)%16,'belt')
  }
  if(h>75000&&origin!=='moon'&&origin!=='belt'){
    // A receding, coloured limb gives the upper atmosphere a moving horizon.
    c.save()
    c.globalAlpha=ease(75000,142000,h)*(1-ease(235000,370000,h))*.79
    const base=H*(.85+.22*ease(118000,359000,h))
    const col=origin==='mars'?'#ff8a50':'#4692ce'
    c.beginPath();c.moveTo(-20,H+24);c.lineTo(-20,base+64);c.quadraticCurveTo(W*.42,base-154,W+24,base+66)
    c.lineTo(W+24,H+24);c.fillStyle=grad(0,base-64,0,H+68,col,'#132b51','#07162f');c.fill()
    c.strokeStyle=origin==='mars'?'#ffdda0':'#b0e9fa';c.lineWidth=3;c.stroke()
    c.restore()
  }
  if(origin==='earth'&&h>215000&&h<340000){
    c.save();c.globalAlpha=ease(215000,241000,h)*(1-ease(309000,340000,h))*.4
    for(let i=0;i<50;i++){
      const left=W*i/49;const y=H*(.72+.061*Math.sin(i*.22+t*.44)+.054*Math.sin(i*.46+t*.4))
      r(left,y-180,W/48,180,grad(0,y-180,0,y,'#2cb8c600','#4ee9bb26','#8bffcc79','#9964d65d'))
    }
    c.restore()
  }
  cloudLayers(h,t,x,origin,seed)
}
function goldLine(y,n,h,cleared=false){
  if(y<-78||y>H+55)return
  c.save()
  if(cleared)c.globalAlpha*=.43
  c.shadowBlur=15;c.shadowColor='#ffe74e'
  r(0,y-4,W,8,'#ffcb13','#584018',2);c.shadowBlur=0;r(0,y-2,W,3,'#fff688')
  for(let i=0;i<W;i+=46)p('M'+i+' '+(y+2)+'l7 -5h11l-7 5Z','#e7a511',null)
  if(cleared||y<110){c.restore();return}
  const w=Math.min(W*.58,380),x=W/2
  r(x-w/2,y-40,w,38,'#fdd949',ink,3,7)
  label('CHECKPOINT '+n+' / '+gateKm.length+'    '+(h/1000)+' km',x,y-20,Math.min(w/14,21),'#3c2a15')
  c.restore()
}
// The red stripe stays at the previous apogee, including after a fly-through.
// Put the pennant below the stripe so it never hides the yellow gate label.
function recordLine(y,f,gateY){
  if(y<-56||y>H+25)return
  const close=Math.abs(gateY-y)<10
  const bright=f.recordAt&&f.time-f.recordAt<1.6
  c.save()
  const b=close?gateY+9:y
  c.shadowBlur=bright?20:8;c.shadowColor='#db142d'
  r(0,b-3,W,7,'#e81d32','#610e1c',1.8)
  c.shadowBlur=0
  r(0,b-2,W,1.8,'#ff8480')
  for(let i=0;i<W;i+=58)r(i,b,25,2,'#ac1627')
  const k=W<800?.78:1
  const side=Math.min(W*.71,W-(100+128*k))
  if(y>76){
    // When the record is just above a checkpoint, clear its yellow sign.
    const near=gateY>b&&gateY-b<85
    at(side,near?gateY+6:b+4,k)
    p('M-126 0H126L116 34H-116Z',bright?'#ec283d':'#aa1425','#51172a',3)
    p('M-111 5H111',null,'#ff7678',2)
    label(bright?'RECORD BEATEN':'RECORD  '+kmText(f.previousBest),0,18,17,'#fffff0','center','#671023',2)
    end()
  }
  c.restore()
}
function countdown(seconds){
  const k=Math.min(1,W/1050)
  at(W*(W/H<.92?.23:.21),H*.4,k)
  steelBox(-118,-121,236,230)
  r(-105,-108,210,41,'#363d46',carbon,3,2)
  label('T  MINUS',0,-87,23,'#f8deb4')
  r(-104,-59,208,122,grad(0,-59,0,63,'#212530','#46434a','#181925'),carbon,3,4)
  label(Math.ceil(seconds),0,4,112,'#ffde64','center','#653b1a',4)
  r(-103,1,206,3,'#15141cba')
  for(let i=0;i<3;i++){
    o(-54+i*54,85,11,seconds<=3-i?'#ffbf35':'#6d6a5a',carbon,2)
    o(-57+i*54,81,3,ivory)
  }
  end()
}
// Flight-test boundaries use the same metre-to-screen mapping as the ship.
function courseMarkers(f,t,center,track,project,px,py){
  const job=f.job.id
  if(job===5&&f.delivery){
    const age=f.time-f.delivery.t
    if(age<5){
      const x=center+f.delivery.x*track+Math.sin(age*3)*18
      at(x,project(f.delivery.y)+age*32,Math.min(1,age*4)*track,Math.sin(age*3)*.14)
      p('M-32 -19Q-31 -52 0 -52T32 -19Q16 -25 0 -19Q-19 -25 -32 -19Z','#e3543e',ink,2.4)
      p('M-12 -22Q-10 -52 0 -51Q10 -52 12 -22Z',ivory,ink,1.3)
      p('M-31 -19L-10 8M0 -19V8M31 -19L10 8',null,ink,2)
      r(-14,6,28,21,'#dfa746',ink,2.5,2);r(-3,6,6,21,ivory,ink,1)
      end()
    }
    return
  }
  if(f.testPass||f.testFail)return
  const stripe=(x,a,b,color)=>{
    if(x< -8||x>W+8)return
    r(x-3,a,6,b-a,color,ink,1.8)
    for(let i=a+5;i<b-11;i+=32)r(x-3,i,6,10,ivory)
  }
  if(job===1&&!f.quietScan||job===5){
    const mail=job===5,mid=mail?center+f.dropX*track:W*.5
    const a=project(mail?11000:5000),b=project(mail?8000:1000)
    if(b<0||a>H)return
    const half=mail?135*track:W*.5,x=mid-half
    const color=mail?'#ff9b37':'#55e4ff'
    r(x,a,half*2,b-a,mail?'#ff902933':'#00cbff30',color,3)
    if(mail){stripe(x,a,b,color);stripe(mid+half,a,b,color)}
    const bar=clamp(mid,85,W-85),y=clamp(b-28,Math.max(a+42,92),H-90)
    const progress=mail?(f.dropHold||0)*2:(f.quietTime||0)/3
    r(bar-76,y-18,152,34,'#1c344b',ink,3,5)
    label(mail?'DROP · COAST':'QUIET ZONE',bar,y-3,16,color)
    r(bar-71,y+8,142,5,'#0e202e')
    r(bar-71,y+8,142*clamp(progress,0,1),5,color)
  }
  if(job===10||job===21&&f.outbound&&!f.returned){
    const limit=job===10?450:250,color=job===10?'#fb5745':'#6ce0ab'
    for(const dir of [-1,1]){
      const x=center+dir*limit*track
      stripe(x,0,H,color)
      if(job===10)r(dir<0?x-36:x+4,0,32,H,'#f854321e')
    }
  }
}
// Two pylons delimit a horizontal opening. Cyan is a clear, gold is
// the precision zone. Both use the same projected widths as the physics.
function gatePylon(x,dir,t,radio){
  at(x,0,1,0,1);c.scale(dir,1)
  p('M0 -22L11 -31H18L23 -21V22L15 31H6L0 22Z',grad(0,0,22,0,'#e7e5d7','#8796a7','#394c61'),ink,3)
  r(4,-17,14,34,'#1c344b',ink,2,2)
  for(let i=-1;i<=1;i++)r(6,i*10-3,10,6,'#7dfcff')
  r(6,-28,11,7,'#fff0ab',ink,1.5,2)
  o(11,24,3,'#d7e3de',ink,1.5)
  if(radio){
    r(9,-48,4,20,'#fce9af',ink,1.8)
    o(11,-48,6,'#ffb04a',ink,2)
    for(let i=0;i<2;i++){
      const n=(t*20+9*i)%18
      c.globalAlpha=1-n/18
      o(11,-48,8+n,null,ivory,2.4)
    }
  }
  end()
}
function scoutShip(armored,glow){
  if(armored)o(0,-5,72,'#eaa4c924','#ffa492',2.4,45)
  o(0,9,42,grad(0,2,0,29,'#536479','#151c31'),ink,3,18)
  o(0,-10,28,grad(-15,-38,0,3,'#ecffff','#74cbd4','#19426b','#152136'),ink,3,25)
  p('M-20 -17Q-14 -34 4 -29Q-10 -26 -15 -15Z',ivory,null)
  o(0,-1,61,grad(0,-17,0,10,'#fff9ee','#abb8bf','#535c72'),ink,3,14)
  p('M-61 -1Q0 21 61 -1L58 7Q0 36 -58 7Z',armored?'#853f41':'#3e5b72',ink,3)
  for(const x of [-43,-22,0,22,43])o(x,15-x*x*.0036,3.8,glow,ink,1.8)
}
function drawPatrol(f,t,center,track,project,px,py){
  const h=f.hunt,q=f.course[f.cleared]
  const age=h.shot?f.time-h.shot.t:1
  if(age<.53){
    const x=center+h.shot.x*track,y=project(h.shot.y)
    at(x,y)
    c.globalAlpha=clamp(1.7-3.2*age,0,1)
    if(age<.2){
      c.beginPath();c.moveTo(px-x,py-y);c.lineTo(0,0)
      c.lineWidth=11;c.strokeStyle='#ff613a';c.stroke()
      c.lineWidth=4;c.strokeStyle='#fff9b4';c.stroke()
    }
    star(0,0,28+age*130,'#ffb825','#753729',4,11,.48,age*2)
    star(0,0,18+age*85,'#fff9c9','#ffe090',3,9,.46,age)
    for(let i=0;i<8;i++){
      const d=(120+i%3*61)*age
      at(Math.sin(i*2.4)*d,-Math.cos(i*2.4)*d+135*age*age,1,i+5*age)
      r(-5,-6,9,13,steel,ink,2);end()
    }
    end()
  }
  if(!q||f.testFail||f.testPass)return
  const ty=project(q.y),tx=center+waypointX(q,f.time)*track
  if(ty< -72||ty>H+55)return
  const lit=h.lock>0,armored=f.job.id!==22
  const glow=lit?'#aaff77':armored?'#ff8b67':'#99fdec'
  const centerY=Math.max(68,ty),centerX=clamp(tx,52,W-72)
  at(centerX,centerY)
  if(centerX!==tx||centerY!==ty){
    c.rotate(Math.atan2(ty-centerY,tx-centerX))
    p('M-16 -7H0V-18L22 0L0 18V7H-16Z',glow,ink,3)
    end();return
  }
  at(0,0,Math.min(1,.4+track*.6),.07*Math.sin(t*3))
  scoutShip(armored,glow)
  end()
  if(h.inRange){
    const w=q.r*track
    for(const dir of [-1,1]){
      at(dir*w,0);c.scale(dir,1)
      p('M-12 -27H0V27H-12M-12 0H0',null,ink,5)
      p('M-12 -27H0V27H-12M-12 0H0',null,lit?glow:'#7becff',2.6)
      end()
    }
    r(-41,35,82,10,'#243146',ink,2,3)
    if(lit)r(-39,37,78*h.lock/h.dwell,6,glow)
  }
  end()
}
// The tanker floats outside the opening. Its hose and the light on the
// coupling turn green together once the pilot has cut thrust long enough.
function drawTanker(a,dir,s,ready,t){
  at(a*dir,0,s)
  c.scale(dir,1)
  const light=ready?'#aeff77':'#ffb541'
  const hose='M18 2C70 32 102 9 77 -32'
  p(hose,null,ink,10);p(hose,null,ready?'#50da99':'#8c9dad',4)
  o(24,5,7,light,ink,2.4)
  at(92,-56+Math.sin(2*t)*2,.9)
  p('M38 -8L55 -29H66L59 0L68 20H55L37 7Z','#db533f',ink,2.7)
  p('M-42 9L-32 31H6L21 10Z',grad(-38,6,-14,31,'#ccd5d9','#465b70'),ink,3)
  p('M-37 18H-20V26H-33Z','#86edfd',ink,2)
  r(-17,20,19,6,light,ink,1.8,2)
  p('M-58 0Q-53 -28 -15 -25Q26 -26 58 0Q27 24 -17 22Q-55 21 -58 0Z',
    grad(0,-25,0,22,'#fffada','#faf2d5','#b0c1c6','#5b7382'),ink,3)
  p('M-39 -20Q-47 -1 -39 17L-28 21Q-37 -2 -27 -24ZM21 -19Q9 -3 22 17L32 14Q20 -3 33 -15Z','#d54835',ink,1.9)
  p('M-56 1Q-6 10 54 1',null,'#364c5c',1.6)
  o(-6,-1,15,'#186353',ink,2)
  p('M-6 -12Q-21 7 -6 9Q9 8 -6 -12Z','#c6ff8c',ink,1.3)
  p('M-32 -15Q-22 -20 -10 -20',null,'#ffffff',3)
  end()
  end()
}
function waypointGates(f,t,center,track,project,px,py){
  if(f.hunt)return drawPatrol(f,t,center,track,project,px,py)
  const flash=f.crossing,age=flash?f.time-flash.t:1
  if(age<.58){
    at(center+flash.x*track,project(flash.y))
    c.globalAlpha=1-age/.58
    o(0,0,(flash.r+50*age)*track,null,flash.gold?'#ffde5c':'#5cf9ff',5,12+45*age)
    end()
  }
  if(f.testFail||f.testPass||f.cleared===f.course.length)return
  for(let i=Math.min(f.cleared+2,f.course.length-1);i>=f.cleared;i--){
    const q=f.course[i],y=project(q.y),x=center+waypointX(q,f.time)*track
    if(y< -65||y>H+55)continue
    if(x<0||x>W){
      if(i===f.cleared){
        const dir=x<0?-1:1
        at(dir<0?40:W-90,clamp(y,122,py-45))
        c.scale(dir,1)
        p('M-16 -7H0V-18L22 0L0 18V7H-16Z','#7afff4',ink,3)
        end()
      }
      continue
    }
    const a=track*q.r,g=track*q.core,s=W/H<.92?.79:1
    at(x,y)
    if(i!==f.cleared)c.globalAlpha=.54
    const coupling=f.hoses&&i===f.cleared
    if(f.hoses)drawTanker(a,x>W*.47?-1:1,s,coupling&&f.hoses.ready,t)
    r(-a,-13,2*a,26,'#2bfaff3a')
    r(-a,-5,2*a,10,coupling&&f.hoses.ready?'#71ff89':'#4ef4ff','#153e5e',2.2)
    r(-a,-3,2*a,2,'#eeffff')
    r(-g,-7,2*g,14,'#ffc038','#693917',2,2)
    r(-g+2,-5,2*g-4,3,'#fff2a1')
    for(const dir of [-1,1])gatePylon(a*dir,dir,t,q.radio)
    at(0,-37,s)
    const prompt=coupling&&f.hoses.near
    const w=prompt?62:q.radio?53:24
    r(-w,-18,2*w,35,'#193447','#142239',3,6)
    r(-w+3,-15,2*w-6,29,null,'#8bd9e8',1.5,3)
    if(prompt){
      label((i+1)+(f.hoses.ready?' · HOLD':' · COAST'),0,-3,19,f.hoses.ready?'#bbff7f':'#ffdd70')
      r(-53,9,106,4,'#102232')
      r(-53,9,106*f.hoses.hold/hoseDelay,4,'#9bfe7a')
    }else label((q.radio?'SOS  ':'')+(i+1),0,0,22,paper)
    p('M-7 18H7L0 26Z',gold,ink,1.6)
    end()
    end()
  }
  // Alignment marks show the exact crossing point on the moving rocket.
  if(project(f.course[f.cleared].y)>py-165){
    at(px,py)
    for(const side of [-1,1]){
      c.scale(side,1)
      p('M26 -3H41V3H26L21 0Z','#f3ffff',ink,1.8)
      c.scale(side,1)
    }
    end()
  }
}
function drawClimb(f,t){
  const h=Math.max(0,f.y), m=f.m,parts=f.parts
  const p0=padLayout(parts),rise=ease(0,2600,h)
  const track=Math.min(W/822,1.08)
  const center=mix(p0.x,W*.50,rise)-f.x*track+Math.tanh(f.x/355)*W*.155
  const look=clamp(f.vy/2000,0,1),sz=p0.k
  const px=center+f.x*track
  // A separated capsule must actually touch the ground before the flight ends.
  const tail=f.stage===f.spec.stages?37:f.stage===2?115:extent(parts)
  const axis=Math.cos(f.tilt)
  const reach=sz*(Math.abs(axis)*(axis>0?tail:127)+Math.abs(Math.sin(f.tilt))*46)
  const ground=p0.y+90*p0.s*ease(139,198,Math.abs(f.x*track)/p0.s)
  const py=mix(ground-reach,H*(.56+.105*look),rise)-Math.min(h,1550)*.04*(1-rise)
  const u=clamp(h/(m.peak*1000),0,1)
  const fade=ease(610,3400,h)
  if(fade<1)siteBase(f.id,t,center,p0.y+h*.202,p0.s,1,h,f.x)
  if(fade>0){c.save();c.globalAlpha=fade;atmosphere(u,h,t,f.x,m.origin,f.seed);c.restore()}
  if(h>m.turn){
    const u=ease(m.turn,m.peak*1000,h)
    c.save();c.globalAlpha=u
    const radius=H*1.4
    o(W*.42,H*.86+radius,radius+8,colors[m.origin][0])
    planet(W*.42,H*.86+radius,radius,m.origin)
    c.restore()
  }
  if(f.weather&&h<39000&&m.origin==='earth'){
    const a=clamp(f.weather*(1-h/39000)*.17,0,.5)
    r(0,0,W,H,'rgba(61,74,108,'+a+')')
    if(f.weather>=1)for(let i=0;i<85;i++){
      const left=(i*411+t*128)%W,top=(i*277+t*420+h*.2)%H
      p('M'+left+' '+top+'l-6 14',null,'rgba(225,243,255,'+a+')',1.8)
    }
  }
  if(f.flashAt&&f.time-f.flashAt<.6){
    c.save();c.globalAlpha=.85*(1-(f.time-f.flashAt)/.6)
    at(W*(f.seed&1?.23:.77),H*.21,H/1000)
    const bolt='M-14 -240L12 -54L-34 57L-3 40L-66 195L-29 176L-92 375M-34 57L-113 116L-94 95L-158 151'
    p(bolt,null,'#8bd4ff77',13);p(bolt,null,'#f2fcff',4)
    end();c.restore()
  }
  if(f.shear){
    const direction=Math.sign(f.shear)
    c.save();c.globalAlpha=.12+Math.abs(f.shear)*.009
    for(let i=0;i<27;i++){
      const x=wrap(i*529+direction*t*(370+i*13)-f.x*.18,W+210)-105
      at(x,wrap(i*257+h*.046,H),direction,0,1)
      p('M-65 3Q-46 -3 -12 0L45 2M29 -4L45 2L29 8',null,'#b4eafc',2.2)
      end()
    }
    c.restore()
  }
  const project=alt=>py-ascentDistance(alt,h)
  if(f.job)courseMarkers(f,t,center,track,project,px,py)
  // Keep the entire route on the altimeter, but announce only the next gate.

  const next=m.gates[f.gates],gateY=next?project(next):Infinity
  if(f.previousBest>0)recordLine(project(Math.min(m.peak*1000,f.previousBest)),f,gateY)
  if(next)goldLine(gateY,f.gates+1,next)
  for(const item of f.items){
    if(item.used)continue
    const yy=project(item.y)
    if(yy<-88||yy>H+91)continue
    const xx=center+objX(item,f.time)*track
    if(xx< -115||xx>W+115)continue
    drawItem(item,xx,yy,clamp(track,.65,1),t)
  }
  if(f.course)waypointGates(f,t,center,track,project,px,py)
  if(f.power>0||f.fire>1.3)for(let i=0;i<20;i++)r((100+i*1391.5)%W,(i*431+t*1280)%H,2,41+i,'#ffffff82')
  for(const d of f.detached){
    const age=f.time-d.t
    if(age>3.1)continue
    at(center+(d.x+age*d.vx*.6)*track,py+ascentDistance(h,Math.max(0,d.y+d.vy*age-5*age*age))+age*43+age*age*63,sz,d.angle-.37*age*age)
    if(d.stage===1){at(0,triple(parts)?101:0);booster(parts,t,0);end()}else intermediate(parts,t,0,true)
    end()
    if(age<.76)exhaustCloud(px,py,sz*.59,t,1-age/.76)
  }
  if(f.spec.magnet||f.spec.reach)o(px,py,(f.spec.collect+23)*track,'#85eff512','#a6f6f7a6',3)
  if(f.beam&&f.time-f.beam.t<.26){
    const j=f.beam,u=(f.time-j.t)/.26
    const x=mix(center+j.x*track,px,u),y=mix(project(j.y),py,u)
    at(px,py,1,Math.atan2(y-py,x-px))
    c.globalAlpha=1-u
    r(0,-4,Math.hypot(y-py,x-px),8,'#5bf8f6aa')
    r(0,-1,Math.hypot(y-py,x-px),2,'#f3ffff')
    end()
    token(x,y,j.k,(1-u)*.74,t)
  }
  if(f.inv>0)c.globalAlpha=.68+.28*Math.cos(f.time*31)
  if(f.release)separationScene(f,px,py,sz,t)
  if(!f.wreck)ship(px,py,sz,f.tilt,parts,f.stage,t,f.fire,false,f.bay)
  c.globalAlpha=1
  if(f.fire&&h<2800)exhaustCloud(center,p0.y+h*.202,p0.s,t,1-ease(70,2800,h))
  impact(f,px,py,t)
}
function breakup(x,y,age,ground){
  at(x,y,rocketScale())
  const rng=random(914),burst=Math.min(age*6,1)
  for(let i=0;i<18;i++){
    const a=TAU*rng(),d=(25+rng()*133)*burst
    const px=Math.cos(a)*d,py=Math.sin(a)*d*(ground?.49:1)-85*age
    c.globalAlpha=clamp(1.28-age*1.4,0,1)
    o(px,py,(22+30*rng())*(.6+age),grad(px,py-40,px,py+42,'#d0c3b4','#796c69','#33343c'),'#493e3b',1.8)
  }
  for(let i=0;i<14;i++){
    const a=rng()*TAU,d=burst*rng()*103
    c.globalAlpha=clamp(1.1-age*1.61,0,1)
    o(d*Math.cos(a),d*Math.sin(a)-70*age,25+23*rng(),i%3?'#ff7b12':'#fff288','#cb3521',2)
  }
  c.globalAlpha=Math.max(0,1-age*3.1)
  star(0,0,180*burst,'#fffada','#ffa219',4,13,.44,age)
  c.globalAlpha=1
  for(let i=0;i<24;i++){
    const speed=rng()*330+100,a=rng()*TAU
    let dy=age*(ground?-Math.abs(Math.sin(a)):Math.sin(a))*speed+245*age*age
    if(ground)dy=Math.min(dy,19)
    at(Math.cos(a)*age*speed,dy,.45+rng()*.7,a*age*4)
    if(i%3)r(-8,-5,18,11,i%2?'#bb352e':'#c3cad0',ink,2)
    else star(0,0,7,'#ffec99','#cc4515',2)
    end()
  }
  end()
}
function impact(f,x,y,t){
  if(f.wreck){breakup(x,y,f.wreck,!f.selfDestruct);return}
  if(f.fault<=0)return
  const age=.52-f.fault
  at(x+(f.contact?.[0]||0),y+(f.contact?.[1]||0))
  c.globalAlpha=1-age/.52
  for(let i=0;i<18;i++){
    c.rotate(2.4)
    star(0,54+age*(85+i*14),i%3?6:11,i%2?'#ffea65':'#fc7721','#a43426',1.8,5,.36)
  }
  end()
}

// Three shots made from the same world, vehicle and observatory artwork as flight.
function introScene(shot,t,still){
  const u=t/5,focus=H*.423,k=Math.min(W/584,H/844)
  const dusk=shot===1
  if(shot===2){
    padScene(0,t)
    r(0,0,W,H,grad(0,0,0,H,'#0e224476','#23497600','#100e27b8'))
  }else{
    r(0,0,W,H,grad(0,0,0,H,'#060f29','#143456',dusk?'#cd6859':'#33568c',dusk?'#ffe097':'#191b42'))
    at(-u*53,-u*21);starsheet(W+75,H+50,241);end()
    if(!dusk){
      planet(W*.82-u*36,H*.14,H*.41,'neptune')
      planet(W*.16,H*.64,42,'moon')
      at(W*(.34+.20*u),focus+(u-.5)*57,k*(1.04+.12*u),-.23+.18*u)
      station(0,0,1.08,t,'courier')
      for(let j=0;j<3;j++){
        const a=wrap(t*.38-j*.16,1)
        c.save();c.globalAlpha=(1-a)*.85
        o(0,-114,7+a*149,null,'#ffc663',3)
        c.restore()
      }
      end()
    }else{
      planet(.25*W,H*.26,53,'moon')
      const ground=H*.649
      for(let j=0;j<3;j++){
        const ridges=new Path2D()
        ridges.moveTo(0,H)
        for(let x=0;x<=W+27;x+=26)
          ridges.lineTo(x,ground-68+j*42+Math.sin(x*.018+j*68)*25+17*Math.cos(x*.035+j))
        ridges.lineTo(W,H);ridges.closePath()
        paint(ridges,['#82404b','#45304a','#192036'][j])
      }
      at(W*.5,ground,k*(1.16+.1*u))
      for(let i=0;i<3;i++){
        const a=wrap(t*.48+i*.13,1)
        c.save();c.globalAlpha=.72*a
        o(-92,-290,14+(1-a)*165,null,'#97ffea',2.4)
        c.restore()
      }
      observatory(-88,0,1,t*3)
      r(-300,0,600,26,'#1b2435')
      end()
    }
  }
  if(!still){
    const shutter=1-Math.min(ease(0,.27,t),1-ease(4.68,5,t))
    c.save();c.globalAlpha=shutter;r(0,0,W,H,'#091625');c.restore()
  }
}

function colonyScene(level,x,y,s,t){
  at(x,y,s)
  for(const u of [-315,-250]){
    r(u-22,-34,44,104,metalColor(),ink,3,14)
    r(u-22,-14,44,13,gold,ink,2)
    r(u-10,-49,20,16,steel,ink,2)
  }
  if(level>=2){
    o(259,39,89,'#8dc6dd',ink,4,82)
    r(162,13,195,66,metalColor(),ink,4,8)
    for(let i=0;i<5;i++)r(178+i*35,29,18,23,'#ffe792',ink,3,4)
  }
  if(level>=3){
    r(363,-H*3/s,9,H*3/s+80,steel,ink,2)
    r(345,-40-(t*47)%680,44,56,metalColor(),ink,3,6)
    r(350,-31-(t*47)%680,34,11,gold,ink,1)
  }
  if(level>=4){
    r(-429,-149,26,220,steel,ink,4)
    r(-466,-170,272,25,gold,ink,3)
    p('M-417 -175v-43l188 43',null,ink,5)
    r(-224,-145,4,54,steel,ink,2)
  }
  end()
}
