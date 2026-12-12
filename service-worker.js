// Service worker per uso offline + aggiornamenti automatici.
// Strategia: NETWORK-FIRST (online = sempre l'ultima versione),
// con fallback alla cache quando si è offline.
const CACHE = 'zauberzahlen-v22';
const ASSETS = [
  './',
  './index.html',
  './stella.html',
  './blaetter.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/i18n.js',
  './js/storage.js',
  './js/voice-manifest.js',
  './js/audio.js',
  './js/ui.js',
  './js/games/subitizing.js',
  './js/games/fives.js',
  './js/games/bonds.js',
  './js/games/addition.js',
  './js/games/subtraction.js',
  './js/games/tens.js',
  './js/games/hundred.js',
  './js/games/neighbours.js',
  './js/games/numberline.js',
  './js/games/patterns.js',
  './js/games/wall.js',
  './js/games/triangle.js',
  './js/games/plus100.js',
  './js/games/minus100.js',
  './js/games/complete.js',
  './js/games/always100.js',
  './js/games/double.js',
  './js/games/francs.js',
  './js/games/times.js',
  './js/games/compare.js',
  './js/games/diktat.js',
  './js/games/words.js',
  './js/games/diktatfull.js',
  './js/games/maps.js',
  './js/games/grammar.js',
  './js/games/herbst.js',
  './js/games/wege.js',
  './js/games/wald.js',
  './js/games/winter.js',
  './js/games/spell11.js',
  './js/games/lesen.js',
  './js/games/nomen.js',
  './js/sync.js',
  './js/cloud.js',
  './js/parent.js',
  './js/report.js',
  './js/app.js',
  './assets/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-first: prova la rete (così online si ha sempre l'ultima versione),
// aggiorna la cache, e se la rete manca usa la copia salvata.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return res;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => cached || caches.match('./index.html'))
      )
  );
});
