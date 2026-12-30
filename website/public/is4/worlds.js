'use strict';
const colors={
  moon:['#f7f5e8','#aaaec2','#5a6480'],mars:['#ffcc7e','#db673f','#953743'],
  jupiter:['#fff5d1','#e6a86a','#9a4835'],sun:['#fff99b','#ffb122','#f64a24'],
  earth:['#b9f5fd','#36a5db','#195296'],neptune:['#a4f2ff','#4094ef','#2545a7'],
  saturn:['#fff1c9','#d6ae77','#9f785c'],uranus:['#d5fff0','#77d1cf','#347c99'],
  pluto:['#fde5cd','#c59782','#775c66'],belt:['#c1a69b','#966f66','#553e4d']
};
function planet(x,y,size,name,night=true){
  at(x,y,size/100);
  let [a,b,d]=colors[name];
  if(name==='sun'){
    const halo=c.createRadialGradient(0,0,89,0,0,163);
    halo.addColorStop(0,'#ffb52ba5');halo.addColorStop(1,'#ff753300');
    o(0,0,163,halo);
    for(let i=0;i<20;i++){c.rotate(TAU/20);p('M-5 -97L6 -112L10 -96','#ffc132',null)}
  }
  if(name==='saturn'){at(0,0,1,-.28);o(0,0,152,null,'#e2c99e',18,31);end()}
  o(0,0,101,grad(-55,-86,48,76,a,b,d),ink,3);
  at();c.beginPath();c.arc(0,0,100,0,TAU);c.clip();c.rotate(-.23);
  let rand=random(453);
  if(name==='earth'){
    for(let i=0;i<4;i++){
      c.rotate(1.62);
      p('M-66 -95Q-30 -59 -42 -35L-70 -24L-74 -2L-85 2L-104 -31L-99 -84Z',i%2?'#64be81':'#7ec868',null);
    }
    p('M-55 -44L-41 -68L-21 -61L4 -69L44 -32L32 -19L5 -23L-5 4L-32 -7L-40 -29Z M-19 11L-12 2L32 11L24 35L7 54L5 69L-5 73L-11 55L-7 39Z','#69b95e',null);
    for(let i=0;i<12;i++)o(rand()*160-80,rand()*180-90,rand()*43+10,'#fffdebcc',null,1,3.3);
  }else if(name==='pluto'){
    for(let j=0;j<20;j++)o(rand()*180-90,rand()*164-82,rand()*28+8,j%2?'#8f534544':'#fff0c742')
    p('M17 66C0 36 -55 0 -21 -25Q-1 -37 18 -13C53 -52 94 -16 74 9Z','#fff2da',null)
  }else if(name==='moon'||name==='belt'){
    for(let i=0;i<19;i++){
      let x=rand()*185-95,y=rand()*182-91,rr=4+rand()*14;
      o(x,y+2,rr,a+'69');o(x,y,rr,d+'69');o(x+2,y+2,rr*.8,b+'77');
    }
  }else{
    for(let i=0;i<21;i++){
      let y=i*10-100,dy=rand()*19+2;
      p('M-110 '+y+'q95 '+dy+' 220 2v'+(3+rand()*9)+'q-95 '+dy+' -220 -3Z',[a,b,d][i%3]+(name==='jupiter'?'9c':'65'),null)
    }
    if(['neptune','jupiter'].includes(name)){
      o(-35,23,33,a,null,0,14);o(-34,23,29,d,null,0,11);o(-36,23,21,b,null,0,6)
    }
    if(name==='mars')p('M-74 -100L-31 -86L-12 -90L18 -77L54 -79L80 -99Z','#ffeccf',null)
  }
  if(night&&name!=='sun')p('M14 -102Q111 -16 27 54Q-48 100 -103 16L-101 112H106V-126Z','#141d4942',null);
  end();
  if(name==='saturn'){at(0,0,1,-.28);p('M-152 0C-152 42 152 42 152 0',null,'#f1deb2',18);p('M-152 1C-152 40 152 40 152 1',null,'#a67950',4);end()}
  p('M-92 9Q-89 -77 -13 -92',null,'#fffde7a1',5);
  end()
}
const wrap=(v,length)=>((v%length)+length)%length
function space(t,id,x=0,y=0){
  const bg=['#17284d','#135ca1','#344d86','#282654','#323564','#7d424b','#a94033','#134b85'][id];
  r(0,0,W,H,grad(0,0,W*.5,H,'#0b1638',bg));
  let rand=random(940);
  for(let i=0;i<4;i++){
    let u=wrap(rand()*(W+1000)-.08*x,W+1000)-500,v=wrap(rand()*(H+1000)-.07*y,H+1000)-500;
    const z=c.createRadialGradient(u,v,10,u,v,490);
    z.addColorStop(0,(id===6?'#fa7f27':'#7485ed')+'38');z.addColorStop(1,'#6785ef00');
    o(u,v,495,z)
  }
  for(let i=0;i<W*.14;i++){
    let k=rand(),xx=wrap(rand()*(W+130)-x*.17*k,W+130)-65, yy=wrap(rand()*(H+130)-y*.17*k,H+130)-65;
    let color=i%4===0?'#e4eeff':'#c6eaffac';
    if(i%24===0)star(xx,yy,5+Math.sin(t*2+i)*2,color,null,0,4,.22);
    else o(xx,yy,.5+k*1.5,color)
  }
}
function orbitScene(id,t,x,y){
  space(t,id,x,y);
  const body=route[id].body;
  if(id===1||id===2){planet(W*.25-x*.16,H*1.42-y*.1,H*.79,'earth');if(id===2)planet(W*.24-x*.22,H*.24-y*.12,105,'moon')}
  else if(id===4)planet(W*.79-x*.17,H*.32-y*.18,117,'mars');
  else if(id===5||id===7)planet(W*1.03-x*.14,H*.89-y*.15,Math.min(H*.71,W*.56),body);
  else if(id===6)planet(-W*.1-x*.13,H*.86-y*.13,H*.57,'sun');
}
function station(x,y,s,t,kind='station'){
  at(x,y,s,.08*Math.sin(t*.6));
  if(kind==='elevator'){
    r(-12,14,24,1800,'#d9e9e1',ink,5);r(-3,14,8,1800,'#6886a0');
    at(0,400-(t*47)%360);
    r(-32,0,64,80,gold,ink,4,12);r(-25,11,50,29,'#49a6ce',ink,4,4);
    for(let i=-14;i<17;i+=14)r(i,6,4,38,ink);
    end()
  }
  side(()=>{
    r(0,-6,152,13,ice,ink,4);
    for(let i=0;i<3;i++){
      r(69+34*i,-39,32,78,'#3261a3',ink,3,2);
      for(let j=0;j<6;j++)r(71+34*i,-35+j*13,28,2,'#6db7df');
      r(84+34*i,-37,2,72,'#94a4e1')
    }
    r(11,-25,50,49,ivory,ink,4,8);
    for(let i=0;i<3;i++)r(i*8+32,-23,2,45,'#7698ac')
  });
  r(-19,-74,38,141,ice,ink,4,7);
  r(-32,-47,64,91,grad(-33,0,32,0,'#a1b2b9',ivory,ice),ink,4,13);
  for(let j of [-38,23])r(-32,j,64,11,kind==='courier'?gold:red,ink,3);
  o(0,-3,23,steel,ink,4);o(0,-3,15,'#61ebf7',ink,4);
  p('M0 -74V-108M-16 -100H16',null,ice,4);o(0,-108,5,Math.sin(t*6)>0?red:gold);
  end()
}
function surface(id,x,y,s,t,base=false){
  const moon=id===2, [lit,mid,dark]=colors[moon?'moon':'mars'];
  space(t,id);
  if(!moon)r(0,0,W,H,grad(0,0,0,H,'#b54f43aa','#fb955de6','#ffda90'));
  planet(W*.73,H*.23,moon?62:34,moon?'earth':'sun');
  // The terrain scrolls independently of the platform and never runs out.
  const reach=W/s,middle=Math.floor((-x+W*.5)/s/1200)
  at(x,y,s)
  for(let layer=0;layer<3;layer++){
    const step=100,from=Math.floor(-x/s/step)-2,to=from+Math.ceil(reach/step)+5
    let shape='M'+(from*step)+' 670'
    for(let i=from;i<=to;i++){
      const rng=random(Math.imul(591517,i)^Math.imul(73541,layer+13))
      const top=-227+layer*72+rng()*92
      shape+='L'+i*step+' '+top+'l43 14'
    }
    p(shape+'V1500Z',[dark,mid,dark][layer],ink,3)
  }
  r(-x/s-60,-12,reach+120,1700,mid,ink,3)
  const span=Math.ceil(reach/2400)+1
  for(let sector=middle-span;sector<=middle+span;sector++){
    const rng=random(Math.imul(6741,sector)+31)
    for(let i=0;i<32;i++){
      const u=sector*1200+rng()*1200-600,v=rng()*278+22,w=8+rng()*56
      o(u,v+3,w,lit,null,1,w*.22);o(u,v,w,dark,null,1,w*.23)
    }
  }
  if(base){
    for(let k=0;k<3;k++){
      at(318+k*164,-8,k===1?1.39:1);
      o(0,-32,69,ice,ink,4,56);
      r(-78,-38,155,48,ivory,ink,4,5);
      r(-61,-26,123,19,steel,ink,4,5);
      for(let i=-46;i<=50;i+=23)r(i,-24,6,14,'#ffcb5a');end()
    }
    observatory(-540,-17,1,t)
  }
  end()
}
// Field equipment and traffic. The same geometry is used in the atmosphere,
// around the stations and on final approach. The outer contour follows the
// existing contact radius, with thinner seams reserved for the interior.
function airTraffic(k,t){
  const dark='#252733',alloy=grad(0,-17,0,15,'#fffde7','#e7e5d6','#b0c1c6','#6b7b91')
  if(k==='balloon'){
    // A stitched, eight-gore envelope with a suspended burner and gondola.
    p('M-16 13L-8 39H8L16 13M-10 18L-4 40M10 18L4 40',null,dark,1.8)
    const cloth=grad(-31,-22,27,5,'#9b3429','#fd8060','#ce4b30','#982824','#60292a')
    p('M-10 24C-14 16 -33 5 -33 -14C-33 -54 33 -54 33 -14C33 5 14 16 10 24Z',cloth,dark,3)
    p('M-6 22C-17 8 -40 -31 -7 -42C-24 -22 -12 4 -4 22Z','#f4e3b5',null)
    p('M5 22C15 9 37 -31 7 -42C22 -24 13 3 3 22Z','#cdb68d',null)
    p('M-14 -39C-41 -25 -19 6 -8 19M13 -40C42 -18 15 10 8 20M0 -43Q-4 -21 0 23',null,'#612d2f88',1.25)
    p('M-27 -20Q-24 -35 -10 -37',null,'#fff0c48c',2.4)
    p('M-30 -5Q0 3 30 -5M-24 6Q0 12 23 6',null,'#54232f77',1.35)
    o(0,-43,6,'#94583b',dark,2,2)
    r(-11,20,22,6,'#ae8058',dark,2.4,1)
    o(0,30,3.8,Math.sin(t*7)>.24?'#ffd966':'#c47c39',dark,1.5,4)
    p('M-10 38L-8 50H8L10 38Z','#aa693a',dark,2.7)
    r(-11,36,22,4,'#ecd18f',dark,1.8,1)
    p('M-4 42V49M3 42V49',null,'#72462b',1.5)
  }else if(k==='heli'){
    // Rescue helicopter. The rotor disk, tail rotor and rotating beacon
    // are animated independently so the aircraft reads at low altitude.
    at(0,0,1,.04*Math.sin(t*2.7))
    p('M-16 13L-23 27M17 16L22 27M-31 27H30Q36 27 38 22',null,dark,3.8)
    p('M-31 26H30Q35 26 37 22',null,'#c6c8bd',1.3)
    p('M-13 3L-48 -4L-55 -23H-47L-39 -11L-9 -9Z','#d45231',dark,2.4)
    p('M-37 -10L-32 -9L-34 -2L-39 -4ZM-28 -9L-23 -8L-26 -1L-30 -2Z',ivory,null)
    r(0,-26,5,14,'#8898a4',dark,2)
    p('M-19 -9L-12 -19H12L18 -9Z',alloy,dark,2.4)
    r(-14,-16,10,5,'#4b5360',dark,1.6,1)
    p('M-22 -8Q-21 -12 -15 -13H17Q34 -13 45 4Q48 12 39 15L17 19H-7Q-19 15 -22 -8Z',grad(0,-13,0,18,'#fff2dd','#ede7d4','#c9c1a8','#958572'),dark,2.8)
    p('M-19 0L42 7L42 12L-14 9Z','#b93823',null)
    p('M14 -10H21Q31 -9 40 4H21Z',grad(15,-10,17,5,'#c8dfe0','#649db0','#1e384a'),dark,2)
    p('M10 -10L16 2H1V-10ZM-5 -9V1H-15L-16 -9Z','#3f657a',dark,1.9)
    p('M20 -8L25 1M-12 -7L-10 -2M4 -7L7 -1',null,'#acced0',1.4)
    p('M-3 -11V15H19V5M2 5H8',null,'#493f39',1.25)
    r(31,13,8,4,'#ffec9e',dark,1.4,1)
    at(-48,-14,1,t*19)
    o(0,0,10,'#45647b25','#39445177',1.1)
    for(let i=0;i<3;i++){
      c.rotate(TAU/3)
      r(-1.35,-11,2.7,11,'#e5e3d4',dark,1)
    }
    o(0,0,2,'#daa74d',dark,1.5)
    end()
    at(2,-26)
    o(0,0,49,'#35435b33','#27304455',1,2.9)
    const span=48*Math.cos(t*23)
    p('M'+(-span)+' -1L'+span+' 1',null,dark,2.7)
    r(-6,-2.5,12,5,'#a5b2b7',dark,1.8,1)
    end()
    o(-49,-24,2.3,Math.sin(t*7)>.1?'#ffcd68':'#cd3834',dark,1.1)
    end()
  }else if(k==='blimp'){
    // A rigid transport airship with fabric ribs, a suspended cabin and tail fins.
    p('M26 -17L49 -36H63L58 -3L65 23H52L32 10Z',alloy,dark,3)
    p('M38 -24L49 -34H61L60 -24ZM46 15L59 14L62 21H52Z','#b6432b',null)
    p('M-37 9L17 10L11 28H-27Q-36 24 -37 9Z',alloy,dark,2.8)
    r(-32,17,43,6,'#31495a')
    for(let i=0;i<5;i++)r(-27+7*i,17,2,6,'#d7dece')
    p('M-62 -6C-62 -31 -20 -38 22 -26Q42 -20 65 -9Q68 -5 62 -2C20 22 -54 28 -62 -6Z',grad(0,-32,0,18,'#fff9e2','#e1e3d7','#9baab0','#5b6976'),dark,3)
    p('M-60 -5Q-16 2 62 -8Q33 4 -22 5Q-47 4 -60 -5Z','#b83c2b',null)
    for(let i=-45;i<51;i+=16){
      const h=Math.sqrt(1-((i+13)/73)**2)
      p('M'+i+' '+(-7-h*22)+'q-7 10 0 '+(43*h),null,'#35475966',1.35)
    }
    p('M-53 -18Q-28 -33 7 -26',null,'#ffffffac',2)
    p('M32 -8L71 -6L70 -2L38 -2Z','#dbd9bc',dark,2)
    r(12,13,16,7,'#70554b',dark,2,3)
    o(29,17,2,'#242b39',null,1,7+4*Math.sin(t*36))
    o(-4,-31,2,Math.sin(t*5)>0?'#ffc270':'#bd4433',dark,1)
  }else{
    // Side-on transport, swept tailplane, passenger windows and twin nacelles.
    p('M-10 0L-35 -19L-23 -20L19 1Z',alloy,dark,2.1)
    r(-26,-16,20,7,'#8e9ba8',dark,2,3)
    p('M-52 -1L-66 -30L-52 -30L-31 -6L32 -6Q46 -6 52 -1L64 4Q68 10 49 12L-16 12Q-44 10 -59 5L-67 -1Z',alloy,dark,2.8)
    p('M-63 -28H-53L-32 -5L-52 -4Z','#b5392e',null)
    p('M-57 -21L-46 -21L-43 -17L-55 -17Z','#ffdc7f',null)
    p('M-55 3L60 5L53 8L-26 7Z','#b13027',null)
    p('M31 -4L43 -3L51 1L41 2L35 1Z','#16324a',dark,1)
    p('M40 -3L41 1',null,'#e1e9d8',1.7)
    for(let i=-28;i<30;i+=5)r(i,-2,3,3.7,'#273949',null,1,1)
    p('M-57 -1L-73 7L-64 8L-36 2Z',alloy,dark,1.8)
    p('M-6 5L-39 24L-27 25L21 6Z',alloy,dark,2.3)
    p('M-32 22L2 7H14',null,'#ffffe4',1.4)
    p('M-7 10L13 9V21L-8 19Z',grad(0,10,0,21,'#c7d9de','#8495a0','#3d5064'),dark,2)
    o(13,15,3.6,'#2e3740',dark,1.8,6)
    r(-8,11,5,8,'#a4352d')
    o(-38,24,2.3,Math.sin(t*8)>.4?'#ffecca':'#be4435',dark,1)
  }
}
function orbitTraffic(k,t){
  const dark='#1a202b',alloy=grad(-24,0,24,0,'#616d78','#e6e5db','#9eabb0','#4f5c69')
  if(k==='sat'){
    c.rotate(t*.33)
    side(()=>{
      r(10,-2.5,50,5,'#c1954c',dark,2)
      for(let x of [22,44]){
        r(x,-17,21,34,'#afbbc1',dark,2.4,1)
        r(x+2,-15,17,30,grad(0,-15,9,15,'#2f6d91','#152e4c','#37507b'))
        for(let j=7;j<21;j+=6)r(x+j,-15,1,30,'#d1dae377')
        for(let j=-10;j<16;j+=6)r(x+1.5,j,17,1,'#a5c9d997')
      }
    })
    r(-15,-19,30,36,alloy,dark,2.8,3)
    r(-17,-8,34,17,grad(-17,0,17,0,'#9b6025','#f8ce6f','#a06928'),dark,2.5)
    p('M-15 -6L-7 6L-2 -5L7 6L14 -6M-6 -4L0 5L9 -6',null,'#fadb8d',1.3)
    r(-10,16,20,8,'#7f909c',dark,2)
    o(0,25,9,'#354e6d',dark,2,4)
    p('M-24 -32Q-3 -3 24 -32Z',alloy,dark,2.5)
    o(0,-32,24,'#fcf1da',dark,2,4.4)
    p('M-16 -32L0 -47L16 -32M0 -47V-31',null,dark,1.8)
    o(0,-47,3.7,Math.sin(t*5)>.15?'#ff633a':'#ae683e',dark,1.5)
  }else if(k==='scrap'){
    c.rotate(t*.43)
    p('M-17 14L-25 34L-13 25L-6 38L9 25L22 32L17 15Z','#485665',dark,2.5)
    p('M-11 20L-12 33L-3 40M7 20L6 34L16 41',null,'#ca844c',2.6)
    p('M-22 -26L-13 -33L13 -32L21 -26L21 21L13 12L4 23L-6 17L-22 25Z',alloy,dark,2.8)
    r(-23,-24,46,9,'#ac3929',dark,2)
    r(-21,-22,40,1.4,'#ec916d')
    r(-12,-9,21,16,'#2c3b4d',dark,2,1)
    for(let i=-6;i<6;i+=4)r(-10,i,17,1.4,'#96acb3')
    rivets([-17,-7,4,16],11,1.8)
    p('M21 -22L16 -10L19 -7L14 -1M-22 -7L-16 0L-18 4L-12 10',null,'#313b47',1.9)
  }else{
    c.rotate(t*.23)
    p('M-39 -10L-32 -26L-24 -27L-12 -40L7 -36L12 -29L26 -30L39 -14L39 0L45 14L28 35L10 37L1 32L-18 37L-30 20L-39 18L-43 7Z',grad(-20,-28,20,26,'#c1b7a5','#887978','#514b54','#292f39'),dark,3)
    p('M-36 -9L-29 -24L-21 -23L-10 -36L7 -34L-5 -30L-17 -12L-24 -10Z','#e7d2ab',null)
    p('M-37 14L-21 11L-12 17L2 11L4 20L16 14L26 -11L24 -23L37 -11L37 1L42 14L26 32L10 34L1 29L-15 33Z','#3b3845',null)
    p('M-29 5L-10 -11L1 -8L16 -19L20 -11L10 -5L9 8L-2 10L-10 6Z','#746469',null)
    for(const [x,y,a,b] of [[-8,-10,9,7],[13,-16,5,4],[-18,9,6,5],[6,4,3,4],[-25,-5,2,2],[13,13,4,3],[-4,19,3,2]]){
      o(x-1,y-1,a+1,'#c5ad8f',null,1,b+1)
      o(x,y,a,'#433f46',null,1,b)
      o(x+1.4,y+1.6,a*.69,'#645a5b',null,1,b*.56)
    }
  }
}
// One atlas, four silhouettes in each family. Keep the hitbox independent
// of the bobbing sprite. Salvage uses the case and orbital fuel uses doubles.
function supplySprite(k,tier,t){
  const cash=k==='coin',band=tier<0?3:tier,im=sprites.supplies
  const size=(cash?[63,63,67,74]:[62,66,69,73])[band]
  at(0,-2+2*Math.sin(t*3+band),1,(cash?.087:.052)*Math.sin(t*2.8+band))
  if(im?.naturalWidth){
    const w=im.naturalWidth/4,h=im.naturalHeight/2
    c.drawImage(im,band*w+1,cash?0:h+1,w-2,h-2,-size/2,-size/2,size,size)
  }else sprite(cash?'cash':'fuel',-27,-27,54,54)
  if(band>=2){
    const glint=Math.max(0,Math.cos(t*3.3+band*2.1))
    if(glint>.45)star(19,-22,glint*10,'#ffffdb','#9e632f',.8,4,.28,t*.3)
  }
  end()
}
function supplyPlate(k,tier,remaining){
  const tone=['#addeb1','#8ed8fd','#ffcf59','#f5a074'][tier]
  at(17,k==='coin'&&tier===0?19:24)
  r(-20,-10,40,22,'#1d2831','#0d1728',2,3)
  r(-18,-9,36,19,tone,null,1,2)
  for(let i=0;i<=tier;i++)r(-15+i*8,10,6,3,tone,'#111a25',1)
  const value=remaining==null?supplyValues[k][tier]:remaining<.1?'<0.1':remaining.toFixed(1)
  label('+'+value,0,0,remaining==null?16:13,'#192432')
  end()
}
function token(x,y,k,s,t,solar=false,tier=-1,remaining){
  at(x,y,s)
  const dark='#1e2732'
  if(k==='ring'){
    o(0,0,95,'#ffdc4517',dark,16,50)
    o(0,-1,95,null,'#ba701e',11,50)
    o(0,-2,95,null,'#ffcf49',7,50)
    o(0,-3,95,null,'#fff2a1',2,50)
    for(let i=0;i<8;i++){
      const a=i*TAU/8
      at(Math.cos(a)*95,Math.sin(a)*50,1,Math.atan2(95*Math.sin(a),50*Math.cos(a)))
      r(-7,-6,14,12,'#515961',dark,2,2)
      r(-5,-4,10,2,'#b3bfb9')
      o(0,0,3.8,Math.sin(t*5-i*1.57)>.1?'#ffffce':'#f5a122',dark,1.3)
      end()
    }
  }else if(k==='coin'){
    supplySprite(k,tier,t)
    if(tier>=0)supplyPlate(k,tier)
  }else if(k==='balloon'||k==='blimp'||k==='jet'||k==='heli')airTraffic(k,t)
  else if(k==='ufo'){
    c.rotate(.09*Math.sin(t*2.7))
    scoutShip(false,Math.sin(t*6)>.3?'#fff899':'#78ffe1')
  }
  else if(k==='sat'||k==='rock'||k==='scrap')orbitTraffic(k,t)
  else if(k==='dash'){
    p('M-28 -18L-18 -29H18L28 -18V18L18 29H-18L-28 18Z',grad(0,-29,0,29,'#efe7c6','#a2b3ba','#536276'),dark,3)
    r(-22,-23,44,46,grad(0,-23,0,23,'#267597','#11445c'),dark,2.4,6)
    for(let h of [-17,1]){
      at(0,h)
      p('M-16 10L0 -2L16 10V18L0 7L-16 18Z',Math.sin(t*5+h*.2)>.15?'#fbf8be':'#80dddf',dark,2)
      end()
    }
    rivets([-15,0,15],26,1.7)
  }else if(k==='gas'){
    supplySprite(k,tier,t)
    if(tier>=0||remaining!=null)supplyPlate(k,Math.max(0,tier),remaining)
  }else if(k==='cool'){
    c.rotate(.1*Math.sin(t*2.4))
    r(-10,-31,20,10,'#b6c1bd',dark,2.6,2)
    r(-20,-24,40,52,grad(-20,0,20,0,'#2e6a99','#84def3','#2975a3','#164875'),dark,3,9)
    for(const j of [-20,18])r(-21,j,42,6,'#bbc7c5',dark,2,2)
    for(let i=0;i<6;i++){
      at(0,2,1,i*TAU/6)
      p('M0 0V-14M-4 -11L0 -7L4 -11',null,'#f3ffff',2.7)
      end()
    }
  }else{
    o(0,0,32+Math.sin(t*3)*2,'#ffe34118','#ffe57bcc',2)
    if(solar){
      for(let i=0;i<12;i++){
        at(0,0,1,i*TAU/12+t*.3)
        r(-1.6,-25,3.2,7,'#ffbd50',dark,1,1)
        end()
      }
      o(0,0,15,grad(0,-15,0,15,'#fff0ab','#f5b037','#d85d21'),dark,2)
    }else{
      c.rotate(.35+.1*Math.sin(t))
      r(-6,-29,12,11,'#758da2',dark,2,1)
      r(-15,-21,30,42,grad(-15,0,15,0,'#bb7b27','#ffe18e','#e7a53c','#ad641f'),dark,3,3)
      r(-11,-15,22,10,'#465b6b',dark,1.7,1)
      for(let i=-8;i<10;i+=4)r(i,-14,1.6,8,'#94b6b9')
      o(0,7,9,'#626773',dark,2)
      o(0,7,5.5,Math.sin(t*5)>.3?'#ffd18e':'#d9402a',dark,1.5)
      rivets([-11,11],17,1.6)
    }
  }
  end()
}
function drawFlight(f,t){
  let s,x,y,px,py; const angle=f.tilt;
  at((Math.random()-.5)*f.shake,(Math.random()-.5)*f.shake);
  if(f.strip){runwayScene(f,t);end();return}
  if(f.phase==='space'){drawSpace(f,t);end();return}
  if(f.phase==='rise'){
    drawClimb(f,t)
    end()
    return
  }else if(f.phase==='free'){
    orbitScene(f.id,t,f.x,f.y)
    // Nearby particles streak opposite the velocity, even with no thruster input.
    for(let i=0;i<54;i++){
      const xx=((i*351.27-1.42*f.x+W*9)%W+W)%W
      const yy=((i*793.73-1.42*f.y+H*9)%H+H)%H
      at(xx,yy,1,Math.atan2(f.vy,f.vx))
      r(0,0,1.2+Math.hypot(f.vx,f.vy)*.055,1.6,'#eef4ff99')
      end()
    }
    s=Math.min(1,W/860,H/805);
    x=W*.5-f.x*s-Math.tanh(f.vx/310)*W*.08
    y=H*.52-f.y*s-Math.tanh(f.vy/310)*H*.07
    const q=closest(f);
    at(x,y,s);

    if(f.id===4)station(0,474,.55,t,'elevator');
    if(f.id===2)station(0,493,.74,t);
    c.setLineDash([7,14]);p('M'+f.x+' '+f.y+'L'+q.x+' '+q.y,null,'#ffe99099',3);c.setLineDash([]);
    for(let j of f.items)if(!j.used)drawItem(j,objX(j,f.time),j.y,j.r/(j.k==='rock'?41:31),t);
    for(let j of f.targets){
      if(j.done){star(j.x,j.y,15,'#7edfa8',null,0,4);continue}
      if(j.end&&f.found<2)continue;
      at(j.x,j.y);
      if(j.dock){
        station(0,-10,j.end?.77:.55,t,j.end?'courier':'station');
        c.setLineDash([13,7]);o(0,0,103,'#f5e79e22','#ffde65',4);c.setLineDash([]);
        if(j===q&&dist(f,j)<103){
          c.beginPath();c.arc(0,0,99,-Math.PI/2,f.hold*TAU/.52-Math.PI/2);
          c.strokeStyle='#72f5a9';c.lineWidth=8;c.stroke();
        }
      }else if(f.id===2){
        planet(0,0,90,'moon');o(0,0,109+Math.sin(t*4)*4,null,'#ffe25c',4)
      }else token(0,0,'target',1.12,t,f.id===6);
      end()
    }
    end();
    let dx=q.x-f.x,dy=q.y-f.y;
    px=x+f.x*s;py=y+f.y*s
    if(Math.hypot(dx,dy)>165){
      at(px,py,1,Math.atan2(dy,dx));p('M86 -13L115 0L86 13L92 0Z',gold,ink,3);end()
    }
  }else{
    descentScene(f,t)
    end()
    return
  }
  if(f.spec.magnet)o(px,py,s*129,'#85eff512','#a6f6f7a6',3)
  if(f.inv>0)c.globalAlpha=.72+.25*Math.sin(t*44)
  at(px,py,rocketScale(),angle)
  ship(0,53,1,0,f.parts,f.spec.stages,t,f.fire)
  end()
  c.globalAlpha=1
  impact(f,px,py,t)
  end()
}
function descentScene(f,t){
  const k=rocketScale(),moon=isMoon(f),v=limits(f)
  const s=Math.min(1,W/910)
  const cx=W*.5-f.x*s+Math.tanh(f.x/285)*W*.12
  const padX=cx+s*f.pad,px=cx+s*f.x
  const alt=Math.max(0,f.y),camera=Math.max(0,alt*.75*s-H*.455)
  const ground=H*.82+camera
  const gear=f.spec.soft>1?45:37
  const py=ground-alt*.75*s-gear*k
  if(isEarth(f)){
    r(0,0,W,H,grad(0,0,0,H,'#356caf','#92cae9','#e9eff8'))
    const width=Math.max(W,H*1.52)
    if(camera<H*.4)rangeScenery(width,ground-H*.82,f.x)
    for(let i=0;i<13;i++)cloudTile(wrap(i*191-f.x*.24,W+360)-180,(i*423+alt*.33)%(H+240)-130,200+i%4*51,i,.59)
  }else surface(f.id,cx,ground,s,t,save.landed.includes(f.id-1))
  if(!moon&&!isEarth(f)){
    const lens=ease(8500,110000,alt)
    c.save();c.globalAlpha=lens
    r(0,0,W,H,grad(0,0,0,H,'#0d0e25','#7e414b','#d47a46aa'))
    c.restore()
    for(let i=0;i<66;i++){
      const xx=(i*67.32+Math.cos(.83*f.time)*-141+3200)%(W+80)-40
      const yy=(i*142.16+alt*.52+740)%(H+54)-26
      r(xx,yy,1.7,6+Math.abs(f.vy)*.12,'#ffecb880')
    }
  }else if(moon){
    for(let j=0;j<34;j++){
      const xx=(j*172.75+192)%W,yy=(j*331.12+alt*.17)%(H+44)
      if(yy<ground-239)o(xx,yy,1.5,'#fffdf9b3')
    }
  }
  if(!isEarth(f)&&alt>3900){
    // A distant curved limb grows into the near-surface view. Gradually
    // obscure the starfield as Martian dust builds up during entry.
    c.save()
    c.globalAlpha=ease(3900,8700,alt)
    const high=clamp(alt/f.startHeight,0,1)
    const limbY=H*(.74+.34*(1-high)),radius=W*(1.7+(1-high)*2.1)
    r(0,0,W,H,grad(0,0,0,H,'#08132f',moon?'#182444':'#61323e',moon?'#414d68':'#ffb05b'))
    c.save();c.globalAlpha=moon?.86:high*.8
    starsheet(W,H,982+f.id);c.restore()
    at(W*.5,limbY+radius,1,-.06+f.x*.000008)
    o(0,0,radius,grad(0,-radius,0,-radius+H*.34,...(moon?['#c6c6d1','#797b94','#484968']:['#ffc07c','#c25d3a','#652b32'])),moon?'#eeeaf9':'#ffde99',4)
    const rng=random(361)
    for(let i=0;i<46;i++){
      const x=wrap(rng()*W-f.x*.04,W)-W*.5
      const y=-Math.sqrt(radius*radius-x*x)+22+rng()*H*.26
      const rr=10+rng()*65
      o(x,y,rr,moon?'#34365c63':'#71342e66',moon?'#eef4ff59':'#ffd7885c',2,rr*.16)
    }
    end()
    if(!moon)for(let i=0;i<38;i++){
      const x=wrap(i*179-f.x*.17,W),y=wrap(i*414+alt*.235,H)
      r(x,y,2,9+f.vy*.024,'#ffd9a589')
    }
    c.restore()
  }
  at(padX,ground,s)
  const w=v.w+28
  r(-w,1,2*w,42,grad(0,0,0,42,'#fbedd1','#605974','#2d2b37'),carbon,4,4)
  r(-w,2,2*w,17,gold,carbon,2)
  for(let i=-w+4;i<w-19;i+=24)p('M'+i+' 18l7 -15h12l-7 15Z',carbon,null)
  for(const u of [-w,w]){
    r(u-4,-35,8,40,ivory,carbon,3)
    o(u,-39,9,Math.sin(t*6)>0?'#84ff88':'#4a6b55',carbon,3)
  }
  label(moon?'03':isEarth(f)?'01':'04',0,31,17,ivory)
  end()
  const guideY=Math.min(H*.72,ground-78*s)
  if(padX<85||padX>W-115){
    const dir=padX<85?-1:1,xx=dir<0?88:W-147
    const dist=Math.abs(f.x-f.pad)
    const meters=dist>1000?(dist/1000).toFixed(1)+' km':Math.round(dist)+' m'
    label((dir<0?'◀  ':'')+'PAD '+meters+(dir>0?'  ▶':''),xx,H*.58,18,gold,'center',carbon,4)
  }
  c.save()
  c.setLineDash([6,11])
  r(padX-v.w*s,guideY-98,2*v.w*s,95,null,'#fff8cb99',2)
  c.restore()
  if(alt>195){
    at(padX,guideY+Math.sin(t*5)*4,s)
    p('M-24 -20L0 -2L24 -20',null,carbon,13)
    p('M-24 -20L0 -2L24 -20',null,'#8bec6e',7)
    if(camera>100)label('PAD',0,-44,23,ivory,'center',carbon,5)
    end()
  }
  for(const j of f.items){
    const y=ground-j.y*.75*s-gear*k-52*k
    if(!j.used&&y>-75&&y<H+75)drawItem(j,cx+objX(j,f.time)*s,y,Math.max(.7,s)*j.r/37,t)
  }
  if(!moon&&(alt>1300||f.heat>30)&&f.vy>92){
    at(px,py,k,f.tilt)
    c.globalAlpha=clamp(.19+f.heat*.008,.18,.94)
    const hw=1+.1*Math.sin(t*20)
    const flare=grad(0,55,0,-169,'#fffba5','#ff8d24','#dc391500')
    o(0,-54,67*hw,flare,null,0,114)
    for(let j of [-55,55])o(j,-72,10,flare,null,0,129)
    p('M-55 -13Q-56 54 0 56Q61 52 54 -13',null,'#fff7b2',6)
    end()
  }
  if(f.inv>0)c.globalAlpha=.72+.25*Math.sin(t*44)
  if(f.craft)drawCraft(f.craft,px,py-30*k,k*1.12,f.tilt,t,f.fire,true)
  else ship(px,py,k,f.tilt,f.parts,f.spec.stages,t,f.fire,true)
  c.globalAlpha=1
  if(f.fire&&alt<230)exhaustCloud(px,ground-25,s*.62,t,1-ease(40,230,alt))
  impact(f,px,py-55,t)
  if(alt<320){
    const status=Math.abs(f.pad-f.x)>v.w?'ALIGN':Math.abs(f.vx)>v.x?'DRIFT':Math.abs(pitchDeg(f))>v.angle?'LEVEL':f.vy>v.y?'BRAKE':'ON TARGET'
    label(status,px,py-159*k-15,20,status==='ON TARGET'?lime:gold,'center',carbon,5)
  }
}

