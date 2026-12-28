// Works offline: code is fetched fresh when there is internet, sounds are kept once heard.
const APP='app-v1',FILES=['./','index.html','style.css','data.js','times.js','study.js','diagrams.js','app.js','study-app.js','extras.js','manifest.webmanifest','icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(clients.claim())});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.endsWith('.mp3')){e.respondWith((async()=>{const hit=await caches.match(r.url);
  if(!hit){const all=await fetch(r.url);if(all.status===200)(await caches.open('audio')).put(r.url,all.clone());return all}
  // iPhones ask for part of a sound, so answer with that part
  const m=/bytes=(\d+)-(\d*)/.exec(r.headers.get('range')||'');if(!m)return hit;
  const b=await hit.arrayBuffer(),a=+m[1],z=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;
  return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${a}-${z}/${b.byteLength}`,'Content-Length':z-a+1}})})());return}
 e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const copy=res.clone();caches.open(APP).then(c=>c.put(r,copy))}return res}).catch(async()=>await caches.match(r,{ignoreSearch:true})||caches.match('index.html')))});
