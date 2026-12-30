// La liga: junta los datos, calcula clasificación, rachas y pronósticos, y los deja listos para las páginas.
import * as N from './nucleo.js';
import { KM, MINUTOS, COORD } from './viajes.js';

export { N, KM, MINUTOS, COORD };
export const S = {}; // todo lo calculado
export let EQUIPOS = {}, IDS = [];
export const CASA = 'car'; // el equipo de la web: La Caridad
const LS = 'grupo-caridad:';
export const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(LS + k)) ?? d; } catch { return d; } };
export const guarda = (k, v) => { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch { /* sin almacenamiento local */ } };

/* ---------- nombres ---------- */
const ART = /^(La|Los|Las|El) /;
export const nom = i => EQUIPOS[i].c, largo = i => EQUIPOS[i].n;
export const nomT = i => nom(i).replace(/ (?=\S$)/, '\u00a0'); // «Barcia B» no se parte en dos líneas
export const al = i => ART.test(nom(i)) ? `a ${nomT(i)}` : `al ${nomT(i)}`;
export const el = i => ART.test(nom(i)) ? nomT(i) : `el ${nomT(i)}`;
export const del = i => ART.test(nom(i)) ? `de ${nomT(i)}` : `del ${nomT(i)}`;
export const campo = i => EQUIPOS[i].juega || (EQUIPOS[i].campo === EQUIPOS[i].lugar ? `Campo de ${EQUIPOS[i].campo}` : `${EQUIPOS[i].campo}, ${EQUIPOS[i].lugar}`);
export const delC = i => ART.test(nom(i)) ? 'de' : 'del'; // «de La Caridad», «del Tapia»
export const lista = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${/^h?[ií](?![aeiouáéíóú])/i.test(l[l.length - 1]) ? 'e' : 'y'} ${l[l.length - 1]}`; // «Tapia e Hispano»
export const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;

/* ---------- fechas ---------- */
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const aFecha = (f, h = '12:00') => { const [y, m, d] = f.split('-').map(Number), [a, b] = h.split(':').map(Number); return new Date(y, m - 1, d, a, b); };
export const fLarga = f => { const d = aFecha(f); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
export const fCorta = f => { const d = aFecha(f); return `${d.getDate()}\u00a0${MESES[d.getMonth()].slice(0, 3)}`; };
export const fDia = f => { const d = aFecha(f); return `${DIAS[d.getDay()].slice(0, 3)} ${d.getDate()}\u00a0${MESES[d.getMonth()].slice(0, 3)}`; };
export const hoy = () => new Date();
export const diasHasta = f => { const a = hoy(), b = aFecha(f); return Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5); };

// Cuándo se miró por última vez si había datos nuevos: «hoy a las 17:05», «ayer a las 22:40» o «el domingo 27 de diciembre a las 20:38», en la hora de aquí
export function alDia() {
  const d = new Date(S.hecho.revisado || S.hecho.actualizado), o = { timeZone: 'Europe/Madrid' }; if (isNaN(d)) return '';
  const dia = x => x.toLocaleDateString('sv-SE', o), h = d.toLocaleTimeString('es-ES', { ...o, hour: 'numeric', minute: '2-digit' });
  const q = dia(d) === dia(hoy()) ? 'hoy' : dia(d) === dia(new Date(hoy() - 864e5)) ? 'ayer' : `el ${d.toLocaleDateString('es-ES', { ...o, weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')}`;
  return `${q} a la${h.startsWith('1:') ? '' : 's'} ${h}`;
}

/* ---------- números ---------- */
export const n1 = v => v.toFixed(1).replace('.', ',');
export const pc = v => { const p = v * 100; return `${p > 0 && p < 1 ? '<\u202f1' : p > 99 && p < 100 ? '>\u202f99' : Math.round(p)}\u00a0%`; };
const ORD = ['', 'primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo', 'undécimo', 'duodécimo', 'decimotercero', 'decimocuarto', 'decimoquinto', 'decimosexto'];
export const puesto = n => ORD[n];
export const NUM = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];

/* ---------- carga y cálculo ---------- */
let DATOS = null, extra = { resultados: {}, horarios: {} };
export const idP = (j, a, b) => `${j}-${a}-${b}`;
const entero = v => Number.isInteger(v) && v >= 0 && v < 60;
export function pon(datos, mas) { DATOS = datos; EQUIPOS = datos.equipos; IDS = Object.keys(EQUIPOS); if (mas) extra = { ...extra, ...mas }; recalcula(); }
export function sigue(i) { if (!EQUIPOS[i]) return; S.yo = i; guarda('equipo', i); recalcula(); }
export function recalcula() {
  S.yo = EQUIPOS[S.yo] ? S.yo : EQUIPOS[lee('equipo', CASA)] ? lee('equipo', CASA) : CASA;
  const mina = DATOS.mina || {}, fed = DATOS.federacion || {};
  S.partidos = DATOS.partidos.map(([j, f, h, a, x, y, b]) => {
    const id = idP(j, a, b), p = { id, j, f, h, a, b, x, y }, r = extra.resultados[id], t = extra.horarios[id];
    if (mina.solo?.[id]) p.solo = true; if (mina.dudas?.[id]) p.duda = mina.dudas[id]; if (mina.gira?.includes(idP(j, b, a))) p.gira = true;
    // De dónde es la hora: de la federación, que manda, o de La Mina. `relleno`, que en futbolasturiano.es aún no la hay; `sin`, que en la federación tampoco
    const hf = fed.horas?.[id], hm = mina.horas?.[id]; if (hf || hm) { p.ok = hf ? 'fed' : 'mina'; p.relleno = !(hf || hm)[2]; } else if (fed.sin?.[id]) p.sin = true;
    if (hf && p.duda?.h) { const { h: _, ...d } = p.duda; p.duda = Object.keys(d).length ? d : null; } // con la hora oficial ya no hay duda
    if (t && /^\d{4}-\d\d-\d\d$/.test(t.f || '')) p.f = t.f; if (t && /^\d\d:\d\d$/.test(t.h || '')) p.h = t.h;
    if (r && entero(r.x) && entero(r.y)) { p.x = r.x; p.y = r.y; } return p;
  });
  S.porId = Object.fromEntries(S.partidos.map(p => [p.id, p])); S.noticias = DATOS.noticias || []; S.tiempo = DATOS.tiempo; S.tarjetas = DATOS.tarjetas; S.hecho = DATOS.hecho || {}; S.oficiales = DATOS.oficiales || {}; S.previas = DATOS.previas || [];
  const js = S.partidos.filter(N.jugado); S.jug = Math.max(1, ...js.map(p => p.j));
  // La última jornada con más de la mitad de los partidos jugados: la que se enseña como «última»
  S.ult = Math.max(1, ...Array.from({ length: 30 }, (_, k) => k + 1).filter(j => js.filter(p => p.j === j).length > 3));
  S.tabla = N.tabla(S.partidos, IDS); S.fila = Object.fromEntries(S.tabla.map(r => [r.id, r]));
  // Las tarjetas de cada jugador: { n nombre, e equipo, am amarillas, ex expulsiones, pend partidos de sanción, aper si está a una amarilla }
  S.castigos = IDS.flatMap(e => (DATOS.castigos?.[e] || []).map(([n, am, ex, pend, aper]) => ({ n, e, am, ex, pend, aper }))).sort((a, b) => b.am + b.ex - a.am - a.ex || b.ex - a.ex || S.fila[a.e].pos - S.fila[b.e].pos || a.n.localeCompare(b.n, 'es'));
  S.conActa = new Set(DATOS.conActa || []);
  // Los goleadores, de más a menos; los empatados comparten puesto
  S.marcanHasta = DATOS.goleadores?.hasta || null; S.marcan = IDS.flatMap(e => (DATOS.goleadores?.equipos[e] || []).map(([n, g]) => ({ n, g, e }))).sort((a, b) => b.g - a.g || S.fila[a.e].pos - S.fila[b.e].pos || a.n.localeCompare(b.n, 'es'));
  S.marcan.forEach((x, k, l) => { x.pos = k && l[k - 1].g === x.g ? l[k - 1].pos : k + 1; });
  S.evo = N.evolucion(S.partidos, IDS, S.jug); S.hist = Object.fromEntries(IDS.map(i => [i, N.historial(S.partidos, i)]));
  S.modelo = N.ajustar(S.partidos, IDS);
  S.prox = proximos(S.yo)[0] || null; S.jSig = S.prox?.j ?? Math.min(30, S.jug + 1);
  S.pron_ = {}; S.ant_ = null; S.sor_ = null; S.sim_ = null; S.pal_ = {}; S.version = (S.version || 0) + 1;
}
export const suyos = i => S.partidos.filter(p => p.a === i || p.b === i);
export const proximos = i => N.orden(suyos(i).filter(p => !N.jugado(p)));
// Quién se pierde un partido por sanción y quién llega a él a una amarilla. La sanción se cumple en los siguientes partidos del
// equipo, por fechas; `antes` son los que juega hasta ese, y con alguno por medio no se sabe quién llegará a una amarilla.
export function bajasDe(i, p) {
  const l = proximos(i), n = l.findIndex(x => x.id === p.id), c = S.castigos.filter(x => x.e === i); if (n < 0) return null;
  return { antes: l.slice(0, n), fuera: c.filter(x => x.pend > n), justos: n ? [] : c.filter(x => x.aper && !x.pend) };
}
export const jornada = j => N.orden(S.partidos.filter(p => p.j === j));
// Mientras no hay horarios, la web de origen pone los ocho partidos a las 12:00 del mismo día: esa hora no vale como dato,
// salvo que la federación o La Mina del Fútbol ya tengan la buena (`ok`).
export const provisional = p => p.h === '12:00' && !p.ok && !N.jugado(p) && (p.sin || jornada(p.j).filter(o => o.relleno || (o.h === '12:00' && o.f === p.f)).length > 5);
// El tiempo previsto para un partido: solo si se miró hace menos de un día y el partido sigue a la misma hora
export function tiempoDe(p, ahora = Date.now()) {
  const [f, h, cielo, grados, litros, prob, viento, rachas, antes] = S.tiempo?.partidos[p.id] || [];
  return f === p.f && h === p.h && !N.jugado(p) && !provisional(p) && ahora - Date.parse(S.tiempo.visto) < 864e5 ? { cielo, grados, litros, prob, viento, rachas, antes } : null;
}
export const pron = p => S.pron_[p.id] ||= N.pronostico(S.modelo, p.a, p.b);

/* ---------- goleadores ---------- */
export const MINA = 'https://www.laminadelfutbol.es/3rffpa/g3', FEDERACION = j => `https://www.asturfutbol.es/pnfg/NPcd/NFG_CmpJornada?cod_primaria=1000120&CodCompeticion=22880347&CodGrupo=23036378&CodTemporada=22&Sch_Codigo_Delegacion=1&CodJornada=${j}`;
export const marcan = i => S.marcan.filter(x => x.e === i);
// Goles de un equipo que no son de nadie de la lista: en propia puerta, o de alguien que La Mina no tiene apuntado
export const sinDueno = i => Math.max(0, S.hist[i].filter(m => m.p.j <= (S.marcanHasta || 30)).reduce((a, m) => a + m.gf, 0) - marcan(i).reduce((a, x) => a + x.g, 0));

/* ---------- previsiones ---------- */
// Huella de los resultados: mientras no cambien valen las previsiones que ya vienen calculadas.
export function firma() {
  const t = S.partidos.filter(N.jugado).map(p => `${p.id}:${p.x}-${p.y}`).sort().join(); let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
export function sim() {
  if (S.sim_) return S.sim_; const f = firma(), P = DATOS.prevision; if (P?.f === f) return S.sim_ = P.sim;
  const c = lee('sim', null); if (c?.f === f) return S.sim_ = c.s;
  S.sim_ = N.simular({ partidos: S.partidos, ids: IDS, modelo: S.modelo, n: 10000 }); guarda('sim', { f, s: S.sim_ }); return S.sim_;
}
// La meta de cada equipo: ser campeón si ya casi seguro acaba entre los cinco primeros; si no, entrar en ellos
export const metaDe = i => { const e = sim().eq[i]; return e.top5 >= .97 ? { k: 'camp', corte: 1, t: 'acabar primero', de: 'de acabar primero', v: e.camp } : { k: 'top5', corte: 5, t: 'acabar entre los cinco primeros', de: 'de acabar entre los cinco primeros', v: e.top5 }; };
export function calculaPalancas(i, n = 10000) {
  const px = proximos(i)[0]; if (!px) return null; const corte = metaDe(i).corte;
  const mira = S.partidos.filter(p => !N.jugado(p) && p.j <= px.j).map(p => p.id), b = { partidos: S.partidos, ids: IDS, modelo: S.modelo, foco: i, corte, n };
  const R = N.palancas({ ...b, mira }), k = corte === 1 ? 'camp' : 'top5';
  const junto = q => N.simular({ partidos: S.partidos, ids: IDS, modelo: S.modelo, n, fijos: Object.fromEntries(mira.map(id => [id, Object.entries(R.por[id]).sort((x, y) => q * (y[1] - x[1]))[0][0]])) }).eq[i][k];
  return { base: R.base, por: R.por, delante: R.delante, cara: junto(1), cruz: junto(-1) };
}
export function palancas(i = S.yo, soloSiEsta = false) {
  if (S.pal_[i]) return S.pal_[i]; const f = firma(), P = DATOS.prevision; if (P?.f === f && P.pal[i]) return S.pal_[i] = P.pal[i];
  if (soloSiEsta) return null; return S.pal_[i] = calculaPalancas(i);
}
// A quién animar, ordenado: los partidos propios, los que ayudan y los que dan igual (menos de un punto entre el mejor y el peor resultado).
// El orden lo da el peso: cuánto suele mover cada partido las opciones, contando lo probable que es cada resultado.
export function apoyos(i = S.yo, soloSiEsta) {
  const px = proximos(i)[0], A = px && palancas(i, soloSiEsta); if (!A) return null;
  const es = p => p.a === i || p.b === i, l = Object.entries(A.por).filter(([id]) => S.porId[id] && !N.jugado(S.porId[id])).map(([id, v]) => {
    const p = S.porId[id], s = es(p) ? (p.a === i ? '1' : '2') : ['1', 'X', '2'].sort((a, b) => v[b] - v[a])[0], mal = Math.min(v['1'], v.X, v['2']), q = pron(p), pr = { 1: q.p1, X: q.px, 2: q.p2 };
    return { p, v, s, prob: pr[s], favorito: q.fav === s, bien: v[s], mal, va: v[s] - mal, peso: Math.sqrt(['1', 'X', '2'].reduce((a, k) => a + pr[k] * (v[k] - A.base) ** 2, 0)), con: s === '1' ? p.a : s === '2' ? p.b : null, contra: s === '1' ? p.b : s === '2' ? p.a : null };
  }).sort((a, b) => b.peso - a.peso);
  return { ...A, prox: px, mios: l.filter(x => es(x.p)).sort((a, b) => (b.p.id === px.id) - (a.p.id === px.id)), otros: l.filter(x => !es(x.p) && x.va >= .01), igual: l.filter(x => !es(x.p) && x.va < .01) };
}
export const previo = j => (S.ant_ ||= {})[j] ||= N.ajustar(S.partidos.filter(p => p.j < j), IDS); // el modelo con lo que se sabía antes de una jornada
export const sorpresas = () => S.sor_ ||= S.partidos.filter(p => N.jugado(p) && p.j > 5).map(p => { const q = N.pronostico(previo(p.j), p.a, p.b), s = N.signo(p); return { p, s, v: s === '1' ? q.p1 : s === 'X' ? q.px : q.p2 }; }).sort((a, b) => a.v - b.v);

/* ---------- tarjetas, contadas por equipo ---------- */
export function tarjetas(i) {
  const t = S.tarjetas?.equipos?.[i]; if (!t) return null; const s = Object.values(t.por).reduce((a, v) => a.map((x, k) => x + v[k]), [0, 0, 0]), n = S.hist[i].filter(m => m.p.j <= S.tarjetas.hasta).length || 1;
  return { am: s[0], dob: s[1], roj: s[2], puntos: s[0] + 3 * s[1] + 5 * s[2], porP: (s[0] + 3 * s[1] + 5 * s[2]) / n, por: t.por, bajas: t.bajas, aper: t.aper, n };
}

/* ---------- lo que cuentan los números ---------- */
const ORM = ['', 'mejor', 'segundo', 'tercer', 'cuarto', 'quinto', 'sexto', 'séptimo', 'octavo', 'noveno', 'décimo', 'undécimo', 'duodécimo', 'decimotercer', 'decimocuarto', 'decimoquinto', 'peor'];
const lugar = (n, fem) => `${fem ? 'la' : 'el'} ${fem ? ORM[n].replace(/tercer$/, 'tercera').replace(/o$/, 'a') : ORM[n]}`;
export const rango = (f, i, asc) => IDS.filter(k => asc ? f(k) < f(i) : f(k) > f(i)).length + 1;
export function frases(i) { // [cifra, texto, interés]
  const h = S.hist[i], R = N.rachas(h), C = N.cifras(h), casa = h.filter(m => m.casa), fuera = h.filter(m => !m.casa), o = []; if (!h.length) return o;
  const lider = f => IDS.every(k => k === i || f(k) < f(i)), v = (l, r) => l.filter(m => m.r === r).length;
  if (R.ganando.act >= 3) o.push([R.ganando.act, `victorias seguidas${lider(k => N.rachas(S.hist[k]).ganando.act) ? ', la mejor racha del grupo ahora mismo' : ''}`, R.ganando.act + 5]);
  if (R.invicto.act >= 3 && R.invicto.act > R.ganando.act) o.push([R.invicto.act, R.invicto.act === h.length ? 'partidos y ninguna derrota' : `partidos seguidos sin perder${lider(k => N.rachas(S.hist[k]).invicto.act) ? ', la mejor racha del grupo ahora mismo' : ''}`, R.invicto.act + 3]);
  if (R.sinGanar.act >= 3) o.push([R.sinGanar.act, 'partidos seguidos sin ganar', R.sinGanar.act + 3]);
  if (R.aCero.act >= 2) o.push([R.aCero.act, 'partidos seguidos sin encajar', R.aCero.act + 5]);
  if (R.sinMarcar.act >= 2) o.push([R.sinMarcar.act, 'partidos seguidos sin marcar', R.sinMarcar.act + 5]);
  if (casa.length > 2 && casa.every(m => m.r !== 'P')) o.push([0, `derrotas en casa: ${plural(v(casa, 'G'), 'victoria', 'victorias')} y ${plural(v(casa, 'E'), 'empate', 'empates')} en ${casa.length} partidos`, 8]);
  if (casa.length > 2 && casa.every(m => m.r === 'P')) o.push([casa.length, 'derrotas en casa, todas las que ha jugado', 8]);
  if (fuera.length > 2 && fuera.every(m => m.r !== 'P')) o.push([0, `derrotas fuera en ${fuera.length} salidas`, 8]);
  if (fuera.length > 2 && fuera.every(m => m.r === 'P')) o.push([fuera.length, 'derrotas fuera, todas las salidas que ha hecho', 7]);
  if (S.fila[i].e >= 3 && lider(k => S.fila[k].e)) o.push([S.fila[i].e, 'empates: nadie empata más en el grupo', 9]);
  const der = h.filter(m => m.r === 'P'); if (der.length && der.length <= 3 && h.length > 6) o.push([der.length, `${der.length === 1 ? 'derrota' : 'derrotas'} en toda la liga${der.length > 1 && der.every(m => !m.casa) ? ', siempre fuera' : der.length > 1 && der.every(m => m.casa) ? ', siempre en casa' : ''}: con ${lista(der.map(m => nomT(m.rival)))}`, 7.5]);
  const gf = k => S.fila[k].gf / (S.fila[k].pj || 1), gc = k => S.fila[k].gc / (S.fila[k].pj || 1);
  o.push([n1(C.gfm), `goles por partido, ${lugar(rango(gf, i), 0)} ataque del grupo`, 9 - rango(gf, i) / 2]);
  o.push([n1(C.gcm), `goles encajados por partido, ${lugar(rango(gc, i, true), 1)} defensa del grupo`, 8 - rango(gc, i, true) / 2]);
  return o.sort((a, b) => b[2] - a[2]);
}
