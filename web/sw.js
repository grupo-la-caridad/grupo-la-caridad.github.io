// Copia para que la web abra al momento y funcione sin conexión. Los datos se piden siempre a la red primero.
// Al salir una versión nueva solo se bajan los archivos que han cambiado, que se saben por su huella; los demás salen de la copia que ya
// había. Así llega en un momento, también con mala cobertura. Si algo no llega bien, sigue la versión de antes y se prueba otra vez al abrir.
const V = 'caridad-' + '__VERSION__', ARCHIVOS = '__ARCHIVOS__', HUELLAS = 'huellas', OTROS = '__OTROS__'; // OTROS: los escudos de las demás categorías, que se guardan según se ven
const DATOS = /datos\/(?:[a-z]\w*\/)?(?:liga|actas|resumen)\.json$/;
const huella = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer()))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 12);
async function prepara() {
  let antes = null, tenia = {}; for (const k of (await caches.keys()).filter(k => k.startsWith('caridad-') && k !== V)) { antes = await caches.open(k); tenia = await (await antes.match(HUELLAS))?.json() ?? {}; }
  const nueva = await caches.open(V);
  await Promise.all(Object.entries(ARCHIVOS).map(async ([u, h]) => {
    let r = tenia[u] === h && u !== './' && await antes.match(u);
    if (!r) { r = await fetch(`${u}?${h}`, { cache: 'reload' }); if (!r.ok || await huella(r) !== h) throw new Error(`No ha llegado bien ${u}`); }
    await nueva.put(u, r);
  }));
  const copia = async u => { const r = await antes?.match(u); if (r) await nueva.put(u, r); };
  for (const k of await antes?.keys() ?? []) { const u = DATOS.exec(k.url)?.[0]; if (u) await copia(u); } // para que siga abriendo sin conexión
  for (const u in OTROS) if (tenia[u] === OTROS[u]) await copia(u);
  await nueva.put(HUELLAS, new Response(JSON.stringify({ ...ARCHIVOS, ...OTROS }))); await self.skipWaiting();
}
self.addEventListener('install', e => e.waitUntil(prepara().catch(async x => { await caches.delete(V); throw x; })));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('caridad-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || /\.(ics|png)$/.test(u.pathname)) return;
  const pagina = q.mode === 'navigate', datos = DATOS.exec(u.pathname)?.[0], otro = /escudos\/(?:m\/)?\w+\.webp$/.exec(u.pathname)?.[0]; if (pagina && !/\/(index\.html)?$/.test(u.pathname)) return;
  if (!pagina && !datos) {
    e.respondWith(caches.match(q, { ignoreSearch: true }).then(r => r || fetch(q).then(n => { if (n.ok && OTROS[otro]) { const c = n.clone(); caches.open(V).then(k => k.put(otro, c)); } return n; }))); return;
  }
  const clave = pagina ? './' : datos;
  e.respondWith(fetch(q).then(r => { if (r.ok && (datos || !/\/p\//.test(u.pathname))) { const c = r.clone(); caches.open(V).then(k => k.put(clave, c)); } return r; }).catch(async () => (await caches.match(clave)) || Response.error()));
});
