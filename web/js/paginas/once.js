// El once probable de los dos equipos, colocado en el campo, en la página del próximo partido de alguno de los dos. Sale de las últimas alineaciones.
import { S, nomT, bajasDe } from '../liga.js';
import { esc, panel } from '../piezas.js';
import { camiseta } from '../camisetas.js';
import { escudo } from '../escudos.js';
import { onceProbable, aciertoOnce, enDos } from '../jugadores.js';
import { coloca } from '../colocar.js';
import { PUESTOS } from '../puestos.js';
import { fichaDe, quien } from './jugador.js';
import { ui } from '../ui.js';

let acierto = null, deActas = null;
const suele = () => { if (deActas !== S.actas) { deActas = S.actas; acierto = aciertoOnce(S.actas, Object.values(S.hist)); } const n = Math.floor(acierto); return n ? ` De los 11, suele acertar ${n} ${n === 7 ? 'u' : 'o'} ${n + 1}.` : ''; };
const linea = i => id => Object.entries(PUESTOS[i] || {}).find(([, l]) => l.includes(id))?.[0];

// Los que no pueden jugar: los sancionados y, si el comunicado aún no ha salido, los expulsados del último partido
function fuera(i, p) {
  const u = S.hist[i].at(-1), rojas = u.p.j > S.tarjetas.hasta ? (S.actas[u.p.id]?.t || []).filter(t => t[1] === (u.casa ? 0 : 1) && t[2] !== 'a').map(t => t[4]) : [];
  return new Set([...bajasDe(i, p).fuera.map(fichaDe), ...rojas]);
}
const ancho = t => t.length > 10 ? ' class="xx"' : t.length > 8 ? ' class="x"' : '';
function uno(id, i, o) {
  const j = quien(id), [n, a] = enDos(j.n);
  return `<a class="jug" href="#jugador-${id}"><span class="c">${camiseta(i, 52)}<b>${j.d || ''}</b></span>${n ? `<em${ancho(n)}>${esc(n)}</em>` : ''}<strong${ancho(a)}>${esc(a)}</strong><small>${o.de(id)} de ${o.n}</small></a>`;
}
const RAYAS = '<svg class="rayas" viewBox="0 0 390 540" preserveAspectRatio="none" aria-hidden="true"><path d="M10 -5V530H380V-5M75 530V412H315V530M155 412A46 34 0 0 1 235 412M10 40H380M145 40A50 46 0 0 0 245 40"/></svg>';
const nombres = l => l.map(id => esc(quien(id).n)).reduce((t, n, k) => t + (!k ? '' : k === l.length - 1 ? (/^h?[ií](?!e)/i.test(n) ? ' e ' : ' y ') : ', ') + n, '');

export function once(p) {
  const dos = [p.a, p.b]; if (!S.conActa.size || dos.every(i => bajasDe(i, p).antes.length)) return '';
  if (!S.actas) return panel('Once probable', '<p class="nota" style="min-height:560px">Un momento…</p>', { cl: 'o2' });
  const O = Object.fromEntries(dos.map(i => [i, onceProbable(S.actas, S.hist[i], { fuera: fuera(i, p), linea: linea(i) })])), hay = dos.filter(i => O[i]); if (!hay.length) return '';
  const i = hay.includes(ui.once) ? ui.once : hay.includes(S.yo) ? S.yo : hay[0], o = O[i], { filas, aprox } = coloca(o.once, S.actas, S.hist[i], PUESTOS[i]);
  return panel('Once probable', `<div class="elige">${hay.map(k => `<button class="ficha" data-once="${k}" aria-pressed="${k === i}">${escudo(k, 26)}<span>${nomT(k)}</span></button>`).join('')}</div>
    <div class="once">${RAYAS}${[...filas, [o.por]].filter(l => l.length).map(l => `<div>${l.map(id => uno(id, i, o)).join('')}</div>`).join('')}</div>
    ${o.duda ? `<p><b>Portero, en duda.</b> ${esc(quien(o.por).n)} ha sido titular en ${o.de(o.por)} de los ${o.n} últimos y ${esc(quien(o.duda).n)}, en ${o.de(o.duda)}.</p>` : ''}
    ${o.cerca.length ? `<p><b>Cerca de entrar:</b> ${nombres(o.cerca)}.</p>` : ''}
    <p class="nota">Debajo de cada uno, cuántos de los ${o.n} últimos partidos empezó de titular, sin contar los que se perdió por sanción.${aprox ? ' Los puestos son aproximados: el acta no los dice y se deducen del dorsal, los cambios y los goles.' : ''} No es oficial: sale de las actas de la <a href="https://www.asturfutbol.es/" target="_blank" rel="noopener">Federación Asturiana</a>.${suele()}</p>`, { cl: 'o2' });
}
