/* ================================================================
   sw.js — POS WARUNG • tahan offline & koneksi lemot
   ----------------------------------------------------------------
   Prinsip:
   1. INDONESIA LEMOT / PUTUS-NYAMBUNG
      -> Semua aset inti disimpan lebih dulu saat install (precache),
         dan saat online di-refresh sendiri di latar belakang.
   2. ATURAN WAKTU (timeout) agar tidak pernah "menggantung"
      - halaman  : network 2,5 dtk -> kalau lewat, langsung pakai cache
      - aset lain: cache dulu (instan), refresh di belakang
   3. OFFLINE TOTAL: aplikasi tetap terbuka & bisa transaksi
   4. Navigasi selalu dilayani index.html versi cache.
   5. Naikkan CACHE_VERSION setiap rilis.
   ================================================================ */
const CACHE_VERSION = 'bonekopi-v36';
const CACHE_PREFIX  = 'bonekopi-';

/* --- aset inti: cukup kecil (~1,5 MB), dijamin tersedia offline --- */
const CORE = [
  './', './index.html', './manifest.json', './cetak.js',
  './icon-48.png', './icon-72.png', './icon-96.png', './icon-128.png',
  './icon-144.png', './icon-152.png', './icon-192.png', './icon-256.png',
  './icon-384.png', './icon-512.png',
  './icon-maskable-192.png', './icon-maskable-512.png',
  './apple-touch-icon.png', './icon.ico',
  './img/kopi-tubruk.png', './img/vietnam-drip.png', './img/v60.png',
  './img/es-kopi-susu.png', './img/teh.png', './img/air-mineral.png'
];

/* batas waktu jaringan (ms) — lewat dari ini dianggap offline */
const NET_TIMEOUT = 2500;

/* ---------- helper ---------- */
function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then(v => { clearTimeout(t); resolve(v); },
                 e => { clearTimeout(t); reject(e); });
  });
}

async function precache() {
  const c = await caches.open(CACHE_VERSION);
  // satu per satu agar 1 file gagal tidak membatalkan semuanya
  await Promise.all(CORE.map(async url => {
    try {
      const res = await fetch(new Request(url, { cache: 'reload' }));
      if (res && (res.ok || res.type === 'opaque')) await c.put(url, res);
    } catch (e) { /* offline saat install → dilewati, dilengkapi saat online */ }
  }));
}

/* ---------- install ---------- */
self.addEventListener('install', e => {
  e.waitUntil(precache().then(() => self.skipWaiting()));
});

/* ---------- activate ---------- */
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_VERSION && k.startsWith(CACHE_PREFIX))
                             .map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

/* ---------- pesan dari halaman ---------- */
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type === 'SKIP_WAITING') self.skipWaiting();
  /* halaman minta status: dipakai untuk indikator "siap offline" */
  if (d.type === 'PING') {
    caches.open(CACHE_VERSION).then(async c => {
      const n = (await c.keys()).length;
      e.source && e.source.postMessage({ type: 'STATUS', cached: n, version: CACHE_VERSION });
    });
  }
});

/* ---------- strategi ---------- */

/* Halaman: jaringan dulu TAPI maksimal 2,5 dtk, lalu cache (instan) */
async function pageStrategy(req) {
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match(req, { ignoreSearch: true }) || await cache.match('./index.html');
  try {
    const res = await withTimeout(fetch(req), NET_TIMEOUT);
    if (res && res.ok) {
      cache.put(req, res.clone()).catch(() => {});
      return res;
    }
    throw new Error('bad response');
  } catch (err) {
    if (cached) return cached;
    return new Response(
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<body style="font-family:system-ui;padding:32px;text-align:center;background:#0B2F6B;color:#fff">' +
      '<h2>Aplikasi belum tersimpan di perangkat ini</h2>' +
      '<p style="opacity:.8">Sambungkan internet sekali lagi, lalu buka aplikasinya. ' +
      'Setelah itu bisa dipakai tanpa internet.</p></body>',
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

/* Aset: cache dulu (instan) → kalau tak ada, ambil jaringan → simpan */
async function assetStrategy(req) {
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match(req, { ignoreSearch: true });
  if (cached) {
    // segarkan di latar belakang bila sedang online (tidak menahan tampilan)
    fetch(req).then(res => { if (res && res.ok) cache.put(req, res.clone()); }).catch(() => {});
    return cached;
  }
  try {
    const res = await withTimeout(fetch(req), NET_TIMEOUT + 1500);
    if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
    return res;
  } catch (e) {
    const fallback = await cache.match('./index.html');
    if (fallback) return fallback;
    return new Response('', { status: 504, statusText: 'Offline' });
  }
}

/* ---------- fetch ---------- */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;   // biarkan pihak ketiga

  /* ?ping= → JANGAN pakai cache: ini untuk mengukur kecepatan jaringan asli */
  if (url.searchParams.has('ping')) return;   // biarkan langsung ke jaringan

  if (req.mode === 'navigate') {
    e.respondWith(pageStrategy(req));
    return;
  }
  e.respondWith(assetStrategy(req));
});
