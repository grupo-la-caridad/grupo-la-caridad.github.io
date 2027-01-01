// Lo que se lee de la federación (asturfutbol.es), con su permiso: el día y la hora de los próximos partidos, que salen allí antes que en
// ningún sitio, y las actas de los jugados, con los goles, los cambios, las tarjetas y las alineaciones.
// El marcador no se lee de allí, porque el que recibe un programa no es el de verdad: manda siempre el de aquí, y sirve para comprobar los goles.
import { corto, deQuien, letras } from './lee.mjs';
import { UA, espera } from './red.mjs';
import { LIGA } from './fuentes.mjs';
import { dobles, jugadores } from '../web/js/jugadores.js';

const WEB = (process.env.ACTAS || 'https://www.asturfutbol.es').replace(/\/+$/, ''), GRUPO = `cod_primaria=1000120&CodCompeticion=${LIGA.fed[0]}&CodGrupo=${LIGA.fed[1]}&CodTemporada=22&Sch_Codigo_Delegacion=1`;
export const JORNADA = j => `${WEB}/pnfg/NPcd/NFG_CmpJornada?${GRUPO}&CodJornada=${j}`, ACTA = c => `${WEB}/pnfg/NPcd/NFG_CmpPartido?cod_primaria=1000120&CodActa=${c}&cod_acta=${c}`;

/* ---------- sin red: interpretar ---------- */
const limpio = h => letras(h.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/[\s\u00a0]+/g, ' ').trim();
const club = (t, equipos) => deQuien(limpio(t).replace(/\s*"?\s*\b([A-Z])\s*"?$/, ' "$1"'), equipos); // «Salas C.D. A» → sal
// El descuento va en los decimales: «90'+3» es 90.03
const MIN = /\(\s*(\d{1,3})\s*'?\s*(?:\+\s*(\d{1,2})\s*'?)?\s*\)/, minuto = t => { const m = MIN.exec(t); return m ? +m[1] + (+m[2] || 0) / 100 : null; }, sinMin = t => t.replace(MIN, '').trim();

