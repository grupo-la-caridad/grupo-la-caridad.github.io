// Una futbolasturiano.es de mentira, con el mismo formato que la de verdad y nombres inventados, para probar sin conexión.
// Se carga antes de actualiza.mjs con `node --import`, y contesta a sus peticiones a partir de datos/.
import fs from 'node:fs';
import { EQ, ids, partidos } from './partidos.mjs';
export { EQ, ids, partidos };

const MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export const evento = (p, k) => {
  const A = EQ[p.a].fid, B = EQ[p.b].fid, s = p.x > p.y ? ['win', 'loss'] : p.x < p.y ? ['loss', 'win'] : ['draw', 'draw'], cab = { primeraparte: 'Primera Parte', segundaparte: 'Segunda Parte', goals: 'Goles', outcome: 'resultado' };
  return p.x === null ? { id: k, date: `${p.f}T${p.h}:00`, teams: [A, B], outcome: [], day: String(p.j), results: { [A]: [], [B]: [], 0: cab } }
    : { id: k, date: `${p.f}T${p.h}:00`, teams: [A, B], outcome: { [A]: s[0], [B]: s[1] }, day: String(p.j), results: { [A]: { goals: p.x, outcome: s[0] }, [B]: { goals: p.y, outcome: s[1] }, 0: cab } };
};
const ent = s => s.replace(/‘/g, '&#8216;').replace(/’/g, '&#8217;');
// Dos formas posibles de la lista de partidos: con la etiqueta de fecha estándar y con la fecha escrita
export const pagina = (forma = 1) => {
  let s = '<html><head><script>var x="10 Ene 12:00";</script></head><body>';
  for (let j = 1; j <= 30; j++) {
    s += `<h4 class="sp-table-caption">3ª ASTURFúTBOL &#8211; GRUPO 3 &#8211; JOR. ${j}</h4><table>`;
    for (const p of partidos.filter(q => q.j === j)) {
      const [, m, d] = p.f.split('-').map(Number), u = `https://www.futbolasturiano.es/evento/${EQ[p.a].slug}-${EQ[p.b].slug}/`, na = ent(EQ[p.a].n), nb = ent(EQ[p.b].n), r = p.x === null ? 'vs' : `${p.x} - ${p.y}`;
      s += forma === 1 ? `<tr><td><time class="sp-event-date" datetime="${p.f} ${p.h}:00"><a href="${u}">${d} ${MES[m - 1]}</a></time><h5><a href="${u}">${p.x === null ? p.h : r}</a></h5><h4><a href="${u}">${na} vs ${nb}</a></h4></td></tr>`
        : `<div class="partido"><span>${d} ${MES[m - 1]} · ${p.h}</span> <a href="/equipo/${EQ[p.a].slug}/"><img alt="escudo">${na}</a><a class="r" href="${u}">${r}</a><a href="/equipo/${EQ[p.b].slug}/">${nb}</a></div>`;
    }
    s += '</table>';
  }
  return s + '</body></html>';
};
export const CLUB = { tap: 'Real Tapia C.F. "A"', sal: 'Salas C.D. "A"', ver: 'C.F. Versalles "A"', pil: 'C.D. Pillarno "A"', lla: 'Llaranes C.F. "A"', pod: 'Podes C.F. "A"', cam: 'C.D. Los Campos "A"', car: 'La Caridad C.F. "A"', his: 'C. Hispano "B"', boa: 'Boal C.F. "A"', cas: 'U.D. Castros "A"', mar: 'C.D. Marino de Cudillero "A"', rai: 'C.D. Raices "A"', bel: 'U.D. Belmonte 2026 "A"', esp: 'U.D. La Espina "A"', bar: 'Barcia C.F. "B"' };
const comillas = c => c.replace(/"(.)"/, '«$1»');
// l: [[tipo, 'APELLIDOS, NOMBRE «APODO»', equipo, partidos]]
export function comunicado(j, l) {
  const f = (t, x) => l.filter(q => q[0] === t).map(q => `${q[1]} (${comillas(CLUB[q[2]])})${x ? ` ${x(q)}` : ''}`).join('<br />\n'), cab = (g, n) => `<h5>Tercera AsturFútbol &#8211; Grupo ${g}º &#8211; Temporada: 2026-2027 &#8211; JORNADA:${n} (20-12-2026)</h5>\n<blockquote>\n<h5>I JUGADORES<br />\n1.- AMONESTACIÓN</h5>\n`;
  let s = `<h3>COMUNICACIÓN PÚBLICA DE LOS ACUERDOS</h3>\n<h4>Primera AsturFútbol &#8211; Temporada: 2026-2027 &#8211; JORNADA:15 (20-12-2026)</h4>\n<blockquote>\n<h5>I JUGADORES<br />\n1.- AMONESTACIÓN</h5>\n<p>INVENTADO UNO, PEPE «PEPE» (C. Hispano «A»)</p></blockquote>\n${cab(2, 13)}<p>INVENTADO DOS, LUIS (Salas C.D. «B»)</p></blockquote>\n${cab(3, j)}<p>${f('A')}</p>\n`, n = 2;
  if (l.some(q => q[0] === 'C')) s += `<h5>${n++}.- UN PARTIDO DE SUSPENSIÓN, POR ACUMULACIÓN DE AMONESTACIONES</h5>\n<p>${f('C', () => '1 partido por acumulación de amonestaciones (Artículo: 33)')}</p>\n`;
  if (l.some(q => q[0] === 'D')) s += `<h5>${n++}.- POR DOBLE AMONESTACIÓN Y CONSIGUIENTE EXPULSIÓN</h5>\n<p>${f('D', () => '1 partido por doble amonestación (Artículo: 34 )')}</p>\n`;
  if (l.some(q => q[0] === 'E')) s += `<h5>${n++}.- SUSPENSIÓN POR INFRACCIÓN DE LAS REGLAS DE JUEGO DETERMINANTE DE EXPULSIÓN</h5>\n<p>${f('E', q => q[3] === 1 ? '1 partido Producirse de manera violenta (Artículo: 71-h)' : `${q[3]} Partidos por Menosprecio al árbitro, siendo reincidente (en acuerdos del 20-10-2026) (Artículo: 71-c y 11)`)}</p>\n`;
  if (l.some(q => q[0] === 'O')) s += `<h5>${n++}.- OTRAS SUSPENSIONES</h5>\n<p>${f('O', q => `${q[3]} Partidos por Menosprecio al árbitro (Artículo: 71-c)`)}</p>\n`;
  return `${s}<h5>II-CLUBES</h5>\n<p>${comillas(CLUB.car)} Incumplimiento de los deberes propios de la organización (Artículo: 55-5)</p>\n<h5>III-ENTRENADORES Y AUXILIARES</h5>\n<p>INVENTADO TRES, JUAN «JUAN» (${comillas(CLUB.tap)}) Amonestación (Artículo: 70 )</p></blockquote>\n${cab(4, 15)}<p>INVENTADO CUATRO, LUIS (C.D. Riosa «A»)</p></blockquote>\n`;
}

