const CACHE = 'yumbook-pwa-v2';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './offline.html',
  './icons/yumbook-32.png',
  './icons/yumbook-64.png',
  './icons/yumbook-192.png',
  './icons/yumbook-512.png',
  './icons/yumbook-maskable-192.png',
  './icons/yumbook-maskable-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const requestUrl = new URL(event.request.url);

  // Nur die GitHub-Pages-Hülle cachen. Apps Script bleibt immer online/frisch.
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
        return response;
      })
      .catch(() =>
        caches.match(event.request).then(cached =>
          cached || (event.request.mode === 'navigate' ? caches.match('./offline.html') : Response.error())
        )
      )
  );
});
