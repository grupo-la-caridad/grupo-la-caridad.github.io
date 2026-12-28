// Un servidor mínimo para ver dist/ en el propio ordenador. Uso: node herramientas/sirve.mjs [puerto]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { ruta } from './comun.mjs';

const TIPO = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ics': 'text/calendar; charset=utf-8', '.webmanifest': 'application/manifest+json' };
export const sirve = (puerto = 0, dir = ruta('dist')) => new Promise(ok => {
  const s = http.createServer((q, r) => {
    let f = path.join(dir, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname))); if (!f.startsWith(dir)) { r.writeHead(403).end(); return; }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { r.writeHead(404).end('No está'); return; }
    r.writeHead(200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r);
  });
  s.listen(puerto, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/`, cierra: () => s.close() }));
});
if (process.argv[1]?.endsWith('sirve.mjs')) console.log('Web en', (await sirve(+(process.argv[2] || 8080))).url);
