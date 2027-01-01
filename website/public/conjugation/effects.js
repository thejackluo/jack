'use strict'
// A short, original, non-musical effects reel. Load once after a gesture.
let ctx,decoded,bus
const clips={swish:[.18,.34],yip:[.55,.52],magic:[3.08,.60],chirp:[4.75,.42]}
function arm(){
 if(!state.volume)return
 try{
  if(!ctx){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio)return
   ctx=new Audio()
   bus=ctx.createGain();bus.connect(ctx.destination)
   decoded=fetch('effects.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).catch(()=>null)
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }catch{}
}
for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,arm,{passive:true})
function hush(){if(bus)bus.gain.value=0}
function cue(name,rate=1,delay=0,volume=1){
 if(!state.volume)return
 arm()
 if(!decoded)return
 const when=performance.now()
 decoded.then(buffer=>{
  if(!buffer||performance.now()-when>500||!state.volume||recognizer||currentAudio||window.speechSynthesis?.speaking)return
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=buffer;source.playbackRate.value=rate
  source.connect(gain);gain.connect(bus)
  const [offset,length]=clips[name],t=ctx.currentTime+delay,end=t+length/rate
  bus.gain.value=state.volume/100
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+.008)
  gain.gain.setValueAtTime(volume,end-.045);gain.gain.linearRampToValueAtTime(0,end)
  source.start(t,offset,length)
 })
}
function setVolume(value){state.volume=+value;save();hush();cue('chirp')}
sprites.tail=`
..XXXX......
.XwwwwX.....
XwwwwwwX....
XwwawwwX....
XwwoaaooX...
.XroooooX...
.XrooooooX..
..XrooooooX.
...XrroooooX
....XXrrroX.
......XXXX..`
sprites.body=`
..XXXXXXXXXX..
.XrooowwooorX.
XrooawwwwaoorX
XroowwwwwwoorX
.XwwXwwwwXwwX.
..XXooooooXX..
..XrrXXXXrrX..
..XwwX..XwwX..
..XXXX..XXXX..`
sprites.happy=sprites.fox.replace('XroXXoooawoooXXorX','XrooXoooawoooXoorX').replace('XowXWooawwwaoWXwoX','XowXwXoawwwaoXwXwX').replace('XwwXXwwwwwwwwXXwwX','XwpwwpwwwwwwpwwpwX').replace('..XwwwwwXXwwwwwX..','..XwwwwXrrXwwwwX..')
sprites.sad=sprites.fox.replace('XroXXoooawoooXXorX','XroooXooawooXooorX').replace('XowXWooawwwaoWXwoX','XowXXooawwwaoXXwoX').replace('XwwXXwwwwwwwwXXwwX','XwwcowwwwwwwwocwwX')
function foxArt(face='fox'){
 return `<span class="kitsune"><span class="tail">${pixel('tail',36)}</span>${pixel('body',42)}<span class="face">${pixel(face,54)}</span><i></i></span>`
}
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
function burst(parent,amount){
 if(!motion()||!parent?.animate)return
 for(let i=0;i<amount;i++){
  const star=document.createElement('span'),angle=(i/amount)*Math.PI*2
  star.className='spark';star.innerHTML=pixel(i%4===0?'heart':'star',10+i%4*3);parent.append(star)
  const d=30+Math.random()*48
  star.animate([{transform:'scale(.3)',opacity:0},{opacity:1,offset:.21},
   {transform:'translate('+Math.sin(angle)*d+'px,'+(Math.cos(angle)*d-14)+'px) rotate(140deg)',opacity:0}],
   {duration:500+Math.random()*360,easing:'ease-out'}).onfinish=()=>star.remove()
 }
}
function reactFox(r,ok){
 const player=$('#player'),hot=r.combo>=3,superHit=r.combo>=5&&r.combo%5===0
 player.querySelector('.face').innerHTML=pixel(ok?'happy':'sad',54)
 player.classList.toggle('power',hot)
 $('.scene').classList.toggle('fever',hot)
 if(!state.auto||r.sprint){
  if(!ok)cue('swish',.8)
  else if(superHit){cue('yip');cue('magic',1.22,.19)}
  else if(hot)cue('chirp',1+(r.combo%5)*.07)
  else cue('magic',1.16+r.combo*.08,0,.7)
 }
 if(!ok||!motion()||!player.animate)return
 const width=$('.scene').clientWidth
 const dash=hot?width*.38:13
 const jump=superHit?34:hot?22:14
 player.animate([{transform:'scale(1.14,.86)'},{transform:`translate(${dash}px,-${jump}px) rotate(${superHit?190:10}deg)`,offset:.48},{transform:'rotate('+(superHit?360:0)+'deg)'}],{duration:hot?440:330,easing:'ease-in-out'})
 burst(player,hot?10:4)
 if(hot){
  const badge=document.createElement('b')
  badge.className='streakPop';badge.textContent=superHit?'FEVER!':'×'+r.combo+' COMBO'
  $('.scene').append(badge)
  badge.animate([{transform:'translateY(25px) scale(.5)'},{transform:'scale(1.2) rotate(-6deg)',offset:.3},{opacity:1,offset:.73},{opacity:0,transform:'translateY(-13px)'}],{duration:800}).onfinish=()=>badge.remove()
 }
}
function celebrate(win,unlock){
 if(!win){cue('swish',.84);return}
 cue('yip',1.03);cue('magic',1.1,.28)
 if(unlock)cue('chirp',1.18,.72)
 burst($('.victory .kitsune'),18)
}

