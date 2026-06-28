// Service worker - cachea el shell de la app para que abra sin conexión.
// El precio del oro NO se cachea aquí (siempre intenta ir a red para datos frescos).

const CACHE = 'laura-joyeria-v5';
const SHELL = [
  './',
  './index.html',
  './manifest.json',
  './logo.svg',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Nunca cachear las APIs de precios/cambio: siempre red.
  if (url.hostname.includes('gold-api.com') ||
      url.hostname.includes('er-api.com') ||
      url.hostname.includes('exchangerate-api.com')) {
    return;
  }

  if (SHELL.some((p) => url.pathname.endsWith(p.replace('./', '/')))) {
    e.respondWith(
      caches.match(e.request).then((r) => r || fetch(e.request))
    );
    return;
  }

  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  );
});
