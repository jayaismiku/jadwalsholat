/* Menyimpan salinan supaya layar tetap jalan saat internet mati */
var N = 'jadwal-masjid-3';
self.addEventListener('install', function (e) { e.waitUntil(caches.open(N).then(function (c) { return c.addAll(['./', 'config.json', 'src/css/font.css', 'src/css/style.css', 'src/js/script.js', 'src/background/sholat-berjamaah.jpg']); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  var kunci = u.origin + u.pathname;
  e.respondWith(fetch(e.request).then(function (r) { if (r.status === 200) { var s = r.clone(); e.waitUntil(caches.open(N).then(function (c) { return c.put(kunci, s); })); } return r; })
    .catch(function () { return caches.match(kunci).then(function (r) { return r || Response.error(); }); }));
});
