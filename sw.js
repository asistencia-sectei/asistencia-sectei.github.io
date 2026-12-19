// Guarda la app para que abra sin internet. Con internet siempre trae la versión más reciente.
const CACHE = 'asistencia-sectei-v1';
const FILES = ['./', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const key = r.mode === 'navigate' ? './' : r;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(r).then(res => { if (res.ok) cache.put(key, res.clone()); return res; });
    try {
      // Si la red tarda más de 5 segundos se usa la copia guardada.
      return await Promise.race([net, new Promise((_, no) => setTimeout(() => no(Error('lento')), 5000))]);
    } catch {
      return (await cache.match(key, { ignoreSearch: true })) || net;
    }
  })());
});
