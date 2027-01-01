// La plantilla de cada equipo y la página de cada jugador. Todo sale de las actas de la federación.
import { S, N, LIGA, nom, nomT, plural } from '../liga.js';
import { esc, panel, insignia, frasesHtml, gep, tinte, estrella } from '../piezas.js';
import { camiseta } from '../camisetas.js';
import { escudo } from '../escudos.js';
import { jugadores, empareja, conApellido, mismoApellido } from '../jugadores.js';
import { ui } from '../ui.js';
import { BALON } from './acta.js';

export const conFicha = i => S.hist[i].filter(m => S.actas?.[m.p.id]?.v >= 3);
export const miles = v => v.toLocaleString('es-ES', { useGrouping: 'always' });
let de = [], J = {}, fichas = new Map();
function todos() {
  if (de[0] === S.actas && de[1] === S.marcan) return J;
  de = [S.actas, S.marcan]; J = jugadores(S.actas, S.partidos); fichas = new Map(); const corto = new Map(Object.values(J).filter(j => !j.n.trim().includes(' ')).map(j => [j.id, j.n]));
  for (const i of Object.keys(S.hist)) {
    const suyos = Object.values(J).filter(j => j.e === i), todo = conFicha(i).length === S.hist[i].length;
    // Primero los comunicados, que traen el nombre oficial; La Mina completa los que falten y pone las tildes
    for (const [l, f] of [[S.castigos, (a, j) => a.am === j.am && a.ex === j.ro], [S.marcan, (a, j) => a.g === j.g]]) for (const [a, id] of empareja(l.filter(a => a.e === i), suyos, f, todo)) {
      fichas.set(a, id); const j = J[id], c = corto.get(id); if (c && (j.n === c || mismoApellido(j.n, a.n))) j.n = conApellido(c, a.n);
    }
  }
  return J;
}
// La ficha de alguien de la lista de goleadores (x.g) o de la de tarjetas (x.am), si se sabe con seguridad quién es
export const fichaDe = x => S.actas ? (todos(), fichas.get(x) || 0) : 0;
// El nombre de alguien de un acta, con el apellido si allí no viene
export const nombreDe = (n, id) => todos()[id]?.n || n;
export const quien = id => todos()[id];
export const adonde = x => { const id = fichaDe(x); return id ? `#jugador-${id}` : `#equipo-${x.e}`; }; // para las filas enteras
export const conLink = x => { const id = fichaDe(x); return id ? `<a class="ju" href="#jugador-${id}">${esc(x.n)}</a>` : esc(x.n); };
export const fuente = (i, a = conFicha(i).length) => { const b = S.hist[i].length; return `<p class="nota">${a < b ? `Contados ${a} de los ${b} partidos del equipo: ${b - a === 1 ? 'falta el acta de uno' : `faltan las actas de ${b - a}`}. ` : ''}Según las actas de la <a href="https://www.asturfutbol.es/" target="_blank" rel="noopener">Federación Asturiana</a>.</p>`; };

export const todosLosJugadores = () => Object.values(todos());
const deBanquillo = j => j.pj - j.tit;
const filaJug = j => `<a class="suyo gol juga" href="#jugador-${j.id}"><b class="dor">${j.d || ''}</b><span class="q"><b>${esc(j.n)}</b><span>${j.pj ? `${plural(j.pj, 'partido', 'partidos')}, ${j.tit} de titular` : `${plural(j.conv, 'convocatoria', 'convocatorias')}, sin jugar`}</span></span><span class="r p">${j.min ? `${miles(j.min)} min` : ''}</span></a>`;
export function plantilla(i) {
  if (!S.conActa.size) return ''; if (!S.actas) return panel('Plantilla', '<p class="nota" style="min-height:420px">Un momento…</p>');
  const l = Object.values(todos()).filter(j => j.e === i).sort((a, b) => b.min - a.min || b.conv - a.conv || a.n.localeCompare(b.n, 'es')), n = ui.plTodos ? l.length : 11; if (!l.length) return '';
  return panel('Plantilla', `<div class="lista">${l.slice(0, n).map(filaJug).join('')}</div>${n < l.length ? `<div class="bots"><button class="bot sec" data-pltodos>Ver los ${l.length}</button></div>` : ''}${fuente(i)}`);
}

