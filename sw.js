// Primer la xarxa (sempre l'última versió); si no n'hi ha, l'última còpia desada.
const COPIA = 'repte2027-v3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(c => Promise.all(c.filter(x => x.startsWith('repte2027') && x !== COPIA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(COPIA).then(x => x.put(e.request, c))); }
    return r;
  }).catch(() => caches.open(COPIA).then(x => x.match(e.request, { ignoreSearch: true })).then(r => r || Response.error())));
});
// Avís diari. Sempre s'ha de mostrar alguna cosa: si no, l'iPhone retira el permís.
self.addEventListener('push', e => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch (x) { /* text fix */ }
  e.waitUntil(self.registration.showNotification(m.titol || 'És hora de marcar el dia', {
    body: m.text || "Entra i marca els objectius d'avui.", icon: 'icona-192.png?v=2', badge: 'icona-192.png?v=2', tag: 'repte-diari', lang: 'ca',
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(f => (f[0] ? f[0].focus() : self.clients.openWindow('./'))));
});
