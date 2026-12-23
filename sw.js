// Only cache the game files, even when hosted at the root of a larger site.
const cacheName = 'teahupoo-' + self.registration.scope;
const assets = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']
  .map(file => new URL(file, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  const key = url.href === self.registration.scope ? assets[0] : url.href;
  if (!assets.includes(key)) return;
  // Fetch fresh builds when online, keep the last successful copy for offline starts.
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(request);
      if (response.ok && !response.redirected) await cache.put(key, response.clone()).catch(() => {});
      return response;
    } catch (error) {
      const saved = await cache.match(key);
      if (saved) return saved;
      throw error;
    }
  })());
});
