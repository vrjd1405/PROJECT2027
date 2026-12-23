const cacheName='personal-shell-v4'
self.addEventListener('install',e=>e.waitUntil((async()=>{const cache=await caches.open(cacheName);await cache.addAll(['/','/style.css','/app.js','/icon.svg','/app.webmanifest']);await self.skipWaiting()})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(url.origin!==location.origin||e.request.method!=='GET'||!['/','/style.css','/app.js','/icon.svg','/app.webmanifest'].includes(url.pathname))return
 e.respondWith((async()=>{const cache=await caches.open(cacheName)
 try{const res=await fetch(e.request);if(res.ok&&!res.redirected)await cache.put(url.pathname,res.clone());return res}
 catch{return await cache.match(url.pathname)||Response.error()}})())
})
