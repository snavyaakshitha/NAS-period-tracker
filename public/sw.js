/* Monthlies offline cache. The build id is filled in at deploy time, so each release starts a fresh cache. */
const BUILD = '__BUILD_ID__';
const CACHE = 'monthlies-' + BUILD;
const SCOPE = self.registration.scope; // e.g. https://example.github.io/app/

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const res = await fetch(SCOPE, { cache: 'no-cache' });
    const html = await res.clone().text();
    await cache.put(SCOPE, res);
    // Pre-cache everything the page itself loads (the app bundle, icons, manifest).
    const urls = new Set();
    for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      const u = new URL(m[1], SCOPE);
      if (u.origin === self.location.origin) urls.add(u.href);
    }
    await Promise.all([...urls].map((u) => cache.add(u).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('monthlies-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // sign-in and backup always go straight to the network

  if (req.mode === 'navigate') {
    // Fresh page when online (with a short wait), the saved copy when offline or slow.
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(SCOPE);
      const network = fetch(req).then((res) => { if (res.ok) cache.put(SCOPE, res.clone()); return res; });
      if (!cached) return network;
      const timeout = new Promise((resolve) => setTimeout(() => resolve(cached), 2500));
      return Promise.race([network.catch(() => cached), timeout]);
    })());
    return;
  }

  // Bundles and images have unique names per release, so a saved copy is always right.
  event.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && res.type === 'basic') (await caches.open(CACHE)).put(req, res.clone());
    return res;
  })());
});
