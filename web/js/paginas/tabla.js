// Clasificación y evolución por jornadas.
import { S, N, IDS, nom, nomT, plural, lista as enLista } from '../liga.js';
import { esc, titulo, pestanas, panel, forma, eqA, mio, icono } from '../piezas.js';
import { madeja } from '../graficos.js';
import { escudo } from '../escudos.js';
import { ui } from '../ui.js';

const PEST = [['tabla', 'Clasificación'], ['evolucion', 'Evolución']];
const zona = n => n === 1 ? 'var(--zona)' : n < 6 ? 'var(--zona2)' : 'transparent';
const dg = v => v > 0 ? `+${v}` : v < 0 ? `\u2212${-v}` : '0';

const CUALES = { casa: m => m.casa, fuera: m => !m.casa };
// La vista extendida: las ocho cifras de siempre, a la vez y sin mover la tabla. La racha va al lado del nombre y, si no cabe, debajo
const CIFRAS = [['PJ', 'Partidos jugados', r => r.pj], ['G', 'Ganados', r => r.g], ['E', 'Empatados', r => r.e], ['P', 'Perdidos', r => r.p], ['GF', 'Goles a favor', r => r.gf], ['GC', 'Goles en contra', r => r.gc], ['DG', 'Diferencia de goles', r => dg(r.dg)], ['Pts', 'Puntos', r => r.pts]];
function extendida(f, { zonas, antes, racha }) {
  return `<div class="hueco"><table class="liga toda${racha ? '' : ' sola'}"><thead><tr><th class="pu"><span class="sr">Puesto</span></th><th class="l">Equipo</th>${racha ? '<th class="fo"><span>Últimos 5</span></th>' : ''}${CIFRAS.map(([c, n]) => `<th><abbr title="${n}">${c}</abbr></th>`).join('')}</tr></thead><tbody>${f.map(r => {
    const d = antes ? antes[r.id] - r.pos : 0, cu = racha ? forma(r.id, 5, CUALES[racha]) : '';
    return `<tr${mio(r.id) ? ' class="mio"' : ''}><td class="pu" style="--z:${zonas ? zona(r.pos) : 'transparent'}">${r.pos}${d ? `<span class="sube">${d > 0 ? '▲' : '▼'}${Math.abs(d)}</span>` : ''}</td><td class="l"><a href="#equipo-${r.id}">${escudo(r.id, 25)}<span>${nomT(r.id)}${cu ? `<small>${cu}</small>` : ''}</span></a></td>${cu ? `<td class="fo">${cu}</td>` : ''}${CIFRAS.map(([, , v]) => `<td${/\d{3}/.test(v(r)) ? ' class="cien"' : ''}>${v(r)}</td>`).join('')}</tr>`;
  }).join('')}</tbody></table></div>`;
}
// El botón que la pone y la quita. Lo elegido vale para todas las tablas y se guarda en el dispositivo
export const botonVista = () => `<button class="ficha vista" data-vista aria-pressed="${ui.toda}">${icono('columnas')}Vista extendida</button>`;

// La ventana de la portada: seis puestos alrededor del equipo; en pantalla ancha y en la vista extendida, los dieciséis
export function tablaCorta(i) {
  if (ui.toda) return extendida(S.tabla, { zonas: true, racha: 'total' });
  const n = S.fila[i].pos, a = Math.max(1, Math.min(11, n - 3)), b = a + 5;
  return `<table class="liga"><thead><tr><th class="pu"><span class="sr">Puesto</span></th><th class="l">Equipo</th><th class="fo">Últimos 5</th><th>PJ</th><th>DG</th><th>Pts</th></tr></thead><tbody>${S.tabla.map(r => `<tr class="${mio(r.id) ? 'mio' : ''}${r.pos < a || r.pos > b ? ' lejos' : ''}"><td class="pu" style="--z:${zona(r.pos)}">${r.pos}</td><td class="l">${eqA(r.id)}</td><td class="fo">${forma(r.id)}</td><td>${r.pj}</td><td>${dg(r.dg)}</td><td class="pt">${r.pts}</td></tr>`).join('')}</tbody></table>`;
}
export const claveZonas = '<p class="clave"><span><i style="--c:var(--zona)"></i>Ascenso</span><span><i style="--c:var(--zona2)"></i>Promoción</span></p>';

