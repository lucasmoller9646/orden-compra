// Service worker: deja el app disponible sin conexión después de la primera visita.
const CACHE = 'compras-ypoti-v32';
const FILES = ['./', './index.html', './manifest.webmanifest', './ruta.html', './leaflet.js', './leaflet.css'];
// ruta.html (GPS hasta el corral, se abre por el QR de las fichas de ubicación): siempre se busca primero en la red, para que una corrección llegue enseguida
const RED_PRIMERO = /\/(ruta\.html|leaflet\.(js|css))$/;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.indexOf('compras-ypoti') === 0).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // fuentes, mapas, OSRM y servidor: siempre a la red
  if (RED_PRIMERO.test(url.pathname)) { e.respondWith(fetch(e.request).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })));
});
