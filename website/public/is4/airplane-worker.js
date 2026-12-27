'use strict'
// Store just the self-contained game. Never save pages returned by a login flow.
const root=new URL(self.registration.scope)
const preferred=new URL('./?play=offline',root)
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
async function navigateGame(req,preferLocal){
  const local=async()=>{
    const hit=await caches.match(preferred.href,{cacheName:'cape-sol-offline'})
    return hit?.headers.get('X-Cape-Version')?hit:null
  }
  if(preferLocal||self.navigator.onLine===false){
    const page=await local()
    if(page)return page
  }
  try{
    const res=await fetch(req)
    if(res.status>=500)return await local()||res
    return res
  }catch{
    return await local()||new Response('Connect once to prepare Into Space 4 from Settings.',{status:503})
  }
}
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url)
  if(req.method!=='GET'||req.mode!=='navigate'||u.origin!==root.origin)return
  if(u.pathname!==root.pathname&&u.pathname!==root.pathname+'index.html')return
  if(u.search&&u.search!==preferred.search)return
  event.respondWith(navigateGame(req,u.search===preferred.search))
})
