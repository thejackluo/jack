'use strict'
const fileGame=location.protocol==='file:'
const homeScreen=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches
let offlineMessage=fileGame?'Offline copy':'Saving for offline use…'
let installRequest=null,installedHere=false,checkingFiles=false,recheckFiles=false
function installLink(){
 return fileGame||homeScreen()||installedHere?'':btn(pixel('fox',22)+' Add to Home Screen','offlineInfo()','link installLink')
}
function offlineBadge(){
 for(const el of document.querySelectorAll('#offlineState,[data-offline]'))el.textContent=offlineMessage
 const retry=$('#retryCache')
 if(retry)retry.hidden=offlineMessage!=='Offline files unavailable'||!navigator.onLine
}
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault()
 installRequest=event
 const action=$('#installAction')
 if(action)action.hidden=false
})
window.addEventListener('appinstalled',()=>{
 installedHere=true
 installRequest=null
 document.querySelectorAll('.installLink,#installAction').forEach(el=>el.remove())
 if($('#offlinePanel'))offlineInfo()
})
async function installGame(){
 const prompt=installRequest
 if(!prompt)return
 installRequest=null
 const action=$('#installAction')
 if(action)action.hidden=true
 try{
  await prompt.prompt()
  if((await prompt.userChoice).outcome==='accepted')notice('Open Katsuyō from your Home Screen while online to save the game there.')
 }catch{notice('Use the Home Screen option in your browser menu.')}
}
function offlineInfo(){
 if(fileGame)return show('Offline copy','<p>All lessons, art, sound effects and human recordings are included. Your device controls microphone support and additional voices.</p>')
 const installed=homeScreen()||installedHere
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 const ios='<b>iPhone or iPad</b><p>In Safari, tap Share → Add to Home Screen. If you see JL, <a href="/katsuyo/fox/">open the fox install page</a> and share from there.</p>'
 const android='<b>Android</b><p>In Chrome, tap ⋮ → Add to Home screen → Install.</p>'
 const instructions=apple?ios:android
 const other=apple?android:ios
 show(installed?'Offline play':'Add to Home Screen',`<div class="stack" id="offlinePanel">
 <div class="flex"><img class="installFox" src="/katsuyo/katsuyo-fox-180.png" width="62" height="62" alt=""><div><b>Katsuyō</b><small data-offline role="status">${offlineMessage}</small></div></div>
 ${installed?'':`<button type="button" class="btn primary" id="installAction" onclick="installGame()" ${installRequest?'':'hidden'}>Install Katsuyō</button>
 <div>${instructions}</div><details><summary>Other devices</summary>${other}<p>On a computer, look for Install in the browser menu.</p></details>`}
 <div class="tip"><b>${homeScreen()?'Before going offline':'After adding the fox'}</b><p>${homeScreen()?'':'Open the fox once while online. '}Wait for <strong>Ready offline</strong>. This saves all lessons, game modes, ${Object.keys(recordings).length} recordings and sound effects.</p></div>
 <p class="small">Progress stays in this browser or app. Offline speech needs Japanese support on your phone. External links need internet.</p>
 <button type="button" class="btn" id="retryCache" onclick="cacheGame()" hidden>Retry offline download</button>
 ${navigator.onLine&&!round?'<a class="btn" href="./update/">Check for updates</a>':''}</div>`)
 offlineBadge()
}
async function verifyOffline(){
 if(!('serviceWorker' in navigator))return false
 const sw=navigator.serviceWorker,scope=new URL('./',location.href).href
 const existing=await sw.getRegistration(scope)
 // A previously installed copy should not need to reach the network to boot.
 if(navigator.onLine||existing?.scope!==scope||!existing.active){
  try{await sw.register('./sw.js',{scope:'./',updateViaCache:'none'})}
  catch(e){if(existing?.scope!==scope||!existing.active)throw e}
 }
 const reg=await sw.ready
 if(reg.scope!==scope||!reg.active)return false
 const channel=new MessageChannel()
 let change,timeout
 try{
  return await new Promise(resolve=>{
   change=()=>{recheckFiles=true;resolve(false)}
   sw.addEventListener('controllerchange',change)
   timeout=setTimeout(()=>resolve(false),45000)
   channel.port1.onmessage=e=>resolve(e.data?.ready===true)
   reg.active.postMessage({type:'check-katsuyo',repair:navigator.onLine},[channel.port2])
  })
 }finally{
  clearTimeout(timeout)
  sw.removeEventListener('controllerchange',change)
  channel.port1.close()
 }
}
async function cacheGame(){
 if(fileGame)return
 if(checkingFiles){recheckFiles=true;return}
 checkingFiles=true
 offlineMessage='Saving for offline use…'
 offlineBadge()
 let timeout
 try{
  const ready=await Promise.race([verifyOffline(),new Promise(resolve=>{timeout=setTimeout(()=>resolve(false),60000)})])
  offlineMessage=ready?'Ready offline':'Offline files unavailable'
 }catch{offlineMessage='Offline files unavailable'}
 finally{
  clearTimeout(timeout)
  checkingFiles=false
  offlineBadge()
  if(recheckFiles){recheckFiles=false;cacheGame()}
 }
}
window.addEventListener('online',()=>{if(offlineMessage!=='Ready offline')cacheGame()})
if(!fileGame)try{navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(!checkingFiles)cacheGame()})}catch{}
cacheGame()
