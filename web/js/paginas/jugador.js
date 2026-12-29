// La plantilla de cada equipo y la página de cada jugador. Todo sale de las actas de la federación.
import { S, N, nom, nomT, n1, plural } from '../liga.js';
import { esc, panel, insignia, frasesHtml, gep, tinte } from '../piezas.js';
import { camiseta } from '../camisetas.js';
import { escudo } from '../escudos.js';
import { jugadores, empareja } from '../jugadores.js';
import { ui } from '../ui.js';
import { BALON } from './acta.js';

let de = null, J = {};
const todos = () => { if (de !== S.actas) { de = S.actas; J = jugadores(S.actas, S.partidos); } return J; };
const conFicha = i => S.hist[i].filter(m => S.actas?.[m.p.id]?.v >= 3), miles = v => v.toLocaleString('es-ES', { useGrouping: 'always' });
// La ficha de alguien de la lista de goleadores (x.g) o de la de tarjetas (x.am), si se sabe con seguridad quién es
let fichas = null, deQuien = null;
export function fichaDe(x) {
  if (!S.actas) return 0; const J = Object.values(todos());
  if (!fichas || deQuien !== S.actas || fichas.l !== S.marcan) {
    deQuien = S.actas; fichas = { l: S.marcan, m: new Map() };
    for (const i of Object.keys(S.hist)) { const suyos = J.filter(j => j.e === i), todo = conFicha(i).length === S.hist[i].length; for (const [l, f] of [[S.marcan, (a, j) => a.g === j.g], [S.castigos, (a, j) => a.am === j.am && a.ex === j.ro]]) for (const [a, id] of empareja(l.filter(a => a.e === i), suyos, f, todo)) fichas.m.set(a, id); }
  }
  return fichas.m.get(x) || 0;
}
export const adonde = x => { const id = fichaDe(x); return id ? `#jugador-${id}` : `#equipo-${x.e}`; }; // para las filas enteras
export const conLink = x => { const id = fichaDe(x); return id ? `<a class="ju" href="#jugador-${id}">${esc(x.n)}</a>` : esc(x.n); };
export const fuente = (i, a = conFicha(i).length) => { const b = S.hist[i].length; return `<p class="nota">${a < b ? `Contados ${a} de los ${b} partidos del equipo: ${b - a === 1 ? 'falta el acta de uno' : `faltan las actas de ${b - a}`}. ` : ''}Según las actas de la <a href="https://www.asturfutbol.es/" target="_blank" rel="noopener">Federación Asturiana</a>.</p>`; };

const deBanquillo = j => j.pj - j.tit;
const filaJug = j => `<a class="suyo gol juga" href="#jugador-${j.id}"><b class="dor">${j.d || ''}</b><span class="q"><b>${esc(j.n)}</b><span>${j.pj ? `${plural(j.pj, 'partido', 'partidos')}, ${j.tit} de titular` : `${plural(j.conv, 'convocatoria', 'convocatorias')}, sin jugar`}</span></span><span class="r p">${j.min ? `${miles(j.min)} min` : ''}</span></a>`;
export function plantilla(i) {
  if (!S.conActa.size) return ''; if (!S.actas) return panel.o(3)('Plantilla', '<p class="nota" style="min-height:420px">Un momento…</p>');
  const l = Object.values(todos()).filter(j => j.e === i).sort((a, b) => b.min - a.min || b.conv - a.conv || a.n.localeCompare(b.n, 'es')), n = ui.plTodos ? l.length : 11; if (!l.length) return '';
  return panel.o(3)('Plantilla', `<div class="lista">${l.slice(0, n).map(filaJug).join('')}</div>${n < l.length ? `<div class="bots"><button class="bot sec" data-pltodos>Ver los ${l.length}</button></div>` : ''}${fuente(i)}`);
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
const hizo = m => !m.r ? 'No jugó' : m.tit ? (m.min >= 90 ? 'Titular, todo el partido' : `Titular, ${plural(m.min, 'minuto', 'minutos')}`) : `Entró en el ${Math.floor(m.r[0])}, ${plural(m.min, 'minuto', 'minutos')}`;
const marcas = m => `${m.g ? `<span class="tan">${BALON}${m.g > 1 ? m.g : ''}<span class="sr">${m.g === 1 ? ' un gol' : ' goles'}</span></span>` : ''}${m.am ? `<i class="tar"></i>${m.am > 1 ? '<i class="tar"></i>' : ''}<span class="sr">amarilla</span>` : ''}${m.ro ? '<i class="tar r"></i><span class="sr">expulsión</span>' : ''}`;

export function jugador(arg) {
  if (!S.actas && S.conActa.size) return { titulo: 'Jugador', nav: 'equipos', html: '<div class="cuerpo"><section class="panel" style="min-height:70vh"><h1>Un momento…</h1></section></div>' };
  const j = todos()[arg]; if (!j) return null; const i = j.e, por = Object.fromEntries(j.l.map(m => [m.p.id, m]));
  // El aviso de sanción sale de los comunicados, que van por nombre: solo si no hay dos iguales en el equipo
  const c = S.castigos.filter(x => x.e === i && x.n === j.n), solo = c.length === 1 && Object.values(J).filter(x => x.e === i && x.n === j.n).length === 1 ? c[0] : null, aviso = solo?.pend ? `Sancionado: ${solo.pend === 1 ? 'le queda' : 'le quedan'} ${plural(solo.pend, 'partido', 'partidos')}.` : solo?.aper ? 'Está a una amarilla de la sanción.' : '';
  const ps = N.orden([...new Map([...conFicha(i).map(m => m.p), ...j.l.map(m => m.p)].map(p => [p.id, p])).values()]).reverse(), fila = p => {
    const m = por[p.id], casa = m ? m.casa : p.a === i, r = casa ? p.b : p.a, gf = casa ? p.x : p.y, gc = casa ? p.y : p.x;
    return `<a class="suyo${m?.r ? '' : ' fuera'}" href="#partido-${p.id}">${gep(gf > gc ? 'G' : gf < gc ? 'P' : 'E')}${escudo(r, 28)}<span class="q"><b>${nomT(r)}</b><span>J${p.j}. ${m ? hizo(m) : 'No convocado'}</span></span><span class="r hizo">${m ? marcas(m) : ''}<span>${p.x}–${p.y}</span></span></a>`;
  };
  const html = `${insignia(i, `<h1>${esc(j.n)}</h1><p><a href="#equipo-${i}">${nomT(i)}</a>${j.d ? `, dorsal ${j.d}` : ''}.</p>${aviso ? `<p><b>${aviso}</b></p>` : ''}`)}
<div class="cuerpo dos"><div class="col">
  ${panel('Esta temporada', `${totales(j)}${fuente(i)}`)}
  ${j.pj ? panel('En detalle', frasesHtml(detalles(j))) : ''}
</div><div class="col">
  ${panel('Partido a partido', `<div class="lista">${ps.map(fila).join('')}</div>`)}
</div></div>`;
  return { titulo: `${j.n}, ${nom(i)}`, nav: 'equipos', html };
}
