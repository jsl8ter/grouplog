/* Keeps the app working without signal. App files: try the network (4 s limit), else use the saved copy. Fonts: saved copy first. Weather: always live. */
const V='gl-app-66',FONTS='gl-fonts',CORE=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!==FONTS).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.origin===location.origin&&u.search)return; /* version checks (sw.js?time) go straight to the network and are never saved */
  if(u.origin===location.origin){e.respondWith((async()=>{const c=await caches.open(V);
    try{const n=await Promise.race([fetch(r),new Promise((_,j)=>setTimeout(()=>j(new Error('slow')),4000))]);if(n&&n.ok)c.put(r,n.clone());return n}
    catch(err){const m=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('./index.html'):null);if(m)return m;throw err}})());return}
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){e.respondWith(caches.open(FONTS).then(async c=>{const m=await c.match(r);if(m)return m;const n=await fetch(r);if(n.ok||n.type==='opaque')c.put(r,n.clone());return n}))}});
