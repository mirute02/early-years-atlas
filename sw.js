const CACHE_NAME = 'early-years-atlas-v8';
const ASSETS = [
  './',
  './index.html',
  './ja/',
  './ja/index.html',
  './en/',
  './en/index.html',
  './css/style.css?v=8',
  './js/illustrations.js?v=8',
  './js/charts.js?v=8',
  './js/app.js?v=8',
  './data/sources.json',
  './data/i18n/ja.json',
  './data/i18n/en.json',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/illustrations/ill_skin_to_skin.webp',
  './assets/illustrations/ill_tummy_time.webp',
  './assets/illustrations/ill_serve_return.webp',
  './assets/illustrations/ill_montessori_mobile.webp',
  './assets/illustrations/ill_free_movement.webp',
  './assets/illustrations/ill_joint_attention.webp',
  './assets/illustrations/ill_hand_grasp.webp',
  './assets/illustrations/ill_practical_life.webp',
  './assets/illustrations/ill_dialogic_reading.webp',
  './assets/illustrations/ill_tiny_objects.webp',
  './assets/illustrations/ill_open_play.webp',
  './assets/illustrations/ill_executive_chat.webp'
];

// Every asset must be cached or the install fails: the browser then keeps the
// previous worker and retries on a later visit, instead of activating a worker
// whose offline cache has holes (e.g. cards with no illustration).
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(ASSETS.map((url) =>
        fetch(url, { cache: 'no-cache' }).then((res) => {
          if (!res || !res.ok) throw new Error(`Precache failed: ${url}`);
          return cache.put(url, res);
        })
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Illustrations are immutable per file name: serve them cache-first so
  // re-rendering the cards never waits on the network. Replacing an image
  // under the same file name therefore needs a CACHE_NAME bump.
  if (url.pathname.includes('/assets/illustrations/')) {
    event.respondWith(
      caches.match(req).then((cached) => cached || fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      }))
    );
    return;
  }

  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
