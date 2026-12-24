// Rey de la Cuesta: con internet trae siempre la versión nueva; sin internet usa la copia guardada en el teléfono.
const CACHE = 'reydelacuesta-v5';
const BASE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png',
  'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-latin-700-normal.woff2',
  'fonts/barlow-condensed-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-800-normal.woff2', 'fonts/barlow-condensed-latin-800-italic.woff2'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(BASE.map(u => fetch(u, { cache: 'no-store' }).then(r => { if (r.ok) return c.put(u, r); }).catch(() => {})))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const url = new URL(req.url);
  const pagina = req.mode === 'navigate' || /\.html?$|\/$/.test(url.pathname);
  const fuente = url.pathname.includes('/fonts/');
  if (fuente) { e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const c = res.clone(); caches.open(CACHE).then(k => k.put(req, c)); return res; }))); return; }
  e.respondWith(
    fetch(req, { cache: pagina ? 'no-store' : 'no-cache' }).then(res => {
      if (res.ok) { const copia = res.clone(); const clave = pagina && req.mode === 'navigate' && !url.pathname.endsWith('panel.html') ? 'index.html' : req; caches.open(CACHE).then(c => c.put(clave, copia)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (pagina ? caches.match('index.html') : undefined)))
  );
});