// Con la racha al lado del nombre, en el móvil los ganados, empatados y perdidos van debajo de él
export function tablaHtml(f, { zonas = true, antes = null, racha = '' } = {}) {
  if (ui.toda) return extendida(f, { zonas, antes, racha });
  const g = racha ? ' class="solo-ancho"' : '', th = (t, c = '') => `<th${c}>${t}</th>`;
  return `<table class="liga${racha ? ' ancha' : ''}"><thead><tr><th class="pu"><span class="sr">Puesto</span></th><th class="l">Equipo</th>${racha ? '<th class="fo">Últimos 5</th>' : ''}<th><abbr title="Partidos jugados">PJ</abbr></th>${th('G', g)}${th('E', g)}${th('P', g)}<th class="solo-ancho">GF</th><th class="solo-ancho">GC</th><th><abbr title="Diferencia de goles">DG</abbr></th><th>Pts</th></tr></thead><tbody>${f.map(r => {
    const d = antes ? antes[r.id] - r.pos : 0;
    return `<tr${mio(r.id) ? ' class="mio"' : ''}><td class="pu" style="--z:${zonas ? zona(r.pos) : 'transparent'}">${r.pos}${d ? `<span class="sube">${d > 0 ? '▲' : '▼'}${Math.abs(d)}</span>` : ''}</td><td class="l"><a href="#equipo-${r.id}">${escudo(r.id, 25)}<span>${nomT(r.id)}${racha ? `<small>${r.g} G, ${r.e} E, ${r.p} P</small>` : ''}</span></a></td>${racha ? `<td class="fo">${forma(r.id, 5, CUALES[racha])}</td>` : ''}<td>${r.pj}</td><td${g}>${r.g}</td><td${g}>${r.e}</td><td${g}>${r.p}</td><td class="solo-ancho">${r.gf}</td><td class="solo-ancho">${r.gc}</td><td>${dg(r.dg)}</td><td class="pt">${r.pts}</td></tr>`;
  }).join('')}</tbody></table>`;
}
const SEDES = [['total', 'Total'], ['casa', 'En casa'], ['fuera', 'Fuera'], ['cinco', 'Últimas cinco']];
export function tabla() {
  const s = ui.sede, f = s === 'total' ? S.tabla : s === 'cinco' ? N.tabla(S.partidos, IDS, { ultimos: 5 }) : N.tabla(S.partidos, IDS, { sede: s });
  const ant = S.jug > 1 && s === 'total' ? Object.fromEntries(IDS.map(i => [i, S.evo[i][S.evo[i].length - 2].pos])) : null, l = f[0], pend = S.partidos.filter(p => !N.jugado(p) && p.j <= S.jug).length;
  const frase = s === 'total' ? `${nomT(l.id)} manda con ${l.pts} puntos${f[1].pts === l.pts ? `, los mismos que ${nomT(f[1].id)}` : `, ${plural(l.pts - f[1].pts, 'punto', 'puntos')} más que ${nomT(f[1].id)}`}.${pend ? ` ${pend === 1 ? 'Queda un partido aplazado' : `Quedan ${pend} partidos aplazados`}.` : ''}`
    : s === 'casa' ? `En casa nadie suma más que ${nomT(l.id)}: ${l.pts} puntos en ${l.pj} partidos.` : s === 'fuera' ? `Lejos de casa el mejor es ${nomT(l.id)}: ${l.pts} puntos en ${l.pj} salidas.` : `Contando solo sus cinco últimos partidos, el mejor es ${nomT(l.id)} con ${l.pts} de 15 puntos.`;
  const html = `${titulo('Clasificación', frase, { pest: pestanas(PEST, 'tabla') })}
<div class="cuerpo">${panel('', `<div class="fichas" role="group" aria-label="Qué partidos cuentan">${SEDES.map(([k, t]) => `<button class="ficha" data-sede="${k}" aria-pressed="${k === s}">${t}</button>`).join('')}</div>${botonVista()}${tablaHtml(f, { zonas: s === 'total', antes: ant, racha: s })}${s === 'total' ? claveZonas : ''}<p class="clave"><span><i class="bola" style="--c:var(--gana)"></i>Ganado</span><span><i class="bola" style="--c:var(--empata)"></i>Empatado</span><span><i class="bola" style="--c:var(--pierde)"></i>Perdido</span></p><p class="nota">Los cinco últimos${s === 'casa' ? ' en casa' : s === 'fuera' ? ' fuera' : ''}, con el más reciente a la derecha.</p>${s === 'total' ? `<p class="nota">Las flechas comparan con la jornada anterior. A igualdad de puntos, el orden es por diferencia de goles, como en futbolasturiano.es.${S.hecho.distinta?.length ? ` <b>Ahora mismo no coincide con la suya en ${esc(enLista(S.hecho.distinta.map(nom)))}.</b>` : ''}</p>` : ''}<div class="bots"><button class="bot sec" data-comparte="tabla">Compartir la tabla</button></div>`)}</div>`;
  return { titulo: 'Clasificación', nav: 'tabla', html };
}

