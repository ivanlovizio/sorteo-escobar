// Guarda la app en el dispositivo para que funcione sin internet.
// Si cambiás index.html, subí el número de versión para que se actualice.
const CACHE = 'sorteo-escobar-v15';
const ASSETS = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const PATHS = ASSETS.map(a => new URL(a, self.registration.scope).pathname);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(a => c.add(a).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const isPage = req.mode === 'navigate';
  if (!isPage && !PATHS.includes(url.pathname)) return;
  const key = isPage ? './index.html' : url.pathname;
  // Primero lo guardado (instantáneo y sin internet); en segundo plano se actualiza.
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(key);
    const net = fetch(isPage ? './index.html' : req, { cache: 'no-cache' })
      .then(res => { if (res.ok) c.put(key, res.clone()); return res; })
      .catch(() => hit);
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