/* ---------- las respuestas ---------- */
if (process.env.FUENTE) {
  const N = await import('../web/js/nucleo.js'), hoy = process.env.HOY || '2026-12-27', T = N.tabla(partidos.map(p => ({ ...p, id: `${p.j}-${p.a}-${p.b}` })), ids), R = (d, h = {}) => new Response(typeof d === 'string' ? d : JSON.stringify(d), { status: 200, headers: h });
  const com = JSON.parse(process.env.COMUNICADOS || '[]'), pedidas = []; process.env.PAUSA ??= '5';
  if (process.env.RELOJ) { const D = Date, d = D.parse(process.env.RELOJ) - D.now(); globalThis.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + d); } static now() { return D.now() + d; } }; } // otra fecha
  // La Mina va en un servidor aparte, porque su tabla de goleadores se lee con Chrome. MINA_DICE cambia lo que pone y MINA=no la apaga
  const { sirveMina, paginaResultados, paginaGoleadores, lista, jugadores } = await import('./mina.mjs'), dice = lista(JSON.parse(process.env.MINA_DICE || '{}')), mina = await sirveMina({ resultados: paginaResultados(dice, 2), goleadores: paginaGoleadores(jugadores(dice), +(process.env.HASTA || 13)) });
  if (process.env.MINA === 'no') mina.cierra(); process.env.MINA = mina.url; mina.suelta(); const deVerdad = globalThis.fetch;
  globalThis.fetch = async (u, op) => {
    const q = new URL(u); if (q.hostname === '127.0.0.1') return deVerdad(u, op); pedidas.push(u);
    if (q.pathname.endsWith('/datos/liga.json')) return process.env.PUBLICADA ? R(fs.readFileSync(process.env.PUBLICADA, 'utf8')) : new Response('', { status: 404 });
    if (process.env.FUENTE === 'caida') throw new Error('sin conexión');
    if (q.pathname.endsWith('/sp_event')) { const l = [...partidos].sort((a, b) => a.f + a.h < b.f + b.h ? 1 : -1).map((p, k) => evento(p, 30000 - 2 * k)), n = +q.searchParams.get('page'); return R(l.slice(100 * (n - 1), 100 * n).filter(e => e.date.slice(0, 10) <= hoy || e.day === '13'), { 'x-wp-totalpages': '3' }); }
    if (/sp_table\/\d+$/.test(q.pathname)) return R({ id: 18572, data: Object.fromEntries([['0', { p: 'PJ' }], ...T.map(r => [EQ[r.id].fid, { name: EQ[r.id].n, p: String(r.pj), w: String(r.g), d: String(r.e), l: String(r.p), f: String(r.gf), a: String(r.gc), pts: String(r.pts) }])]) });
    if (q.pathname.includes('/categoria/')) return R(pagina(+(process.env.FORMA || 2)));
    if (q.searchParams.get('search')) return R(com.map((c, k) => ({ id: 100 + k, modified: '2026-12-22T16:15:13', slug: `sanciones-${k}` })));
    if (q.searchParams.get('include')) return R(q.searchParams.get('include').split(',').map(i => ({ id: +i, content: { rendered: comunicado(com[i - 100].j, com[i - 100].l) } })));
    if (q.pathname.endsWith('/posts')) return R([{ date: '2026-12-26T10:00:00', link: 'https://www.futbolasturiano.es/prueba-boal/', title: { rendered: 'El Boal &#8211; Castros, el domingo' } }, { date: '2026-12-26T09:00:00', link: 'https://www.futbolasturiano.es/otro/', title: { rendered: 'Cambio de técnico en La Fresneda &#8216;B&#8217;' } }, { date: '2026-12-25T09:00:00', link: 'https://www.futbolasturiano.es/marino/', title: { rendered: 'El Marino de Luanco ficha' } }]);
    return new Response('', { status: 404 });
  };
  process.on('exit', () => console.log(`Consultas: ${pedidas.length}, y a La Mina: ${mina.pedidas.map(p => p[0]).join(' ') || 'ninguna'}`));
}