/* ---------- los totales, cada uno con su dibujo ---------- */
const trazo = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const LISTA = trazo('<rect x="5" y="5" width="14" height="16" rx="1.5"/><path d="M9 6.5v-3h6v3zM8.5 13.5l2.5 2.5 4.5-5"/>'), CAMPO = trazo('<rect x="2.5" y="5" width="19" height="14" rx="1"/><path d="M12 5v14M2.5 9H6v6H2.5M21.5 9H18v6h3.5"/><circle cx="12" cy="12" r="2.4"/>');
const RELOJ = trazo('<circle cx="12" cy="13" r="8"/><path d="M12 8.5V13l3 2M9.5 2.5h5M12 2.5V5"/>'), CAMBIO = trazo('<path class="en" d="M7.5 20V5M3.5 9l4-4 4 4"/><path class="sa" d="M16.5 4v15M12.5 15l4 4 4-4"/>');
const dato = (dibujo, v, t) => `<div class="${v === 0 ? 'cero' : ''}"><span class="dib">${dibujo}</span><span><b>${v}</b><span>${t}</span></span></div>`;
function totales(j) {
  const p = Math.min(100, Math.round(100 * j.min / (90 * conFicha(j.e).length || 1)));
  return `<div class="datos">${`<div class="ancha"><span class="dib">${RELOJ}</span><span><b>${miles(j.min)}</b><span>${j.min === 1 ? 'minuto' : 'minutos'}, el ${p} % de los de su equipo</span><i class="via" aria-hidden="true"><i style="width:${p}%;background:${tinte(j.e)}"></i></i></span></div>`}
  ${dato(LISTA, j.conv, j.conv === 1 ? 'vez convocado' : 'veces convocado')}${dato(CAMPO, j.pj, j.pj === 1 ? 'partido jugado' : 'partidos jugados')}${dato(camiseta(j.e, 38), j.tit, 'de titular')}${dato(CAMBIO, deBanquillo(j), 'desde el banquillo')}</div>
  <div class="datos tres">${dato(BALON, j.g, j.g === 1 ? 'gol' : 'goles')}${dato('<i class="tar"></i>', j.am, j.am === 1 ? 'amarilla' : 'amarillas')}${dato('<i class="tar r"></i>', j.ro, j.ro === 1 ? 'expulsión' : 'expulsiones')}</div>`;
}
function detalles(j) {
  const o = [], t = j.l.filter(m => m.tit), r = k => t.filter(m => m.res === k).length;
  if (j.pj) o.push([Math.round(j.min / j.pj), 'minutos de media cuando juega']);
  if (j.g) o.push([Math.round(j.min / j.g), `minutos por gol${j.pen ? `; ${j.pen === j.g ? (j.g === 1 ? 'fue de penalti' : 'todos de penalti') : `${j.pen} de penalti`}` : ''}`]);
  if (j.pp) o.push([j.pp, j.pp === 1 ? 'gol en propia puerta' : 'goles en propia puerta']);
  if (t.length) o.push([r('G'), `${r('G') === 1 ? 'victoria' : 'victorias'} cuando sale de titular, con ${plural(r('E'), 'empate', 'empates')} y ${plural(r('P'), 'derrota', 'derrotas')}`]);
  if (j.pj) o.push([`${j.con}–${j.contra}`, 'goles a favor y en contra de su equipo mientras está en el campo']);
  return o;
}

