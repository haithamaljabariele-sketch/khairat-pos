/* The cashier opens without internet. With internet the newest page always comes first; the copy kept here is used only when
   there is no answer. The database (sales, prices) is never kept here. Only the cashier page: the staff app has its own path. */
const CACHE = 'khairat-pos-v1', KEEP = ['./index.html', './manifest.webmanifest', './icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(KEEP.map(u => fetch(new Request(u, {cache: 'reload'})).then(r => r.ok && c.put(u, r)).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url), root = new URL('./', self.registration.scope).pathname;
  if (q.method !== 'GET' || u.origin !== self.location.origin) return;
  const page = u.pathname === root || u.pathname === root + 'index.html', kept = page ? './index.html' : KEEP.find(k => root + k.slice(2) === u.pathname);
  if (!kept) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), old = await c.match(kept);
    const net = fetch(page ? new Request(root, {cache: 'no-cache'}) : q).then(r => { if (r && r.ok) { c.put(kept, r.clone()); return r; } return null; }).catch(() => null);
    if (!old) return (await net) || Response.error();
    e.waitUntil(net);
    return (await Promise.race([net, new Promise(z => setTimeout(() => z(null), 5000))])) || old;
  })());
});
