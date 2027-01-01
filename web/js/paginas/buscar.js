// El buscador de equipos y jugadores, de todas las categorías. Se abre con la lupa de arriba, desde cualquier página.
import { LIGAS } from '../liga.js';
import { esc, panel, mio, estrella } from '../piezas.js';
import { escudo } from '../escudos.js';
import { coincide } from '../jugadores.js';
import { ui } from '../ui.js';
import { R, todas, faltan, adonde } from '../resumenes.js';

const TOPE = 20, fila = (t, l, id, e, n, s) => `<div class="hallada"><a class="suyo busca" href="${adonde(l, `${t}-${id}`)}">${escudo(e, 30)}<span class="q"><b>${n}</b><span>${s}</span></span></a>${estrella(`${t}-${l}-${id}`, { de: n })}</div>`;
const aMedias = l => { const e = Object.values(R[l].equipos), s = k => e.reduce((a, x) => a + x[k], 0); return s('actas') < 0.85 * s('pj'); };
export function hallado() {
  const q = ui.busca.trim(); if (!q) return '<p class="nota">Escribe el nombre de un equipo o de un jugador, de la categoría que sea. Bastan las primeras letras, con tildes o sin ellas.</p>';
  if (faltan(todas())) return '<p class="nota">Un momento…</p>'; const ls = todas().filter(l => R[l]);
  const E = ls.flatMap(l => Object.entries(R[l].equipos).filter(([, e]) => coincide(q, `${e.n} ${e.largo}`)).sort((a, b) => a[1].pos - b[1].pos).map(([i, e]) => ({ l, i, ...e })));
  const J = ls.flatMap(l => Object.entries(R[l].jugadores).filter(([, j]) => coincide(q, j.n)).sort(([, a], [, b]) => mio(b.e) - mio(a.e) || b.min - a.min || a.n.localeCompare(b.n, 'es')).map(([i, j]) => ({ l, i, ...j })));
  const igual = j => J.filter(x => x.n === j.n && x.e === j.e).length > 1 && j.d; // dos compañeros que se llaman igual se distinguen por el dorsal
  const equipos = E.length ? `<h2>Equipos</h2><div class="lista">${E.map(e => fila('equipo', e.l, e.i, e.i, e.n, `${LIGAS[e.l].c}, ${e.pos}.º`)).join('')}</div>` : '';
  const gente = J.length ? `<h2>Jugadores</h2><div class="lista">${J.slice(0, TOPE).map(j => fila('jugador', j.l, j.i, j.e, esc(j.n), `${R[j.l].equipos[j.e].n}${igual(j) ? ` (dorsal ${j.d})` : ''}, ${LIGAS[j.l].c}`)).join('')}</div>${J.length > TOPE ? `<p class="nota">Hay ${J.length - TOPE} más: escribe alguna letra más.</p>` : ''}` : '';
  const cortas = ls.filter(aMedias), nota = ls.length < todas().length ? 'No han llegado los datos de todas las categorías. Comprueba la conexión.' : cortas.length && !J.length && !E.length ? `En ${cortas.map(l => LIGAS[l].c).join(', ').replace(/, ([^,]*)$/, ' y $1')} faltan jugadores todavía: las actas se van leyendo poco a poco.` : '';
  return `${equipos + gente || `<p class="nota">No hay ningún equipo ni jugador que se llame «${esc(q)}».</p>`}${nota ? `<p class="nota">${nota}</p>` : ''}`;
}
export const buscar = () => ({ titulo: 'Buscar', nav: 'buscar', html: `<div class="cuerpo">${panel('', `<h1 class="sr">Buscar un equipo o un jugador</h1><form role="search"><input type="search" id="busca" value="${esc(ui.busca)}" placeholder="Equipo o jugador" aria-label="Equipo o jugador" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></form><div id="hallado" aria-live="polite">${hallado()}</div>`)}</div>` });
