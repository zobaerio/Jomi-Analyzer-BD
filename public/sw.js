const CACHE_NAME = 'jomi-analyzer-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icon-svg.svg',
  '/icon-192.jpg',
  '/icon-512.jpg'
];

// Install Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] Pre-caching offline shell');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// Activate Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[Service Worker] Clearing old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Interceptor
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Strictly only intercept GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  // Strictly DO NOT intercept any API requests, sensitive document requests, or OCR uploads
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // Network-First with Cache Fallback for general static assets
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // If response is valid, cache a clone for offline use
        if (response && response.status === 200 && response.type === 'basic') {
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return response;
      })
      .catch(() => {
        // Fallback to cache when offline
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          // If we can't find index.html in cache, return the root cache
          if (event.request.mode === 'navigate') {
            return caches.match('/');
          }
          return new Response('Offline resource not cached', { status: 404, statusText: 'Offline' });
        });
      })
  );
});

// Update Listener for Version Control
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
