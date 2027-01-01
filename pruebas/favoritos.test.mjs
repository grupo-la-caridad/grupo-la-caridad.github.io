// Los favoritos: el resumen de cada categoría, que es lo único que se pide, y la página con los equipos y los jugadores marcados.
import test from 'node:test';
import assert from 'node:assert/strict';
import { datos, ligas, usa } from '../herramientas/comun.mjs';
import { resumen } from '../herramientas/resumen.mjs';
import * as L from '../web/js/liga.js';
import { ui } from '../web/js/ui.js';
import { R, ponResumen } from '../web/js/resumenes.js';
import { favoritosPag, ligasFavoritas } from '../web/js/paginas/favoritos.js';
import { hallado } from '../web/js/paginas/buscar.js';
const { favoritos, favorito, elige } = L;

globalThis.document = { documentElement: { dataset: { theme: 'light' } } }; // los colores dependen del tema
globalThis.ResizeObserver = class {}; const { inicio } = await import('../web/js/paginas/inicio.js'), { animar, comparar } = await import('../web/js/paginas/prevision.js'); // los gráficos lo piden al cargarse
// Un acta de mentira del último partido de La Caridad, con jugadores inventados: uno marca, a otro lo cambian y otro no sale del banquillo
const pon = l => { usa(l); L.pon({ ...datos(), ligas: ligas(), prevision: null }); usa('g3'); }; pon('g3');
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
test('sin equipo propio no se destaca a ninguno, y con un favorito sale en Inicio; en el Grupo 3, siempre La Caridad', () => {
  pon('rfef'); assert.equal(L.S.mio, null); assert.equal(L.S.yo, L.S.tabla[0].id); let h = inicio().html; assert.ok(h.includes('#equipos-mio') && !/class="(mio|yo)/.test(h)); assert.match(animar().html, /data-sigue="cov"/); assert.ok(comparar('').html.length > 500);
  favorito('equipo-rfef-cov'); assert.equal(L.S.mio, 'cov'); assert.equal(L.S.prox.id, L.proximos('cov')[0].id); h = inicio().html; assert.ok(h.includes('Ver el partido') && !h.includes('#equipos-mio')); assert.ok(!animar().html.includes('data-sigue'));
  elige('car'); favorito('equipo-rfef-car'); elige('cau'); assert.deepEqual(favoritos(), ['equipo-rfef-cau', 'equipo-rfef-cov']); assert.equal(L.S.mio, 'cau', 'el que se elige va delante'); favorito('equipo-rfef-cau'); favorito('equipo-rfef-cov'); assert.equal(L.S.mio, null);
  favorito('equipo-g3-tap'); pon('g3'); assert.equal(L.S.mio, 'car'); favorito('equipo-g3-tap'); assert.deepEqual(favoritos(), []);
});
test('se marcan y se desmarcan, y se enseñan los de varias categorías a la vez', () => {
  assert.match(favoritosPag().html, /Aún no tienes favoritos/);
  for (const k of ['equipo-rfef-cov', 'jugador-g3-102', 'equipo-g3-car', 'equipo-g3-tap']) assert.equal(favorito(k), true); assert.equal(favorito('equipo-g3-tap'), false);
  assert.deepEqual(favoritos(), ['equipo-rfef-cov', 'jugador-g3-102', 'equipo-g3-car']); assert.deepEqual(ligasFavoritas().sort(), ['g3', 'rfef']);
  ponResumen('g3', G3); assert.match(favoritosPag().html, /Un momento/); ponResumen('rfef', RFEF); pon('g3'); const { html } = favoritosPag();
  for (const t of ['./?liga=rfef#equipo-cov', '"#equipo-car"', '"#jugador-102"', 'Selmo Ficticio', 'Titular, 60 minutos', 'Federación Asturiana']) assert.ok(html.includes(t), t); assert.ok(!/undefined|NaN|null|Infinity/.test(html));
  pon('rfef'); assert.ok(favoritosPag().html.includes('./?liga=g3#jugador-102')); pon('g3');
});
test('el buscador encuentra en todas las categorías, primero en la que se está viendo', () => {
  const busca = q => { ui.busca = q; return hallado(); }; assert.match(busca('covadonga'), /Un momento/); for (const l of ['primera', 'segunda']) { pon(l); ponResumen(l, copia(resumen())); } pon('g3');
  assert.ok(busca('covadonga').includes('"./?liga=rfef#equipo-cov"')); assert.match(busca('covadonga'), /Tercera Federación/); assert.ok(busca('selmo').includes('"#jugador-102"')); const h = busca('hispano'); assert.ok(h.indexOf('#equipo-his"') < h.indexOf('?liga=primera#equipo-')); assert.match(busca('zzz'), /No hay ningún equipo ni jugador/);
});
test('si los datos de una categoría no llegan, se enseña lo demás y se dice', () => {
  favorito('equipo-segunda-bca'); delete R.segunda; assert.match(favoritosPag().html, /Un momento/); ponResumen('segunda', null); const { html } = favoritosPag(); assert.match(html, /No han llegado todos los datos/); assert.ok(html.includes('#equipo-car'));
  favorito('jugador-g3-555'); favorito('equipo-nada-xxx'); assert.ok(!/undefined/.test(favoritosPag().html)); ponResumen('g3', null); assert.ok(favoritosPag().html.includes('#equipo-car'), 'si falla una vez, valen los de antes');
});
