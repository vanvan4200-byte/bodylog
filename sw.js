const CACHE = 'bodylog-cache-v82';
const FILES = [
  './',
  './index.html',
  './manifest.json',
  './weightfit-import.js',
  './images/exercises/dumbbell-arm-curl.jpg',
  './images/exercises/barbell-squat.jpg',
  './images/exercises/bench-press.jpg',
  './images/exercises/dumbbell-hammer-curl.jpg',
  './images/exercises/wrist-curl.jpg',
  './images/exercises/crunch.jpg',
  './images/exercises/lat-pulldown.jpg',
  './images/exercises/seated-cable-row.jpg',
  './images/exercises/chest-press.jpg',
  './images/exercises/incline-chest-press.jpg',
  './images/exercises/seated-overhead-press.jpg',
  './images/exercises/leg-press.jpg'
  './images/exercises/crossbody-hammer-curl.jpg'
  './images/exercises/barbell-curl.jpg'
  './images/exercises/brazilian-squat.jpg'
  './images/exercises/shoulder-press.jpg'
  './images/exercises/dumbbell-kick-back.jpg'
'./images/exercises/dumbbell-front-raise.jpg'
'./images/exercises/dumbbell-latelale-raise.jpg'
'./images/exercises/bent-over-low.jpg'
'./images/exercises/bent-over-reverse-fly.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(async cache => {
      await Promise.all(
        FILES.map(url =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key.startsWith('bodylog-cache-') && key !== CACHE)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  // 外部API（Open Food Facts や Cloudflare Workers 等）はSWでキャッシュせずそのまま通信
  if (url.origin !== self.location.origin) return;

  // Network First: まず最新をネットワークから取得してキャッシュ更新し、オフライン時はキャッシュを返す
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return Response.error();
      })
  );
});
