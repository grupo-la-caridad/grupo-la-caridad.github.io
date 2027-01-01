// Las categorías: que cada una tenga sus equipos, su calendario, sus escudos y sus camisetas, y que no se mezclen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { datos, ligas, usa, leeJson } from '../herramientas/comun.mjs';
import { oficiales } from '../herramientas/construye.mjs';
import { deQuien } from '../herramientas/lee.mjs';
import { LIGAS } from '../web/js/ligas.js';
import { KITS } from '../web/js/camisetas.js';
import * as L from '../web/js/liga.js';

const todas = ligas().map(l => { usa(l); return [l, datos()]; }); usa('g3');
test('están las cuatro categorías y ningún equipo repite código', () => {
  assert.deepEqual(ligas(), ['rfef', 'primera', 'segunda', 'g3']); const ids = todas.flatMap(([, d]) => Object.keys(d.equipos)); assert.equal(new Set(ids).size, ids.length); assert.equal(ids.length, 72);
  for (const i of ids) { assert.ok(KITS[i], `camiseta de ${i}`); assert.ok(oficiales().includes(i), `escudo de ${i}`); }
});
for (const [l, d] of todas) test(`${LIGAS[l].n}: todos contra todos, ida y vuelta, y uno por jornada`, () => {
  usa(l); const filas = leeJson('partidos.json'), ids = Object.keys(d.equipos), n = ids.length; usa('g3');
  assert.equal(new Set(filas.map(p => `${p[3]}-${p[6]}`)).size, n * (n - 1)); assert.equal(filas.length, n * (n - 1));
  for (let j = 1; j <= 2 * (n - 1); j++) assert.equal(new Set(filas.filter(p => p[0] === j).flatMap(p => [p[3], p[6]])).size, n, `jornada ${j}`);
  for (const e of Object.values(d.equipos)) assert.ok(e.fid && e.slug && e.xy.length === 2 && e.campo && e.lugar, e.c);
  L.pon({ ...d, prevision: null }); assert.equal(L.LIGA.id, l); assert.equal(L.S.fin, 2 * (n - 1)); assert.ok(L.KM && ids.every(a => ids.every(b => a === b || (L.KM[a][b] > 0 && L.MINUTOS[a][b] >= 0))), 'distancias'); assert.ok(ids.includes(L.S.yo));
  const { sube, corte, baja } = LIGAS[l]; assert.ok(sube <= corte && corte < n - baja);
  for (const i of ids) { const m = L.metaDe(i); assert.ok(m.corte >= 1 && m.corte < n && m.v >= 0 && m.v <= 1, i); }
});
test('los nombres de la federación llevan a su equipo, y los filiales no se confunden con el primero', () => {
  const E = Object.fromEntries(todas.map(([l, d]) => [l, d.equipos]));
  for (const [l, t, i] of [['rfef', "L'Entregu C.F. \"A\"", 'ent'], ['rfef', 'E.I.San Martín R.A. "A"', 'smt'], ['rfef', 'Sporting Atlético', 'spo'], ['primera', 'Real Avilés Industrial C.F. SAD "B"', 'avb'], ['primera', 'Real Sporting de Gijón SAD "C"', 'spc'], ['primera', 'C. Europa "A"', 'eur'], ['primera', 'Puerto Vega C.F. "A"', 'pto'],
    ['segunda', 'U. Comercial C.F. "A"', 'uco'], ['segunda', 'C.D. Mosconia "B"', 'mob'], ['segunda', 'C.D. Mosconia "A"', null], ['segunda', 'Barcia C.F. "A"', 'bca'], ['g3', 'Barcia C.F. "B"', 'bar'], ['g3', 'Barcia C.F. "A"', null]]) assert.equal(deQuien(t, E[l]), i, t);
});
