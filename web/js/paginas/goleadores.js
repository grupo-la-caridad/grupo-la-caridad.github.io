// Las listas de jugadores del grupo. La de goleadores del Grupo 3 es de La Mina del Fútbol, que la pone al día los miércoles; las demás salen de las actas, y la de tarjetas, de los comunicados (está en estadisticas.js).
import { S, N, IDS, nom, nomT, el, delC, pc, plural, lista as enLista, marcan, sinDueno, MINA } from '../liga.js';
import { esc, titulo, pestanas, panel, barraEq, mio } from '../piezas.js';
import { escudo } from '../escudos.js';
import { ui, ganchos } from '../ui.js';
import { deSuplente, porOrden } from '../jugadores.js';
import { adonde, conLink, todosLosJugadores } from './jugador.js';
import { vTarjetas } from './estadisticas.js';

export const PEST = [['goles', 'Equipos'], ['goleadores', 'Jugadores'], ['rachas', 'Rachas']];
// Donde los goleadores se cuentan de las actas, mientras falten bastantes por leer las cuentas engañan
const A_MEDIAS = () => S.deActas && S.conActa.size < S.partidos.filter(N.jugado).length * 0.85;
const AVISO = () => `De momento, solo con ${S.conActa.size} de los ${S.partidos.filter(N.jugado).length} partidos jugados. Las actas que faltan se van leyendo poco a poco.`;
const LEIDAS = () => { const n = S.partidos.filter(N.jugado).length, c = S.conActa.size; return c < n ? ` Se han leído ${c} de ${n}.` : ''; };
export const deMina = () => S.deActas ? `<p class="nota">Según las actas de la <a href="https://www.asturfutbol.es/" target="_blank" rel="noopener">Federación Asturiana</a>.${LEIDAS()}</p>` : `<p class="nota">Goleadores de <a href="${MINA}" target="_blank" rel="noopener">La Mina del Fútbol</a>${S.marcanHasta ? `, hasta la jornada ${S.marcanHasta}` : ''}.</p>`;
const resto = n => n > 0 ? ` ${n === 1 ? 'Hay un gol más' : `Hay ${n} goles más`} sin goleador en la lista: en propia puerta o sin apuntar.` : '';

// Una bola por gol, como en «Gol a gol»
const bolas = x => `<i class="bolas" style="--g:${x.g}"></i>`, cuantos = x => `${x.g}<span class="sr"> ${x.g === 1 ? 'gol' : 'goles'}</span>`;
export const filaGol = x => `<a class="suyo gol con-pu${mio(x.e) ? ' mio' : ''}" href="${adonde(x)}"><span class="jn">${x.pos}</span>${escudo(x.e, 28)}<span class="q"><b>${esc(x.n)}</b><span class="s"><span>${nomT(x.e)}</span>${bolas(x)}</span></span><span class="r">${cuantos(x)}</span></a>`;
// Los de un mismo equipo no repiten el escudo
export const suyosGol = l => `<ul class="lista cortas${l.length && mio(l[0].e) ? ' mio' : ''}">${l.map(x => `<li><span>${conLink(x)}</span>${bolas(x)}<b>${cuantos(x)}</b></li>`).join('')}</ul>`;
export function listaGoleadores() {
  const e = ui.golE, l = e ? marcan(e) : S.marcan; let n = l.length;
  if (!e && !ui.golTodos) { n = Math.min(15, n); while (n < l.length && n < 25 && l[n].g === l[n - 1].g) n++; } // sin dejar fuera a un empatado
  return `<h2>${e ? `${plural(l.length, 'jugador ha', 'jugadores han')} marcado con ${esc(el(e))}` : 'Máximos goleadores'}</h2>${e ? suyosGol(l) : `<div class="lista">${l.slice(0, n).map(filaGol).join('')}</div>`}${n < l.length ? `<div class="bots"><button class="bot sec" data-goltodos>Ver los ${l.length}</button></div>` : ''}<p class="nota">Cada bola es un gol.${resto(e ? sinDueno(e) : IDS.reduce((a, i) => a + sinDueno(i), 0))}</p>`;
}
// Los de un equipo: con dos goles o más, uno por fila; los de un gol, juntos
export function deEquipo(i) {
  const l = marcan(i), v = l.filter(x => x.g > 1), u = l.filter(x => x.g === 1); if (!l.length) return '';
  return `${v.length ? suyosGol(v) : ''}<p>${u.length ? `Con un gol, ${enLista(u.map(conLink))}.` : ''}${resto(sinDueno(i))}</p>${deMina()}`;
}
// Los de los dos rivales, uno frente a otro
export const deDos = (a, b) => `<div class="cabdos"><span>${escudo(a, 26)}${nomT(a)}</span><span>${nomT(b)}${escudo(b, 26)}</span></div><div class="dosl">${[a, b].map(i => `<ul>${marcan(i).slice(0, 5).map(x => `<li><b>${x.g}</b><span>${conLink(x)}</span></li>`).join('')}</ul>`).join('')}</div>${deMina()}`;

