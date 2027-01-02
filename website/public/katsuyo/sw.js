'use strict'
// Change the cache name whenever the game or installation assets change.
const prefix='katsuyo-game-'
const cacheName=prefix+'fox-7'
const root=self.registration.scope
const assets=['./','fox/','katsuyo-fox-180.png','site.webmanifest','apple-touch-icon.png','fox-192.png','fox-512.png','fox-maskable.png',
 'fox.png','fuji.webp','festival.webp','effects.mp3','style.css',
 'verbs.js','course.js','engine.js','sprites.js','app.js','effects.js','progress.js','sprint.js',
 'adjectives.js','lessons.js','recordings.js','input.js','challenge.js','spirits.js','phrases.js',
 'mix.js','study.js','offline.js','rounds.js'].map(x=>new URL(x,root).href)

async function storeAsset(cache,url){
 const res=await fetch(url,{cache:'reload'})
 if(!res.ok||(url!==root&&url!==root+'fox/'&&res.headers.get('content-type')?.includes('text/html')))throw Error('Missing game resource')
 await cache.put(url,res)
}
async function missingAssets(cache){
 const stored=new Set((await cache.keys()).map(req=>req.url))
 return assets.filter(url=>!stored.has(url))
}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await Promise.all(assets.map(url=>storeAsset(cache,url)))
  if((await missingAssets(cache)).length)throw Error('Offline install incomplete')
  // Existing rounds are already in memory. Use this release on the next navigation.
  await self.skipWaiting()
 })())
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
  await self.clients.claim()
 })())
})
// Ready means that every file is saved, including the recordings and icons.
// A mobile browser can remove files without removing the worker registration.
self.addEventListener('message',event=>{
 const port=event.ports[0]
 if(event.data?.type!=='check-katsuyo'||!port)return
 event.waitUntil((async()=>{
  try{
   const cache=await caches.open(cacheName)
   const missing=await missingAssets(cache)
   if(missing.length&&event.data.repair){
    await Promise.all(missing.map(url=>storeAsset(cache,url)))
   }
   port.postMessage({ready:!(await missingAssets(cache)).length})
  }catch{port.postMessage({ready:false})}
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||!u.href.startsWith(root))return
 u.search='';u.hash=''
 // Online checks must reach the server. Offline launch from an update bookmark
 // should lead to the cached game at its normal base URL.
 if(req.mode==='navigate'&&[root+'update/',root+'update/index.html',root+'update'].includes(u.href)){
  event.respondWith(fetch(req).catch(()=>Response.redirect(root,302)))
  return
 }
 const url=u.href===root+'index.html'?root:u.href
 if(!assets.includes(url))return
 event.respondWith((async()=>{
  try{
   const res=await (await caches.open(cacheName)).match(url)
   if(res)return res
  }catch{} // Storage restrictions should not prevent online play.
  return fetch(req)
 })())
})
