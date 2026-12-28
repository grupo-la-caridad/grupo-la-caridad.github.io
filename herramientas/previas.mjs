// Hace las vistas previas que enseña WhatsApp al pegar el enlace de un partido: una foto y una página mínima que lleva a su ficha.
// Se hacen para la última jornada y para lo que queda hasta la próxima. Si no hay Chrome, la web funciona igual, con la imagen general.
// Uso: node herramientas/previas.mjs [--fijas]   (--fijas rehace los iconos y la imagen general, que se guardan en web/img)
import fs from 'node:fs';
import path from 'node:path';
import { ruta, direccion, datos } from './comun.mjs';
import { sirve } from './sirve.mjs';
import { abre } from './chrome.mjs';
import * as L from '../web/js/liga.js';

const dist = ruta('dist'), web = direccion(), aux = path.join(dist, 'previa.html'), esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
fs.copyFileSync(ruta('herramientas', 'previa.html'), aux); const s = await sirve(0, dist);
try {
  if (process.argv.includes('--fijas')) {
    let c = await abre(1200, 630); await c.foto(`${s.url}previa.html`, ruta('web', 'img', 'previa.png')); await c.cierra();
    c = await abre(192, 192); await c.foto(`${s.url}previa.html?icono=192`, ruta('web', 'img', 'icono-192.png')); await c.cierra();
    // El de la pantalla de inicio: el escudo y el nombre. En el «-m», más pequeño, para los móviles que recortan en círculo
    for (const [lado, f, parte] of [[180, 'app-180', 1], [192, 'app-192', 1], [512, 'app-512', 1], [512, 'app-512-m', 0.76]]) { c = await abre(lado, lado); await c.foto(`${s.url}previa.html?app=${lado}&parte=${parte}`, ruta('web', 'img', `${f}.png`)); await c.cierra(); }
    console.log('Iconos e imagen general rehechos en web/img.');
  } else {
    const c = await abre(1200, 630); if (!c) { console.log('::warning::No hay Chrome: se quedan sin vista previa propia los partidos.'); process.exitCode = 0; } else {
      const j = path.join(dist, 'datos', 'liga.json'), d = JSON.parse(fs.readFileSync(j, 'utf8')); L.pon(d); const { S, N } = L, l = S.partidos.filter(p => p.j === S.ult || p.j === S.jSig || (!N.jugado(p) && p.j <= S.jSig)), hechas = [];
      for (const p of l) {
        const t = N.jugado(p) ? `${L.nom(p.a)} ${p.x}–${p.y} ${L.nom(p.b)}` : `${L.nom(p.a)} – ${L.nom(p.b)}`, q = N.jugado(p) ? null : L.pron(p), txt = q ? `${L.fLarga(p.f)}${L.provisional(p) ? '' : ` a las ${p.h}`}. Gana ${L.nom(p.a)} ${L.pc(q.p1)}, empate ${L.pc(q.px)}, gana ${L.nom(p.b)} ${L.pc(q.p2)}.` : `Jornada ${p.j}, ${L.fLarga(p.f)}.`, T = txt[0].toUpperCase() + txt.slice(1);
        await c.foto(`${s.url}previa.html?id=${p.id}`, path.join(dist, 'img', 'p', `${p.id}.png`)); fs.mkdirSync(path.join(dist, 'p', p.id), { recursive: true });
        // El sello en la imagen hace que WhatsApp no enseñe la de antes cuando cambia el resultado
        const v = N.jugado(p) ? `${p.x}-${p.y}` : `${p.f}-${p.h.replace(':', '')}-${Math.round(q.p1 * 100)}`;
        fs.writeFileSync(path.join(dist, 'p', p.id, 'index.html'), `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(t)}</title><meta name="description" content="${esc(T)}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(T)}"><meta property="og:image" content="${web}img/p/${p.id}.png?${v}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:url" content="${web}p/${p.id}/"><meta name="twitter:card" content="summary_large_image"><meta http-equiv="refresh" content="0;url=../../#partido-${p.id}"><link rel="canonical" href="${web}#partido-${p.id}"></head><body><p><a href="../../#partido-${p.id}">${esc(t)}</a></p><script>location.replace('../../#partido-${p.id}')</script></body></html>`);
        hechas.push(p.id);
      }
      await c.cierra(); d.previas = hechas; fs.writeFileSync(j, JSON.stringify(d)); console.log(`${hechas.length} vistas previas de partidos.`);
    }
  }
} finally { s.cierra(); fs.rmSync(aux, { force: true }); }
