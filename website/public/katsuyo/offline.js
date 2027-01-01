'use strict'
let offlineMessage=location.protocol==='file:'?'Offline copy':'Saving for offline use…'
function offlineBadge(){
 const el=$('#offlineState')
 if(el)el.textContent=offlineMessage
}
function offlineInfo(){
 const copy=location.protocol==='file:'
 show(offlineMessage,`<div class="stack"><p>${copy?'The standalone edition includes the lessons, art, sound effects and human recordings.':'After “Ready offline” appears, bookmark this page. You can reopen this address in this browser without a connection.'}</p><p>Keep this browser’s site data to keep your progress. Microphone recognition, network voices and outside references may require a connection.</p>${copy?'':btn('Check offline files','modal.close();cacheGame(true)','btn')}</div>`)
}
async function cacheGame(check=false){
 if(location.protocol==='file:')return offlineBadge()
 try{
  if(!('serviceWorker' in navigator))throw Error('Unsupported')
  const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  if(check)await reg.update()
  await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,45000))])
  offlineMessage=reg.waiting?'Update ready · close game tabs':'Ready offline'
 }catch{offlineMessage='Offline files unavailable'}
 offlineBadge()
}
cacheGame()
