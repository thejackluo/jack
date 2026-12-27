'use strict';
const srcMap={supplies:'art/supplies.png',cape:'art/cape.webp',cash:'art/cash.svg',fuel:'art/fuel.svg',bell:'art/bell.svg'};
const sprites={};
for(const [id,url] of Object.entries(srcMap)){
  const im=sprites[id]=new Image();
  im.src=url
}
function sprite(id,x,y,w,h){
  const im=sprites[id]; if(im?.naturalWidth)c.drawImage(im,x,y,w,h)
}
function plume(x,y,s,t,power){
  if(power<=0)return;
  at(x,y,s,0,s*(.63+power*.4)*(.95+.072*Math.sin(t*46)));
  const glow=c.createRadialGradient(0,23,2,0,23,72);
  glow.addColorStop(0,'#fffa8ade');glow.addColorStop(1,'#ffcb5400');o(0,23,72,glow);
  const hot=power>1.2;
  p('M-29 -2Q-34 25 -17 66L-14 50L0 110L18 45L21 61Q33 28 29 -2Z',hot?'#42c5ff':'#ff7935',hot?'#1656a1':'#cd4731',2);
  p('M-24 0Q-21 29 1 88Q22 26 24 0Z',hot?'#8cfbfb':'#ffda45',null);
  p('M-15 0Q-9 36 0 59Q14 25 15 0Z','#fffde3',null);
  for(let i=0;i<6;i++){
    let u=(t*2.7+.17*i)%1;
    o((i%2?1:-1)*u*30,68+u*94,(1-u)*4,hot?'#c2fffb':'#ffe796',null,0,9*(1-u))
  }
  end()
}
function mount(k){
  if(k===1){
    p('M-28 0L-39 53L-54 74M28 0L39 53L54 74',null,ink,8);
    p('M-28 0L-39 53L-54 74M28 0L39 53L54 74',null,'#b3a5bb',4);
    side(()=>r(41,68,25,9,gold,ink,3,2))
  }else if(k===2){
    p('M-18 -5V10C-18 33 18 33 18 10V-5',null,ink,19);
    p('M-18 -5V10C-18 33 18 33 18 10V-5',null,red,13);
    side(()=>r(10,-10,16,11,ivory,ink,2))
  }else if(k===3){
    p('M-31 -26L0 -37L31 -26V0Q28 23 0 34Q-28 23 -31 0Z','#e7a847',ink,4);
    p('M-23 -20L0 -28L23 -20V0Q21 15 0 24Q-20 15 -23 0Z','#923c33',ink,2);
    p('M-12 6Q-15 -1 -4 -7L0 -16L5 -5Q15 6 9 10Q-4 19 -12 6Z','#ffde76',null)
  }else p('M-32 15Q-24 -23 0 -41Q26 -22 32 15L33 33H-33Z',ivory,ink,3)
}
const metalColor=()=>grad(-45,0,43,0,'#b5b4c5',ivory,'#a396a8')
function collarDetail(y,w){
  const silver=grad(-w,0,w,0,'#444253','#96929c','#ebe5dc','#a8a6ac','#685f71','#3a3447')
  r(-w,y,2*w,9,silver,'#302b39',2,2)
  r(4-w,y+1,w*1.52,1.3,'#ffefe0')
  rivets([-w+5,-w*.53,0,w*.53,w-5],y+5,1.88)
}
// All dimensions are local to the socket at the base of the upper stage.
// No complete rocket sprite is used in the workshop, on the pad or in flight.
const seam='#342337'
const enamel=()=>grad(-39,0,39,0,'#bcabb9','#f7decf','#fff8e4','#fff4df','#f2d8d1','#bfacbc')
const glass=()=>grad(-12,-70,18,-34,'#1b2645','#275577','#39afbf','#245580')
const tint=(index)=>['#d33e32','#487e98','#d68237','#436d65','#875884'][grade(index)]
const jets=[1,1,2,1,2,2,3,2,3,3]
function motor(id,t,fire,color,accent){
  const n=jets[id],k=n===1?1.27:n===2?.86:.586
  const gap=n===2?46:32
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*gap
    plume(x,42,k*.91,t+.2*i,fire)
    at(x,3,k,0,1.04)
    sprite('bell',-32,-10,64,53)
    if(grade(id))r(-17,1,34,6,tint(id),seam,2,1)
    if(grade(id)>2)r(-24,22,48,5,accent,seam,1.8,1)
    end()
  }
  r(-35,-8,70,19,metalColor(),seam,3,4)
  r(-32,-6,64,7,color,seam,1.8,2)
  if(id%2)side(()=>{r(31,-3,9,16,accent,seam,2,2);o(35,5,2.4,ink)})
  collarDetail(-12,41)
}
const blades=[
 'M0 0L42 42Q46 46 46 52L50 84L0 67Z',
 'M0 0L51 69L59 94L0 65Z',
 'M0 0L50 26L56 44L25 40L49 66L56 84L0 65Z',
 'M0 0L43 17Q48 20 48 30V78L0 68Z',
 'M0 0L56 39L64 78L28 63L0 66Z',
 'M0 0L54 33L52 76L0 70Z',
 'M0 0L32 44L58 42L66 91L0 64Z',
 'M0 0L61 23L38 44L56 87L0 62Z',
 'M0 0Q35 38 62 47L67 69L46 66L0 77Z',
 'M0 0Q54 6 55 42L56 93L0 66Z'
]
function blade(id,main,trim){
  p(blades[id],main,seam,3.8)
  p('M5 10L18 26L18 57L5 53Z',trim,seam,2)
  p('M3 4L13 14',null,'#ffffff8a',3)
  if(id%2&&id>1)for(let k=0;k<4;k++)r(26,41+k*6,12,2.9,seam)
  if(id===0||id===1)p(id?'M22 38L49 76L42 64Z':'M21 27L39 46L41 58Z','#ffb391',null)
  r(-3,-1,8,72,metalColor(),seam,2,2)
  for(const y of [6,59])o(.5,y,2,ivory,seam,1)
}
function sideMotor(id,main,trim,t,fire){
  const h=65+grade(id)*11+(id%2?7:0)
  at(0,0,.79,0,h/105)
  plume(0,109,.52,t,fire)
  sprite('bell',-17,85,34,27)
  p('M-16 82L-16 29Q-16 12 0 0Q16 14 16 29V82Q0 96 -16 82Z',enamel(),seam,3)
  p('M-16 29Q-16 12 0 0Q16 14 16 29Z',main,seam,3)
  p('M-10 23L-6 15',null,'#fff5b4',3)
  for(let k=0;k<=grade(id);k++)r(-15,36+k*7,30,4,k?main:trim,seam,1.2)
  collarDetail(76,17)
  end()
}
function tankBody(tank,main,trim){
  r(-39,5,78,101,enamel(),seam,3.8,7)
  p('M-38 17H38V36H-38Z',main,seam,2)
  p('M-32 21H-17V26H-32Z','#ffe8d092',null)
  if(tank%2)side(()=>{r(21,42,14,46,'#91bacb',seam,2.2,5);r(24,46,3,28,ivory)})
  else{
    r(-28,43,17,40,'#d7cbd0',seam,1.7,1)
    for(let i=0;i<5;i++)r(-25,48+i*6,11,2.7,seam)
    r(7,48,18,12,trim,seam,1.5)
    r(9,50,14,4,main)
  }
  label(String(grade(tank)+1).padStart(2,'0'),tank%2?0:8,77,16,'#7d372a')
  if(tank>=2)for(let k=0;k<grade(tank);k++)r(-17+9*k,86,6,6,tint(tank),seam,1)
  side(()=>{
    p('M35 17L41 24V82L33 94',null,seam,6)
    p('M35 17L41 24V82L33 94',null,'#b4aab2',3)
    r(37,34,8,6,steel,seam,1.8)
  })
  collarDetail(94,41)
}
function joint(id,y){
  at(0,y)
  r(-39,0,78,22,seam,seam,3)
  for(let i=-35;i<32;i+=17)p('M'+i+' 17l8 -13h10l-8 13Z',id%2?'#f37141':'#ffce3c',null)
  collarDetail(-3,42);collarDetail(15,43)
  if(grade(id))side(()=>r(31,1,9,18,tint(id),seam,1.7,1))
  end()
}
function booster(parts,t,fire){
  const [engine,tank,,coupler,,fins,,,paint,pods]=parts,[main,trim]=liveries[paint]
  motorAt(0,108,engine,t,fire,main,trim)
  at(0,0,1+.035*grade(tank),0,1);tankBody(tank,main,trim);end()
  side(()=>{
    // Exactly one fin socket on each side, even when boosters are fitted.
    at((pods?60:40)+grade(tank)*1.3,43,pods?.86:1);blade(fins,main,trim);end()
    if(pods){at(51+grade(tank)*1.3,112-(65+11*grade(pods)+(pods%2?7:0)));sideMotor(pods,main,trim,t,fire>1.3?fire:0);end()}
  })
  joint(coupler,0)
}
function motorAt(x,y,...args){at(x,y);motor(...args);end()}
function intermediate(parts,t,fire,exposed){
  const [main,trim]=liveries[parts[8]]
  if(exposed)motorAt(0,92,parts[3],t,fire,main,trim)
  r(-37,2,74,95,enamel(),seam,3,9)
  r(-37,66,74,16,main,seam,2)
  side(()=>{
    r(23,32,8,44,metalColor(),seam,2,2)
    r(21,57,12,6,steel,seam,1)
  })
  label('T-'+(grade(parts[3])+1),0,47,18,seam)
  collarDetail(89,40)
  joint(parts[3],0)
}
function wings(id,main,trim){
  side(()=>{
    p(id%2?'M17 -101L51 -66L115 -17L120 12L33 -1Z':'M19 -106Q45 -66 91 -26L108 8L20 -6Z',enamel(),seam,4)
    p(id%2?'M45 -58L113 -16L118 9L86 3Z':'M44 -63L90 -25L104 5L80 1Z',main,seam,2.4)
    p('M40 -38L70 -19L76 -9L41 -14Z',trim,seam,2)
    p('M32 -83L54 -52L59 -15L36 -20Z',metalColor(),seam,2)
    r(41,-30,10,9,ink)
    for(let k=0;k<3;k++)r(42,-30+3*k,8,1,'#c7c7ba')
    const x=id%2?111:100
    p('M'+(x-10)+' -3l3 -30 11 -9 5 50Z',main,seam,2.5)
  })
}
function cockpit(id,paint,hull,kit,feed,land){
  const [main,trim]=liveries[paint],plane=grade(id)===4
  if(plane)wings(id,main,trim)
  if(land&&(kit===1||kit===4||plane)){at(0,-24,.96);mount(1);end()}
  p('M-40 -5Q-39 -68 -24 -97Q-16 -117 0 -134Q20 -116 30 -83Q42 -42 39 -5Q1 2 -40 -5Z',enamel(),seam,3.8)
  p('M-31 -26Q-30 -64 -21 -86',null,'#fffdf3',4)
  p('M-30 -83Q-20 -115 0 -134Q20 -116 30 -83Q1 -79 -30 -83Z',main,seam,3.2)
  p('M-20 -99Q-14 -113 -6 -119',null,'#ffecceaf',4.6)
  p('M-29 -88Q-4 -91 27 -89',null,seam,2)
  if(!plane){r(-1.6,-141,3.2,9,seam);o(0,-144,5,metalColor(),seam,2.8)}
  if(kit===3)p('M-26 -97Q-16 -121 0 -136Q17 -119 24 -97L16 -98Q0 -122 -18 -97Z','#ffbf50',seam,2)
  if(plane||id%2){
    p('M-24 -55Q-21 -81 0 -83Q21 -81 24 -55L16 -41Q0 -47 -16 -41Z',glass(),seam,3)
    p('M0 -82V-46M-21 -63Q1 -71 21 -63',null,seam,2.8)
    p('M-14 -68L-10 -75M8 -54L11 -58',null,ivory,2.4)
  }else{
    o(0,-54,19+grade(id),metalColor(),seam,3)
    o(0,-54,15.2,glass(),seam,2.4)
    o(-5,-60,5,ivory,null,0,3.3);o(7,-51,2.3,'#9bfbff')
  }
  side(()=>{
    const x=27
    if(hull) p('M24 -76L31 -73L38 -20L26 -20L23 -42Z',hull%2?'#9899a1':'#c3d5d7',seam,1.8)
    for(let i=0;i<4;i++)r(x,-32+i*4,9,2.5,seam)
    if(hull)for(let k=0;k<=grade(hull);k++)r(x,-70+k*7,4,3,tint(hull))
    for(const y of [-77,-16])o(20,y,1.9,steel,seam,1.2)
    if(feed)r(30,-58,7,18,feed%2?'#5eaeba':'#e6bf6c',seam,1.7,3)
  })
  if(kit===2){at(0,-25,.32);mount(2);end()}
  if(kit===4){r(-15,-32,30,17,'#db943e',seam,2);p('M-14 -30L13 -16M13 -30L-14 -16',null,seam,2)}
  if(kit===1&&!land)side(()=>r(36,-31,6,23,metalColor(),seam,1.8,2))
  for(let k=0;k<grade(id);k++)r(9*k-grade(id)*4,-98,6,4,trim,seam,1)
  r(-39,-12,78,10,main,seam,2.2,2)
  collarDetail(-5,42)
}
const extent=parts=>(triple(parts)?101:0)+151
function ship(x,y,s,angle,parts,stage=1,t=0,fire=0,land=false,bay=0){
  const three=triple(parts),top=stage===(three?3:2)
  const [main,trim]=liveries[parts[8]]
  at(x,y,s,angle)
  if(top){
    at(0,2,.75);motor(parts[6],t,fire,main,trim);end()
  }else{
    if(stage===1){at(0,three?101:0);booster(parts,t,fire);end()}
    if(three)intermediate(parts,t,fire,stage===2)
  }
  cockpit(parts[10],parts[8],parts[4],catalog[2][parts[2]][3].kit,parts[7],land)
  if(three&&bay)mountedBay(bay)
  if(parts[11]){p('M24 -92L39 -109L39 -127',null,seam,3.8);o(39,-127,4,tint(parts[11]),seam,1.7)}
  if(parts[12])for(let i=-3;i<=3;i++)r(i*10-4,-12,9,7,tint(parts[12]),seam,1.3)
  if(parts[14]){at(-35,-67,.37,-.29);scienceInstrument(parts[14]);end()}
  if(parts[13])side(()=>{r(35,-32,10,14,metalColor(),seam,2);r(42,-30,6,9,tint(parts[13]),seam,1.7)})
  end()
}
// A small icon is drawn from the fitted assembly, never a fixed stock rocket.
function miniShip(f,x,y,k){
  const upper=f.stage===f.spec.stages
  at(x,y,1,f.tilt)
  ship(0,upper?8:triple(f.parts)&&f.stage===1?-4:0,upper?k*1.45:triple(f.parts)?k*.8:k,0,f.parts,f.stage)
  end()
}
function previewPart(j,i){
  const g=grade(i),inkColor=tint(i)
  at(60,58,1,j===3?0:-.15)
  if(j===0||j===6){at(0,-13,1.04);motor(i,0,0,inkColor,ivory);end()}
  if(j===1){at(0,-46,.89);tankBody(i,inkColor,ivory);end()}
  if(j===2){
    const kit=catalog[2][i][3].kit
    if(kit===4){r(-34,-30,68,60,'#d78d38',seam,4,5);p('M-29 -26L29 26M29 -26L-29 26',null,seam,5)}
    else{at(0,kit===1?-27:0,kit===1?.79:1.04);mount(kit);end()}
  }
  if(j===3){at(0,i>=2&&i%2?-40:-9,.85);if(i>=2&&i%2){r(-34,10,68,72,enamel(),seam,3,5);r(-35,58,70,14,inkColor,seam,3)}joint(i,0);end()}
  if(j===4||j===7)moduleIcon(j,i===0?0:1+((i-1)%3))
  if(j===5){at(-25,-36,.87);blade(i,inkColor,ivory);end()}
  if(j===8)moduleIcon(j,i)
  if(j===9){
    if(!i){side(()=>r(18,-36,10,72,metalColor(),seam,3));r(-33,-7,66,14,steel,seam,2)}
    else side(()=>{at(16,-43,1.03,0,87/(67+11*g));sideMotor(i,inkColor,ivory,0,0);end()})
  }
  if(j===14)scienceInstrument(i)
  if(j>=11&&j<14){
    r(-30,-25,60,55,metalColor(),seam,3,6)
    if(j===11){o(0,0,20,'#34656b',seam,3);o(0,0,12,null,ice,1.6);p('M0 0L13 -12L4 -17Z','#90ee97',null);p('M0 -25L8 -42',null,seam,4);o(8,-42,5,inkColor,seam,1.6)}
    if(j===12){for(let k=-1;k<=1;k++)for(let n=-1;n<=1;n++)r(k*21-10,n*21-10,20,20,k+n===0?inkColor:metalColor(),seam,2,2)}
    if(j===13){side(()=>{p('M23 -14L45 -23V24L23 14Z',inkColor,seam,3);r(40,-24,8,49,metalColor(),seam,2)});o(0,2,13,inkColor,seam,2)}
    for(let n=0;n<=g;n++)r(n*11-26,33,8,6,inkColor,seam,1)
  }
  if(j===10){at(0,g===4?30:46,g===4?.44:.64);cockpit(i,i,0,0,0,false);end()}
  end()
}
function moduleIcon(j,i){
  const dark='#342839'
  const color=['#c0c3cc','#eeac46','#65dcce','#c46550'][i]
  if(j===4){
    for(let y of [15,4,-7]){
      at(0,y)
      p('M-42 -26L8 -37L43 -9L-4 24L-43 7Z',i===2?'#444756':i===3?'#a1aaa8':metalColor(),dark,3)
      p('M-42 -24L-4 -1L43 -9M-4 -1V22',null,dark,2.4)
      if(i===1)for(let k=0;k<4;k++)p('M'+(-34+10*k)+' '+(-24-k*1.5)+'l30 19',null,'#935839',3)
      if(i===2)for(let a=-16;a<15;a+=7)r(a,-25,2,18,'#8e8999')
      if(i===3)for(let a of [-21,13,28])o(a,-15,3.8,ice,dark,1.3)
      end()
    }
  }else if(j===5){
    const paths=['M-23 -38L30 0L42 34L-24 23Z','M-18 -43L35 25L40 43L-28 15Z','M-27 -44L28 -20L39 0L5 -4L38 30L42 42L-27 21Z','M-31 -36L30 -22L35 31L-30 20Z']
    p(paths[i],i===0?red:color,dark,4)
    p('M-14 -24L1 -15L-3 15L-18 10Z',ivory,dark,2)
    if(i===3)for(let k=-15;k<24;k+=8)r(5,k,20,4,dark)
    r(-32,-42,13,80,metalColor(),dark,3,3);rivets([-25],-28,3);rivets([-25],20,3)
  }else if(j===6){
    r(-28,-37,56,41,metalColor(),dark,3,7)
    r(-34,-26,68,16,color,dark,3,4)
    const n=[1,1,2,3][i]
    for(let a=0;a<n;a++){
      at(70/n*(a-(n-1)/2),5,n===1?1:n===2?.63:.45)
      p('M-16 -2L-32 31H32L16 -2Z',metalColor(),dark,4)
      o(0,30,32,i===1?'#55edff':i===3?'#eb8ef0':'#b6563f',dark,4,9);end()
    }
    if(i===1)for(let a of [-2,9,20])r(-29,a,58,5,'#66e7fc',dark,2)
  }else if(j===7){
    if(i===2){
      p('M-42 -31Q-37 11 -9 16L-13 39H14L9 16Q37 11 42 -31Z',metalColor(),dark,3)
      o(0,-29,42,'#367781',dark,4,11);o(0,-29,24,ice,dark,2,6)
      p('M-34 -21L-9 13M34 -21L9 13',null,dark,3)
    }else{
      const n=i===1?2:1
      for(let k=0;k<n;k++){
        at((k-(n-1)/2)*35,0,n===1?1:.87)
        r(-18,-45,36,82,metalColor(),dark,3,12)
        for(let y of [-27,13])r(-21,y,42,12,color,dark,3,3)
        r(-9,-7,18,14,'#5ed785',dark,2,2);end()
      }
      if(i!==1){
        p('M19 -27Q49 -29 34 15Q29 36 10 29',null,dark,11)
        p('M19 -27Q49 -29 34 15Q29 36 10 29',null,ice,5)
      }
      if(i===3){o(-17,4,19,'#47545e',dark,3);star(-17,4,14,gold,dark,2,6,.49)}
    }
  }else{
    const [main,trim]=liveries[i]
    p('M-37 30V-8Q-28 -38 0 -49Q31 -32 37 -7V29Z',main,dark,4)
    p('M-37 -2L30 -21L37 -9L-37 15Z',trim,dark,2)
    r(-41,24,82,13,metalColor(),dark,4,3);rivets([-33,0,33],30,2.5)
  }
}

function scienceInstrument(i){
  if(!i){r(-34,-24,68,48,metalColor(),seam,4,3);r(-29,-18,58,36,ink,seam,2,2);return}
  r(-26,-13,52,48,metalColor(),seam,3,5)
  r(-31,11,62,12,tint(i),seam,2)
  if(i%2){
    r(-20,-32,40,29,metalColor(),seam,3,4)
    o(0,-29,22,metalColor(),seam,3);o(0,-29,16,'#27537a',seam,2)
    o(-4,-35,7,ivory)
  }else{
    p('M-42 -34Q0 21 42 -34Z',metalColor(),seam,4)
    p('M-25 -33L0 -47L27 -33',null,seam,3);o(0,-47,5,tint(i),seam,2)
  }
  for(let k=0;k<=grade(i);k++)o(k*8-16,16,2.4,ivory,seam,1)
}
