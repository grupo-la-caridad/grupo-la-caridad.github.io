// Lectura de las actas de la federación, con un acta de mentira del mismo formato y jugadores inventados.
import test from 'node:test';
import assert from 'node:assert/strict';
import { actasDe, leeActa, encaja } from '../herramientas/actas.mjs';
import { corto } from '../herramientas/lee.mjs';
import { jugadores, empareja } from '../web/js/jugadores.js';
import { leeJson } from '../herramientas/comun.mjs';

const EQ = leeJson('equipos.json'), once = l => Array.from({ length: 11 }, (_, k) => [k + 1, `INVENTADO ${'ABCDEFGHIJK'[k]}${l}, PEPE`]);
const id = (l, n, q) => (/Z,/.test(l[0]?.[1]) ? 200 : 100) + n; // la ficha de cada uno
const jug = l => `<table>${l.map(([n, q]) => `<tr onclick="location.href='NFG_EstadisticasJugador?cod_primaria=3&jugador=${id(l, n, q)}&codacta=1';"><td width="1%">${n}</td><td><img src="data:x" class=fotojug /></td><td> ${q} </td></tr>`).join('')}</table>`;
const lado = (club, tit, sup, cam = '', tar = '') => `<div class=number style="x">${club}</div> <div class=desc><h5><strong>Titulares</strong></h5>${jug(tit)}<h5><strong>Suplentes</strong></h5>${jug(sup)}<h5><strong>Cuerpo T&eacute;cnico</strong></h5><table><tr><td>Entrenador: </td><td>OTRO, UNO</td></tr></table><h4>Sustituciones</h4>${cam}<h4>Tarjetas</h4>${tar}</div>`;
const gol = (m, q, t = 'Gol normal') => `<tr><td nowrap><strong><a class="img lgol" title="${t}"><i></i></a> <i><span style="display:none;">7</span></i> - <i></i></strong></td><td><span class=font-blue>(${m})</span> ${q} </td></tr>`;
const A = once('X'), B = once('Z'), cambio = `<table><tr><td>15</td><td>SUPLENTE DE LA TORRE, ANA</td><td><i class="fa fa-arrow-left"></i></td></tr><tr><td>2</td><td><p><span class=font-blue>(60')</span> ${A[1][1]} </p></td><td><i class="fa fa-arrow-right"></i></td></tr></table>`;
const tarjeta = (m, c, q) => `<table><tr><td><img src="https://x/ESP/tarj_${c}.gif"></td><td><span class=font-blue>(${m})</span> ${q} </td></tr></table>`;
const acta = goles => `<div class=font_widgetL>La Caridad C.F. A</div><h2><span style="display:none;">9</span></h2><div class=font_widgetV>C. Hispano B</div><div class=number>Goles</div> <div class=desc><table>${goles}</table> <i></i>&nbsp;Gol</div>${lado('La Caridad C.F. A', A, [[15, 'SUPLENTE DE LA TORRE, ANA']], cambio, tarjeta("90'+3", 'amar', A[2][1]))}${lado('C. Hispano B', B, [], '', tarjeta("70'", 'roja', B[3][1]))}`;
const GOLES = gol("45'+2", B[8][1]) + gol("50'", 'SUPLENTE DE LA TORRE, ANA', 'Gol de penalti') + gol("80'", B[4][1], 'Gol en propia puerta');

