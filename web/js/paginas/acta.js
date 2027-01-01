// Lo que pasó en un partido, minuto a minuto, y quién jugó. Sale del acta de la federación.
import { S, nomT, nom } from '../liga.js';
import { esc, panel } from '../piezas.js';
import { escudo } from '../escudos.js';
import { coloca } from '../colocar.js';
import { PUESTOS, ATRAS } from '../puestos.js';
import { nombreDe } from './jugador.js';
import { cesped, eligeEquipo } from './cesped.js';
import { ui } from '../ui.js';

const min = m => `${Math.floor(m)}${m % 1 ? `+${Math.round(m % 1 * 100)}` : ''}'`;
export const BALON = '<svg class="balon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><path class="cos" d="M12.0 8.0L12.0 4.6M14.9 3.5L19.2 6.6M15.8 10.8L19.0 9.7M21.0 12.2L19.4 17.2M14.4 15.2L16.3 18.0M14.6 20.6L9.4 20.6M9.6 15.2L7.7 18.0M4.6 17.2L3.0 12.2M8.2 10.8L5.0 9.7M4.8 6.6L9.1 3.5"/><path d="M12.0 8.0L15.8 10.8L14.4 15.2L9.6 15.2L8.2 10.8zM12.0 4.6L14.9 3.5L14.8 1.6A10.8 10.8 0 0 0 9.2 1.6L9.1 3.5zM19.0 9.7L21.0 12.2L22.8 11.4A10.8 10.8 0 0 0 21.1 6.1L19.2 6.6zM16.3 18.0L14.6 20.6L15.9 22.1A10.8 10.8 0 0 0 20.4 18.8L19.4 17.2zM7.7 18.0L4.6 17.2L3.6 18.8A10.8 10.8 0 0 0 8.1 22.1L9.4 20.6zM5.0 9.7L4.8 6.6L2.9 6.1A10.8 10.8 0 0 0 1.2 11.4L3.0 12.2z"/></svg>';
const cab = p => `<div class="cabdos"><span>${escudo(p.a, 26)}${nomT(p.a)}</span><span>${nomT(p.b)}${escudo(p.b, 26)}</span></div>`;
const fuente = A => `<p class="nota">Del acta de la <a href="https://www.asturfutbol.es/pnfg/NPcd/NFG_CmpPartido?cod_primaria=1000120&amp;CodActa=${A.n}&amp;cod_acta=${A.n}" target="_blank" rel="noopener">Federación Asturiana</a>.</p>`;

