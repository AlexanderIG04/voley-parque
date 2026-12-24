// Primero la red (para recibir cambios) y, sin conexión, la copia guardada
const C='voley-v53',F=['./','index.html','modelos.js','esqueletos.js','fondo.js','arquero.js','animaciones.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).then(r=>{const k=r.clone();if(r.ok)caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request))));
