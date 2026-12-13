/**
 * SERVICE WORKER - NETWORK-FIRST CACHING & OFFLINE FALLBACK
 * M Rafi Hibatulloh Portfolio (v5.3)
 */

const CACHE_NAME = 'rafi-portfolio-v10.8';
const ASSETS_TO_CACHE = [
  './',
  'index.html',
  'projects.html',
  'certificate.html',
  'css/style.css',
  'css/motion.css',
  'css/variables.css',
  'css/animations.css',
  'js/main.js',
  'js/animations.js',
  'js/motion.js',
  'js/motion-ux.js',
  'js/projects.js',
  'manifest.json',
  'assets/jas.jpeg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS_TO_CACHE).catch(err => {
        console.warn('PWA cache prefetch item missed:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => {
      return Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      );
    }).then(() => self.clients.claim())
  );
});

// Network-First: always fetch fresh deployment when online, fall back to cache offline
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request).then(networkResponse => {
      if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
        const copy = networkResponse.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
      }
      return networkResponse;
    }).catch(() => {
      return caches.match(event.request).then(cached => {
        if (cached) return cached;
        if (event.request.headers.get('accept') && event.request.headers.get('accept').includes('text/html')) {
          return caches.match('index.html');
        }
      });
    })
  );
});