/* ---------- partido a partido, dibujado ---------- */
const figura = d => `<svg class="fig" viewBox="0 0 44 44" aria-hidden="true">${d}</svg>`;
const FIG = {
  titular: figura('<circle class="cab" cx="27" cy="7.5" r="4.6"/><path d="M27 16.5l6 4.5 5.5-3.5M22 17l-8 2.5-2 6M20 28l8.5 3.5-2 9M18.5 28l-3.5 7.5-8 1"/><path class="cam" d="M24.5 17l-4 9"/><circle class="bal" cx="37.5" cy="37.5" r="4.3"/>'),
  entra: figura('<circle class="cab" cx="17" cy="7.5" r="4.6"/><path d="M11 17.5l-2 9.5M23 17.5l2 9.5M14.5 29v11.5M19.5 29v11.5"/><path class="cam" d="M17 18v8.5"/><path class="en" d="M36 29V13M30.5 18.5l5.5-5.5 5.5 5.5"/>'),
  banquillo: figura('<path class="fino" d="M5 5.5h25c6 0 10 4 10 10V41"/><circle class="cab" cx="25" cy="13.5" r="4.4"/><path d="M26 33H14.5L13 41M25 23.5L18.5 28"/><path class="cam" d="M27.5 23.5V30"/><path class="fino" d="M20 37.5h20M32 37.5V41"/>'),
  no: figura('<path class="fino" d="M22 14.5c0-3 3.8-3 3.8-6a3.8 3.8 0 0 0-7.6 0M16 15.5L5.5 21 9 28.5l4.5-2V40h17V26.5l4.5 2 3.5-7.5L28 15.5c-1.5 3.5-10.5 3.5-12 0z"/>'),
};
const min90 = t => Math.min(90, Math.floor(t));
const MARCA = { g: BALON, o: BALON.replace('balon', 'balon pp'), a: '<i class="tar"></i>', r: '<i class="tar r"></i>', d: '<i class="tar d"></i>', en: '<i class="fle">↑</i>', sa: '<i class="fle sa">↓</i>' };
const DICE = { g: 'gol', o: 'gol en propia puerta', a: 'amarilla', r: 'expulsión', d: 'segunda amarilla y expulsión' };
const dicho = m => m.hechos.map(([t, k]) => `${DICE[k]} en el ${min90(t)}`).join(', ');
// Los 90 minutos: en color, el rato que estuvo en el campo. Las flechas van siempre en su minuto; los goles y las tarjetas, también,
// y si caen casi a la vez se separan un poco, sin salirse nunca de ese rato
function noventa(m) {
  const [en, sa] = m.r.map(t => min90(t) / 0.9), echado = m.hechos.some(([, k]) => k === 'r' || k === 'd'), doble = m.hechos.find(([, k]) => k === 'd');
  // Dos amarillas en el mismo minuto se ven ya en la doble: no hace falta la primera
  const l = m.hechos.filter(([t, k]) => !(k === 'a' && doble && min90(t) === min90(doble[0]))).sort((a, b) => a[0] - b[0]), BORDE = Math.min(4, (sa - en) / 2), [lo, hi] = [en + BORDE, echado ? sa : sa - BORDE], aire = Math.min(8.5, (hi - lo) / (l.length - 1 || 1)), x = l.map(([t]) => Math.max(lo, min90(t) / 0.9));
  for (let k = 1; k < x.length; k++) x[k] = Math.max(x[k], x[k - 1] + aire);
  for (let k = x.length - 1, tope = hi; k >= 0; k--, tope -= aire) x[k] = Math.min(x[k], tope);
  const pon = (v, k) => `<span class="${k}" style="left:${v.toFixed(1)}%">${MARCA[k]}</span>`;
  return `<span class="noventa" aria-hidden="true"><i class="rato" style="left:${en.toFixed(1)}%;width:${Math.max(3, sa - en).toFixed(1)}%"></i>${m.tit ? '' : pon(en, 'en')}${m.r[1] < Infinity && !echado ? pon(sa, 'sa') : ''}${l.map(([, k], n) => pon(x[n], k)).join('')}</span>`;
}
// `de`: el nombre del rival y el enlace, si es de otra categoría
export function filaPartido(p, i, m, de = {}) {
  const casa = m ? m.casa : p.a === i, r = casa ? p.b : p.a, gf = casa ? p.x : p.y, gc = casa ? p.y : p.x, min = m?.r && plural(m.min, 'minuto', 'minutos');
  const roja = m?.hechos.find(([, k]) => k !== 'g' && k !== 'o' && k !== 'a')?.[1], que = !m ? 'No convocado' : !m.r ? `En el banquillo, no jugó${m.hechos.length ? `: ${dicho(m)}` : ''}` : m.tit ? (m.min >= 90 && !roja ? 'Titular, todo el partido' : `Titular, ${min}`) : `Salió del banquillo, ${min}`, echan = m?.r && roja ? ` Expulsado${roja === 'd' ? ' por dos amarillas' : ''}.` : '';
  return `<a class="jp${m?.r ? '' : ' sin'}" href="${de.href || `#partido-${p.id}`}">${FIG[!m ? 'no' : !m.r ? 'banquillo' : m.tit ? 'titular' : 'entra']}<span class="riv">${escudo(r, 24)}<b>${de.n || nomT(r)}</b><span class="r">${p.x}–${p.y}</span>${gep(gf > gc ? 'G' : gf < gc ? 'P' : 'E')}</span>${m?.r ? noventa(m) : ''}<span class="que">J${p.j}. ${que}.${echan}${m?.r && m.hechos.length ? `<span class="sr"> ${dicho(m)}</span>` : ''}</span></a>`;
}

