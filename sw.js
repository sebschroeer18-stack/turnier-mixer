const PREFIX = 'turnier-mixer-', CACHE = PREFIX + 'v2';
const STATIC = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(STATIC)));
  self.skipWaiting();
});

// Nur eigene alte Caches löschen: andere Apps unter derselben github.io-Adresse teilen sich den Speicher
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Netz zuerst (Updates kommen sofort an); ohne Netz oder nach 3 s schlechtem Empfang aus dem Cache
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const cached = () => caches.open(CACHE).then(c => c.match(e.request, {ignoreSearch: true}).then(r => r || (e.request.mode === 'navigate' ? c.match('./index.html') : undefined)));
  const net = fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  });
  const slow = new Promise(ok => setTimeout(ok, 3000)).then(cached).then(r => r || net);
  e.respondWith(Promise.race([net, slow]).catch(() => cached().then(r => r || Response.error())));
});
