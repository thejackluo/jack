import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const sound=readFileSync(new URL('../../public/is4/sound.js',import.meta.url),'utf8')
function mixer(){
  const starts=[],requests=[]
  const param=()=>({
    value:0,cancelScheduledValues(){},setTargetAtTime(v){this.value=v},
    setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v}
  })
  const node=()=>({connect(to){this.output=to},disconnect(){}})
  let ac
  class Context{
    constructor(){ac=this;this.currentTime=0;this.destination=node()}
    createDynamicsCompressor(){return {...node(),threshold:param(),ratio:param()}}
    createBiquadFilter(){return {...node(),frequency:param()}}
    createGain(){return {...node(),gain:param()}}
    createBufferSource(){
      return {...node(),playbackRate:param(),stop(t){this.stopAt=t},start(...args){starts.push({name:this.buffer.path,args,source:this,time:ac.currentTime})}}
    }
    createBuffer(channels,length,hz){
      const samples=Array.from({length:channels},()=>new Float32Array(length))
      return {duration:length/hz,path:'loop',numberOfChannels:channels,length,sampleRate:hz,getChannelData:i=>samples[i]}
    }
    async decodeAudioData(path){return {...this.createBuffer(1,5000,1000),path}}
  }
  const input={window:{AudioContext:Context},save:{mute:false,music:61,effects:65,voice:84},grade:i=>Math.floor(i/2),keys:{},f:null,
    fetch:async path=>{requests.push(path);return {arrayBuffer:async()=>path}}}
  const audio=runInNewContext(sound+'\naudio',input)
  audio.start()
  return {audio,input,ac,starts,requests,last:()=>starts.at(-1),loaded:()=>new Promise(resolve=>setImmediate(resolve))}
}
test('all supplied samples load and the default soundtrack follows play with a local override',async()=>{
  const {audio,requests,last,loaded}=mixer()
  await loaded()
  assert.equal(new Set(requests).size,34)
  for(const path of requests)assert.ok(statSync(new URL('../../public/is4/'+path,import.meta.url)).size>2000)
  assert.equal(audio.menuName(),'02. Menu Music')
  assert.equal(last().name,'audio/menu-v6.mp3')
  for(const [mode,track] of [['shop','shop-v5'],['base','menu-v6'],['rise','game-v5'],['upper','game-v5'],['orbit','game-v5'],['survey','game-v5']]){
    audio.mode(mode)
    await loaded()
    assert.equal(last().name,'audio/'+track+'.mp3')
  }
  assert.equal(requests.some(p=>/skyward|apogee|survey/.test(p)),false)
  audio.mode('base')
  await audio.pick({name:'Test',arrayBuffer:async()=>'personal'})
  assert.equal(last().name,'personal')
  await audio.pick(null)
  assert.equal(last().name,'audio/menu-v6.mp3')
})
test('spoken numbers use separate slices and every effect preview has its own recording',async()=>{
  const {audio,ac,requests,last,loaded,input}=mixer()
  await loaded()
  audio.mode('count')
  audio.play('three')
  let end=0
  for(const word of ['three','two','one','liftoff']){
    if(word!=='three'){ac.currentTime++;audio.play(word)}
    assert.equal(last().name,'audio/startcount.mp3')
    const [,offset,duration]=last().args
    assert.ok(offset>end&&duration>.45)
    end=offset+duration
  }
  assert.ok(end<2.667)
  input.f={stage:2,spec:{pods:1}}
  audio.play('separate')
  assert.equal(last().name,'audio/boostersdetach.mp3')
  input.f.stage=3
  audio.play('separate')
  assert.equal(last().name,'audio/bodydetach.mp3')
  for(const path of requests.filter(p=>!/(menu-v6|apogee|skyward-v10|game-v5|shop-v5|survey|radio)/.test(p))){
    audio.audition(path.slice(6,-4))
    assert.equal(last().name,path)
  }
})
test('Launch plays the flight recording immediately beneath the count, continuously through ignition',async()=>{
  for(const cold of [false,true]){
    const {audio,ac,last,starts,loaded}=mixer()
    const tracks=()=>starts.filter(s=>s.name==='audio/game-v5.mp3')
    if(!cold)await loaded()
    ac.currentTime=2
    audio.mode('count')
    audio.play('three')
    await loaded()
    assert.equal(tracks().length,1)
    const music=tracks()[0]
    assert.equal(music.time,2)
    assert.deepEqual(music.args,[2,0])
    assert.equal(music.source.loop,true)
    assert.ok(music.source.output.output.gain.value>.2)
    assert.equal(starts.find(s=>s.name==='audio/startcount.mp3').time,music.time)
    const pad=starts.find(s=>s.name==='audio/menu-v6.mp3')
    if(cold)assert.equal(pad,undefined)
    else assert.ok(pad.source.stopAt<=2.06)
    ac.currentTime=5
    audio.mode('rise')
    audio.play('liftoff')
    assert.equal(tracks().length,1)
    assert.equal(music.source.stopAt,undefined)
    ac.currentTime=9
    audio.update(0,true)
    assert.ok(music.source.stopAt<=9.09)
    ac.currentTime=20
    audio.update(0,false)
    assert.equal(tracks().length,2)
    assert.ok(Math.abs(last().args[1]-7%music.source.buffer.duration)<.001)
    audio.mode('base')
    ac.currentTime=25
    audio.mode('count')
    assert.equal(tracks().length,3)
    assert.deepEqual(last().args,[25,0])
  }
})
test('cancel before decode leaves no countdown or flight soundtrack playing',async()=>{
  const {audio,starts,loaded}=mixer()
  audio.mode('count')
  audio.play('three')
  audio.mode('base')
  await loaded()
  assert.deepEqual(starts.map(s=>s.name),['audio/menu-v6.mp3'])
})
test('one loop follows the flame without boost hiss, and cutoff and braking remain discrete',async()=>{
  const {audio,ac,input,starts,loaded}=mixer()
  await loaded()
  audio.mode('count')
  audio.update(.46,false)
  audio.mode('rise')
  input.f={phase:'rise',air:1,vx:0,vy:270,stage:1,parts:[0],spec:{brakes:true}}
  const count=path=>starts.filter(x=>x.name===path).length
  for(let i=0;i<60;i++){ac.currentTime=i;audio.update(1.64,false)}
  for(const sound of ['dash','engine','accel'])audio.play(sound)
  assert.deepEqual(starts.map(s=>s.name),['audio/menu-v6.mp3','audio/game-v5.mp3','audio/engineon.mp3','loop'])
  assert.ok(starts.at(-1).source.loop)
  assert.ok(starts.at(-1).source.playbackRate.value>1)
  for(let i=1;i<=4;i++){
    ac.currentTime+=10
    audio.play('near')
    audio.play('near')
    assert.equal(count('audio/wind'+i+'.mp3'),1)
  }
  audio.update(0,true)
  const n=starts.length
  assert.ok(starts.find(x=>x.name==='audio/wind4.mp3').source.stopAt<=ac.currentTime+.12)
  ac.currentTime+=10;audio.update(0,true)
  audio.play('near')
  assert.equal(starts.length,n)
  audio.update(1,false)
  input.keys.down=true
  for(let i=0;i<7;i++){ac.currentTime++;audio.update(0,false)}
  assert.equal(count('audio/racebrk.mp3'),1)
  assert.equal(count('audio/engineoff.mp3'),1)
  input.f.air=.01
  audio.play('near')
  assert.equal(count('audio/wind1.mp3'),1)
})
test('earned medals and newly opened missions get distinct cues without stacking on the results screen',async()=>{
  const {audio,ac,last,loaded}=mixer()
  await loaded()
  audio.mode('rise')
  ac.currentTime=10
  audio.play('achievement')
  const medal=last()
  assert.equal(medal.name,'audio/newitem.mp3')
  assert.equal(medal.args[0],10)
  audio.mode('base')
  audio.play('newmission')
  const mission=last()
  assert.equal(mission.name,'audio/newmission.mp3')
  assert.ok(mission.args[0]>=11.3)
  assert.equal(medal.source.stopAt,undefined)
  audio.mode('shop')
  assert.equal(mission.source.stopAt,undefined)
  ac.currentTime=12.8
  audio.play('achievement')
  assert.equal(last().args[0],12.8)
  const second=last()
  audio.mode('count')
  assert.ok(second.source.stopAt<12.86)
  ac.currentTime=20
  audio.play('newmission')
  const after=last()
  audio.update(0,true)
  assert.ok(after.source.stopAt<20.06)
})
test('switching or leaving previews cancels previous playback even during decode',async()=>{
  const {audio,last,starts,loaded}=mixer()
  audio.audition('helicopter')
  audio.audition('engine')
  await loaded()
  assert.equal(starts.some(s=>s.name==='audio/helicopter.mp3'),false)
  const engine=starts.find(s=>s.name==='audio/engine.mp3')
  assert.ok(engine)
  audio.audition('newrecord')
  assert.ok(engine.source.stopAt<=.06)
  assert.equal(last().name,'audio/newrecord.mp3')
  audio.audition()
  assert.ok(last().source.stopAt<=.06)
})

