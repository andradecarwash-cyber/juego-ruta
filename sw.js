// Rey de la Cuesta: siempre trae la versión nueva de internet; si no hay señal, usa la última guardada.
const CACHE = 'reydelacuesta-v4';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const pagina = req.mode === 'navigate' || /\.html?$|\/$/.test(new URL(req.url).pathname);
  e.respondWith(
    fetch(req, { cache: pagina ? 'no-store' : 'no-cache' }).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(req))
  );
});
