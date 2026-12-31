/* Study Jatra v2 — Service Worker
   Network-first; শেষ সফল উত্তর cache-এ রাখে, অফলাইনে সেখান থেকে দেখায়।
   পরিবর্তন: নিচের CACHE_NAME বদলালে পুরোনো cache মুছে যাবে। */
const CACHE_NAME = 'sj-v2-cache-1';
const SHELL = ['./', './index.html', './assets/css/style.css', './assets/js/app.js', './data/content.json', './icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((c) => c.addAll(SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // অন্য Domain (Font, CDN) এ হস্তক্ষেপ করব না
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
