// Los favoritos: el resumen de cada categoría, que es lo único que se pide, y la página con los equipos y los jugadores marcados.
import test from 'node:test';
import assert from 'node:assert/strict';
import { datos, ligas, usa } from '../herramientas/comun.mjs';
import { resumen } from '../herramientas/resumen.mjs';
import * as L from '../web/js/liga.js';
import { favoritos, favorito } from '../web/js/ui.js';
import { favoritosPag, ligasFavoritas, ponResumen } from '../web/js/paginas/favoritos.js';

globalThis.document = { documentElement: { dataset: { theme: 'light' } } }; // los colores dependen del tema
// Un acta de mentira del último partido de La Caridad, con jugadores inventados: uno marca, a otro lo cambian y otro no sale del banquillo
const pon = l => { usa(l); L.pon({ ...datos(), prevision: null }); usa('g3'); }; pon('g3');
const ult = L.S.hist.car.at(-1).p, suyos = [[[9, 'Ramiro Inventado', 101], [7, 'Selmo Ficticio', 102]], [[14, 'Tino De Mentira', 103]]], otros = [[[1, 'Otro Portero', 201]], []], lado = ult.a === 'car' ? 0 : 1;
L.S.actas = { [ult.id]: { v: 3, l: lado ? [otros, suyos] : [suyos, otros], g: [[30, lado, 'Ramiro Inventado', 'g', 101]], c: [[60, lado, '', '', 999, 102]], t: [] } };
const copia = o => JSON.parse(JSON.stringify(o)), G3 = copia(resumen()); L.S.actas = null; pon('rfef'); const RFEF = copia(resumen());

test('el resumen trae de cada equipo el puesto, el último partido y el próximo', () => {
  assert.equal(Object.keys(G3.equipos).length, 16); assert.equal(Object.keys(RFEF.equipos).length, 18); pon('g3'); const e = G3.equipos.car, prox = L.proximos('car')[0];
  assert.deepEqual([e.pos, e.pts, e.ult.id, e.prox?.id, e.actas], [L.S.fila.car.pos, L.S.fila.car.pts, ult.id, prox?.id, 1]); assert.equal(e.ult.n, L.nomT(e.ult.r)); assert.notEqual(e.ult.r, 'car');
});
test('y de cada jugador, lo que lleva y lo que hizo en el último', () => {
  const j = G3.jugadores, v = id => [j[id].n, j[id].e, j[id].g, j[id].min, j[id].m.tit]; assert.equal(Object.keys(j).length, 4);
  assert.deepEqual(v(101), ['Ramiro Inventado', 'car', 1, 90, true]); assert.deepEqual(v(102), ['Selmo Ficticio', 'car', 0, 60, true]); assert.deepEqual(v(103), ['Tino De Mentira', 'car', 0, 0, false]); assert.equal(j[103].m.r, null);
});
test('se marcan y se desmarcan, y se enseñan los de varias categorías a la vez', () => {
  assert.match(favoritosPag().html, /Aún no tienes favoritos/);
  for (const k of ['equipo-rfef-cov', 'jugador-g3-102', 'equipo-g3-car', 'equipo-g3-tap']) assert.equal(favorito(k), true); assert.equal(favorito('equipo-g3-tap'), false);
  assert.deepEqual(favoritos(), ['equipo-rfef-cov', 'jugador-g3-102', 'equipo-g3-car']); assert.deepEqual(ligasFavoritas().sort(), ['g3', 'rfef']);
  ponResumen('g3', G3); assert.match(favoritosPag().html, /Un momento/); ponResumen('rfef', RFEF); pon('g3'); const { html } = favoritosPag();
  for (const t of ['./?liga=rfef#equipo-cov', '"#equipo-car"', '"#jugador-102"', 'Selmo Ficticio', 'Titular, 60 minutos', 'Federación Asturiana']) assert.ok(html.includes(t), t); assert.ok(!/undefined|NaN|null|Infinity/.test(html));
  pon('rfef'); assert.ok(favoritosPag().html.includes('./?liga=g3#jugador-102')); pon('g3');
});
test('si los datos de una categoría no llegan, se enseña lo demás y se dice', () => {
  favorito('equipo-segunda-bca'); assert.match(favoritosPag().html, /Un momento/); ponResumen('segunda', null); const { html } = favoritosPag(); assert.match(html, /No han llegado todos los datos/); assert.ok(html.includes('#equipo-car'));
  favorito('jugador-g3-555'); favorito('equipo-nada-xxx'); assert.ok(!/undefined/.test(favoritosPag().html)); ponResumen('g3', null); assert.ok(favoritosPag().html.includes('#equipo-car'), 'si falla una vez, valen los de antes');
});