let pets=0
function pet(spot){
 pets++
 cue(pets%3?'chirp':'yip',.95+Math.random()*.23)
 burst(spot,8)
 const mark=document.createElement('span')
 mark.innerHTML=pixel(pets%3?'heart':'star',24)
 mark.className='petMark'
 spot.append(mark)
 setTimeout(()=>mark.remove(),850)
}

// Short percussive button taps with a softer, lower last-seconds tick.
function tapSound(tick=false){
 if(!state.volume||recognizer||currentAudio||window.speechSynthesis?.speaking)return
 arm()
 if(!ctx||ctx.state!=='running')return
 const t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.frequency.setValueAtTime(tick?520:980,t)
 osc.frequency.exponentialRampToValueAtTime(tick?220:350,t+.04)
 gain.gain.setValueAtTime(.0001,t)
 gain.gain.exponentialRampToValueAtTime(state.volume*(tick?.0012:.00085),t+.004)
 gain.gain.exponentialRampToValueAtTime(.0001,t+.055)
 osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+.06)
}
document.addEventListener('click',e=>{
 const button=e.target.closest('button,summary,select,input[type=checkbox]')
 if(button&&!button.matches('.voice,.listen,.entry .square,:disabled'))tapSound()
},true)

// Draw once at tile resolution. The garden occupies the right of a pack card
// or extends across the battle scene, leaving the central play area uncluttered.
function drawGarden(){
 const parent=$('.garden,.orchard,.grove')
 if(!parent)return
 const battle=parent.classList.contains('grove')
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.className='blossoms';c.width=240;c.height=76;c.ariaHidden='true'
 let seed=97
 const rnd=n=>{seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647)}
 const rect=(x,y,w,h,tone)=>{g.fillStyle=tone;g.fillRect(x,y,w,h)}
 const sky=g.createLinearGradient(0,0,0,76)
 sky.addColorStop(0,'#885689');sky.addColorStop(.52,'#ffa08c');sky.addColorStop(.78,'#ffd989');sky.addColorStop(1,'#cf6176')
 rect(0,0,240,76,sky)
 for(let i=0;i<60;i++)rect(rnd(240),rnd(39),rnd(24)+1,1,'#ffd6a763')
 const sun=battle?120:183
 for(let y=-15;y<=15;y++){
  const w=Math.round(Math.sqrt(230-y*y))
  rect(sun-w,33+y,w*2,1,'#ffecac')
 }
 for(let x=0;x<240;x+=3){
  const y=Math.floor(47+Math.sin(x*.05)*5+Math.cos(x*.17)*1.5)
  rect(x,y,3,54-y,'#b36382')
 }
 rect(0,54,240,22,'#864e79')
 for(let i=0;i<90;i++)rect(sun+rnd(45)-26,54+rnd(18),rnd(10)+1,1,['#faad87','#ffdc99','#e07385'][i%3])
 const tree=(x,y,scale)=>{
  for(let i=0;i<52;i++){
   const h=Math.min(14,Math.round((i-12)*(i-12)/32))
   rect(x+Math.floor(h*scale),y+i,4,3,'#392445')
  }
  for(let i=0;i<12;i++){
   rect(x-2*i,y+9-i,4,2,'#43244d')
   rect(x+2*i,y+14-i,4,2,'#43244d')
  }
  for(let i=0;i<115;i++){
   const xx=rnd(53)-26, yy=rnd(14)-9+Math.floor(Math.abs(xx)*.23)
   rect(x+xx,y+yy,3+rnd(5),3+rnd(4),['#6f3464','#b54673','#ee6889','#ff9fa4'][i%4])
   rect(x+xx+1,y+yy,2,1,'#ffddbd')
  }
 }
 if(battle){tree(11,21,-1);tree(224,19,1)}
 else{tree(230,19,-1);tree(110,36,1)}
 for(let x=0;x<240;x+=2){
  const y=Math.round(68-Math.min(14,Math.abs((battle?120:178)-x)*.15)+Math.sin(x*.1)*2)-rnd(4)
  rect(x,y,2,76-y,'#362346');rect(x,y,2,2,'#783a62')
  if(rnd(4)===1)rect(x,y-1,2,2,'#ff8e9b')
 }
 for(let i=0;i<48;i++)rect(rnd(240),rnd(65),2,1,'#ffd4cf')
 parent.prepend(c)
}
