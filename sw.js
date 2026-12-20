// Study Saathi service worker: works offline after the first visit
const C='study-saathi-v4';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','assets/vision_wasm_internal.js','assets/vision_wasm_internal.wasm','assets/face_landmarker.task','assets/efficientdet_lite0.tflite','assets/hand_landmarker.task'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
  const fresh=/config\.json$|\/$|index\.html$/.test(u.pathname);   // owner settings & page: network first, cache fallback
  if(fresh){ e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{ const cp=r.clone(); caches.open(C).then(c=>c.put(e.request.url.split('?')[0],cp)); return r; }).catch(()=>caches.match(e.request.url.split('?')[0]))); return; }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{ const cp=n.clone(); caches.open(C).then(c=>c.put(e.request,cp)); return n; })));
});