test('every relaunch gets a fresh source at sample zero even during a fade or an interrupted count',async()=>{
  const {audio,ac,starts,loaded}=mixer()
  await loaded()
  const track=id=>starts.filter(s=>s.name==='audio/'+id+'.mp3')
  let previous
  for(const [launch,prior] of ['base','count','rise','upper','survey','paused'].entries()){
    ac.currentTime=20*launch+5
    if(prior==='paused')audio.update(0,true)
    else if(prior!=='count'){audio.mode(prior);await loaded();audio.mode('base')}
    ac.currentTime+=.02
    audio.mode('count')
    audio.play(launch%2?'one':'three')
    const seq=track('game-v5')
    assert.equal(seq.length,launch+1)
    const latest=seq.at(-1)
    if(previous){
      assert.notEqual(latest.source,previous.source)
      assert.ok(previous.source.stopAt<=ac.currentTime)
    }
    assert.deepEqual(latest.args,[ac.currentTime,0])
    assert.equal(latest.source.stopAt,undefined)
    assert.equal(track('startcount').at(-1).time,ac.currentTime)
    previous=latest
    if(!launch)continue
    ac.currentTime+=3
    audio.mode('rise')
    assert.equal(track('game-v5').length,launch+1)
  }
  audio.mode('upper')
  await loaded()
  assert.equal(track('skyward-v10').length,0)
  assert.equal(track('game-v5').at(-1),previous)
  let resumed=0
  ac.state='interrupted';ac.resume=async()=>{resumed++}
  audio.start()
  assert.equal(resumed,1)
})

test('ignition, booster, lightning, cutoff and explosion are one-shots over a continuous flight recording',async()=>{
  const {audio,input,ac,starts,loaded}=mixer()
  await loaded()
  const count=id=>starts.filter(s=>s.name==='audio/'+id+'.mp3').length
  audio.mode('count')
  input.f={stage:1,spec:{},phase:'rise',vx:0,vy:270,boosting:false}
  audio.mode('rise')
  for(let i=0;i<80;i++){
    ac.currentTime=3+i/10
    input.f.boosting=i>=10&&i<50
    audio.update(input.f.boosting?1.64:1,false)
  }
  audio.play('lightning')
  audio.mode('upper');audio.mode('orbit');audio.mode('survey')
  assert.equal(count('game-v5'),1)
  assert.equal(starts.filter(s=>s.name==='loop').length,1)
  assert.equal(count('accel'),0)
  ac.currentTime+=1;audio.update(0,false)
  ac.currentTime+=2;audio.update(0,false)
  audio.play('explosion');audio.mode('base')
  for(const id of ['engineon','boosteron','engineoff','lightning','explosion'])assert.equal(count(id),1,id)
  assert.equal(starts.find(s=>s.name==='audio/explosion.mp3').source.stopAt,undefined)
})
