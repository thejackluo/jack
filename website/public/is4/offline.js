'use strict'
// Only install on request. Existing saves continue to use the original slot keys.
const pocketEdition=()=>document.documentElement?.dataset?.edition==='offline'
const pocketURL='./?play=offline',pocketCache='cape-sol-offline',kitVersion=16
let packing=false,packedFile=null,packMessage='',portableCareer=null
let updateText=''
function updateHint(message){
  updateText=message
  const b=$('updateCopy')
  b.hidden=!message;b.textContent=message
  if(show==='offline'){
    const text=$('releaseHint')
    if(text)text.textContent=message
  }
}
function checkRelease(){
  if(typeof navigator==='undefined'||typeof location==='undefined'||location.protocol==='file:')return
  if(pocketEdition()){
    if(navigator.onLine!==false)navigator.serviceWorker?.controller?.postMessage('cape-check-release')
    return
  }
  if(!globalThis.caches)return
  caches.match(new URL(pocketURL,location.href).href,{cacheName:pocketCache}).then(hit=>{
    const v=Number(hit?.headers.get('X-Cape-Version'))
    if(v>0&&v<kitVersion&&!packing)updateHint('Offline v'+v+' · Update to v'+kitVersion)
  }).catch(()=>{})
}
function watchRelease(){
  if(typeof navigator==='undefined'||typeof location==='undefined'||location.protocol==='file:')return
  navigator.serviceWorker?.addEventListener('message',e=>{
    if(e.source!==navigator.serviceWorker.controller||e.data?.type!=='cape-release')return
    const v=e.data.version
    if(pocketEdition()&&Number.isSafeInteger(v)&&v>kitVersion)updateHint('Update available · v'+v)
  })
  addEventListener('online',checkRelease)
  checkRelease()
}
function downloadCopy(blob,name){
  const a=document.createElement('a')
  const url=URL.createObjectURL(blob)
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function packNote(text){
  packMessage=text
  if(show==='offline')$('packStatus').textContent=text
}
function showOffline(){
  if(f||launching)return
  portableCareer=null
  const local=pocketEdition(),installed=local&&location.protocol!=='file:'
  const kit=local?
    '<div class="goal">'+svg('disk')+' Offline edition · v'+kitVersion+' · All game files included</div><p>Play in airplane mode. '+(installed?'To update, open the online version and select Settings → Offline play → Prepare offline. Your saves stay on this device.':'Keep this file in the same folder and use the same browser to retain progress.')+'</p>':
    '<p>On iPhone, tap Share in Safari, then Add to Home Screen. Turn on Open as Web App. Launch it from that icon while connected, then prepare it here.</p>'+
    '<div class="goal" id="packStatus" role="status"></div>'+
    '<div class="switches">'+button('cacheGame','Prepare offline','yellow',packing?'disabled':'')+
    button('testOffline','Play offline','','id="playPacked" hidden')+'</div>'+
    '<p>Before takeoff, reopen the game in airplane mode. Clearing site data removes the installed game and saves.</p>'
  modal('offline','Offline play','<strong id="releaseHint" role="status">'+updateText+'</strong>'+kit+
    (installed?'<div class="switches">'+button('onlineGame','Open online version')+'</div>':'')+
    (packedFile?'<div class="switches">'+button('saveGameFile','Download game file')+'</div>':'')+
    transferControls()+'<footer>'+button('saves','Save games')+button('close','To pad')+'</footer>','offline-panel')
  bindBackupInput()
  if(!local){
    $('packStatus').textContent=packMessage||'Prepare once on this device while online. Allow 25 MB.'
    if(!packing)checkPacked()
  }
}
async function checkPacked(){
  try{
    const registration=await navigator.serviceWorker?.getRegistration('./')
    if(!registration?.active||!navigator.serviceWorker.controller)return
    const cached=await caches.match(new URL(pocketURL,location.href).href,{cacheName:pocketCache})
    if(!cached)return
    const version=Number(cached.headers.get('X-Cape-Version'))
    if(version>kitVersion){
      packNote('A newer copy is installed. Refresh this page online before preparing another copy.')
      return
    }
    if(version!==kitVersion)return
    const stored=await cached.blob()
    if(!stored.size||stored.size!==Number(cached.headers.get('X-Cape-Size')))return
    if(show==='offline'&&!packing){
      $('playPacked').hidden=false
      $('playPacked').classList.add('yellow')
      const prepare=panel.querySelector('[data-action="cacheGame"]')
      prepare.classList.remove('yellow')
      prepare.textContent='Refresh copy'
      packNote('Ready offline · v'+kitVersion+' · '+(stored.size/1e6).toFixed(1)+' MB verified')
    }
  }catch{/* The downloadable edition also works without Cache Storage. */}
}
async function packData(entry){
  if(!/^(?:(?:art|audio)\/)?[\w.-]+$/.test(entry.file))throw Error('Invalid resource')
  const res=await fetch('./'+entry.file+'?v='+kitVersion,{redirect:'error'})
  if(!res.ok)throw Error('Missing resource')
  const raw=await res.arrayBuffer()
  if(raw.byteLength!==entry.size)throw Error('Asset changed')
  return new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=()=>reject(reader.error)
    reader.readAsDataURL(new Blob([raw],{type:entry.type}))
  })
}
async function assembleKit(kit){
  if(kit.version!==kitVersion||!kit.assets?.length||!Array.isArray(kit.parts))throw Error('Missing game data')
  const urls=[]
  for(let i=0;i<kit.assets.length;i+=4){
    urls.push(...await Promise.all(kit.assets.slice(i,i+4).map(packData)))
    packNote('Packing game files · '+urls.length+' / '+kit.assets.length)
  }
  const blob=new Blob(kit.parts.map((s,i)=>i%2?urls[Number(s)]:s),{type:'text/html;charset=utf-8'})
  if(blob.size!==kit.size)throw Error('Incomplete pack')
  if(globalThis.crypto?.subtle){
    const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer())
    const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
    if(hash!==kit.digest)throw Error('Pack changed')
  }
  return blob
}
async function installKit(blob){
  if(!navigator.serviceWorker||!globalThis.caches)throw Error('File only')
  const reg=await navigator.serviceWorker.register('./airplane-worker.js',{scope:'./',updateViaCache:'none'})
  const until=Date.now()+9000
  while((!reg.active||!navigator.serviceWorker.controller)&&Date.now()<until)await new Promise(done=>setTimeout(done,100))
  if(!reg.active||!navigator.serviceWorker.controller||new URL(navigator.serviceWorker.controller.scriptURL).pathname!==new URL('./airplane-worker.js',location.href).pathname)throw Error('Worker not active')
  const store=await caches.open(pocketCache),url=new URL(pocketURL,location.href).href
  const headers={'Content-Type':blob.type,'X-Cape-Version':String(kitVersion),'X-Cape-Size':String(blob.size)}
  const current=await store.match(url)
  if(Number(current?.headers.get('X-Cape-Version'))>kitVersion)throw Error('Newer copy installed')
  // Only replace the previous edition after every file has been checked.
  await store.put(url,new Response(blob,{headers}))
  const response=await store.match(url)
  if(!response||(await response.blob()).size!==blob.size)throw Error('Cache check failed')
}
async function prepareKit(){
  if(packing||show!=='offline'||pocketEdition())return
  packing=true;packedFile=null;packMessage='Checking game files…';showOffline()
  try{
    const res=await fetch('./flight-kit.json?v='+kitVersion,{cache:'no-store',redirect:'error'})
    if(!res.ok)throw Error('Missing kit')
    packedFile=await assembleKit(await res.json())
    packNote('Verifying installed copy…')
    await installKit(packedFile)
    updateHint('')
    navigator.storage?.persist?.().catch(()=>{})
    packMessage='Ready offline · v'+kitVersion+' · '+(packedFile.size/1e6).toFixed(1)+' MB verified'
  }catch(error){
    packMessage=error.message==='Newer copy installed'?'Newer copy already installed. Refresh online.':packedFile?'Browser installation unavailable. Download the complete game file for desktop play.':'Download interrupted. Check your connection, refresh and try again.'
  }finally{
    packing=false
    if(show==='offline')showOffline()
  }
}
// Format 1 remains readable on older editions. The UTC date and release
// only describe the file. The career is the sole source of restored state.
function backupData(v,stamp=new Date()){
  return JSON.stringify({game:'Cape Sol',format:1,edition:kitVersion,exportedAt:stamp.toISOString(),career:v})
}
const transferOpen=()=>!f&&!launching&&(show==='saves'||show==='offline')
function canShareBackup(){
  try{
    return typeof navigator!=='undefined'&&!!navigator.share&&
      !!navigator.canShare?.({files:[new File(['{}'],'career.json',{type:'application/json'})]})
  }catch{return false}
}
function transferControls(){
  return '<div class="save-transfer"><div class="transfer-head"><b>Move between devices</b><span>Slot '+letters[activeSlot]+'</span></div>'+
    '<p>Saves stay in this browser. Export your career and docked ships, then import the file on another device.</p>'+
    '<input hidden id="carryInput" type="file" accept=".json,application/json">'+
    '<div class="transfer-actions">'+button('exportCareer','Export JSON','yellow')+
    (canSave?button('importCareer','Import JSON'):'')+
    (canShareBackup()?button('shareCareer','Share file'):'')+'</div>'+
    '<p role="status" id="carryInfo"></p></div>'
}
function bindBackupInput(){
  const input=$('carryInput')
  input.onchange=()=>readBackup(input.files?.[0])
}
function pickBackup(){
  if(!transferOpen()||!canSave)return
  const input=$('carryInput')
  // An immediate retry with the same file must fire change again.
  input.value=''
  $('carryInfo').textContent=''
  input.click()
}
async function exportCareer(i,share=false){
  if(!transferOpen())return
  const info=$('carryInfo')
  if(!Number.isInteger(i))i=activeSlot
  if(!letters[i])return
  try{
    const career=i===activeSlot?save:storedCareer(i)
    if(!career){info.textContent='That slot is empty. Reopen Saves to refresh.';return}
    const now=new Date(),date=now.toISOString().slice(0,19).replaceAll(':','-')
    const name='Into-Space-4-Slot-'+letters[i]+'-'+date+'Z.json'
    const data=backupData(career,now)
    if(share){
      const file=new File([data],name,{type:'application/json'})
      await navigator.share({files:[file]})
      info.textContent='Shared slot '+letters[i]+'. Select Import JSON on the other device.'
    }else{
      downloadCopy(new Blob([data],{type:'application/json'}),name)
      info.textContent='Slot '+letters[i]+' · '+career.flights+' flights. Keep the .json file from Downloads or Files.'
    }
  }catch(error){
    info.textContent=error.name==='AbortError'?'':share?'Sharing unavailable. Choose Export JSON to download the file.':'Could not export this slot. Check the browser’s download settings.'
  }
}
function parseBackup(data,meta){
  const bad=()=>{throw Error('Invalid save')}
  if(data.length>1500000)bad()
  const obj=JSON.parse(data,(key,value)=>{
    if(['__proto__','prototype','constructor','toString','valueOf'].includes(key)||/[<>&"'\x60]/.test(key))bad()
    if(typeof value==='string'&&(/[<>&"\x60]/.test(value)||value.length>400))bad()
    if(typeof value==='number'&&!(Math.abs(value)<=Number.MAX_SAFE_INTEGER))bad()
    if(Array.isArray(value)&&value.length>1024)bad()
    return value
  })
  if(meta&&typeof obj?.exportedAt==='string'){
    const date=new Date(obj.exportedAt)
    if(Number.isFinite(date.getTime()))meta.date=date.toLocaleString()
  }
  const v=obj?.career
  const id=(n,list)=>Number.isInteger(n)&&n>=0&&(list===projects?!!(projects[n]||retiredTests[n]):n<list.length)
  const parts=arr=>Array.isArray(arr)&&arr.length===catalog.length&&catalog.every((row,i)=>id(arr[i],row))
  if(obj?.game!=='Cape Sol'||obj.format!==1||v?.version!==5||!parts(v.parts)||!['open','test','story'].includes(v.mode))bad()
  const basic=careerStart()
  for(const [k,base] of Object.entries(basic)){
    if(!(k in v))continue
    if(typeof base!==typeof v[k]||v[k]===null||Array.isArray(base)!==Array.isArray(v[k]))bad()
  }
  for(const k of ['credits','research','flights','bestAlt','topSpeed'])if(!(Number.isFinite(v[k])&&v[k]>=0))bad()
  if(!padIds.includes(v.origin)||!id(v.target,bodies)||!Array.isArray(v.owned)||v.owned.length!==catalog.length)bad()
  for(const [i,row] of v.owned.entries())if(!Array.isArray(row)||!row.every(n=>id(n,catalog[i])))bad()
  for(const [k,list] of Object.entries({medals,jobs:projects,landed:bodies,ports:bodies,scans:bodies,buildings:workshops,shipments:freights})){
    if(!Array.isArray(v[k])||!v[k].every(n=>id(n,list)))bad()
  }
  if(!v.landed.every(i=>padIds.includes(i))||!validFleet({...fleetDefaults(),...v}))bad()
  if(!Array.isArray(v.history)||v.history.length>50)bad()
  for(const row of v.history){
    if(!row||row.parts&&!parts(row.parts)||row.n!=null&&!Number.isInteger(row.n)||!Number.isFinite(row.peak)||!Number.isFinite(row.sec))bad()
    if(row.rig&&(!Array.isArray(row.rig.chips)||row.rig.chips.some(n=>!id(n,programs))))bad()
    if(row.job!=null&&!id(row.job,projects))bad()
    if(row.gained!=null&&!Array.isArray(row.gained))bad()
    for(const field of ['pumped','fuelCollected','hoseFuel','speed','distance','stage'])if(row[field]!=null&&!Number.isFinite(row[field]))bad()
    if(row.released!=null&&(!id(row.released,craftTypes)||row.released===1&&!id(row.relayWorld,bodies)))bad()
  }
  return loadCareer(v)
}
// An unreadable slot is occupied. Never replace another career, including
// one created by a second tab while the confirmation dialog was open.
function freeSlots(){
  const slots=[]
  for(let i=0;i<letters.length;i++){
    if(i===activeSlot)continue
    try{if(!storedCareer(i))slots.push(i)}catch{}
  }
  return slots
}
let readingBackup=0
async function readBackup(file){
  if(!file||!transferOpen()||!canSave)return
  const source=show,input=$('carryInput'),info=$('carryInfo'),token=++readingBackup
  const current=()=>token===readingBackup&&show===source&&input===$('carryInput')&&transferOpen()
  portableCareer=null
  info.textContent='Checking save file…'
  if(file.size>1500000){info.textContent='This file is too large. Choose a career JSON under 1.5 MB.';return}
  try{
    const data=await file.text()
    if(!current())return
    const meta={},v=parseBackup(data.replace(/^\uFEFF/,''),meta),slots=freeSlots()
    if(!slots.length){
      info.textContent='All slots are in use. Export a backup and free a different slot in Saves before importing.'
      return
    }
    portableCareer={v,source,slots,meta}
    chooseImport(slots[0])
  }catch{
    if(current())info.textContent='Cannot read this save. Choose a JSON file made by Into Space 4. Your slots are unchanged.'
  }
}
function chooseImport(i){
  if(!portableCareer||!portableCareer.slots.includes(i)||f||launching)return
  const {v,slots,meta}=portableCareer
  portableCareer.i=i
  const choices=slots.map(n=>button('chooseImport','Slot '+letters[n],n===i?'yellow':'','data-id="'+n+'" aria-pressed="'+(n===i)+'"')).join('')
  const fields=[['Flights',v.flights],['Credits',v.credits],['Best altitude',kmText(v.bestAlt)],['Medals',v.medals.length],['Research',v.research],['Docked ships',v.fleet.length]]
  const summary=fields.map(([name,value])=>'<div><dt>'+name+'</dt><dd>'+value.toLocaleString('en-US')+'</dd></div>').join('')
  const ships=bodies.filter((w,id)=>dockCount(v,id)).map(w=>w.port).join(' · ')
  modal('restore','Import to slot '+letters[i]+'?',
    (meta.date?'<p>Exported '+meta.date+'</p>':'')+'<dl class="save-preview">'+summary+'</dl>'+
    (ships?'<p>'+ships+'</p>':'')+
    '<p>Choose an empty slot. Your existing saves stay on this device.</p>'+
    '<div class="transfer-actions">'+choices+'</div><footer>'+button('cancelImport','Cancel')+button('restore','Import','yellow')+'</footer>','save-review','cancelImport')
}
function cancelImport(){
  if(show!=='restore')return
  const source=portableCareer?.source
  portableCareer=null
  if(source==='offline')showOffline()
  else showSaves()
}
function importCareer(){
  if(!portableCareer||show!=='restore'||!canSave||f||launching)return
  const {v,i}=portableCareer
  portableCareer=null
  if(!freeSlots().includes(i)){
    showSaves()
    $('carryInfo').textContent='That slot is no longer empty. Nothing was replaced. Choose Import JSON to try again.'
    return
  }
  let saved=false
  try{
    localStorage.setItem(slotKey(i),JSON.stringify(v))
    saved=true
    localStorage.setItem(firstKey+':active',letters[i])
  }catch{
    showSaves()
    $('carryInfo').textContent=saved?'Saved in slot '+letters[i]+'. Select Continue to switch.':'Could not save. Check the available storage on this device.'
    return
  }
  activateSlot(i,v)
}