// El aviso de sanción sale de los comunicados, que van por nombre: solo si no hay dos iguales en el equipo
export function avisoDe(j) {
  const c = S.castigos.filter(x => x.e === j.e && x.n === j.n), solo = c.length === 1 && Object.values(J).filter(x => x.e === j.e && x.n === j.n).length === 1 ? c[0] : null;
  return solo?.pend ? `Sancionado: ${solo.pend === 1 ? 'le queda' : 'le quedan'} ${plural(solo.pend, 'partido', 'partidos')}.` : solo?.aper ? 'Está a una amarilla de la sanción.' : '';
}
export function jugador(arg) {
  if (!S.actas && S.conActa.size) return { titulo: 'Jugador', nav: 'equipos', html: '<div class="cuerpo"><section class="panel" style="min-height:70vh"><h1>Un momento…</h1></section></div>' };
  const j = todos()[arg]; if (!j) return null; const i = j.e, por = Object.fromEntries(j.l.map(m => [m.p.id, m])), aviso = avisoDe(j);
  const ps = N.orden([...new Map([...conFicha(i).map(m => m.p), ...j.l.map(m => m.p)].map(p => [p.id, p])).values()]).reverse();
  const html = `${insignia(i, `<h1>${esc(j.n)}</h1><p><a href="#equipo-${i}">${nomT(i)}</a>${j.d ? `, dorsal ${j.d}` : ''}.</p>${aviso ? `<p><b>${aviso}</b></p>` : ''}<div class="bots">${estrella(`jugador-${LIGA.id}-${j.id}`, { t: 'Favorito' })}</div>`)}
<div class="cuerpo dos"><div class="col">
  ${panel('Esta temporada', `${totales(j)}${fuente(i)}`)}
  ${j.pj ? panel('En detalle', frasesHtml(detalles(j))) : ''}
</div><div class="col">
  ${panel('Partido a partido', `<div class="lista" style="--t:${tinte(i)}">${ps.map(p => filaPartido(p, i, por[p.id])).join('')}</div><p class="nota">La barra son los 90 minutos: en color, los que estuvo en el campo.</p>`)}
</div></div>`;
  return { titulo: `${j.n}, ${nom(i)}`, nav: 'equipos', html };
}
