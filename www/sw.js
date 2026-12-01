/* ================================================================
   sw.js — Service Worker BONE KOPI POS
   Strategi:
   - index.html / cetak.js / sw.js  -> NETWORK FIRST (selalu cek versi baru)
   - gambar & ikon                  -> CACHE FIRST  (cepat, offline)
   - offline                        -> pakai cache terakhir
   Naikkan CACHE_VERSION setiap rilis agar pembaruan tersebar.
   ================================================================ */
const CACHE_VERSION = 'bonekopi-v25';
const ASSETS = [
  './', './index.html', './manifest.json', './cetak.js',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './icon.ico',
  './img/kopi-tubruk.png', './img/vietnam-drip.png', './img/v60.png',
  './img/es-kopi-susu.png', './img/teh.png', './img/air-mineral.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_VERSION)
      .then(c => c.addAll(ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* pesan dari halaman: paksa aktivasi versi baru */
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

const NETWORK_FIRST = ['index.html', 'cetak.js', 'sw.js', 'manifest.json', '/'];

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isPage = e.request.mode === 'navigate' || NETWORK_FIRST.some(f => url.pathname.endsWith(f));

  if (isPage) {
    // NETWORK FIRST — pembaruan langsung terpakai, offline tetap jalan
    e.respondWith(
      fetch(e.request)
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then(c => c.put(e.request, copy));
          return res;
        })
        .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  // CACHE FIRST untuk gambar/ikon
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE_VERSION).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
