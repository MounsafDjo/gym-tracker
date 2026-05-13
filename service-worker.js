const CACHE_NAME = 'workout-pwa-v3';

// Local files MUST cache for the app to work offline
const localUrls = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// External CDNs are best-effort. If they fail, the app still installs.
const cdnUrls = [
  'https://cdn.jsdelivr.net/npm/chart.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      // 1. Cache local files (Atomic: if one fails, install fails)
      await cache.addAll(localUrls);

      // 2. Cache CDN files individually (Bypass HTTP cache to ensure fresh copy)
      for (const url of cdnUrls) {
        try {
          await cache.add(new Request(url, { cache: 'reload' }));
        } catch (e) {
          console.warn(`Failed to cache CDN url: ${url}`, e);
        }
      }
    })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
