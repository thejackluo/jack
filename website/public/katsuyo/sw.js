'use strict'
// Bump for every release. Install the entire game before activating a new cache.
const prefix='katsuyo-game-'
const cacheName=prefix+'garden-5'
const root=self.registration.scope
const assets=['./','index.html','fox.png','fuji.webp','festival.webp','effects.mp3','style.css',
 'verbs.js','course.js','engine.js','sprites.js','app.js','effects.js','progress.js','sprint.js',
 'adjectives.js','lessons.js','recordings.js','input.js','challenge.js','spirits.js','phrases.js',
 'mix.js','study.js','offline.js','rounds.js'].map(x=>new URL(x,root).href)
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await Promise.all(assets.map(async url=>{
   const res=await fetch(url,{cache:'reload'})
   if(!res.ok||(![root,root+'index.html'].includes(url)&&res.headers.get('content-type')?.includes('text/html')))throw Error('Missing game resource')
   await cache.put(url,res)
  }))
  // All game scripts are loaded at startup. Leave open rounds running and
  // serve this complete release on the next navigation, even with other tabs open.
  await self.skipWaiting()
 })())
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.method!=='GET'||!u.href.startsWith(root))return
 u.search='';u.hash=''
 if(!assets.includes(u.href))return
 event.respondWith((async()=>{
  const res=await (await caches.open(cacheName)).match(u.href)
  return res||fetch(req)
 })())
})
