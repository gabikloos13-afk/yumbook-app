const CACHE = 'yumbook-pwa-v3-child';
const SHELL = [
  './',
  './index.html',
  './child.html',
  './manifest.webmanifest',
  './manifest-child.webmanifest',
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

  // Google/Apps Script niemals cachen oder verändern.
  if (url.origin !== self.location.origin) return;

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
