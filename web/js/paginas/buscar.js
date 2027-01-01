// El buscador de equipos y jugadores. Se abre con la lupa de arriba, desde cualquier página.
import { S, LIGA, nom, nomT, largo } from '../liga.js';
import { esc, panel, mio, estrella } from '../piezas.js';
import { escudo } from '../escudos.js';
import { coincide } from '../jugadores.js';
import { ui } from '../ui.js';
import { todosLosJugadores } from './jugador.js';

const TOPE = 20, fila = (t, id, e, n, s) => `<div class="hallada"><a class="suyo busca" href="#${t}-${id}">${escudo(e, 30)}<span class="q"><b>${n}</b><span>${s}</span></span></a>${estrella(`${t}-${LIGA.id}-${id}`, { de: n })}</div>`;
export function hallado() {
  const q = ui.busca.trim(); if (!q) return '<p class="nota">Escribe el nombre de un equipo o de un jugador del grupo. Bastan las primeras letras, con tildes o sin ellas.</p>';
  const E = S.tabla.map(r => r.id).filter(i => coincide(q, `${nom(i)} ${largo(i)}`)), J = todosLosJugadores().filter(j => coincide(q, j.n)).sort((a, b) => mio(b.e) - mio(a.e) || b.min - a.min || a.n.localeCompare(b.n, 'es'));
  const equipos = E.length ? `<h2>Equipos</h2><div class="lista">${E.map(i => fila('equipo', i, i, nomT(i), `${S.fila[i].pos}.º, ${S.fila[i].pts} puntos`)).join('')}</div>` : '';
  const gente = J.length ? `<h2>Jugadores</h2><div class="lista">${J.slice(0, TOPE).map(j => fila('jugador', j.id, j.e, esc(j.n), `${nomT(j.e)}${j.d ? `, dorsal ${j.d}` : ''}`)).join('')}</div>${J.length > TOPE ? `<p class="nota">Hay ${J.length - TOPE} más: escribe alguna letra más.</p>` : ''}` : '';
  return equipos + gente || `<p class="nota">${S.actas || !S.conActa.size ? `No hay ningún equipo ni jugador del grupo que se llame «${esc(q)}».` : 'Un momento…'}</p>`;
}
export const buscar = () => ({ titulo: 'Buscar', nav: 'buscar', html: `<div class="cuerpo">${panel('', `<h1 class="sr">Buscar un equipo o un jugador</h1><form role="search"><input type="search" id="busca" value="${esc(ui.busca)}" placeholder="Equipo o jugador" aria-label="Equipo o jugador" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></form><div id="hallado" aria-live="polite">${hallado()}</div>`)}</div>` });
