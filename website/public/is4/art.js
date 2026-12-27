// All shapes use local coordinates with y pointing down. One unit = one design pixel.
'use strict';
const canvas = document.querySelector('#world');
let c = canvas.getContext('2d',{alpha:false}), W, H, scale, pixel;
const ink='#152942', steel='#55718a', ice='#b8d7df', ivory='#fff7da', gold='#ffc443', red='#ed4a32', TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)), mix=(a,b,t)=>a+(b-a)*t;
function random(seed) {return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function fit(){
  const w=innerWidth,h=innerHeight;
  pixel=Math.min(devicePixelRatio||1,1.75);
  canvas.width=w*pixel;canvas.height=h*pixel;
  scale=Math.min(h/900,w/490);W=w/scale;H=h/scale;
  c.setTransform(scale*pixel,0,0,scale*pixel,0,0);
  c.lineJoin=c.lineCap='round';
}
fit(); addEventListener('resize',fit);
function at(x=0,y=0,s=1,a=0,sy=s){c.save();c.translate(x,y);if(a)c.rotate(a);c.scale(s,sy)}
function end(){c.restore()}
function paint(path,f,l,b){
  if(f){c.fillStyle=f;c.fill(path)}
  if(l){c.strokeStyle=l;c.lineWidth=b;c.stroke(path)}
}
// Cache the recurring vector outlines. Generated paths have a bounded cache.
const outlines=new Map();
function p(d,f=null,l=ink,b=3){
  let shape=outlines.get(d);
  if(!shape){
    if(outlines.size>1500)outlines.clear();
    shape=new Path2D(d);outlines.set(d,shape)
  }
  paint(shape,f,l,b)
}
function r(x,y,w,h,f,l=null,b=2,t=0){
  const z=new Path2D(); if(t)z.roundRect(x,y,w,h,t);else z.rect(x,y,w,h);paint(z,f,l,b)
}
function o(x,y,rx,f,l=null,b=2,ry=rx){let z=new Path2D();z.ellipse(x,y,rx,ry,0,0,TAU);paint(z,f,l,b)}
function grad(x,y,x2,y2,...colors){let g=c.createLinearGradient(x,y,x2,y2);colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g}
function star(x,y,radius,color,l=null,b=2,arms=5,cut=.5,angle=0){
  const z=new Path2D();
  for(let i=0;i<arms*2;i++){let a=angle+i*Math.PI/arms,t=radius*(i%2?cut:1);z.lineTo(x+t*Math.sin(a),y-t*Math.cos(a))}
  z.closePath();paint(z,color,l,b);
}
function label(t,x,y,size=22,color=ink,align='center',stroke=null,b=4){
  c.textAlign=align;c.textBaseline='middle';c.font='bold '+size+'px Panel, Flight, sans-serif';
  if(stroke){c.strokeStyle=stroke;c.lineWidth=b;c.strokeText(t,x,y)}
  c.fillStyle=color;c.fillText(t,x,y);
}
function rivets(xs,y,s=2){
  for(const x of xs){o(x,y,s,'#37546b');o(x-.25*s,y-.3*s,s*.56,'#fff3d3')}
}
function side(fn){for(const dir of [-1,1]){at(0,0,dir,0,1);fn(dir);end()}}
function observatory(x,y,g,t){
  at(x,y,g);
  // hangar
  r(-52,-76,296,80,'#7396a0',ink,3);
  r(-60,-90,311,18,'#e35632',ink,3,4);
  r(-48,-83,291,3,'#ffbc70');r(-42,-71,167,73,'#dde0c8',ink,3);
  for(let i=0;i<10;i++)r(-39+i*16,-67,2,67,'#aeae9f');
  r(-25,-53,127,54,'#21465d',ink,3);
  for(let i=0;i<4;i++)r(-23,-50+i*8,123,5,'#a3b1af');
  for(let i=0;i<5;i++)r(142+18*i,-59,14,27,'#173c50',ink,2);
  // signal dish
  p('M42 -90L68 -161H96L117 -90Z','#758799',ink,3);
  p('M54 -93L73 -156L78 -150L72 -94Z',ivory,null);
  r(40,-101,79,11,'#f4ead0',ink,3,3);
  at(77,-161,1,-.53+Math.sin(t*.27)*.06);
  o(0,0,19,'#8ca2ac',ink,4);o(0,0,8,'#cf5234',ink,3);
  p('M-94 -74Q-75 -12 11 -10Q83 -17 95 -73Z','#b5c7cb',ink,4);
  p('M-85 -69Q-69 -26 8 -14Q-42 -36 -41 -64Z',ivory,null);
  for(let x=-70;x<90;x+=35)p('M8 -13L'+x+' -68',null,'#526d86',2);
  o(0,-76,96,ivory,ink,4,19);
  o(0,-77,78,'#9ab6c2',null,2,10);
  p('M-75 -76L4 -157L73 -76M4 -157L1 -61',null,ink,3);
  r(-6,-161,19,13,red,ink,3,3);end();
  p('M188 -90V-206M176 -183H202M167 -170H209',null,ink,3);
  o(188,-206,5,'#ff5240',ink,2);
  if(Math.cos(t*4)>.6)o(188,-206,12,'#ffbd6377');
  r(163,-136,53,45,'#fff4dc',ink,3,4);r(157,-126,64,15,'#35546e',ink,3,4);
  end()
}
function tower(x,y,s,t,opening){
  at(x,y,s);
  const orange='#ba4334',cherry='#81292c';
  p('M-32 -387V-436M-18 -387V-406',null,ink,3);
  o(-32,-436,5,red,ink,2);if(Math.sin(t*4)>.2)o(-32,-436,10,'#ffbf4e85');
  p('M-34 -345Q-122 -142 -41 -10M-31 -326Q-79 -68 -43 -30',null,'#294054',2.5);
  for(let i=0;i<6;i++){
    at(0,-12-61*i);
    const shade=i%2?ivory:orange;
    for(const path of ['M-36 0L25 -61','M-36 -61L25 0']){
      p(path,null,ink,10);p(path,null,shade,6)
    }
    r(-42,-61,12,62,shade,ink,3);r(22,-61,12,62,shade,ink,3);r(-41,-59,3,56,'#fff5cd9f');r(29,-59,4,56,'#24162544');
    r(-48,-65,89,10,'#778c95',ink,3,2);r(-43,-63,78,2,ice);rivets([-36,28],-60,2.5);
    end()
  }
  r(-46,-390,84,18,orange,ink,3);
  r(-26,-375,10,374,'#273e56',ink,2);
  for(let i=0;i<47;i++)r(-24,-373+i*8,8,2,'#fdc655');
  for(let y of [-302,-160]){
    at(20,y,1,-opening*1.28);
    p('M0 -10L126 -10L126 2L0 25Z','#50687f',ink,4);
    for(let j=0;j<6;j++)p('M'+(j*19)+' -6l9 '+(23-j*3)+'l10 -'+(23-j*3),null,'#f6a431',4);
    r(-5,-17,136,9,ivory,ink,3);
    r(124,-25,19,36,orange,ink,4,4);o(5,3,12,orange,ink,3);o(5,3,5,ice,ink,2);
    end()
  }
  for(let y of [-377,-290,-147,-53]){
    r(-56,y-7,109,11,'#9faeb5',ink,3,2);
    p('M-53 '+(y-7)+'v-19h102v19m-51 0v-19m-25 0v19m51 0v-19',null,ink,2.5)
  }
  r(-49,-42,94,47,'#566a7b',ink,4);
  end()
}
function windsock(x,y,s,t){
  at(x,y,s);p('M0 2V-122',null,ink,6);p('M-1 -1V-122',null,ivory,2);
  o(0,-124,5,gold,ink,2);
  at(0,-112,1,.09+.095*Math.sin(t*4));
  p('M0 0L14 -13L14 12Z',null,ink,2);
  p('M14 -13L86 -6L86 6L14 12Z',red,ink,3);
  p('M27 -10L41 -9V9L27 10ZM55 -8L68 -6V6L55 7Z',ivory,null);end();end()
}
function launchpad(x,y,s,t,open,earth){
  at(x,y,s);
  if(earth)tower(-184,0,1,t,open);
  else tower(-174,0,.7,t,open);
  windsock(192,-8,.9,t);
  // umbilical and deck
  p('M-230 112L-202 0H203L230 112Z','#597080',ink,5);
  r(-211,15,423,74,'#24394f',ink,4);
  for(let i=-2;i<=2;i++){
    r(i*81-36,23,73,57,grad(0,23,0,81,'#afb7b3','#526372','#75898a'),ink,3);
    r(i*81-29,30,58,37,'#2b4156',ink,2);
    for(let j=0;j<4;j++)r(i*81-24,34+j*8,48,3,'#102438')
  }
  for(let x of [-162,130]){
    r(x,-29,32,100,'#b5c8c7',ink,4,4);r(x+4,-12,9,72,'#f1ebd1');
    r(x+4,-41,25,14,'#ffac3f',ink,3,5);o(x+16,-35,4,'#ffffb9')
  }
  r(-231,-3,462,26,grad(0,-3,0,20,'#ede2c9','#93949a','#494c5d'),ink,5,5);r(-229,-3,459,7,'#bacccc',ink,2,2);
  r(-115,4,230,16,'#fdba36',ink,2);
  for(let i=-108;i<113;i+=22)p('M'+i+' 5h11l-5 14h-11Z',ink,null);
  rivets([-213,-192,-144,145,192,213],13,3);
  end()
}