/* ---------- las otras listas ---------- */
const LISTAS = [['', 'Goles'], ['tarjetas', 'Tarjetas'], ['minutos', 'Minutos'], ['ritmo', 'Minutos por gol'], ['banquillo', 'Desde el banquillo']], miles = v => v.toLocaleString('es-ES', { useGrouping: 'always' });
export const botones = q => `<nav class="cinco" aria-label="Qué lista">${LISTAS.map(([k, t]) => `<a class="ficha" href="#goleadores${k && `-${k}`}" ${k === q ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
function otraLista(q, pest) {
  const J = S.actas ? todosLosJugadores() : [], min = Math.max(2, Math.ceil(S.ult / 4)); // los goles que hacen falta para entrar en la de minutos por gol suben con la temporada
  const [h1, texto, l, dato] = {
    minutos: ['Los que más juegan', 'Minutos de cada uno en el campo, sin contar el descuento.', porOrden(J.filter(j => j.min), j => j.min), j => `${plural(j.pj, 'partido', 'partidos')}, ${j.tit} de titular`],
    ritmo: ['Los que antes marcan', `Cada cuántos minutos mete un gol cada uno. Solo salen los que llevan ${min} o más.`, porOrden(J.filter(j => j.g >= min), j => Math.round(j.min / j.g), true), j => `${j.g} goles en ${miles(j.min)} minutos`],
    banquillo: ['Salen y marcan', 'Goles de los que empezaron el partido en el banquillo.', porOrden(J.filter(j => deSuplente(j).g), j => deSuplente(j).g), j => `salió en ${plural(deSuplente(j).n, 'partido', 'partidos')}`]
  }[q];
  // Quince, y si ninguno es del equipo que se sigue, también el primero que tenga
  const n = Math.min(15, l.length), suyo = l.slice(0, n).some(x => mio(x.j.e)) ? null : l.find(x => mio(x.j.e)), salen = suyo ? [...l.slice(0, n), suyo] : l.slice(0, n);
  const fila = ({ j, v, pos }) => `<a class="suyo gol con-pu${mio(j.e) ? ' mio' : ''}" href="#jugador-${j.id}"><span class="jn">${pos}</span>${escudo(j.e, 28)}<span class="q"><b>${esc(j.n)}</b><span>${nomT(j.e)}, ${dato(j)}</span></span><span class="r">${miles(v)}</span></a>`;
  return { titulo: h1, nav: 'goles', html: `${titulo(h1, A_MEDIAS() ? AVISO() : texto, { pest })}<div class="cuerpo">${panel('', `${botones(q)}${S.actas || !S.conActa.size ? (salen.length ? `<div class="lista">${salen.map(fila).join('')}</div>` : '<p>Todavía no hay ninguno.</p>') : '<p class="nota" style="min-height:800px">Un momento…</p>'}<p class="nota">Según las actas de la <a href="https://www.asturfutbol.es/" target="_blank" rel="noopener">Federación Asturiana</a>.</p>`, { cl: 'de-dos' })}</div>` };
}

export function goleadores(q = '') {
  const l = S.marcan, pest = pestanas(PEST, 'goleadores'); if (q === 'tarjetas') { const v = vTarjetas(); if (v) return v; } else if (q && LISTAS.some(([k]) => k === q)) return otraLista(q, pest);
  if (!l.length) return { titulo: 'Goleadores', nav: 'goles', html: `${titulo('Goleadores', S.deActas ? 'La lista sale de las actas de la federación.' : 'La lista llega de La Mina del Fútbol.', { pest })}<div class="cuerpo">${panel('Todavía no ha llegado', `${botones('')}${S.deActas ? '' : `<p>Mientras tanto, está en su página.</p><div class="bots"><a class="bot sec" href="${MINA}" target="_blank" rel="noopener">Ver los goleadores en La Mina</a></div>`}`)}</div>` };
  const top = l.filter(x => x.pos === 1), seg = l.filter(x => x.pos === top.length + 1), quienes = (v, n = 3) => v.length > n ? `${v.length} jugadores` : enLista(v.map(conLink));
  // Qué parte de los goles de cada equipo son de su goleador
  const peso = IDS.map(i => { const m = marcan(i), t = m.reduce((a, x) => a + x.g, 0) + sinDueno(i), p = m.filter(x => x.g === m[0].g); return { i, t, p, g: m[0]?.g, v: m.length ? m[0].g / t : 0, n: m.length }; }).filter(x => x.n).sort((a, b) => b.v - a.v || S.fila[a.i].pos - S.fila[b.i].pos);
  const uno = peso.filter(x => x.p.length === 1), d = uno[0], cu = [...peso].sort((a, b) => b.n - a.n || S.fila[a.i].pos - S.fila[b.i].pos), mas = cu.filter(x => x.n === cu[0].n);
  const faltan = A_MEDIAS(), html = `${faltan ? titulo('Goleadores', AVISO(), { pest }) : titulo(`${quienes(top)}${top.length > 3 ? ' con' : ','} ${plural(top[0].g, 'gol', 'goles')}`, `${seg.length ? `${top.length > 1 ? 'Les' : 'Le'} ${seg.length > 1 ? 'siguen' : 'sigue'} ${quienes(seg)}, con ${seg[0].g}. ` : ''}Han marcado ${l.length} jugadores del grupo.`, { pest })}
<div class="cuerpo dos"><div class="col">
  ${panel('', `${botones('')}<div class="fichas" role="group" aria-label="De qué equipo"><button class="ficha" data-gole="" aria-pressed="${!ui.golE}">Todos</button>${[S.yo, ...S.tabla.map(r => r.id).filter(i => i !== S.yo)].filter(i => marcan(i).length).map(i => `<button class="ficha esc-f" data-gole="${i}" aria-pressed="${ui.golE === i}" aria-label="${esc(nom(i))}" title="${esc(nom(i))}">${escudo(i, 26)}</button>`).join('')}</div><div id="lista-gol" style="display:grid;gap:10px">${listaGoleadores()}</div>${deMina()}${ganchos.privada || S.deActas ? '' : '<p class="nota">¿Sales aquí y prefieres que no? Díselo a La Mina en <a href="mailto:laminadelfutbol@gmail.com">laminadelfutbol@gmail.com</a>: al quitarte de su lista, desapareces también de esta.</p>'}`)}
</div>${faltan ? '' : `<div class="col">
  ${panel(d ? `${conLink(d.p[0])} marca el ${pc(d.v)} de los goles ${delC(d.i)} ${nomT(d.i)}` : 'Lo que pesa cada goleador', `<p class="nota">Qué parte de los goles de cada equipo lleva su máximo goleador. Arriba, los que más dependen de uno.</p><div class="lista">${peso.map(x => `<a class="suyo gol${mio(x.i) ? ' mio' : ''}" href="${x.p.length === 1 ? adonde(x.p[0]) : `#equipo-${x.i}`}">${escudo(x.i, 28)}<span class="q"><b>${x.p.length > 2 ? `${x.p.length} jugadores` : enLista(x.p.map(y => esc(y.n)))}</b><span>${x.p.length > 1 ? `${plural(x.g, 'gol', 'goles')} cada uno, de los ${x.t} ${delC(x.i)} ${nomT(x.i)}` : `${x.g} de los ${x.t} ${delC(x.i)} ${nomT(x.i)}`}</span></span><span class="r p">${pc(x.v)}</span></a>`).join('')}</div>`)}
  ${panel(`En ${enLista(mas.slice(0, 3).map(x => esc(el(x.i))))} ya han marcado ${cu[0].n}`, `<p class="nota">Jugadores distintos que han marcado con cada equipo.</p><div style="--v:30px">${cu.map(x => barraEq(x.i, x.n, cu[0].n, x.n)).join('')}</div>`)}
</div>`}</div>`;
  return { titulo: 'Goleadores', nav: 'goles', html };
}
