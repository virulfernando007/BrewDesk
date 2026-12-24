const CACHE='brewdesk-'+self.registration.scope+'-release-2';
const ASSETS=['./index.html','./pwa.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(p=>new Request(new URL(p,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('message',event=>{if(event.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('brewdesk-'+self.registration.scope+'-')&&k!==CACHE)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){event.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(hit=>hit||fetch(req)));return}
 event.respondWith(caches.open(CACHE).then(c=>c.match(req)).then(hit=>hit||fetch(req)));
});