const ju = (n, id) => id ? `<a class="ju" href="#jugador-${id}">${esc(nombreDe(n, id))}</a>` : esc(n);
function hechos(p, A) {
  const m = [0, 0], l = [...(A.g || []).map(([t, s, n, k, id]) => ({ t, s, o: 0, h: () => { m[s]++; return `<b>${ju(n, id)}</b>${k === 'p' ? ' <small>de penalti</small>' : k === 'o' ? ' <small>en propia puerta</small>' : ''}`; }, gol: true })), ...A.t.map(([t, s, c, n, id]) => ({ t, s, o: 1, h: () => `<span><i class="tar ${c}"></i>${n ? `<span class="sr">${c === 'a' ? 'Amarilla a' : c === 'd' ? 'Segunda amarilla y expulsión de' : 'Expulsión de'} </span>${ju(n, id)}` : c === 'a' ? 'Amarilla' : 'Expulsión'}</span>` }))];
  const cam = new Map(); for (const [t, s, en, sa, ie, is] of A.c) { const k = `${t}-${s}`; if (!cam.has(k)) cam.set(k, { t, s, o: 2, v: [] }); cam.get(k).v.push([ju(en, ie), ju(sa, is)]); } // los cambios a la vez, juntos
  for (const c of cam.values()) l.push({ ...c, h: () => c.v.map(([en, sa]) => `<span class="cam"><span class="en"><span class="sr">Entra </span>${en}</span><span class="sa"><span class="sr">Sale </span>${sa}</span></span>`).join('') });
  l.sort((x, y) => x.t - y.t || x.o - y.o); let des = false, h = '';
  const pausa = t => `<li class="pausa"><span>${t}</span></li>`;
  for (const x of l) {
    if (!des && Math.floor(x.t) > 45) { des = true; h += pausa(`Descanso${A.g ? `, ${m.join('–')}` : ''}`); }
    const d = x.h(); h += `<li class="s${x.s}${x.gol ? ' gol' : ''}"><span class="m">${min(x.t)}</span><div><span class="sr">${esc(nom(x.s ? p.b : p.a))}: </span>${x.gol ? `<span class="tan">${BALON}${m.join('–')}</span>` : ''}${d}</div></li>`;
  }
  if (!des) h += pausa(`Descanso${A.g ? `, ${m.join('–')}` : ''}`);
  return `<ol class="hechos">${h}${pausa(`Final, ${p.x}–${p.y}`)}</ol>`;
}
// Las alineaciones, en el campo y de un equipo cada vez: en la camiseta, los goles y las tarjetas; debajo, el minuto del cambio
function alineaciones(p, A) {
  const i = [p.a, p.b].includes(ui.once) ? ui.once : S.mio === p.b ? p.b : p.a, s = i === p.a ? 0 : 1, [once, banco] = A.l[s], m = t => `${Math.floor(t)}'`;
  const goles = id => (A.g || []).filter(g => g[4] === id && g[3] !== 'o').length, tar = id => { const l = A.t.filter(t => t[4] === id).map(t => t[2]); return l.find(c => c !== 'a') || l[0]; };
  const entra = id => A.c.find(c => c[1] === s && c[4] === id)?.[0], sale = id => A.c.find(c => c[1] === s && c[5] === id)?.[0];
  const gol = id => { const n = goles(id); return n ? `<span class="gols"><span class="sr">${n === 1 ? 'Un gol' : `${n} goles`}</span>${BALON}${n > 1 ? `<span aria-hidden="true">${n}</span>` : ''}</span>` : ''; };
  const carta = id => { const c = tar(id); return c ? `<i class="tar ${c}"><span class="sr">${c === 'a' ? 'Amarilla' : c === 'd' ? 'Expulsado por dos amarillas' : 'Expulsado'}</span></i>` : ''; };
  const cambio = id => [[entra(id), '↑', 'Entra', ''], [sale(id), '↓', 'Sale', ' sa']].filter(x => x[0] != null).map(([t, f, q, c]) => `<span class="cbo"><i class="fle${c}" aria-hidden="true">${f}</i><span class="sr">${q} en el </span>${m(t)}</span>`).join('');
  const lista = l => `<ul class="banco">${l.map(([d, q, id]) => `<li><b>${d || ''}</b>${id ? ju(q, id) : `<span>${esc(q)}</span>`}<span class="mar">${id ? gol(id) + carta(id) + cambio(id) : ''}</span></li>`).join('')}</ul>`;
  const puede = once.length > 7 && once.every(x => x[2]), { filas, aprox } = puede ? coloca(once.slice(1).map(x => x[2]), S.actas, S.hist[i], PUESTOS[i], ATRAS[i]) : { filas: [], aprox: false }, dor = new Map(once.map(x => [x[2], x[0]]));
  const orden = [...banco].sort((x, y) => (entra(x[2]) ?? 999) - (entra(y[2]) ?? 999)); // primero, los que entraron
  return panel('Alineaciones', `${eligeEquipo([p.a, p.b], i)}${puede ? cesped(i, [...filas, [once[0][2]]], id => ({ d: dor.get(id), en: gol(id) + carta(id), pie: cambio(id) })) : lista(once)}
    ${banco.length ? `<h3>Suplentes</h3>${lista(orden)}` : ''}${aprox ? '<p class="nota">Los puestos son aproximados: el acta no los dice y se deducen del dorsal, los cambios y los goles.</p>' : ''}`, { cl: 'o2' });
}

// Los dos apartados. Mientras llegan las actas se guarda el sitio, para que la página no dé un salto
export function delActa(p) {
  const A = S.actas?.[p.id]; if (!A) return S.conActa?.has(p.id) && !S.actas ? [panel('Minuto a minuto', '<p class="nota" style="min-height:420px">Un momento…</p>', { cl: 'o1' }), ''] : ['', ''];
  return [panel('Minuto a minuto', `${cab(p)}${hechos(p, A)}${A.g ? '' : '<p class="nota">Faltan los goles: los del acta no son los del marcador.</p>'}${fuente(A)}`, { cl: 'o1' }),
    alineaciones(p, A)];
}
