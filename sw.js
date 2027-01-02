// Primero la red (para recibir cambios) y, sin conexión, la copia guardada
const C='voley-v172',F=['./','index.html','modelos.js','esqueletos.js','fondo.js','entorno.js','arquero.js','animaciones.js','gorila.js','pelos.js','creador.js','gorilafx.js','logos.js','tienda.js','capitulo2.js','entreno.js','tormenta.js','amanecer.js','gemelos.js','jabali.js','equipacion.js','cuenta.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('voley-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.searchParams.has('check'))return;
  // lo nuestro se revalida siempre: si no, el móvil puede reutilizar la copia vieja un buen rato
  const net=u.origin===location.origin?fetch(u.href,{cache:'no-cache'}):fetch(e.request);
  const saved=()=>caches.match(e.request,{ignoreSearch:u.origin===location.origin});
  // si el servidor responde con un error, mejor la copia guardada que quedarse sin el archivo
  e.respondWith(net.then(r=>{if(!r.ok)return saved().then(m=>m||r);
    const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(saved));
});
