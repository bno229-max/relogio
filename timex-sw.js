/* TimeX service worker — app-shell cache (offline first) */
const CACHE = 'timex-v4';
const ASSETS = [
  'index.html',
  'timex.webmanifest',
  'icons/timex-icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // fonts etc. vão direto à rede

  const isDoc = req.mode === 'navigate' || req.destination === 'document';

  // HTML/navegação: network-first (evita servir versão velha); demais: cache-first.
  e.respondWith((async () => {
    const cached = await caches.match(req);
    if (cached && !isDoc) {
      // atualiza em segundo plano
      fetch(req).then(res => {
        if (res && res.status === 200) caches.open(CACHE).then(c => c.put(req, res.clone()));
      }).catch(() => {});
      return cached;
    }
    try {
      const res = await fetch(req);
      if (res && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      }
      return res;
    } catch (err) {
      // offline: usa cache; nunca retorna undefined
      return cached || new Response('Offline', { status: 503, statusText: 'Offline' });
    }
  })());
});

/* Clique em notificação de alarme foca/abre o app */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) { if ('focus' in c) return c.focus(); }
      if (self.clients.openWindow) return self.clients.openWindow('index.html');
    })
  );
});
