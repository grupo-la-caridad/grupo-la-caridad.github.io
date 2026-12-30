// El once probable de los dos equipos, colocado en el campo, en la página del próximo partido de alguno de los dos: sale de las últimas alineaciones.
// Y el once ideal de cada equipo, en su plantilla: los que más veces han sido titulares.
import { S, bajasDe } from '../liga.js';
import { esc, panel } from '../piezas.js';
import { onceProbable, onceIdeal, aciertoOnce } from '../jugadores.js';
import { coloca } from '../colocar.js';
import { PUESTOS, ATRAS } from '../puestos.js';
import { fichaDe, quien, fuente } from './jugador.js';
import { cesped, eligeEquipo } from './cesped.js';
import { ui } from '../ui.js';

let acierto = null, deActas = null;
const suele = () => { if (deActas !== S.actas) { deActas = S.actas; acierto = aciertoOnce(S.actas, Object.values(S.hist)); } const n = Math.floor(acierto); return n ? ` De los 11, suele acertar ${n} ${n === 7 ? 'u' : 'o'} ${n + 1}.` : ''; };
const linea = i => id => Object.entries(PUESTOS[i] || {}).find(([, l]) => l.includes(id))?.[0];

// Los que no pueden jugar: los sancionados y, si el comunicado aún no ha salido, los expulsados del último partido
function fuera(i, p) {
  const u = S.hist[i].at(-1), rojas = u.p.j > S.tarjetas.hasta ? (S.actas[u.p.id]?.t || []).filter(t => t[1] === (u.casa ? 0 : 1) && t[2] !== 'a').map(t => t[4]) : [];
  return new Set([...bajasDe(i, p).fuera.map(fichaDe), ...rojas]);
}
const nombres = l => l.map(id => esc(quien(id).n)).reduce((t, n, k) => t + (!k ? '' : k === l.length - 1 ? (/^h?[ií](?!e)/i.test(n) ? ' e ' : ' y ') : ', ') + n, '');

export function once(p) {
  const dos = [p.a, p.b]; if (!S.conActa.size || dos.every(i => bajasDe(i, p).antes.length)) return '';
  if (!S.actas) return panel('Once probable', '<p class="nota" style="min-height:560px">Un momento…</p>', { cl: 'o2' });
  const O = Object.fromEntries(dos.map(i => [i, onceProbable(S.actas, S.hist[i], { fuera: fuera(i, p), linea: linea(i) })])), hay = dos.filter(i => O[i]); if (!hay.length) return '';
  const i = hay.includes(ui.once) ? ui.once : hay.includes(S.yo) ? S.yo : hay[0], o = O[i], { filas, aprox } = coloca(o.once, S.actas, S.hist[i], PUESTOS[i], ATRAS[i]);
  return panel('Once probable', `${eligeEquipo(hay, i)}
    ${cesped(i, [...filas, [o.por]], id => ({ d: quien(id).d }))}
    ${o.duda ? `<p><b>Portero, en duda.</b> ${esc(quien(o.por).n)} ha sido titular en ${o.de(o.por)} de los ${o.n} últimos y ${esc(quien(o.duda).n)}, en ${o.de(o.duda)}.</p>` : ''}
    ${o.cerca.length ? `<p><b>Cerca de entrar:</b> ${nombres(o.cerca)}.</p>` : ''}
    <p class="nota">${aprox ? 'Los puestos son aproximados: el acta no los dice y se deducen del dorsal, los cambios y los goles. ' : ''}No es oficial: sale de las actas de la <a href="https://www.asturfutbol.es/" target="_blank" rel="noopener">Federación Asturiana</a>.${suele()}</p>`, { cl: 'o2' });
}
export function ideal(i) {
  if (!S.conActa.size) return ''; if (!S.actas) return panel('Once ideal', '<p class="nota" style="min-height:560px">Un momento…</p>');
  const o = onceIdeal(S.actas, S.hist[i], { min: id => quien(id)?.min || 0, linea: linea(i) }); if (!o) return '';
  const { filas, aprox } = coloca(o.once, S.actas, S.hist[i], PUESTOS[i], ATRAS[i]);
  return panel('Once ideal', `${cesped(i, [...filas, [o.por]], id => ({ d: quien(id).d }))}
    <p>Los que más veces han sido titulares esta temporada.${aprox ? ' Los puestos son aproximados.' : ''}</p>${fuente(i)}`);
}