export function evolucion() {
  const pos = ui.evo === 'pos', sel = ui.sel ||= [...new Set([S.yo, S.tabla[0].id, S.tabla[1].id, S.tabla[2].id])].slice(0, 3), top = Math.max(...S.tabla.map(r => r.pts)), COL = ['var(--yo)', 'var(--s2)', 'var(--s3)', 'var(--s4)'];
  const orden = [...sel].sort((a, b) => mio(b) - mio(a)), col = i => mio(i) ? COL[0] : COL[1 + orden.filter(x => !mio(x)).indexOf(i)];
  const E = Object.fromEntries(IDS.map(i => [i, S.evo[i].map(v => ({ ...v, v: pos ? v.pos : v.pts }))]));
  const html = `${titulo('Evolución', 'El camino de los dieciséis, jornada a jornada. Los aplazados cuentan cuando se juegan.', { pest: pestanas(PEST, 'evolucion') })}
<div class="cuerpo">${panel('', `<div class="fichas" role="group" aria-label="Qué se dibuja"><button class="ficha" data-evo="pos" aria-pressed="${pos}">Puesto</button><button class="ficha" data-evo="pts" aria-pressed="${!pos}">Puntos</button></div>
<div data-graf="evo"></div><h3>Resalta hasta cuatro equipos</h3><div class="fichas envuelve" role="group" aria-label="Equipos resaltados">${S.tabla.map(r => `<button class="ficha esc-f" data-sel="${r.id}" aria-pressed="${sel.includes(r.id)}" aria-label="${esc(nom(r.id))}" title="${esc(nom(r.id))}" style="--c:${sel.includes(r.id) ? col(r.id) : ''}">${escudo(r.id, 28)}</button>`).join('')}</div><p class="nota">Toca una jornada del gráfico para ver el dato.</p>`)}</div>`;
  return { titulo: 'Evolución', nav: 'tabla', html, graf: { evo: madeja(E, orden.map(i => [i, col(i)]).reverse(), { alto: 460, inverso: pos, min: pos ? 1 : 0, max: pos ? 16 : top, marcas: pos ? [1, 5, 10, 16] : [0, 10, 20, 30, 40, 50, 60, 70, 80].filter(v => v <= top), nombre: nom, etiqueta: v => pos ? `${v.pos}.º (${v.pts} puntos)` : `${v.pts} puntos` }) } };
}