test('los nombres se quedan en el nombre y el primer apellido', () => {
  assert.equal(corto('LOPEZ RODRIGUEZ, MANUEL'), 'Manuel López'); assert.equal(corto('DE LA FUENTE GIL, ANA'), 'Ana de la Fuente'); assert.equal(corto('PÉREZ, JOSE LUIS'), 'José Luis Pérez');
});
test('cada acta va con el local de antes y el visitante de después', () => {
  const e = n => `<a href="NFG_VisEquipos?cod=1&Codigo_Equipo=2"> ${n} </a>`, c = n => `<a href="/pnfg/NPcd/NFG_CmpPartido?cod_primaria=1&CodActa=${n}&cod_acta=${n}"></a>`;
  assert.deepEqual(actasDe(`${e('Real Tapia C.F. "A"')}${c(11)}${e('U.D. La Espina "A"')}${e('Podes C.F. "A"')}${e('C.D. Los Campos "A"')}${e('La Caridad C.F. "A"')}${c(12)}${e('Boal C.F. "A"')}`, EQ), [{ c: 11, a: 'tap', b: 'esp' }, { c: 12, a: 'car', b: 'boa' }]);
});
test('el acta da goles, cambios, tarjetas y alineaciones', () => {
  const e = encaja(leeActa(acta(GOLES), EQ), { a: 'car', b: 'his', x: 2, y: 1 });
  assert.deepEqual(e.g, [[45.02, 1, 'Pepe Inventado', '', 209], [50, 0, 'Ana Suplente', 'p', 115], [80, 0, 'Pepe Inventado', 'o', 205]]);
  assert.deepEqual(e.c, [[60, 0, 'Ana Suplente', 'Pepe Inventado', 115, 102]]); assert.deepEqual(e.t, [[70, 1, 'r', 'Pepe Inventado', 204], [90.03, 0, 'a', 'Pepe Inventado', 103]]);
  assert.deepEqual(e.l.map(l => l.map(q => q.length)), [[11, 1], [11, 0]]);
});
test('si los goles no son los del marcador, no se enseñan; y si aquí el campo es el otro, se da la vuelta', () => {
  assert.equal(encaja(leeActa(acta(GOLES), EQ), { a: 'car', b: 'his', x: 9, y: 1 }).g, null);
  const v = encaja(leeActa(acta(GOLES), EQ), { a: 'his', b: 'car', x: 1, y: 2 }); assert.deepEqual(v.g.map(g => g[1]), [0, 1, 1]); assert.equal(v.t[0][1], 0);
  assert.equal(encaja(leeActa(acta(GOLES), EQ), { a: 'car', b: 'boa', x: 2, y: 1 }), null); assert.equal(leeActa('<html></html>', EQ), null);
});
test('cada jugador suma lo suyo, aunque haya dos que se llamen igual', () => {
  const p = { id: '1-car-his', j: 1, a: 'car', b: 'his', x: 2, y: 1 }, J = jugadores({ [p.id]: { v: 3, ...encaja(leeActa(acta(GOLES), EQ), p) } }, [p]), v = (id, ...k) => k.map(x => J[id][x]);
  assert.equal(Object.keys(J).length, 23);
  assert.deepEqual(v(102, 'e', 'd', 'conv', 'pj', 'tit', 'min', 'am'), ['car', 2, 1, 1, 1, 60, 0]); // le cambian en el 60
  assert.deepEqual(v(115, 'tit', 'pj', 'min', 'g', 'pen', 'con', 'contra'), [0, 1, 30, 1, 1, 1, 0]); // entra en el 60
  assert.deepEqual(v(204, 'min', 'ro'), [70, 1]); assert.deepEqual(v(205, 'g', 'pp'), [0, 1]); assert.deepEqual(v(209, 'g', 'min'), [1, 90]); assert.equal(J[103].am, 1);
  assert.deepEqual(jugadores({ [p.id]: { v: 2, l: [] } }, [p]), {}); assert.deepEqual(jugadores(null, [p]), {});
});
test('cada nombre de las otras listas va a su ficha, y ante la duda a ninguna', () => {
  const J = [[1, 'Daniel Uno', 3], [2, 'Ana María Diez', 0], [3, 'Pepe Tres', 2], [4, 'Pepe Tres', 5], [5, 'Lolo', 1], [6, 'Luis Cinco', 4]].map(([id, n, g]) => ({ id, n, g })), v = (l, todo) => { const x = l.map(([n, g]) => ({ n, g })), m = empareja(x, J, (a, j) => a.g === j.g, todo); return x.map(a => m.get(a) || 0); };
  assert.deepEqual(v([['Dani Uno', 3], ['María Diez', 9], ['Pepe Tres', 5], ['Lolo Seis', 7], ['Luis Siete', 1], ['Dani Siete', 9]], false), [1, 2, 0, 0, 0, 0]);
  assert.deepEqual(v([['Dani Uno', 3], ['María Diez', 9], ['Pepe Tres', 5], ['Lolo Seis', 7], ['Luis Siete', 1], ['Dani Siete', 9]], true), [1, 2, 4, 5, 0, 0]);
  assert.deepEqual(v([['Luis Seis', 4]], true), [6]); // mismo nombre y mismos goles: es el segundo apellido
});
