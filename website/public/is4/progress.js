'use strict'
// A and B keep their original keys, including the import path from the first edition.
const firstKey='beyond-blue:expedition:5',letters=['A','B','C','D']
const slotKey=i=>firstKey+(i?':'+letters[i]:'')
let save=careerStart(),canSave=true,activeSlot=0,pendingReset=null
function storedCareer(i){
  const raw=JSON.parse(localStorage.getItem(slotKey(i))||'null')
  if(raw?.vacant)return null
  const legacy=raw||i!==0?null:JSON.parse(localStorage.getItem('beyond-blue:expedition:1')||'null')
  return raw||legacy?loadCareer(raw,legacy):null
}
try{
  activeSlot=Math.max(0,letters.indexOf(localStorage.getItem(firstKey+':active')))
  save=storedCareer(activeSlot)||careerStart()
}catch{canSave=false}
const missionList=()=>[
  ...testFlights.filter(j=>jobAllowed(save,j.id)).map(j=>j.name),
  ...route.filter((_,i)=>eligible(save,i)).map(m=>m.name),
  ...(save.medals.includes(9)?boardEntries(5).map(e=>e.name):[])
]
let knownMedals=new Set(save.medals),knownMissions=new Set(missionList())
const notices=[]
let currentNotice=null,noticeUntil=0
function resetNotices(){
  knownMedals=new Set(save.medals);knownMissions=new Set(missionList())
  notices.length=0;currentNotice=null;noticeUntil=0
  $('notice').hidden=true
}
// Apply new awards to the active slot only. Viewing another save must never
// rewrite it. Group retroactive awards in one banner when upgrading an old save.
function restoreMilestones(){
  const won=award(save,milestoneStart)
  if(!won.length)return
  if(won.length>1){
    knownMedals=new Set(save.medals)
    const total=won.reduce((n,a)=>n+a.cash,0)
    notices.push({type:'achievement',icon:'medal',label:'Career records',title:won.length+' medals earned',sub:'Past flights and purchases · +'+total+' cr'})
  }
  write()
}
function detectUnlocks(){
  for(const id of save.medals){
    if(knownMedals.has(id)||!medals[id])continue
    knownMedals.add(id)
    const [title,goal,,cash]=medals[id]
    notices.push({type:'achievement',icon:'medal',label:'Achievement',title,sub:goal+' · +'+cash+' cr'})
  }
  const fresh=missionList().filter(name=>!knownMissions.has(name))
  if(fresh.length){
    fresh.forEach(n=>knownMissions.add(n))
    notices.push({type:'newmission',icon:'flag',label:fresh.length===1?'Mission unlocked':fresh.length+' missions unlocked',title:fresh[0],sub:fresh.slice(1).join(' · ')||'Available in Missions'})
  }
}
function write(){
  detectUnlocks()
  if(!canSave)return
  try{localStorage.setItem(slotKey(activeSlot),JSON.stringify(save))}
  catch{canSave=false}
}
// Keep banners above the game, including when a short flight goes to its recap.
function renderNotice(){
  const el=$('notice')
  if(!currentNotice){el.hidden=true;return}
  const n=currentNotice
  el.innerHTML=svg(n.icon)+'<div><small>'+n.label+'</small><strong>'+n.title+'</strong><span>'+n.sub+'</span></div>'
  el.className=n.type
  el.hidden=false
  const host=panel.open?panel:document.body
  if(host&&el.parentElement!==host)host.appendChild(el)
}
function updateNotices(ms){
  if(currentNotice&&ms>=noticeUntil){currentNotice=null;renderNotice()}
  if(currentNotice||!notices.length||launching||show&&!['result','port','bench','workshop','control'].includes(show)||f?.wreck)return
  currentNotice=notices.shift()
  noticeUntil=ms+2850
  renderNotice();audio.play(currentNotice.type)
}
function showSaves(){
  if(f||launching)return
  pendingReset=null;portableCareer=null
  if(!canSave){
    modal('saves','Save games','<p>Browser storage is unavailable. Export your career before closing this tab.</p>'+transferControls()+'<footer>'+button('reset','Restart this session','','data-id="'+activeSlot+'"')+button('close','Back','yellow')+'</footer>','save-panel')
    return
  }
  const files=letters.map((letter,i)=>{
    try{return i===activeSlot?save:storedCareer(i)}catch{return false}
  })
  const info=files.map((v,i)=>{
    const current=i===activeSlot,id='data-id="'+i+'"',name='Slot '+letters[i]
    const patch=v?'<canvas width="140" height="164" data-save="'+i+'" aria-hidden="true"></canvas>':svg('disk')
    const stats=v?'<span>'+v.flights+' flight'+(v.flights===1?'':'s')+' · '+kmText(v.bestAlt)+' best</span><span class="slot-credits">'+svg('coin')+v.credits.toLocaleString('en-US')+' &nbsp; '+svg('medal')+v.medals.length+(v.fleet.length?' · '+v.fleet.length+' docked':'')+'</span>':'<span>'+(v===false?'Cannot read this slot':'Empty slot')+'</span>'
    return '<div class="save-file '+(current?'active-file':v?'':'empty-file')+'"><div class="profile">'+patch+'</div>'+
      '<div class="slot-summary"><b>'+name+(current?' <small>Active</small>':'')+'</b>'+stats+'</div>'+
      '<div class="file-actions">'+(v===false?'':button(v?'loadSlot':'newSlot',v?'Continue':'New game',current?'yellow':'',id+' aria-label="'+(v?'Continue':'New game in')+' '+name+'"'))+
      (v?'<div class="slot-tools">'+(!current?'<button data-action="exportCareer" '+id+' aria-label="Export '+name+' as JSON">Export</button>':'')+'<button class="file-reset" data-action="reset" '+id+' aria-label="Reset '+name+'">Reset</button></div>':'')+'</div></div>'
  }).join('')
  modal('saves','Save games',transferControls()+'<div class="save-files">'+info+'</div><footer>'+button('offline','Offline play')+button('close','Back to pad')+'</footer>','save-panel')
  bindBackupInput()
  for(const el of panel.querySelectorAll('canvas[data-save]')){
    const parts=files[+el.dataset.save].parts,old=c
    c=el.getContext('2d');c.lineJoin=c.lineCap='round'
    ship(70,triple(parts)?56:79,triple(parts)?.39:.54,0,parts)
    c=old
  }
}
function selectSlot(i,create){
  if(!canSave||!letters[i]||f||launching||show!=='saves')return
  if(activeSlot===i)return closePanel()
  try{
    const existing=storedCareer(i)
    // Another tab may have populated the slot while this panel was open.
    if(create===!!existing)return showSaves()
    write()
    if(!canSave)return showSaves()
    const next=existing||careerStart()
    if(!existing)localStorage.setItem(slotKey(i),JSON.stringify(next))
    localStorage.setItem(firstKey+':active',letters[i])
    activateSlot(i,next)
  }catch{canSave=false;return showSaves()}
}
function activateSlot(i,next){
  save=next;activeSlot=i
  resetNotices();restoreMilestones();slot=0;shelf=0;hangar();audio.volume()
}
function askReset(i){
  if(!letters[i]||f||launching||show!=='saves')return
  let snapshot
  try{snapshot=canSave?localStorage.getItem(slotKey(i)):null}
  catch{canSave=false;return showSaves()}
  if(i!==activeSlot&&!snapshot)return
  pendingReset={i,snapshot}
  modal('confirm','Reset slot '+letters[i]+'?',
    '<p>This permanently clears the flights, credits, medals and equipment in slot '+letters[i]+'. Your other saves stay intact.</p>'+
    '<footer>'+button('saves','Cancel','yellow')+button('erase','Reset slot '+letters[i],'','data-id="'+i+'"')+'</footer>','','saves')
}
function resetSlot(i){
  if(!pendingReset||show!=='confirm'||i!==pendingReset.i||f||launching)return
  const fresh=careerStart()
  try{
    if(canSave){
      const key=slotKey(i)
      if(localStorage.getItem(key)!==pendingReset.snapshot)return showSaves()
      // Write an empty A explicitly so legacy data cannot return on the next visit.
      if(i===activeSlot||i===0)localStorage.setItem(key,JSON.stringify(i===activeSlot?fresh:{vacant:true}))
      else localStorage.removeItem(key)
    }
  }catch{canSave=false;return showSaves()}
  pendingReset=null
  if(i!==activeSlot)return showSaves()
  save=fresh;resetNotices();slot=0;shelf=0;hangar();audio.volume()
}
