/*! © 2026 suwalzky. Wszelkie prawa zastrzeżone. All rights reserved. */
const V='onjon-84349d59';const MINE=k=>k.startsWith('onjon-')&&!k.startsWith('onjon-beta-');
const CORE=["./","./assets/builder-B9yKFLom.js","./assets/builder-CEx-X8w3.css","./assets/decks-jnD3dr5t.js","./assets/expedition-B9xL7gN-.js","./assets/index-C9g-Ndc5.js","./assets/index-DCKmOwcL.css","./assets/info-BErisQES.js","./assets/onlineGame-FPNYcIc_.js","./assets/releaseNotes-D70yMamO.js","./assets/settings-D0CgdAcO.js","./assets/shop-Btq2UC0T.js","./assets/ui-BPx8JBDm.js","./assets/ui-C8BW4cDI.css","./assets/wallet-BzG_zRCD.js","./basn/fonts/alegreya-400.woff2","./basn/fonts/alegreya-700.woff2","./basn/fonts/nunito-400.woff2","./basn/fonts/nunito-700.woff2","./manifest.webmanifest","./icon-192.png","./favicon-32.png"];
const M='music-onjon-9566c27c';const MM=k=>k.startsWith('music-onjon-')&&!k.startsWith('music-onjon-beta-');const MF=new Set();
// Music is streamed with Range requests (answered 206, which cache.put rejects): keep the whole file under a plain key (origin+path) and serve ranges from it (Safari needs real 206s).
// The player downloads only one format (Opus webm, or mp3 as a fallback): the type follows the file name.
const MH=k=>({'Content-Type':/\.webm$/.test(k)?'audio/webm':'audio/mpeg','Accept-Ranges':'bytes'});
// Stores a full 200 body only when its length is known and the stored entry has exactly that size.
function store(k,body,n){return caches.open(M).then(c=>c.put(k,new Response(body,{status:200,headers:{...MH(k),'Content-Length':String(n)}})).then(()=>c.match(k)).then(x=>x&&x.blob()).then(bl=>{if(!bl||bl.size!==n)return c.delete(k)}))}
function grab(k){return fetch(k).then(res=>{const n=+res.headers.get('content-length');if(res.status!==200||!n||!res.body){if(res.body)res.body.cancel();return}return store(k,res.body,n)}).catch(()=>{}).then(()=>{MF.delete(k)})}
function serve(hit,r,k){return hit.blob().then(bl=>{const n=bl.size,m=/^bytes=(\d*)-(\d*)$/.exec(r.headers.get('range')||'');
 let s=0,t=n-1,p=0;
 if(m&&(m[1]||m[2])&&!(m[1]&&m[2]&&+m[1]>+m[2])){p=1;if(m[1]){s=+m[1];if(m[2])t=Math.min(+m[2],n-1)}else s=Math.max(0,n-+m[2])}
 if(p&&s>=n)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
 return p?new Response(bl.slice(s,t+1),{status:206,headers:{...MH(k),'Content-Range':'bytes '+s+'-'+t+'/'+n,'Content-Length':String(t-s+1)}}):new Response(bl,{status:200,headers:{...MH(k),'Content-Length':String(n)}})})}
function fill(e,r,k){const rg=r.headers.get('range');
 // Already downloading, or not cached: only a request without Range or from byte 0 may be split (tee) into the page and the cache; one download.
 if(MF.has(k))return fetch(r);
 MF.add(k);
 // Safari starts with small ranges (bytes=0-1, then more): answer from the network and fill the cache with one background download.
 if(rg&&rg!=='bytes=0-'){e.waitUntil(grab(k));return fetch(r)}
 return fetch(k).then(res=>{const n=+res.headers.get('content-length');
  if(res.status!==200||!res.body||!n){MF.delete(k);return res}
  const [a,b]=res.body.tee();
  e.waitUntil(store(k,b,n).catch(()=>{}).then(()=>{MF.delete(k)}));
  return new Response(a,rg?{status:206,headers:{...MH(k),'Content-Length':String(n),'Content-Range':'bytes 0-'+(n-1)+'/'+n}}:{status:200,headers:{...MH(k),'Content-Length':String(n)}})
 },x=>{MF.delete(k);throw x})}
function music(e,r,u){const k=u.origin+u.pathname;e.respondWith(caches.open(M).then(c=>c.match(k)).then(hit=>hit?serve(hit,r,k):fill(e,r,k)).catch(()=>fetch(r)))}
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(MINE(k)&&k!==V)||(MM(k)&&k!==M)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // Private account snapshots must always come from the authoritative server, including cross-origin requests.
 if(u.pathname.startsWith('/acct/'))return;
 // Server answers (cebuliony, online count…) are live data: only files from other sites (fonts) are kept, never fetch() calls.
 if(u.origin!==location.origin&&!['font','style','image','script'].includes(r.destination))return;
 // The beta in beta/ has its own service worker, and wiki/ is a plain site: never cache their pages as the main game.
 if(['beta/','wiki/'].some(d=>u.pathname.startsWith(new URL(d,self.registration.scope).pathname)))return;
 if(u.origin===location.origin&&r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put('./index.html',cp));return res}).catch(()=>caches.match('./index.html')));return}
 if(u.origin===location.origin&&/\.(mp3|webm)$/.test(u.pathname)){music(e,r,u);return}
 e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})))});
