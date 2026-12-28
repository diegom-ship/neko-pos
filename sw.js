/* NEKO POS PWA shell cache. Business data remains in the app's current local storage. */
const CACHE_NAME = 'neko-pos-pwa-v3';
const APP_SHELL = [
  './', './index.html', './yang-baru.html', './styles.css', './bridge.js', './icons.js', './pinhash.js', './arsip.js', './struk.js', './app.js', './enhancements.js', './pwa-license.js', './simple.js',
  './manifest.webmanifest', './assets/logo.webp', './assets/onboard-1.webp',
  './assets/onboard-2.webp', './assets/onboard-3.webp', './assets/pwa-192.png', './assets/pwa-512.png',
  './assets/products/combo-ayam.webp', './assets/products/es-teh.webp', './assets/products/nasi-goreng.webp',
  './assets/products/kopi-susu.webp', './assets/products/ayam-geprek.webp', './assets/products/biji-kopi.webp',
  './assets/products/combo-nasi.webp', './assets/products/bubuk-boba.webp'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy)); return response;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  // Internet dulu, simpanan belakangan: kalau dibalik, perbaikan aplikasi tidak pernah sampai ke pengguna versi web.
  event.respondWith(fetch(request).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then(cache => cache.put(request, copy)); }
    return response;
  }).catch(() => caches.match(request)));
});
