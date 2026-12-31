const CACHE_NAME = 'early-years-atlas-v5';
const ASSETS = [
  './',
  './index.html',
  './ja/',
  './ja/index.html',
  './en/',
  './en/index.html',
  './css/style.css?v=5',
  './js/illustrations.js?v=5',
  './js/charts.js?v=5',
  './js/app.js?v=5',
  './data/sources.json',
  './data/i18n/ja.json',
  './data/i18n/en.json',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.all(ASSETS.map((url) =>
        fetch(url, { cache: 'no-cache' }).then((res) => {
          if (res && res.ok) return cache.put(url, res);
        }).catch(() => {})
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
