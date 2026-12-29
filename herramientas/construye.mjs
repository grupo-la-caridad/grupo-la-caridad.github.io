// Prepara la web completa en dist/: copia web/, junta los datos, hace los calendarios y pone la dirección pública.
// Uso: node herramientas/construye.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { RAIZ, ruta, datos, direccion, leeJson } from './comun.mjs';
import { prevision } from './prevision.mjs';
import { ics } from '../web/js/ics.js';
import * as L from '../web/js/liga.js';

export function oficiales(dir = ruta('web', 'escudos')) { // equipos con su escudo de verdad: hacen falta los dos tamaños
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /^[a-z]{3}\.webp$/.test(f) && fs.existsSync(path.join(dir, 'm', f))).map(f => f.slice(0, 3)).sort() : [];
}
export function liga() { const d = datos(); return { ...d, prevision: prevision(d), oficiales: oficiales(), conActa: Object.keys(leeJson('actas.json', { partidos: {} }).partidos) }; }

// porConfirmar: los partidos que aún no tienen hora. Es para el widget del móvil, que lee liga.json
export function construye(dist = ruta('dist')) {
  const web = direccion(), d = liga(); L.pon(d); d.porConfirmar = L.S.partidos.filter(L.provisional).map(p => p.id); fs.rmSync(dist, { recursive: true, force: true }); fs.cpSync(ruta('web'), dist, { recursive: true });
  fs.mkdirSync(path.join(dist, 'datos'), { recursive: true }); fs.writeFileSync(path.join(dist, 'datos', 'liga.json'), JSON.stringify(d));
  fs.writeFileSync(path.join(dist, 'datos', 'actas.json'), JSON.stringify(leeJson('actas.json', { partidos: {} })));

  // Calendarios: uno por equipo
  const { S, N, IDS } = L, sello = d.hecho.actualizado.replace(/[-:]|\.\d+/g, ''); fs.mkdirSync(path.join(dist, 'calendario'), { recursive: true });
  for (const i of IDS) fs.writeFileSync(path.join(dist, 'calendario', `${i}.ics`), ics(`${L.nom(i)} 2026/27`, N.orden(L.suyos(i)).map(p => ({ ...p, provisional: L.provisional(p) })), { nom: L.nom, campo: L.campo, sello, web }));

  for (const f of ['index.html', '404.html']) { const r = path.join(dist, f); if (fs.existsSync(r)) fs.writeFileSync(r, fs.readFileSync(r, 'utf8').replaceAll('__WEB__', web)); }
  // Copia para usarla sin conexión: los archivos con su huella y una versión que cambia cuando cambia alguno
  const sw = path.join(dist, 'sw.js');
  if (fs.existsSync(sw)) {
    const l = [], anda = x => { for (const e of fs.readdirSync(path.join(dist, x), { withFileTypes: true })) { const r = path.posix.join(x, e.name); if (e.isDirectory()) anda(r); else if (/\.(js|css|woff2|svg|webp|json|webmanifest)$/.test(r) && r !== 'sw.js' && !r.startsWith('datos/')) l.push(r); } }; anda('');
    const huella = x => createHash('sha256').update(x).digest('hex').slice(0, 12), todos = Object.fromEntries(['./', ...l].map(f => [f, huella(fs.readFileSync(path.join(dist, f === './' ? 'index.html' : f)))]));
    const t = fs.readFileSync(sw, 'utf8'); fs.writeFileSync(sw, t.replace("'__VERSION__'", JSON.stringify(huella(t + JSON.stringify(todos)))).replace("'__ARCHIVOS__'", JSON.stringify(todos)));
  }
  fs.writeFileSync(path.join(dist, '.nojekyll'), ''); return { web, dist, partidos: S.partidos.filter(N.jugado).length };
}
if (process.argv[1]?.endsWith('construye.mjs')) { const r = construye(); console.log(`Web preparada en ${path.relative(RAIZ, r.dist)}/ para ${r.web} (${r.partidos} partidos jugados).`); }
