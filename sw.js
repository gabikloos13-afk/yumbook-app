const CACHE = 'yumbook-shell-v1';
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
  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).catch(() => {
        if (event.request.mode === 'navigate') {
          return caches.match('./offline.html');
        }
        throw new Error('Offline');
      });
    })
  );
});
