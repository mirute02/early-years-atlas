const CACHE_NAME = 'early-years-atlas-v30';
const ASSETS = [
  './',
  './index.html',
  './ja/',
  './ja/index.html',
  './en/',
  './en/index.html',
  './css/style.css?v=30',
  './js/illustrations.js?v=30',
  './js/songs.js?v=30',
  './js/charts.js?v=30',
  './js/app.js?v=30',
  './data/sources.json',
  './data/i18n/ja.json',
  './data/i18n/en.json',
  './data/song-lyrics.json',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
];

// Pictures are not needed to start the app. They are cached when first shown,
// and fetched a few at a time in the background once a page asks ("warm"),
// so a weak mobile connection cannot fail the install.
const ILLUSTRATIONS = [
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
  './assets/illustrations/ps-60-72-readiness.webp',
  './assets/illustrations/play/play-00-1.webp',
  './assets/illustrations/play/play-00-2.webp',
  './assets/illustrations/play/play-00-3.webp',
  './assets/illustrations/play/play-00-4.webp',
  './assets/illustrations/play/play-02-1.webp',
  './assets/illustrations/play/play-02-2.webp',
  './assets/illustrations/play/play-02-3.webp',
  './assets/illustrations/play/play-02-4.webp',
  './assets/illustrations/play/play-04-1.webp',
  './assets/illustrations/play/play-04-2.webp',
  './assets/illustrations/play/play-04-3.webp',
  './assets/illustrations/play/play-04-4.webp',
  './assets/illustrations/play/play-06-1.webp',
  './assets/illustrations/play/play-06-2.webp',
  './assets/illustrations/play/play-06-3.webp',
  './assets/illustrations/play/play-06-4.webp',
  './assets/illustrations/play/play-08-1.webp',
  './assets/illustrations/play/play-08-2.webp',
  './assets/illustrations/play/play-08-3.webp',
  './assets/illustrations/play/play-08-4.webp',
  './assets/illustrations/play/play-10-1.webp',
  './assets/illustrations/play/play-10-2.webp',
  './assets/illustrations/play/play-10-3.webp',
  './assets/illustrations/play/play-10-4.webp',
  './assets/illustrations/play/play-12-1.webp',
  './assets/illustrations/play/play-12-2.webp',
  './assets/illustrations/play/play-12-3.webp',
  './assets/illustrations/play/play-12-4.webp',
  './assets/illustrations/play/play-14-1.webp',
  './assets/illustrations/play/play-14-2.webp',
  './assets/illustrations/play/play-14-3.webp',
  './assets/illustrations/play/play-14-4.webp',
  './assets/illustrations/play/play-16-1.webp',
  './assets/illustrations/play/play-16-2.webp',
  './assets/illustrations/play/play-16-3.webp',
  './assets/illustrations/play/play-16-4.webp',
  './assets/illustrations/play/play-18-1.webp',
  './assets/illustrations/play/play-18-2.webp',
  './assets/illustrations/play/play-18-3.webp',
  './assets/illustrations/play/play-18-4.webp',
  './assets/illustrations/play/play-20-1.webp',
  './assets/illustrations/play/play-20-2.webp',
  './assets/illustrations/play/play-20-3.webp',
  './assets/illustrations/play/play-20-4.webp',
  './assets/illustrations/play/play-22-1.webp',
  './assets/illustrations/play/play-22-2.webp',
  './assets/illustrations/play/play-22-3.webp',
  './assets/illustrations/play/play-22-4.webp',
  './assets/illustrations/play/play-24-1.webp',
  './assets/illustrations/play/play-24-2.webp',
  './assets/illustrations/play/play-24-3.webp',
  './assets/illustrations/play/play-24-4.webp',
  './assets/illustrations/play/play-24-5.webp',
  './assets/illustrations/play/play-30-1.webp',
  './assets/illustrations/play/play-30-2.webp',
  './assets/illustrations/play/play-30-3.webp',
  './assets/illustrations/play/play-30-4.webp',
  './assets/illustrations/play/play-30-5.webp',
  './assets/illustrations/play/play-36-1.webp',
  './assets/illustrations/play/play-36-2.webp',
  './assets/illustrations/play/play-36-3.webp',
  './assets/illustrations/play/play-36-4.webp',
  './assets/illustrations/play/play-36-5.webp',
  './assets/illustrations/play/play-42-1.webp',
  './assets/illustrations/play/play-42-2.webp',
  './assets/illustrations/play/play-42-3.webp',
  './assets/illustrations/play/play-42-4.webp',
  './assets/illustrations/play/play-42-5.webp',
  './assets/illustrations/play/play-48-1.webp',
  './assets/illustrations/play/play-48-2.webp',
  './assets/illustrations/play/play-48-3.webp',
  './assets/illustrations/play/play-48-4.webp',
  './assets/illustrations/play/play-48-5.webp',
  './assets/illustrations/play/play-54-1.webp',
  './assets/illustrations/play/play-54-2.webp',
  './assets/illustrations/play/play-54-3.webp',
  './assets/illustrations/play/play-54-4.webp',
  './assets/illustrations/play/play-54-5.webp',
  './assets/illustrations/play/play-60-1.webp',
  './assets/illustrations/play/play-60-2.webp',
  './assets/illustrations/play/play-60-3.webp',
  './assets/illustrations/play/play-60-4.webp',
  './assets/illustrations/play/play-60-5.webp',
  './assets/illustrations/play/play-66-1.webp',
  './assets/illustrations/play/play-66-2.webp',
  './assets/illustrations/play/play-66-3.webp',
  './assets/illustrations/play/play-66-4.webp',
  './assets/illustrations/play/play-66-5.webp',
  './assets/illustrations/make/h-cross.webp',
  './assets/illustrations/make/h-fix.webp',
  './assets/illustrations/make/h-hoop.webp',
  './assets/illustrations/make/h-rod.webp',
  './assets/illustrations/make/h-tier.webp',
  './assets/illustrations/make/m-bw.webp',
  './assets/illustrations/make/m-dancers.webp',
  './assets/illustrations/make/m-gobbi.webp',
  './assets/illustrations/make/m-octa.webp',
  './assets/illustrations/make/m-origami.webp',
  './assets/illustrations/make/m-spiral.webp',
  './assets/illustrations/make/o-balloon.webp',
  './assets/illustrations/make/o-crane-1.webp',
  './assets/illustrations/make/o-crane-2.webp',
  './assets/illustrations/make/o-crane-3.webp',
  './assets/illustrations/make/o-crane-4.webp',
  './assets/illustrations/make/o-crane-5.webp',
  './assets/illustrations/make/o-crane-6.webp',
  './assets/illustrations/make/o-crane-7.webp',
  './assets/illustrations/make/o-crane.webp',
  './assets/illustrations/make/o-octa-1.webp',
  './assets/illustrations/make/o-octa-2.webp',
  './assets/illustrations/make/o-octa-3.webp',
  './assets/illustrations/make/o-octa.webp',
  './assets/illustrations/make/o-pinwheel-1.webp',
  './assets/illustrations/make/o-pinwheel-2.webp',
  './assets/illustrations/make/o-pinwheel-3.webp',
  './assets/illustrations/make/o-pinwheel-4.webp',
  './assets/illustrations/make/o-pinwheel-5.webp',
  './assets/illustrations/make/o-pinwheel-6.webp',
  './assets/illustrations/make/o-pinwheel-7.webp',
  './assets/illustrations/make/o-pinwheel.webp'
];
const WARM_BATCH = 4;

// Every core asset must be cached or the install fails: the browser then keeps
// the previous worker and retries on a later visit.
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

// Fills the cache with the pictures not seen yet. Failures are skipped: the
// fetch handler caches a picture anyway the next time it is shown.
async function warmIllustrations() {
  const cache = await caches.open(CACHE_NAME);
  for (let i = 0; i < ILLUSTRATIONS.length; i += WARM_BATCH) {
    await Promise.all(ILLUSTRATIONS.slice(i, i + WARM_BATCH).map(async (url) => {
      try {
        if (await cache.match(url)) return;
        const res = await fetch(url);
        if (res && res.ok) await cache.put(url, res);
      } catch (e) { /* offline or flaky: try again on a later visit */ }
    }));
  }
}

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'warm') event.waitUntil(warmIllustrations());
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

  // Song audio files are cached only when played (not precached at install).
  // Byte-range requests (used by Safari/iOS <audio>) bypass the SW so partial
  // 206 responses work natively without Cache API errors.
  if (url.pathname.includes('/assets/audio/')) {
    if (req.headers.has('range')) return;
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
