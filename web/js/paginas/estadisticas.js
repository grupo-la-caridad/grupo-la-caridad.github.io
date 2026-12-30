// Estadísticas: goles, rachas y tarjetas.
import { S, N, CASA, IDS, nom, nomT, el, n1, plural, lista as enLista, tarjetas } from '../liga.js';
import { esc, titulo, pestanas, panel, barraEq, conEsc, mio, racha } from '../piezas.js';
import { barras } from '../graficos.js';
import { escudo } from '../escudos.js';
import { ui, ganchos } from '../ui.js';
import { PEST, botones } from './goleadores.js';
import { adonde } from './jugador.js';

const C = i => N.cifras(S.hist[i]), por = (v, i) => n1(v / (S.fila[i].pj || 1));

/* ---------- goles ---------- */
// Cada lista: rótulo del botón, valor, texto de la derecha, titular según quién va primero y qué se cuenta
const LISTAS = {
  favor: { t: 'A favor', v: i => S.fila[i].gf, x: (v, i) => `${v}<small>${por(v, i)}</small>`, h: (q, n) => `${q} ${n > 1 ? 'marcan' : 'marca'} más que nadie`, d: 'Goles marcados y, al lado, por partido.' },
  contra: { t: 'En contra', asc: 1, v: i => S.fila[i].gc, x: (v, i) => `${v}<small>${por(v, i)}</small>`, h: (q, n) => `${q} ${n > 1 ? 'encajan' : 'encaja'} menos que nadie`, d: 'Goles encajados y, al lado, por partido. Primero, quien menos encaja.' },
  cero: { t: 'Portería a cero', v: i => C(i).aCero, x: (v, i) => `${v}<small>de ${S.fila[i].pj}</small>`, h: (q, n, v) => `${q}, ${plural(v, 'partido', 'partidos')} sin encajar`, d: 'Partidos que ha acabado sin recibir un gol.' },
  seco: { t: 'Sin marcar', v: i => C(i).sinMarcar, x: (v, i) => `${v}<small>de ${S.fila[i].pj}</small>`, h: (q, n, v) => `${q}, ${plural(v, 'partido', 'partidos')} sin marcar`, d: 'Partidos en los que se ha quedado a cero.' },
};
export function listaGoles() {
  const g = LISTAS[ui.metrica], V = Object.fromEntries(IDS.map(i => [i, g.v(i)])), o = [...IDS].sort((a, b) => (g.asc ? V[a] - V[b] : V[b] - V[a]) || S.fila[a].pos - S.fila[b].pos), top = o.filter(i => V[i] === V[o[0]]), mx = Math.max(...Object.values(V));
  return `<h2>${esc(g.h(enLista(top.slice(0, 3).map(nom)), top.length, V[o[0]], o[0]))}</h2><p class="nota">${g.d}</p><div class="en-dos" style="--v:74px">${o.map(i => barraEq(i, V[i], mx, g.x(V[i], i))).join('')}</div>`;
}
export function goles() {
  const js = S.partidos.filter(N.jugado), n = js.length || 1, g = js.reduce((a, p) => a + p.x + p.y, 0), gl = js.reduce((a, p) => a + p.x, 0);
  const porJ = Array.from({ length: S.jug }, (_, k) => { const l = js.filter(p => p.j === k + 1), v = l.reduce((a, p) => a + p.x + p.y, 0); return { x: `J${k + 1}`, v, tip: `Jornada ${k + 1}: ${v} goles en ${plural(l.length, 'partido', 'partidos')}` }; }), mj = [...porJ].sort((a, b) => b.v - a.v)[0];
  const html = `${titulo(`${n1(g / n)} goles por partido`, `${g} goles en ${n} partidos: ${gl} de los equipos de casa y ${g - gl} de los de fuera. La Caridad lleva ${S.fila[CASA].gf}.`, { pest: pestanas(PEST, 'goles') })}
<div class="cuerpo">
${panel('', `<div class="fichas" role="group" aria-label="Qué se compara">${Object.entries(LISTAS).map(([k, v]) => `<button class="ficha" data-metrica="${k}" aria-pressed="${k === ui.metrica}">${v.t}</button>`).join('')}</div><div id="lista-goles" style="display:grid;gap:10px">${listaGoles()}</div>`)}
${panel(`La ${mj.x} fue la de más goles: ${mj.v}`, '<div data-graf="gj"></div>')}
</div>`;
  return { titulo: 'Goles de los equipos', nav: 'goles', html, graf: { gj: barras(porJ.map(x => ({ ...x, on: x === mj })), { alto: 210, titulo: 'Goles por jornada' }) } };
}