// Los partidos de una jornada que ya tienen acta: [{ a, b, c }]
export function actasDe(html, equipos) {
  // El acta va entre los dos equipos: el local es el último de antes y el visitante, el primero de después
  const orden = [...html.matchAll(/NFG_VisEquipos\?[^"']*["'][^>]*>([\s\S]*?)<\/a>/g)].map(m => ({ k: m.index, i: club(m[1], equipos) }));
  const vistas = new Set();
  return [...html.matchAll(/NFG_CmpPartido\?[^"']*?CodActa=(\d+)/g)].filter(m => !vistas.has(m[1]) && vistas.add(m[1])).map(m => ({ c: +m[1], a: orden.filter(q => q.k < m.index).pop()?.i, b: orden.find(q => q.k > m.index)?.i })).filter(x => x.a && x.b && x.a !== x.b);
}
// Los horarios de una jornada: [{ a, b, f, h }]. Mientras no hay hora, sale solo el día, y `h` es null
export function horasDe(html, equipos) {
  const q = [...html.matchAll(/NFG_VisEquipos\?[^"']*["'][^>]*>([\s\S]*?)<\/a>/g)].map(m => ({ k: m.index, i: club(m[1], equipos) })), o = [];
  for (let n = 0; n + 1 < q.length; n += 2) { // van de dos en dos, con el día y la hora en medio
    const t = [...html.slice(q[n].k, q[n + 1].k).matchAll(/class=["']?horario\b[^>]*>([\s\S]*?)<\/span>/g)].map(m => limpio(m[1])).join(' '), d = /(?:^|\s)(\d\d)-(\d\d)-(20\d\d)(?=\s|$)/.exec(t), h = /(?:^|\s)([01]?\d|2[0-3]):([0-5]\d)(?=\s|$)/.exec(t);
    if (q[n].i && q[n + 1].i && q[n].i !== q[n + 1].i && d) o.push({ a: q[n].i, b: q[n + 1].i, f: `${d[3]}-${d[2]}-${d[1]}`, h: h && +h[1] > 7 ? `${h[1].padStart(2, '0')}:${h[2]}` : null });
  }
  return o;
}
// Lo que cambia con esos horarios. partidos: como se conocen sin la federación. antes: lo que se sabía de otras jornadas
//   horas  { id: [día, hora, 1 si en futbolasturiano.es ponen otra] }
//   sin    { id: día }: allí tampoco hay hora todavía, así que las 12:00 de la otra web son de relleno
export function ponHoras(partidos, leidas, antes) {
  const o = { horas: {}, sin: {} };
  for (const p of partidos) {
    if (p.x !== null) continue; const l = leidas[p.j], q = l?.find(x => (x.a === p.a && x.b === p.b) || (x.a === p.b && x.b === p.a));
    if (!q) { for (const k of ['horas', 'sin']) if (antes?.[k]?.[p.id]) o[k][p.id] = antes[k][p.id]; } // no se ha leído: vale lo de antes
    else if (q.h) o.horas[p.id] = [q.f, q.h, ...(p.h !== '12:00' && (p.h !== q.h || p.f !== q.f) ? [1] : [])]; else o.sin[p.id] = q.f;
  }
  return o;
}
// Un acta: { a, b, g: [[minuto, lado, quién, tipo, id]], c: [[minuto, lado, entra, sale, id, id]], t: [[minuto, lado, color, quién, id]], l: [[titulares], [suplentes]] por lado, cada uno [dorsal, quién, id] }
// El id es el número de la ficha del jugador: el nombre no basta, porque en un mismo equipo hay dos que se llaman igual. Si no se sabe de quién es algo, 0
// Lado: 0 el local y 1 el visitante. Tipo de gol: '' normal, 'p' de penalti y 'o' en propia puerta, que cuenta para el otro
export function leeActa(html, equipos) {
  const [a, b] = [...html.matchAll(/class=["']?font_widget[LV]["']?[^>]*>([\s\S]*?)<\/div>/g)].map(m => club(m[1], equipos)); if (!a || !b) return null;
  const caja = html.split(/<div class=["']?number["']?[^>]*>/).slice(1).map(t => ({ t: limpio(t.slice(0, t.indexOf('</div>'))), h: t.slice(t.indexOf('</div>')) }));
  const goles = caja.find(x => x.t === 'Goles'), lado = caja.filter(x => /<strong>\s*Titulares/.test(x.h)); if (lado.length !== 2 || club(lado[0].t, equipos) !== a || club(lado[1].t, equipos) !== b) return null;
  const filas = h => [...h.matchAll(/<tr\b[\s\S]*?<\/tr>/g)].map(m => m[0]), celdas = f => [...f.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map(m => limpio(m[1]));
  const trozo = (h, de, hasta) => { const i = h.search(de); if (i < 0) return ''; const r = h.slice(i + 5), f = r.search(hasta); return f < 0 ? r : r.slice(0, f); }, FIN = /<h[45]\b/;
  const gente = h => filas(h).map(f => [celdas(f), +(/[?&;]jugador=(\d+)/.exec(f)?.[1] || 0)]).filter(([c]) => c.length >= 2 && /,|\p{L}/u.test(c.at(-1))).map(([c, id]) => [+c[0] || 0, c.at(-1), id]);
  const L = lado.map(x => ({ tit: gente(trozo(x.h, /Titulares<\/strong>/, FIN)), sup: gente(trozo(x.h, /Suplentes<\/strong>/, FIN)), cam: trozo(x.h, /Sustituciones<\/h/, FIN), tar: trozo(x.h, /Tarjetas<\/h/, FIN) }));
  const idDe = (s, q, dorsal) => { let l = [...L[s].tit, ...L[s].sup].filter(x => x[1] === q); if (l.length > 1 && dorsal) l = l.filter(x => x[0] === dorsal); return l.length === 1 ? l[0][2] : 0; };
  const c = [], t = [], g = [];
  L.forEach((x, s) => {
    for (const m of x.cam.matchAll(/<table\b[\s\S]*?<\/table>/g)) { let en = null, sa = null, mi = null, ie = 0, is = 0; for (const f of filas(m[0])) { const [d, q = ''] = celdas(f); if (/arrow-left/.test(f)) { en = sinMin(q); ie = idDe(s, en, +d); } else if (/arrow-right/.test(f)) { sa = sinMin(q); is = idDe(s, sa, +d); } mi ??= minuto(q); } if (en && sa && mi !== null) c.push([mi, s, corto(en), corto(sa), ie, is]); }
    for (const f of filas(x.tar)) { const mi = minuto(limpio(f)), k = /tarj_(\w+)\./.exec(f)?.[1], q = sinMin(celdas(f).at(-1) || ''); if (mi !== null && k) t.push([mi, s, /amar/.test(k) && !/dob|2/.test(k) ? 'a' : 'r', corto(q), idDe(s, q)]); }
  });
  for (const f of goles ? filas(goles.h) : []) {
    const mi = minuto(limpio(f)), n = sinMin(celdas(f).at(-1) || ''); if (mi === null || !n) continue;
    const tipo = /title=["'][^"']*propia/i.test(f) || /color:\s*red/i.test(f) ? 'o' : /title=["'][^"']*penal/i.test(f) || /rgb\(21, ?114, ?228\)/.test(f) ? 'p' : '';
    const de = [0, 1].filter(s => [...L[s].tit, ...L[s].sup].some(q => q[1] === n)); g.push([mi, de.length === 1 ? (tipo === 'o' ? 1 - de[0] : de[0]) : null, corto(n), tipo, de.length === 1 ? idDe(de[0], n) : 0]);
  }
  const v = l => l.sort((x, y) => x[0] - y[0]);
  return { a, b, g: v(g), c: v(c), t: v(t), l: L.map(x => [x.tit, x.sup].map(l => l.map(([n, q, id]) => [n, corto(q), id]))) };
}
// El acta, vista como el partido de aquí: del mismo lado y con los goles comprobados. Si no salen los del marcador, no se enseñan
export function encaja(acta, p) {
  if (!acta || !((acta.a === p.a && acta.b === p.b) || (acta.a === p.b && acta.b === p.a)) || acta.l.some(l => l[0].length < 7)) return null;
  const gir = acta.a !== p.a, da = l => l.map(([m, s, ...r]) => [m, s === null || !gir ? s : 1 - s, ...r]), g = da(acta.g), n = s => g.filter(x => x[1] === s).length, falta = [p.x - n(0), p.y - n(1)], sueltos = g.filter(x => x[1] === null);
  // Un goleador que no se sabe de quién es, solo si a un equipo le faltan justo esos goles
  if (sueltos.length) { const s = falta[0] === sueltos.length && !falta[1] ? 0 : falta[1] === sueltos.length && !falta[0] ? 1 : null; if (s !== null) for (const x of sueltos) x[1] = s; }
  const bien = n(0) === p.x && n(1) === p.y;
  return { g: bien ? g : null, c: da(acta.c), t: da(acta.t), l: gir ? [...acta.l].reverse() : acta.l };
}

/* ---------- con red ---------- */
// La página da una sesión en la primera visita y la pide en las demás. Si se le pide
// mucho seguido contesta vacío: por eso va una cada diez segundos, y si pasa se espera un poco y, si no, se deja para otra pasada
const PAUSA = +(process.env.PAUSA ?? 10000); let sesion = '';
async function pagina(url) {
  for (let k = 1; ; k++) {
    await espera(k === 1 ? PAUSA : PAUSA * 4); let u = url, r;
    for (let s = 0; s < 5; s++) {
      r = await fetch(u, { redirect: 'manual', headers: { 'user-agent': UA, accept: 'text/html', ...(sesion && { cookie: sesion }) }, signal: AbortSignal.timeout(45000) });
      const c = r.headers.getSetCookie().map(x => x.split(';')[0]); if (c.length) sesion = c.join('; '); if (r.status < 300 || r.status > 399) break; u = new URL(r.headers.get('location'), u).href;
    }
    const t = r.ok ? new TextDecoder('latin1').decode(await r.arrayBuffer()) : ''; if (t.length > 500) return t;
    if (k === 2) throw new Error(r.ok ? 'contesta vacío' : `contesta ${r.status}`);
  }
}
// Los horarios de las jornadas con algún partido en las próximas dos semanas y pico: una petición por jornada, y tres como mucho.
// Se miran cada dos horas o más: `toca` recibe la última vez
export const toca = (ultima, hoy = Date.now()) => !(hoy - Date.parse(ultima) < 110 * 6e4);
export const cercanas = (partidos, hoy = Date.now()) => [...new Set(partidos.filter(p => p.x === null && Date.parse(p.f) - hoy < 16 * DIA).map(p => p.j))].sort((a, b) => a - b).slice(-3);
export async function pideHoras(partidos, equipos, { hoy = Date.now(), aviso = () => {} } = {}) {
  const o = {};
  for (const j of cercanas(partidos, hoy)) {
    try { const l = horasDe(await pagina(JORNADA(j)), equipos), ids = partidos.filter(p => p.j === j), bien = l.filter(x => ids.some(p => (x.a === p.a && x.b === p.b) || (x.a === p.b && x.b === p.a))); if (bien.length < ids.length * .75) throw new Error(`solo se reconocen ${bien.length} partidos`); o[j] = l; }
    catch (e) { aviso(`Horarios de la federación, jornada ${j}: ${e.message}`); break; } // si no quiere contestar, no se insiste
  }
  return o;
}
const DIA = 864e5, V = 3; // al cambiar lo que se saca de un acta se sube V, y se vuelven a leer todas
// Los goleadores, donde no los da La Mina: { equipos: { tin: [['Nombre', 9], …], … } }
export function goleadoresDe(actas, partidos) {
  const o = {}; for (const j of Object.values(jugadores(dobles(structuredClone(actas.partidos)), partidos))) if (j.g) (o[j.e] ||= []).push([j.n, j.g]);
  for (const e in o) o[e].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es')); return { equipos: o };
}
// antes: { mirado: { jornada: día }, partidos: { id: acta } }. Pide solo las que faltan, las más nuevas primero y con un tope en cada pasada
export async function pideActas(partidos, equipos, antes, { tope = 30, hoy = Date.now(), aviso = () => {} } = {}) {
  const o = { v: V, mirado: antes?.v === V ? { ...antes.mirado } : {}, partidos: { ...antes?.partidos } }, nuevas = [], falta = p => !o.partidos[p.id]?.g || o.partidos[p.id].v !== V, jug = partidos.filter(p => p.x !== null); let n = 0, fallos = 0;
  for (const j of [...new Set(jug.filter(falta).map(p => p.j))].sort((a, b) => b - a)) {
    const l = jug.filter(p => p.j === j && falta(p)), reciente = l.some(p => hoy - Date.parse(p.f) < 10 * DIA); if (n >= tope) break;
    if (!reciente && hoy - Date.parse(o.mirado[j] || 0) < 7 * DIA) continue; // lo que lleva días sin salir se mira una vez por semana
    let hay, quedan = false; try { hay = actasDe(await pagina(JORNADA(j)), equipos); } catch (e) { aviso(`Actas de la jornada ${j}: ${e.message}`); break; }
    for (const p of l) {
      const q = hay.find(x => (x.a === p.a && x.b === p.b) || (x.a === p.b && x.b === p.a)); if (!q) continue; if (n >= tope) { quedan = true; break; } n++;
      try {
        const e = encaja(leeActa(await pagina(ACTA(q.c)), equipos), p); if (!e) { aviso(`Acta de ${p.id}: no se entiende`); continue; } if (!e.g) aviso(`Acta de ${p.id}: los goles no son los del marcador`);
        const v = { v: V, n: q.c, ...e }; if (JSON.stringify(v) !== JSON.stringify(o.partidos[p.id])) { o.partidos[p.id] = v; nuevas.push(p.id); }
      } catch (e) { aviso(`Acta de ${p.id}: ${e.message}`); quedan = true; if (++fallos === 2) return { actas: o, nuevas }; } // si no quiere contestar, no se insiste
    }
    if (!quedan) o.mirado[j] = new Date(hoy).toISOString().slice(0, 10);
  }
  return { actas: o, nuevas };
}
