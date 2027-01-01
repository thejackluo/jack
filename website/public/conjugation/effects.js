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
  if(!buffer||performance.now()-when>500||!state.volume||recognizer||window.speechSynthesis?.speaking)return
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
