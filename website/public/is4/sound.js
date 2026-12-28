'use strict'
// Flight audio uses the recordings supplied with the project. The filenames
// are literal paths so the same mix works in the single-file edition.
const audio=(()=>{
  let ac,out,music,fx,voice,radio,paused=false,mode='base',song='',line=null
  const files={
    // Request the countdown and its music first in case Launch is the first interaction.
    startcount:'audio/startcount.mp3',flight:'audio/game-v5.mp3',menu:'audio/menu-v6.mp3',
    clickbtn:'audio/clickbtn.mp3',clicktabsbtn:'audio/clicktabsbtn.mp3',
    engineon:'audio/engineon.mp3',boosteron:'audio/boosteron.mp3',explosion:'audio/explosion.mp3',lightning:'audio/lightning.mp3',
    engine:'audio/engine.mp3',engineoff:'audio/engineoff.mp3',accel:'audio/accel.mp3',
    bonusfuel:'audio/bonusfuel.mp3',bonusmoney:'audio/bonusmoney.mp3',heightcheckpoint:'audio/heightcheckpoint.mp3',
    bodydetach:'audio/bodydetach.mp3',boostersdetach:'audio/boostersdetach.mp3',helicopter:'audio/helicopter.mp3',
    buy:'audio/buy.mp3',install:'audio/install.mp3',nomoney:'audio/nomoney.mp3',hit:'audio/hit.mp3',
    missioncomplete:'audio/missioncomplete.mp3',missionfailed:'audio/missionfailed.mp3',newitem:'audio/newitem.mp3',
    newmission:'audio/newmission.mp3',newrecord:'audio/newrecord.mp3',racebrk:'audio/racebrk.mp3',
    wind1:'audio/wind1.mp3',wind2:'audio/wind2.mp3',wind3:'audio/wind3.mp3',wind4:'audio/wind4.mp3',
    voice:'audio/radio.mp3',shop:'audio/shop-v5.mp3'
  }
  // These four words in the supplied clip are spaced about 670 ms apart.
  // Trigger each word from the actual countdown, including zero on ignition.
  const count={three:[.032,.61],two:[.698,.605],one:[1.361,.553],liftoff:[1.977,.641]}
  const calls={low:[7.49,1.57],speed:[9.96,1.67],orbit:[12.32,1.69],land:[14.95,1.53],
    heat:[17.44,1.49],touchdown:[20.15,1.24],docked:[22.39,1.34],home:[24.19,1.44]}
  const effect={tap:'clickbtn',try:'clicktabsbtn',fit:'install',poor:'nomoney',record:'newrecord',checkpoint:'heightcheckpoint',
    win:'missioncomplete',fail:'missionfailed',coin:'bonusmoney',gas:'bonusfuel',achievement:'newitem',brake:'racebrk',
    separate:'bodydetach',boosters:'boostersdetach',latch:'install',link:'install'}
  // Peak and sustained levels vary widely between the supplied recordings.
  const levels={startcount:.59,clickbtn:.66,clicktabsbtn:1.55,engine:.27,engineon:.68,boosteron:.26,lightning:.49,explosion:.61,engineoff:1.55,accel:3.15,
    bonusfuel:1.2,bonusmoney:1.48,heightcheckpoint:.81,bodydetach:.44,boostersdetach:.94,helicopter:.52,
    buy:.75,install:1.13,nomoney:.36,hit:.72,missioncomplete:.83,missionfailed:.47,newitem:.52,newmission:.32,
    newrecord:.75,racebrk:.52,wind1:.65,wind2:.47,wind3:.50,wind4:.87}
  const musicLevels={personal:.9,menu:1.25,shop:1.18,flight:.78}
  const pending={},samples={},sources={},resumeAt={},ready={},active=new Set()
  const menuName=()=>localName||'02. Menu Music'
  function readTrack(path){
    if(!path.startsWith('data:'))return fetch(path).then(r=>r.arrayBuffer())
    // File mode never needs a network origin or a request for a data URL.
    const raw=atob(path.slice(path.indexOf(',')+1)),bytes=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
    return Promise.resolve(bytes.buffer)
  }
  for(const [id,path] of Object.entries(files))pending[id]=readTrack(path).catch(()=>null)
  function gain(dest,val=1){
    const g=ac.createGain();g.gain.value=val;g.connect(dest);return g
  }
  function filter(dest,type,hz){
    const n=ac.createBiquadFilter();n.type=type;n.frequency.value=hz;n.connect(dest);return n
  }
  function change(g,v,d=.025){
    g.gain.cancelScheduledValues(ac.currentTime);g.gain.setTargetAtTime(v,ac.currentTime,d)
  }
  function musicLevel(){return save.noMusic?0:save.music/100*.65}
  function volume(){
    if(!ac)return
    change(out,save.mute?0:.85)
    change(music,musicLevel());change(fx,save.effects/100);change(voice,save.voice/100)
  }
  function fade(node,d=.04){
    if(!node||node.stopping)return
    node.stopping=true
    change(node.bus,0,d/6)
    node.src.stop(ac.currentTime+d)
  }
  function cue(id,bus,level,offset=0,duration,delay=0){
    const src=ac.createBufferSource(),g=gain(bus,0),t=ac.currentTime+delay
    const handle={src,bus:g,id}
    src.buffer=samples[id];src.connect(g)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.004)
    if(duration){
      g.gain.setValueAtTime(level,t+duration-.023);g.gain.linearRampToValueAtTime(0,t+duration)
      src.start(t,offset,duration)
    }else src.start(t,offset)
    active.add(handle)
    src.onended=()=>{active.delete(handle);if(line===handle)line=null;src.disconnect();g.disconnect()}
    return handle
  }
  // One preview at a time, including if two taps arrive before decode finishes.
  let previewSerial=0,monitor=null
  function audition(id){
    const serial=++previewSerial
    if(monitor&&active.has(monitor))fade(monitor)
    monitor=null
    if(!ac||!Object.hasOwn(levels,id))return
    const listen=()=>{if(serial===previewSerial&&samples[id])monitor=cue(id,fx,levels[id])}
    if(samples[id])listen()
    else ready[id]?.then(listen)
  }
  // A personal menu recording stays on this device. The bundled piece remains
  // available for a one-click restore if a codec or quota is unsupported.
  let selection=0,localName=''
  function musicStore(action,data){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open('cape-sol-audio',1)
      req.onupgradeneeded=()=>req.result.createObjectStore('tracks')
      req.onerror=()=>reject(req.error)
      req.onsuccess=()=>{
        const db=req.result
        const tx=db.transaction('tracks',action==='get'?'readonly':'readwrite')
        const store=tx.objectStore('tracks')
        const operation=action==='put'?store.put(data,'menu'):store[action]('menu')
        tx.oncomplete=()=>{db.close();resolve(operation.result)}
        tx.onabort=()=>{db.close();reject(tx.error)}
      }
    })
  }
  async function restoreTrack(){
    const seq=selection
    try{
      const cached=await musicStore('get')
      if(!cached)return
      const decoded=await ac.decodeAudioData(cached.bytes.slice(0))
      if(selection!==seq)return
      samples.personal=decoded;localName=cached.name;background()
      const label=document.getElementById('trackName')
      if(label)label.textContent='Menu · '+localName
    }catch{}
  }
  async function pick(file){
    const seq=++selection
    if(file){
      const bytes=await file.arrayBuffer()
      const decoded=await ac.decodeAudioData(bytes.slice(0))
      if(seq!==selection)return
      if(song==='personal')fadeSong(.035)
      samples.personal=decoded;resumeAt.personal=0;localName=file.name
      background()
      try{await musicStore('put',{bytes,name:file.name})}
      catch{return file.name+' · this session only'}
    }else{
      try{await musicStore('delete')}catch{}
      if(seq!==selection)return
      localName='';delete samples.personal;background()
    }
    return menuName()
  }
  function fadeSong(seconds){
    if(!song)return
    const old=sources[song]
    resumeAt[song]=(ac.currentTime-old.start)%old.src.buffer.duration
    fade(old,seconds);song=''
  }
  // Keep the launch cue warm, but only keep the current secondary track
  // decoded. The compressed bytes remain local for later visits to a scene.
  const sceneTracks=['shop']
  function decode(id){
    if(ready[id])return
    ready[id]=pending[id].then(async raw=>{
      if(!raw)return
      const buffer=await ac.decodeAudioData(sceneTracks.includes(id)?raw.slice(0):raw)
      if(sceneTracks.includes(id)&&id!==trackForMode()){delete ready[id];return}
      samples[id]=buffer
      if(musicLevels[id])background()
    }).catch(()=>{})
  }
  function trackForMode(){
    return mode==='shop'?'shop':mode==='base'?(samples.personal?'personal':'menu'):'flight'
  }
  function background(){
    if(!ac||paused)return
    const next=trackForMode()
    for(const id of sceneTracks)if(id!==next&&samples[id]){delete samples[id];delete ready[id]}
    if(sceneTracks.includes(next)&&!samples[next])decode(next)
    if(next===song||!samples[next])return
    fadeSong(mode==='count'?.05:.64)
    const bus=gain(music,0),src=ac.createBufferSource()
    src.buffer=samples[next];src.loop=true;src.connect(bus)
    const offset=resumeAt[next]||0,now=ac.currentTime
    src.start(now,offset)
    change(bus,musicLevels[next],mode==='count'?.018:.145)
    sources[next]={src,bus,start:now-offset};song=next
    src.onended=()=>{src.disconnect();bus.disconnect();if(sources[next]?.src===src)delete sources[next]}
  }
  function start(){
    if(ac){
      // Safari can leave Web Audio interrupted after switching apps.
      if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{})
      return
    }
    const Context=window.AudioContext||window.webkitAudioContext
    if(!Context)return
    ac=new Context()
    const comp=ac.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=5;comp.connect(ac.destination)
    out=gain(comp);music=gain(out);fx=gain(out);voice=gain(out)
    radio=filter(filter(voice,'lowpass',3900),'highpass',275)
    volume()
    restoreTrack()
    for(const id of Object.keys(pending))if(!sceneTracks.includes(id))decode(id)
    background()
  }
  function speak(id,cut){
    if(save.voice===0)return
    fade(line,.025)
    line=cue(id,id==='voice'?radio:voice,id==='voice'?1.02:levels.startcount,...cut)
    change(music,musicLevel()*(id==='startcount'?.74:.32))
    music.gain.setTargetAtTime(musicLevel(),ac.currentTime+cut[1]-.08,.21)
  }
  let generation=0,awardAt=0,windIndex=0,windAt=0,braking=false,brakeAt=0,offAt=0,burning=false
  // Blend the tail back into the head so a long burn has no MP3 seam.
  // Keep the raw sample for the effects panel. Never loop the boost hiss.
  let motor=null,rumble=null,ignitionAt=0,boostAt=0,boosting=false
  function loopBuffer(raw){
    const hz=raw.sampleRate,blend=Math.floor(.18*hz),start=Math.floor(.14*hz)
    const n=raw.length-start-blend-Math.floor(.17*hz)
    if(n<blend)return raw
    const loop=ac.createBuffer(raw.numberOfChannels,n,hz)
    for(let i=0;i<raw.numberOfChannels;i++){
      const src=raw.getChannelData(i),dst=loop.getChannelData(i)
      dst.set(src.subarray(start+blend,start+blend+n))
      for(let j=0;j<blend;j++){
        const a=Math.PI*.5*j/blend
        dst[n-blend+j]=dst[n-blend+j]*Math.cos(a)+src[start+j]*Math.sin(a)
      }
    }
    return loop
  }
  function engine(fire){
    if(!fire){
      if(motor)fade(motor,.10)
      motor=null
      return
    }
    if(!samples.engine)return
    if(!motor){
      const src=ac.createBufferSource(),bus=gain(fx,0),tone=filter(bus,'lowpass',1050)
      rumble??=loopBuffer(samples.engine)
      src.buffer=rumble;src.loop=true;src.connect(tone)
      src.onended=()=>{src.disconnect();tone.disconnect();bus.disconnect()}
      src.start(ac.currentTime)
      motor={src,bus}
    }
    const boost=clampPower(fire)
    motor.src.playbackRate.setTargetAtTime(.90+.07*((f.stage||1)-1)+boost*.16,ac.currentTime,.11)
    change(motor.bus,(.32+boost*.075)*Math.min(1,fire),.065)
  }
  const clampPower=fire=>Math.max(0,Math.min(fire-1,1))
  // Only an actual close pass gets a brief gust.
  function passBy(){
    if(paused||!f||f.ended||f.phase!=='rise'||ac.currentTime<windAt)return
    const density=f.air??1,speed=Math.hypot(f.vx,f.vy)
    if(density<.075||speed<70)return
    const id='wind'+(1+windIndex%4)
    if(!samples[id])return
    windIndex++
    windAt=ac.currentTime+samples[id].duration+4
    return cue(id,fx,levels[id]*.42*Math.min(1,speed/235)*Math.sqrt(density))
  }
  function play(name,delay=0){
    if(!ac||name==='engine'||name==='accel'||name==='dash')return
    if(name==='near')return passBy()
    const notice=name==='achievement'||name==='newmission'||name==='newitem'
    const isCount=Object.hasOwn(count,name),isCall=Object.hasOwn(calls,name)
    const id=isCount?'startcount':isCall?'voice':
      name==='separate'&&f?.stage===2&&f.spec.pods?'boostersdetach':effect[name]||name
    if(!Object.hasOwn(files,id)||(!isCall&&!Object.hasOwn(levels,id)))return
    const t=ac.currentTime
    if(!samples[id]){
      // Preserve the very first click and countdown during unlock/decode.
      // Never replay stale cues after a canceled launch or long network wait.
      const epoch=generation
      ready[id]?.then(()=>{
        const button=id==='clickbtn'||id==='clicktabsbtn'
        if(samples[id]&&(button||generation===epoch)&&ac.currentTime-t<(isCount?.52:.32))play(name,delay)
      })
      return
    }
    if(isCount||isCall)return speak(id,isCount?count[name]:calls[name])
    if(notice||name==='win'||name==='fail'){
      delay=Math.max(delay,awardAt-t)
      awardAt=t+delay+1.32
    }
    // A row of pickups may be collected on consecutive frames.
    if(id==='bonusmoney'||id==='bonusfuel'||id==='clickbtn'||id==='clicktabsbtn'){
      for(const h of active)if(h.id===id)fade(h,.044)
    }
    const clip=cue(id,fx,levels[id],id==='clickbtn'||id==='clicktabsbtn'?.032:0,undefined,delay)
    if(notice)clip.noticeEnd=awardAt
    return clip
  }
  function quiet(keepNotices=false){
    generation++;awardAt=0
    for(const h of active){
      if(keepNotices&&h.id==='explosion')continue
      if(keepNotices&&h.noticeEnd&&!h.stopping)awardAt=Math.max(awardAt,h.noticeEnd)
      else if(h.id!=='clickbtn'&&h.id!=='clicktabsbtn')fade(h)
    }
    engine(0);burning=braking=boosting=false;windAt=ac.currentTime+1
  }
  function setMode(next){
    const changed=mode!==next
    mode=next
    if(!ac)return
    // A countdown starts a new flight, even after an instant retry. Only
    // unpausing that same flight should restore the playhead.
    if(next==='count'){
      quiet();paused=false;ignitionAt=boostAt=offAt=0
      fadeSong(.05)
      delete resumeAt.flight
      if(sources.flight)sources.flight.src.stop(ac.currentTime)
    }else if(changed&&(next==='base'||next==='shop')){
      quiet(true);paused=false
    }
    volume();background()
  }
  let lastMix=-1,previous=-1
  function update(fire,pause){
    if(!ac)return
    const resumed=paused&&!pause
    if(paused!==pause){
      paused=pause
      if(pause){quiet();fadeSong(.08)}
      else{lastMix=-1;volume();background()}
    }
    if(paused)return
    const t=ac.currentTime
    if(fire===previous&&boosting===!!f?.boosting&&t-lastMix<.075)return
    previous=fire;lastMix=t
    const flying=f&&!f.ended&&mode!=='base'&&mode!=='shop'
    if(!flying){engine(0);burning=boosting=false;return}
    if(!resumed&&fire&&!burning&&t>=ignitionAt){play('engineon');ignitionAt=t+.38}
    const aux=!!(fire&&f.boosting)
    if(!resumed&&aux&&!boosting&&t>=boostAt){play('boosteron');boostAt=t+.62}
    boosting=aux
    engine(fire)
    if(burning&&!fire&&t>=offAt){
      play('engineoff');offAt=t+.42
    }
    burning=fire>0
    const stop=f.phase==='rise'?f.spec.brakes&&keys.down:f.phase==='space'?f.retro:f.phase==='free'&&keys.boost
    if(stop&&!braking&&t>=brakeAt&&Math.hypot(f.vx,f.vy)>40){play('brake');brakeAt=t+2.35}
    braking=!!stop
  }
  return {start,volume,play,audition,pick,menuName,mode:setMode,update}
})()