/* ---------- rachas ---------- */
export const RACHAS = [['invicto', 'Sin perder'], ['ganando', 'Ganando'], ['marcando', 'Marcando'], ['aCero', 'Sin encajar'], ['sinGanar', 'Sin ganar'], ['sinMarcar', 'Sin marcar']];
export function rachas() {
  const R = Object.fromEntries(IDS.map(i => [i, N.rachas(S.hist[i])])), orden = k => S.tabla.map(r => r.id).filter(i => R[i][k].max).sort((a, b) => R[b][k].max - R[a][k].max);
  const uno = ([k, t]) => { const o = orden(k), l = o.slice(0, 5); if (o.includes(S.yo) && !l.includes(S.yo)) l.push(S.yo); // el equipo de la portada sale siempre
    return l.length ? panel(t, `<div class="lista">${l.map(i => racha(R[i][k], nomT(i), { href: `#equipo-${i}`, dibujo: escudo(i, 24), mia: mio(i) })).join('')}</div>`) : ''; };
  const inv = orden('invicto'), m = inv.length ? R[inv[0]].invicto.max : 0, top = inv.filter(i => R[i].invicto.max === m);
  const html = `${titulo('Las rachas más largas', `${m > 1 ? `Sin perder, nadie ha llegado más lejos que ${esc(enLista(top.slice(0, 4).map(el)))}: ${m} partidos. ` : ''}Cada cuadro es un partido: verde, ganado; amarillo, empatado; rojo, perdido.`, { pest: pestanas(PEST, 'rachas') })}
<div class="cuerpo par iguales" style="--n:${Math.max(...RACHAS.flatMap(([k]) => IDS.map(i => R[i][k].max)))}">${RACHAS.map(uno).join('')}</div>`;
  return { titulo: 'Rachas', nav: 'goles', html };
}

/* ---------- tarjetas ---------- */
const amonestado = (x, r) => `<a class="suyo gol${mio(x.e) ? ' mio' : ''}" href="${adonde(x)}">${escudo(x.e, 28)}<span class="q"><b>${esc(x.n)}</b><span>${nomT(x.e)}</span></span>${r}</a>`;
const cartas = x => `<span class="cartas">${x.am ? `<span><i class="tar"></i>${x.am}<span class="sr"> ${x.am === 1 ? 'amarilla' : 'amarillas'}</span></span>` : ''}${x.ex ? `<span><i class="tar r"></i>${x.ex}<span class="sr"> ${x.ex === 1 ? 'expulsión' : 'expulsiones'}</span></span>` : ''}</span>`;
export function listaTarjetas() {
  const e = ui.tarE, l = S.castigos.filter(x => !e || x.e === e), n = e || ui.tarTodos ? l.length : 15;
  return `<div class="lista">${l.slice(0, n).map(x => amonestado(x, cartas(x))).join('')}</div>${n < l.length ? `<div class="bots"><button class="bot sec" data-tartodos>Ver los ${l.length}</button></div>` : ''}`;
}
function conNombres() {
  const b = S.castigos.filter(x => x.pend).sort((a, c) => c.pend - a.pend), a = S.castigos.filter(x => x.aper), nota = '<p class="nota">Calculado con los comunicados publicados: un recurso o un cambio del comité puede variarlo.</p>';
  return `<div class="cuerpo par"><div class="col">
  ${panel('Bajas para el próximo partido', `${b.length ? `<div class="lista">${b.map(x => amonestado(x, `<span class="r p">${plural(x.pend, 'partido', 'partidos')}</span>`)).join('')}</div>` : '<p>No hay nadie sancionado.</p>'}${nota}`)}
  ${a.length ? panel('A una amarilla de la sanción', `<div class="lista">${a.map(x => amonestado(x, cartas({ am: x.am }))).join('')}</div><p class="nota">Cinco amarillas son un partido de sanción.</p>`) : ''}
</div><div class="col">
  ${panel('Quién lleva más tarjetas', `<div class="fichas" role="group" aria-label="De qué equipo"><button class="ficha" data-tare="" aria-pressed="${!ui.tarE}">Todos</button>${[S.yo, ...S.tabla.map(r => r.id).filter(i => i !== S.yo)].filter(i => S.castigos.some(x => x.e === i)).map(i => `<button class="ficha esc-f" data-tare="${i}" aria-pressed="${ui.tarE === i}" aria-label="${esc(nom(i))}" title="${esc(nom(i))}">${escudo(i, 26)}</button>`).join('')}</div><div id="lista-tar" style="display:grid;gap:10px">${listaTarjetas()}</div>`)}
</div></div>`;
}
export function vTarjetas() {
  const T = IDS.map(i => ({ i, ...tarjetas(i) })).filter(t => t.por).sort((a, b) => b.porP - a.porP || b.puntos - a.puntos); if (!T.length) return null;
  const am = T.reduce((a, t) => a + t.am, 0), ex = T.reduce((a, t) => a + t.dob + t.roj, 0), u = T[T.length - 1], suyas = ganchos.tarjetas?.(), ba = T.filter(t => t.bajas || t.aper).sort((a, b) => b.bajas - a.bajas || b.aper - a.aper);
  const html = `${titulo('Tarjetas', `${am} amarillas y ${ex} expulsiones en ${S.tarjetas.hasta} jornadas. ${nomT(T[0].i)} es el equipo más castigado y ${nomT(u.i)} el más limpio.`, { pest: pestanas(PEST, 'goleadores') })}
<div class="cuerpo solo">${panel('', botones('tarjetas'))}</div>
${suyas ? `<div class="cuerpo par">${suyas.map(c => `<div class="col">${c}</div>`).join('')}</div>` : S.castigos.length ? conNombres() : `<div class="cuerpo">${panel('Bajas para el próximo partido', `<table><thead><tr><th class="l">Equipo</th><th>Sancionados</th><th>A una amarilla</th></tr></thead><tbody>${ba.map(t => `<tr><td class="l"><a style="display:flex;gap:9px;align-items:center;font-weight:600${mio(t.i) ? ';color:var(--yo)' : ''}" href="#equipo-${t.i}">${conEsc(t.i)}</a></td><td>${t.bajas || '–'}</td><td>${t.aper || '–'}</td></tr>`).join('')}</tbody></table><p class="nota">Cinco amarillas son un partido de sanción. Calculado con los comunicados publicados: un recurso o un cambio del comité puede variarlo. Aquí no salen nombres, solo cuántos son.</p>`)}</div>`}`;
  return { titulo: 'Tarjetas', nav: 'goles', html };
}
