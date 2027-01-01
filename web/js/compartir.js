// Compartir un partido o la tabla como imagen, lista para WhatsApp o Instagram.
import { S, N, IDS, LIGA, nom, pc, pron, fLarga, provisional, campo } from './liga.js';
import { pareja, May } from './piezas.js';
import { escudoSVG, esOficial, archivo } from './escudos.js';
import { tela } from './camisetas.js';
import { ganchos, ui } from './ui.js';

const PIZ = '#1b2833', CAL = '#f3f6f8', CAL2 = '#a9bac6';
const imagen = svg => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; });
// El escudo del club se lee como archivo y no como <img>, para que el lienzo se pueda guardar en cualquier sitio
const imgEscudo = async (i, t) => { if (esOficial(i)) { try { const r = await fetch(archivo(i, t)); if (r.ok) return await createImageBitmap(await r.blob()); } catch { /* vale el dibujo */ } } return imagen(escudoSVG(i)); };
function conRibete(img, w, h, r) { // el dibujo propio lleva aquí el mismo ribete blanco que en la página; los escudos de los clubes ya lo traen
  const c = document.createElement('canvas'); c.width = w + 2 * r; c.height = h + 2 * r; const g = c.getContext('2d');
  for (let k = 0; k < 24; k++) g.drawImage(img, r + r * Math.cos(k * Math.PI / 12), r + r * Math.sin(k * Math.PI / 12), w, h);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; g.drawImage(img, r, r, w, h); return c;
}
const imgTela = (i, w, h) => imagen(tela(i).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `));
function lienzo(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = PIZ; g.fillRect(0, 0, w, h); g.textBaseline = 'alphabetic';
  // Escribe y, si no cabe en `max`, reduce el cuerpo
  const pon = (t, x, y, { t: px = 40, peso = 500, color = CAL, a = 'left', max = 0, ancho = 'normal' } = {}) => { g.textAlign = a; g.fillStyle = color; let k = px; do { g.font = `${peso} ${k}px Archivo, sans-serif`; if ('fontStretch' in g) g.fontStretch = ancho; k -= 2; } while (max && g.measureText(t).width > max && k > 18); g.fillText(t, x, y); };
  return { c, g, pon };
}
const pie = (pon, w, y) => pon('Grupo de La Caridad', w / 2, y, { t: 30, peso: 700, color: CAL2, a: 'center', ancho: 'expanded' });

async function imagenPartido(p) {
  const j = N.jugado(p), W = 1080, H = j ? 1080 : 1350, A = 640, { c, g, pon } = lienzo(W, H), q = j ? null : pron(p), pv = provisional(p), corte = 46;
  const [ta, tb, ea, eb] = await Promise.all([imgTela(p.a, 700, 700), imgTela(p.b, 700, 700), imgEscudo(p.a, 999), imgEscudo(p.b, 999)]);
  const medio = (img, x, pts) => { g.save(); g.beginPath(); pts.forEach(([a, b], k) => k ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.clip(); g.drawImage(img, x, -30, 700, 700); g.restore(); };
  medio(ta, -60, [[0, 0], [W / 2 + corte - 4, 0], [W / 2 - corte - 4, A], [0, A]]); medio(tb, W - 640, [[W / 2 + corte + 4, 0], [W, 0], [W, A], [W / 2 - corte + 4, A]]);
  const e = (img, x, i) => { g.save(); g.shadowColor = 'rgba(4,18,28,.45)'; g.shadowBlur = 36; g.shadowOffsetY = 14; if (esOficial(i)) g.drawImage(img, x - 156, A / 2 - 182, 312, 364); else g.drawImage(conRibete(img, 312, 364, 8), x - 164, A / 2 - 190); g.restore(); };
  e(ea, W * 0.235, p.a); e(eb, W * 0.765, p.b);
  g.fillStyle = PIZ; const bw = j ? 250 : 196, bh = j ? 176 : 214; g.beginPath(); g.roundRect(W / 2 - bw / 2, A / 2 - bh / 2, bw, bh, 12); g.fill();
  if (j) pon(`${p.x}–${p.y}`, W / 2, A / 2 + 42, { t: 124, peso: 850, a: 'center', max: bw - 24, ancho: 'expanded' });
  else { const [, dia, , mes] = /^\S+ (\d+) (de) (\S+)/.exec(fLarga(p.f)); pon(dia, W / 2, A / 2 + 18, { t: 118, peso: 850, a: 'center', ancho: 'expanded' }); pon(pv ? mes : `${mes.slice(0, 3)} ${p.h}`, W / 2, A / 2 + 72, { t: 36, peso: 650, a: 'center', max: bw - 20 }); }
  pon(nom(p.a), W * 0.25, A + 98, { t: 64, peso: 800, a: 'center', max: 490, ancho: 'expanded' }); pon(nom(p.b), W * 0.75, A + 98, { t: 64, peso: 800, a: 'center', max: 490, ancho: 'expanded' });
  for (const [i, x] of [[p.a, 0.25], [p.b, 0.75]]) pon(`${S.fila[i].pos}.º, ${S.fila[i].pts} puntos`, W * x, A + 150, { t: 36, color: CAL2, a: 'center' });
  pon(`Jornada ${p.j}. ${May(fLarga(p.f))}${j ? '' : pv ? ', hora por confirmar' : `, ${p.h}`}`, W / 2, A + 246, { t: 40, peso: 600, a: 'center', max: W - 100 });
  pon(campo(p.a), W / 2, A + 300, { t: 34, color: CAL2, a: 'center', max: W - 100 });
  if (q) {
    const x0 = 70, an = W - 140, y = A + 440, [ca, cb] = pareja(p.a, p.b, true); let x = x0;
    for (const [v, col] of [[q.p1, ca], [q.px, '#526878'], [q.p2, cb]]) { g.fillStyle = col; g.fillRect(x, y, an * v - 5, 24); x += an * v; }
    [[pc(q.p1), `gana ${nom(p.a)}`, x0, 'left'], [pc(q.px), 'empate', W / 2, 'center'], [pc(q.p2), `gana ${nom(p.b)}`, W - x0, 'right']].forEach(([v, t, px, a]) => { pon(v, px, y - 26, { t: 66, peso: 800, a, ancho: 'expanded' }); pon(t, px, y + 74, { t: 34, color: CAL2, a, max: 380 }); });
  }
  pie(pon, W, H - 50); return c;
}
const signo = v => v > 0 ? `+${v}` : String(v).replace('-', '\u2212');
// La tabla se comparte como se ve: la de siempre o la extendida. Dónde va cada cosa y a qué tamaño
const CORTA = { pos: [92, 36], esc: [120, 7, 51, 60], nom: [200, 38, 280, 'semi-expanded'], racha: [500, 31, 25, 24, 24], fin: 652, rot: 28, t: 34, pts: [1010, 42], col: [['PJ', 742, r => r.pj], ['DG', 872, r => signo(r.dg)]] };
const TODA = { pos: [82, 34], esc: [103, 9, 48, 56], nom: [170, 36, 262, 'normal'], racha: [446, 22, 23, 17, 28], fin: 551, rot: 27, t: 32, pts: [1048, 40], col: [['PJ', 606, r => r.pj], ['G', 658, r => r.g], ['E', 702, r => r.e], ['P', 752, r => r.p], ['GF', 822, r => r.gf], ['GC', 892, r => r.gc], ['DG', 972, r => signo(r.dg)]] };
async function imagenTabla() {
  const F = ui.toda ? TODA : CORTA, W = 1080, H = 316 + 74 * IDS.length, { c, g, pon } = lienzo(W, H), al = 74, y0 = 236, es = await Promise.all(S.tabla.map(r => imgEscudo(r.id, 0)));
  pon('Clasificación', 60, 104, { t: 68, peso: 800, ancho: 'expanded' }); pon(`${LIGA.n}. Tras la jornada ${S.ult}`, 60, 158, { t: 34, color: CAL2 });
  [['Últimos 5', F.fin], ...F.col, ['Pts', F.pts[0]]].forEach(([t, x]) => pon(t, x, y0 - 20, { t: F.rot, color: CAL2, a: 'right' }));
  S.tabla.forEach((r, k) => {
    const y = y0 + al * k, yo = r.id === S.mio; g.fillStyle = yo ? '#a3151c' : k % 2 ? '#202e3a' : '#1b2833'; g.fillRect(0, y, W, al);
    const z = r.pos <= LIGA.sube ? '#35b27a' : r.pos <= LIGA.corte ? '#2b6a4d' : r.pos > IDS.length - LIGA.baja ? '#c2434b' : ''; if (z) { g.fillStyle = z; g.fillRect(0, y, 14, al); }
    pon(String(r.pos), F.pos[0], y + 50, { t: F.pos[1], peso: 700, a: 'right' }); g.drawImage(es[k], F.esc[0], y + F.esc[1], F.esc[2], F.esc[3]); pon(nom(r.id), F.nom[0], y + 50, { t: F.nom[1], peso: yo ? 800 : 600, max: F.nom[2], ancho: F.nom[3] });
    S.hist[r.id].slice(-5).forEach((m, n) => { g.beginPath(); g.roundRect(F.racha[0] + F.racha[1] * n, y + F.racha[2], F.racha[3], F.racha[4], 5); g.fillStyle = { G: '#2f9d63', E: '#f2b91d', P: '#e0525b' }[m.r]; g.fill(); if (yo) { g.lineWidth = 2; g.strokeStyle = CAL; g.stroke(); } });
    for (const [, x, v] of F.col) pon(String(v(r)), x, y + 50, { t: F.t, color: yo ? CAL : CAL2, a: 'right' }); pon(String(r.pts), F.pts[0], y + 52, { t: F.pts[1], peso: 850, a: 'right' });
  });
  pie(pon, W, H - 32); return c;
}
export async function comparte(tipo, id, avisa) {
  const p = S.porId[id], base = location.href.split('#')[0], url = tipo === 'tabla' ? `${base}#tabla` : S.previas.includes(id) ? new URL(`p/${id}/`, base).href : `${base}#partido-${id}`; // la página corta enseña el partido en la vista previa de WhatsApp
  const texto = tipo === 'tabla' ? `Clasificación tras la jornada ${S.ult}` : N.jugado(p) ? `${nom(p.a)} ${p.x}–${p.y} ${nom(p.b)}` : `${nom(p.a)} – ${nom(p.b)}, ${fLarga(p.f)}`, archivo = tipo === 'tabla' ? 'clasificacion.png' : `${id}.png`;
  await Promise.all(['800 40px Archivo', '500 40px Archivo'].map(f => document.fonts.load(f)));
  const c = await (tipo === 'tabla' ? imagenTabla() : imagenPartido(p)), blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
  if (ganchos.descarga) return ganchos.descarga(archivo, blob);
  const f = new File([blob], archivo, { type: 'image/png' });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], text: `${texto}\n${url}` }); } catch (e) { if (e.name !== 'AbortError') avisa('No se ha podido compartir.'); } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = archivo; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  try { await navigator.clipboard.writeText(url); avisa('Imagen descargada y enlace copiado.'); } catch { avisa('Imagen descargada.'); }
}
