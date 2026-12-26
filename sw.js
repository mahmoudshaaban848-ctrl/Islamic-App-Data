const CACHE = 'app-shell-v2';
 const HADITH_CACHE = 'hadith-json-ahmedbaset-v1.2.0';
 const HADITH_PATH = '/AhmedBaset/hadith-json/v1.2.0/db/by_book/the_9_books/';
const FILES = [
  './', './index.html', './times.html', './library.html',
  './settings.html', './privacy.html', './style.css',
  './data.js', './script.js', './remote-books.js', './manifest.json'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k.startsWith('app-shell-') && k !== CACHE)
            .map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const hadithData = url.hostname === 'raw.githubusercontent.com' &&
    url.pathname.startsWith(HADITH_PATH);
  const fontAsset = (url.hostname === 'fonts.googleapis.com' && url.pathname === '/css2') ||
    url.hostname === 'fonts.gstatic.com';

  if (url.origin !== location.origin) {
    if (!hadithData && !fontAsset) return;
    e.respondWith(
      caches.open(HADITH_CACHE).then(async cache => {
        const saved = await cache.match(req);
        if (saved) return saved;
        const response = await fetch(req);
        if (response.ok) await cache.put(req, response.clone());
        return response;
      }).catch(async () => {
        const saved = await caches.match(req);
        return saved || new Response('', { status: 503, statusText: 'Offline and not cached' });
      })
    );
    return;
  }

  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});