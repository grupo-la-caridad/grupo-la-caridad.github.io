// El campo con las camisetas puestas en su sitio: lo usan el once probable, el once ideal y las alineaciones de cada partido jugado.
import { nomT } from '../liga.js';
import { esc } from '../piezas.js';
import { camiseta } from '../camisetas.js';
import { escudo } from '../escudos.js';
import { enDos } from '../jugadores.js';
import { quien } from './jugador.js';

const RAYAS = '<svg class="rayas" viewBox="0 0 390 540" preserveAspectRatio="none" aria-hidden="true"><path d="M10 -5V530H380V-5M75 530V412H315V530M155 412A46 34 0 0 1 235 412M10 40H380M145 40A50 46 0 0 0 245 40"/></svg>';
const ancho = t => t.length > 10 ? ' class="xx"' : t.length > 8 ? ' class="x"' : '';
function uno(id, i, { d, en = '', pie }) {
  const [n, a] = enDos(quien(id).n);
  return `<a class="jug" href="#jugador-${id}"><span class="c">${camiseta(i, 52)}<b>${d || ''}</b>${en}</span>${n ? `<em${ancho(n)}>${esc(n)}</em>` : ''}<strong${ancho(a)}>${esc(a)}</strong>${pie == null ? '' : `<small>${pie}</small>`}</a>`;
}
// filas: de arriba abajo, con los números de ficha. de(id) → { d: dorsal, en: lo que va sobre la camiseta, pie: lo de debajo del nombre }
export const cesped = (i, filas, de) => `<div class="once">${RAYAS}${filas.filter(l => l.length).map(l => `<div>${l.map(id => uno(id, i, de(id))).join('')}</div>`).join('')}</div>`;
export const eligeEquipo = (l, i) => `<div class="elige">${l.map(k => `<button class="ficha" data-once="${k}" aria-pressed="${k === i}">${escudo(k, 26)}<span>${nomT(k)}</span></button>`).join('')}</div>`;