// Side elevation of the final approach. The runway and approach lights
// scroll in true proportion to ground speed, with parallax in the hills.
function runwayScene(v,t){
  const mars=v.id===3,k=clamp(W/1100,.55,1.12)
  const x=W*.36,y=H*.51,deck=y+v.y*k+26*k
  r(0,0,W,H,grad(0,0,0,H,mars?'#512f48':'#215e9e',mars?'#f4aa72':'#a2dcfa','#fff1bb'))
  planet(W*.74,H*.235,52,mars?'sun':'moon')
  for(let i=0;i<9;i++)cloudTile(wrap(i*237-v.x*.037,W+350)-165,H*(.15+.12*(i%3)),270,i%4,.54)
  for(let j=0;j<3;j++){
    const step=193+j*52
    for(let i=-1;i<=W/step+2;i++){
      const left=i*step-wrap(v.x*(.08+j*.04),step),base=deck-(2-j)*45
      const peak=base-128+42*Math.sin(i+3*j)
      p('M'+(left-step)+' '+base+'L'+left+' '+peak+'L'+(left+step)+' '+base+'Z',
        (mars?['#be7759','#95553f','#723b34']:['#7da1b3','#648993','#486e75'])[j],null)
    }
  }
  r(0,deck,W,H,mars?'#aa644c':'#5e8a68',ink,3)
  const start=x-v.x*k
  at(start,deck,k)
  r(0,0,1450,73,'#424d5b',ink,4)
  for(let i=0;i<29;i++){
    r(i*50,4,27,6,ivory);r(i*50+4,33,23,4,'#adb5b4')
    o(i*50,-4,4,i<4?lime:i>25?red:ivory,ink,1)
  }
  for(let i=1;i<13;i++){
    const px=-i*55
    r(px,4,5,31,'#ebe3d0',ink,1)
    o(px,0,6,i<5?gold:paper,ink,2)
  }
  label(mars?'RED MESA   09':'CAPE SOL   09',34,55,18,paper,'left')
  end()
  const trim=v.tilt
  at(x,y,k,-trim)
  const color=liveries[v.parts[8]][0]
  if(v.fire){at(-83,-2,.76,Math.PI/2);plume(0,0,1,t,v.fire);end()}
  p('M-80 4L-102 -40H-74L-42 -8Z',color,ink,4)
  p('M-83 -10L13 -12L36 -24Q55 -30 77 -9Q119 0 84 9H-70L-84 3Z',metalColor(),ink,4)
  p('M31 -13L43 -22Q56 -25 68 -13Z','#387ea4',ink,2)
  p('M-82 -5H86L71 1H-79Z',color,null)
  p('M13 1L-35 19H-60L-22 0Z',steel,ink,3)
  label(v.craft===2?'P-02':'SOL',-24,-4,12,paper)
  for(const px of [-36,58]){
    r(px-2,10,5,12,steel,ink,2);o(px,21,6,ink);o(px,21,2.4,ice)
  }
  end()
  impact(v,x,y,t)
}
function runwayInstruments(v){
  const k=Math.min(1,W/700),speed=v.vx,sink=v.vy
  const target=clamp((400-v.x)/8,0,750),err=v.y-target
  const cue=speed<58?'STALL · ADD POWER':v.y<32&&v.x>-150?'FLARE · HOLD ↑':err>35?'HIGH · NOSE DOWN':err< -35?'LOW · PULL UP':'ON GLIDE PATH'
  at(W/2,135,k)
  steelBox(-254,-14,508,132)
  r(-245,-6,490,114,'#162636')
  label(cue,0,18,23,cue.startsWith('ON')?lime:brass)
  label('ALT '+Math.ceil(v.y)+' m    IAS '+Math.round(speed)+' m/s    SINK '+sink.toFixed(1),0,49,20,paper)
  label('Touch down at 58–98 m/s   ·   Sink ≤ '+flareLimit(v)+' m/s',0,79,17,ice)
  end()
  at(W*.5,H*.72,k)
  r(-231,-35,462,88,'#162636e8',ink,2,6)
  label(v.x<0?'Runway in '+Math.ceil(-v.x)+' m':'Runway left '+Math.floor(1450-v.x)+' m',0,-13,20,brass)
  label('← Brake     → Thrust     ↑ Flare     ↓ Dive',0,20,18,paper)
  end()
}
