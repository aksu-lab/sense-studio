// The release script refreshes these values when any packaged asset changes.
const version='818d5ca4625edc2a'
const assets=["Manrope-OFL.txt","Manrope.ttf","START-HIER.txt","app-192.png","app-512.png","app.webmanifest","catalog-data.js","credits.html","drafts.js","engine.js","export.js","family.js","finds.css","finds.gz","finds.js","finish.css","gallery.js","index.html","install.js","lab.css","lexicon.js","mark.svg","maskable-512.png","pdf-lib-LICENSE.txt","pdf-lib.min.js","phase.css","phase.js","profile.js","pyramid.gz","reset.js","shelf.js","sound.js","stages.js","studio.js","touch-180.png"]
const root=self.registration.scope
const prefix='sense-studio:'+root+':'
const cacheName=prefix+version
const known=new Set(assets.map(file=>new URL(file,root).href))
const entry=new URL('index.html',root).href

// The previous installation remains available if any required file is missing.
// Allow an updated worker to activate when the old windows have been closed.
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await cache.addAll([...known].map(url=>new Request(url,{cache:'reload'})))
 })())
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys()
  await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET'||request.headers.has('range'))return
 const url=new URL(request.url)
 url.search=''
 url.hash=''
 const key=url.href===root?entry:url.href
 if(!known.has(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  return await cache.match(key)||fetch(request)
 })())
})
