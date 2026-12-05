// Запасная копия страницы в телефоне. Сначала спрашиваем свежую у сайта;
// если сайт не ответил за 2,5 секунды или связи нет — отдаём сохранённую.
const CACHE = 'shell-v1';
const SHELL = [
  './', 'styles.css', 'app.js', 'manifest.webmanifest',
  'vendor/leaflet.js', 'vendor/leaflet.css',
  'fonts/onest-cyrillic.woff2', 'fonts/onest-cyrillic-ext.woff2', 'fonts/onest-latin.woff2',
  'icon-192.png', 'icon-180.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function fresh(req) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(req, { ignoreSearch: true });
  const net = fetch(req, { cache: 'no-cache' }).then((res) => {
    if (res.ok) cache.put(req, res.clone());
    return res;
  });
  if (!saved) return net;
  net.catch(() => {});
  const slow = new Promise((done) => { setTimeout(done, 2500, null); });
  try {
    return (await Promise.race([net, slow])) || saved;
  } catch (err) {
    return saved;
  }
}

// библиотека общего хранилища лежит по адресу с номером версии и не меняется — берём сохранённую
async function kept(req) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(req);
  if (saved) return saved;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) e.respondWith(fresh(req));
  else if (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) e.respondWith(kept(req));
  // карта и общее хранилище идут напрямую
});
