'use strict'
let offlineMessage=location.protocol==='file:'?'Offline copy':'Saving for offline use…'
function offlineBadge(){
 const el=$('#offlineState')
 if(el)el.textContent=offlineMessage
}
function offlineInfo(){
 const copy=location.protocol==='file:'
 const check=navigator.onLine?'<a class="btn" href="./update/">Check for updates</a>':'<p>Connect to the internet to check for updates.</p>'
 show(offlineMessage,`<div class="stack"><p>${copy?'The standalone edition includes the lessons, art, sound effects and human recordings.':'After “Ready offline” appears, bookmark this page. You can reopen this address in this browser without a connection.'}</p><p>Keep this browser’s site data to keep your progress. Microphone recognition, network voices and outside references may require a connection.</p>${copy?'':check}</div>`)
}
async function cacheGame(){
 if(location.protocol==='file:')return offlineBadge()
 try{
  if(!('serviceWorker' in navigator))throw Error('Unsupported')
  const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(reject,45000))])
  offlineMessage=reg.waiting?'Update ready · refresh to play':'Ready offline'
 }catch{offlineMessage='Offline files unavailable'}
 offlineBadge()
}
cacheGame()
