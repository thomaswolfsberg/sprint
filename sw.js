var CACHE = 'sprint-0.3.2';
var FILER = ['./', 'index.html', 'style.css', 'logik.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  // Hent filerne direkte fra serveren, ikke fra telefonens egen cache, så en ny version ikke gemmer gamle filer.
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILER.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (navne) {
    return Promise.all(navne.filter(function (n) { return n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }));
  self.clients.claim();
});

self.addEventListener('fetch', function (e) {
  e.respondWith(caches.match(e.request).then(function (svar) { return svar || fetch(e.request); }));
});
