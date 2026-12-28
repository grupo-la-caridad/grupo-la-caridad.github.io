// Copia para que la web abra al momento y funcione sin conexión. Los datos se piden siempre a la red primero.
const V = 'caridad-' + '__VERSION__', ARCHIVOS = '__ARCHIVOS__';
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('caridad-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || /\.(ics|png)$/.test(u.pathname)) return;
  const pagina = q.mode === 'navigate', datos = /\/datos\/(liga|actas)\.json$/.test(u.pathname); if (pagina && !/\/(index\.html)?$/.test(u.pathname)) return;
  if (!pagina && !datos) { e.respondWith(caches.match(q, { ignoreSearch: true }).then(r => r || fetch(q))); return; }
  const clave = pagina ? './' : u.pathname.match(/datos\/\w+\.json$/)[0];
  e.respondWith(fetch(q).then(r => { if (r.ok && (datos || !/\/p\//.test(u.pathname))) { const c = r.clone(); caches.open(V).then(k => k.put(clave, c)); } return r; }).catch(async () => (await caches.match(clave)) || Response.error()));
});
