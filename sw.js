const CACHE_NAME = 'vt-portfolio-v1';
const assets = [
  '/',
  '/index.html',
  '/styles.css',
  '/script.js',
  '/profile.jpeg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        return cache.addAll(assets).catch(err => console.warn('Cache warning:', err));
      })
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        return response || fetch(event.request);
      })
  );
});
