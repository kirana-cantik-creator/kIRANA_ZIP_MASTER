importScripts('version.js');
const C='kirana-'+VERSI,F=['./','index.html','style.css','version.js','app.js','extra.js','zip-engine.js','file-manager.js','manifest.json','vendor/fflate.js','vendor/zip.js','vendor/libarchive/libarchive.js','vendor/libarchive/worker-bundle.js','vendor/libarchive/libarchive.wasm','vendor/7z/worker.js','vendor/7z/7zz.umd.js','vendor/7z/7zz.wasm','icons/icon-192.png','icons/icon-512.png'];
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('kirana-')).map(x=>caches.delete(x)))).then(()=>clients.claim()));
self.onfetch=e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(location.origin))return;
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request)))};
