/* Network first, so updates show at once; cache is only for offline use. Admin is never cached. */
const CACHE='crispy-locations-v2';
const SHELL=['./','./index.html','./styles.css','./shared.js','./app.js','./logo.webp','./icon-192.png','./manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('crispy-locations-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||/\/admin(\.html|\.js)?$/.test(u.pathname))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!u.search){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error()))));
});
