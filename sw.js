const C="nepa-v2",A=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=="GET"||u.pathname.startsWith("/__/"))return;
 const cdn=/gstatic\.com$|cdnjs\.cloudflare\.com$/.test(u.host);
 if(!(cdn||u.origin===location.origin))return;
 const put=x=>{const cp=x.clone();caches.open(C).then(c=>c.put(r,cp));return x};
 if(cdn){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(put)));return}
 e.respondWith(fetch(r).then(put).catch(()=>caches.match(r).then(m=>m||caches.match("index.html"))))});
