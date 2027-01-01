const CACHE_NAME = 'early-years-atlas-v19';
const ASSETS = [
  './',
  './index.html',
  './ja/',
  './ja/index.html',
  './en/',
  './en/index.html',
  './css/style.css?v=19',
  './js/illustrations.js?v=19',
  './js/charts.js?v=19',
  './js/app.js?v=19',
  './data/sources.json',
  './data/i18n/ja.json',
  './data/i18n/en.json',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/illustrations/sci-0-3-ssc.webp',
  './assets/illustrations/sci-1-6-tummy.webp',
  './assets/illustrations/sci-2-6-stillface.webp',
  './assets/illustrations/sci-6-12-speech.webp',
  './assets/illustrations/sci-6-18-attachment.webp',
  './assets/illustrations/sci-9-18-joint.webp',
  './assets/illustrations/sci-18-36-dialogic.webp',
  './assets/illustrations/sci-36-72-ef.webp',
  './assets/illustrations/mon-0-5-visual.webp',
  './assets/illustrations/mon-5-12-grasp.webp',
  './assets/illustrations/mon-12-30-order.webp',
  './assets/illustrations/mon-18-36-small.webp',
  './assets/illustrations/mon-36-72-sensory.webp',
  './assets/illustrations/bt-0-4-quiet.webp',
  './assets/illustrations/bt-4-9-focus.webp',
  './assets/illustrations/bt-9-18-label.webp',
  './assets/illustrations/bt-18-36-expand.webp',
  './assets/illustrations/bt-36-72-narrative.webp',
  './assets/illustrations/pik-0-4-care.webp',
  './assets/illustrations/pik-4-15-freemove.webp',
  './assets/illustrations/pik-12-36-uninterrupted.webp',
  './assets/illustrations/pik-36-72-autonomy.webp',
  './assets/illustrations/ps-0-12-rhythm.webp',
  './assets/illustrations/ps-12-36-openplay.webp',
  './assets/illustrations/ps-36-72-pretend.webp',
  './assets/illustrations/sci-0-12-safesleep.webp',
  './assets/illustrations/sci-5-12-solids.webp',
  './assets/illustrations/sci-18-48-emotion.webp',
  './assets/illustrations/sci-12-60-daily.webp',
  './assets/illustrations/mon-12-36-effort.webp',
  './assets/illustrations/mon-36-72-grace.webp',
  './assets/illustrations/mon-36-66-writing.webp',
  './assets/illustrations/mon-48-72-math.webp',
  './assets/illustrations/bt-12-36-comment.webp',
  './assets/illustrations/pik-3-12-objects.webp',
  './assets/illustrations/pik-12-48-limits.webp',
  './assets/illustrations/ps-0-36-walkspeak.webp',
  './assets/illustrations/ps-12-72-outdoor.webp',
  './assets/illustrations/ps-18-72-helping.webp',
  './assets/illustrations/ps-36-72-story.webp',
  './assets/illustrations/ps-36-72-arts.webp',
  './assets/illustrations/ps-60-72-readiness.webp'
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
