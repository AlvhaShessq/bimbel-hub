/* Service worker Bimbel Hub: aset statis cache-dulu + segarkan di latar; navigasi jaringan-dulu
   dengan cadangan offline. Panggilan API Google Apps Script TIDAK PERNAH di-cache.
   Naikkan VERSI setiap rilis. */
var VERSI = 'bimbelhub-1.2.0';
var ASET = ['./', './index.html', './css/style.css?v=1.2.0', './js/config.js?v=1.2.0', './js/ikon.js?v=1.2.0', './js/inti.js?v=1.2.0', './js/komponen.js?v=1.2.0', './js/app.js?v=1.2.0',
  './js/hal-murid.js?v=1.2.0', './js/hal-ortu.js?v=1.2.0', './js/hal-admin.js?v=1.2.0', './js/hal-admin2.js?v=1.2.0', './manifest.json', './img/icon-192.png', './img/icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(VERSI).then(function (c) { return c.addAll(ASET); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== VERSI; }).map(function (x) { return caches.delete(x); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || /script\.google(usercontent)?\.com|youtube|ytimg|googlevideo/.test(u.hostname)) return;   // API & video: langsung ke jaringan
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).catch(function () { return caches.match('./index.html'); })); return; }
  e.respondWith(caches.open(VERSI).then(function (c) {
    return c.match(e.request).then(function (hit) {
      var jaringan = fetch(e.request).then(function (r) { if (r && r.ok && (u.origin === location.origin || /fonts|cdnjs/.test(u.hostname))) c.put(e.request, r.clone()); return r; }).catch(function () { return hit; });
      return hit || jaringan;
    });
  }));
});
