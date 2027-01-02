// Lectura de las actas de la federación, con un acta de mentira del mismo formato y jugadores inventados.
import test from 'node:test';
import assert from 'node:assert/strict';
import { deduce, coloca } from '../web/js/colocar.js';
import { actasDe, leeActa, encaja, horasDe, ponHoras, cercanas, toca } from '../herramientas/actas.mjs';
import { corto } from '../herramientas/lee.mjs';
import { dePortero, jugadores, empareja, porCuartos, dobles, coincide, deSuplente, porOrden, enDos, conApellido, onceProbable, onceIdeal, aciertoOnce, porSancion } from '../web/js/jugadores.js';
import { leeJson, conMina } from '../herramientas/comun.mjs';
import * as L from '../web/js/liga.js';
import { deQuienEs } from '../web/js/piezas.js';
import { partidos } from './partidos.mjs';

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
  assert.equal(corto('LOPEZ RODRIGUEZ, FULANO'), 'Fulano López'); assert.equal(corto('DE LA FUENTE GIL, ANA'), 'Ana de la Fuente'); assert.equal(corto('PÉREZ, JOSE LUIS'), 'José Luis Pérez');
});
test('cada acta va con el local de antes y el visitante de después', () => {
  const e = n => `<a href="NFG_VisEquipos?cod=1&Codigo_Equipo=2"> ${n} </a>`, c = n => `<a href="/pnfg/NPcd/NFG_CmpPartido?cod_primaria=1&CodActa=${n}&cod_acta=${n}"></a>`;
  assert.deepEqual(actasDe(`${e('Real Tapia C.F. "A"')}${c(11)}${e('U.D. La Espina "A"')}${e('Podes C.F. "A"')}${e('C.D. Los Campos "A"')}${e('La Caridad C.F. "A"')}${c(12)}${e('Boal C.F. "A"')}`, EQ), [{ c: 11, a: 'tap', b: 'esp' }, { c: 12, a: 'car', b: 'boa' }]);
});
const horario = (...l) => l.map(t => `<span class=horario style="x"> ${t} </span>`).join(' '), equipo = n => `<a style="x" href="NFG_VisEquipos?cod=1&Codigo_Equipo=2"> ${n} </a>`, cruceFed = (a, b, ...h) => `<table>${equipo(a)}<h4><strong> <span style="display:none;">7</span> </strong></h4>${horario(...h)}${equipo(b)}<a href="NFG_VisCampos?Codigo_Campo=1"> LAS TORRES </a></table>`;
test('el día y la hora se leen de la jornada, y sin hora sale solo el día', () => {
  assert.deepEqual(horasDe(cruceFed('Real Tapia C.F. "A"', 'Salas C.D. "A"', '10-01-2027') + cruceFed('C.D. Pillarno "A"', 'La Caridad C.F. "A"', '10-01-2027', '15:45') + cruceFed('Boal C.F. "A"', 'C. Hispano "B"', '09-01-2027', '00:00'), EQ),
    [{ a: 'tap', b: 'sal', f: '2027-01-10', h: null }, { a: 'pil', b: 'car', f: '2027-01-10', h: '15:45' }, { a: 'boa', b: 'his', f: '2027-01-09', h: null }]); assert.deepEqual(horasDe('<html></html>', EQ), []);
});
test('la hora de la federación manda, y las demás de la jornada siguen por confirmar', () => {
  const filas = partidos.map(p => [p.j, p.f, p.j === 20 ? '12:00' : p.h, p.a, p.j === 20 ? null : p.x, p.j === 20 ? null : p.y, p.b]), J = partidos.filter(p => p.j === 20), k = p => `${p.j}-${p.a}-${p.b}`, ob = filas.map(([j, f, h, a, x, y, b]) => ({ id: `${j}-${a}-${b}`, j, f, h, a, b, x, y }));
  const F = ponHoras(ob, { 20: J.map((p, n) => ({ a: p.a, b: p.b, f: p.f, h: ['12:00', '15:45', '17:00'][n] || null })) }, { horas: { '21-no-esta': ['2027-01-01', '10:00'] }, sin: {} });
  assert.deepEqual(F.horas, { [k(J[0])]: [J[0].f, '12:00'], [k(J[1])]: [J[1].f, '15:45'], [k(J[2])]: [J[2].f, '17:00'] }); assert.equal(Object.keys(F.sin).length, 5); assert.deepEqual(ponHoras(ob, {}, F), F, 'si no contesta, vale lo de antes');
  const mina = { gira: [], solo: {}, horas: { [k(J[1])]: [J[1].f, '16:30'], [k(J[4])]: [J[4].f, '18:00'] }, dudas: { [k(J[1])]: { h: [J[1].f, '11:00'] } } };
  L.pon({ equipos: EQ, partidos: conMina(filas, mina, F), mina, federacion: F, tarjetas: leeJson('tarjetas.json') });
  assert.deepEqual(J.map(p => L.S.porId[k(p)].h), ['12:00', '15:45', '17:00', '12:00', '18:00', '12:00', '12:00', '12:00']); assert.deepEqual(J.map(p => L.provisional(L.S.porId[k(p)])), [false, false, false, true, false, true, true, true]);
  assert.equal(L.S.porId[k(J[1])].duda, null); const t = deQuienEs(L.jornada(20)); assert.match(t, /Horarios de la <a [^>]*CodJornada=20"[^>]*>Federación Asturiana<\/a> y de <a [^>]*>La Mina del Fútbol<\/a>\./); assert.ok(!/&(?!amp;)/.test(t));
});
test('se miran las jornadas cercanas con partidos por jugar, cada dos horas', () => {
  const p = (j, f, x = null) => ({ j, f, x }), hoy = Date.parse('2026-12-29T10:00:00Z');
  assert.deepEqual(cercanas([p(12, '2026-12-13', 1), p(13, '2026-12-20', 0), p(13, '2027-01-03'), p(14, '2027-01-10'), p(14, '2027-01-10'), p(15, '2027-01-17')], hoy), [13, 14]); assert.deepEqual(cercanas([5, 7, 9, 14].map(j => p(j, '2026-12-20')), hoy), [7, 9, 14]);
  assert.deepEqual([undefined, '2026-12-29T09:00:00Z', '2026-12-29T08:00:00Z'].map(t => toca(t, hoy)), [true, false, true]);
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
test('la segunda amarilla es una expulsión: no juega más y las dos amarillas no se acumulan', () => {
  const p = { id: '1-car-his', j: 1, a: 'car', b: 'his', x: 1, y: 0 }, A = { v: 3, g: [[10, 0, 'Uno', '', 1]], c: [], t: [[72, 0, 'a', 'Uno', 1], [30, 0, 'a', 'Uno', 1], [40, 1, 'a', 'Uno', 2], [50, 0, 'a', 'Dos', 3], [80, 0, 'r', 'Dos', 3]], l: [[[[1, 'Uno', 1], [2, 'Dos', 3]], [[12, 'Tres', 4]]], [[[1, 'Uno', 2]], []]] }, actas = { [p.id]: A };
  const J = jugadores(dobles(dobles(actas)), [p]), v = id => ['min', 'am', 'ro'].map(k => J[id][k]);
  assert.deepEqual([1, 2, 3].map(v), [[72, 0, 1], [90, 1, 0], [80, 1, 1]]); assert.deepEqual(J[1].l[0].hechos, [[10, 'g'], [72, 'd'], [30, 'a']]); assert.equal(J[4].l[0].r, null); assert.equal(dobles(null), null);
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
test('los goles van a su cuarto de hora, y el descuento al último de su parte', () => {
  const g = [1, 15, 16, 45, 45.02, 46, 60, 61, 90.05].map((m, k) => [m, k % 2]), A = { a: { g }, b: { g: null }, c: { g: [[30, 1]] } }, h = [['a', true], ['b', true], ['c', false], ['d', true]].map(([id, casa]) => ({ p: { id }, casa }));
  assert.deepEqual(porCuartos(A, h), { n: 2, f: [1, 2, 1, 1, 0, 1], c: [1, 0, 1, 1, 1, 0] }); assert.equal(porCuartos(null, h).n, 0);
});
test('el buscador encuentra con las primeras letras, sin tildes y con el apodo', () => {
  const si = (q, n) => coincide(q, n);
  assert.ok(si('jon', 'Jonás Pérez')); assert.ok(si('perez jo', 'Jonás Pérez')); assert.ok(si('PÉR', 'Jonás Pérez')); assert.ok(si('nacho', 'Ignacio Gil')); assert.ok(si('b', 'Hispano B'));
  assert.ok(!si('nas', 'Jonás Pérez')); assert.ok(!si('jon gil', 'Jonás Pérez')); assert.ok(!si('  ', 'Jonás Pérez'));
});
test('las listas de jugadores: los goles de suplente y los puestos empatados', () => {
  const j = (n, pj, g) => ({ n, pj, g }), l = porOrden([j('C', 5, 2), j('A', 9, 4), j('B', 4, 2), j('D', 1, 1)], x => x.g);
  assert.deepEqual(l.map(x => [x.j.n, x.pos]), [['A', 1], ['B', 2], ['C', 2], ['D', 4]]); assert.equal(porOrden([j('A', 1, 9), j('B', 1, 3)], x => x.g, true)[0].j.n, 'B');
  assert.deepEqual(deSuplente({ l: [{ tit: true, r: [0, 90], g: 3 }, { tit: false, r: [60, 90], g: 1 }, { tit: false, r: null, g: 0 }, { tit: false, r: [80, 90], g: 0 }] }), { n: 2, g: 1 });
});
test('el nombre en dos partes, y el apellido que falta en el acta', () => {
  assert.deepEqual(['Jesús Manuel Uno', 'Ramiro de la Loma', 'Ramiro dos Montes', 'Cristóbal Federico Dos', 'Lolo'].map(enDos), [['Jesús Manuel', 'Uno'], ['Ramiro', 'de la Loma'], ['Ramiro', 'dos Montes'], ['Cristóbal', 'Dos'], ['', 'Lolo']]);
  assert.equal(conApellido('Juanjo', 'Juan José Tres'), 'Juanjo Tres'); assert.equal(conApellido('Tres', 'Hugo Tres'), 'Hugo Tres'); assert.equal(conApellido('Lolo', 'Lolo'), 'Lolo');
  // dos motes parecidos: las tarjetas dicen quién es quién
  const J = [[1, 'Javi', 5], [2, 'Javito', 1], [3, 'Juanjo', 3], [4, 'Juanky', 3], [5, 'Litos', 1]].map(([id, n, am]) => ({ id, n, am })), x = [['Francisco Javier Uno', 5], ['Javier Dos', 1], ['Juan José Tres', 3], ['Juan Carlos Cuatro', 3], ['Carlos Francisco Cinco', 1]].map(([n, am]) => ({ n, am })), m = empareja(x, J, (a, j) => a.am === j.am, true);
  assert.deepEqual(x.map(a => m.get(a)), [1, 2, 3, 4, 5]);
});
test('el once probable: manda lo reciente, el portero va aparte y no entran los que no pueden jugar', () => {
  const once = (por, ...l) => [por, ...l].map(id => [id, `J${id}`, id]), diez = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], actas = {}, h = [];
  const juega = (k, l, casa = true) => { actas[k] = { v: 3, l: casa ? [[l, []], [[], []]] : [[[], []], [l, []]] }; h.push({ p: { id: k }, casa }); };
  juega('a', once(1, ...diez)); juega('b', once(1, ...diez), false); assert.equal(onceProbable(actas, h), null); // con dos partidos no se sabe
  juega('c', once(13, ...diez.slice(1), 20)); juega('d', once(13, ...diez.slice(1), 20));
  const o = onceProbable(actas, h); assert.equal(o.por, 13); assert.deepEqual([...o.once].sort((a, b) => a - b), [...diez.slice(1), 20]); assert.equal(o.duda, 1); assert.deepEqual(o.cerca, [2]); assert.deepEqual([o.n, o.de(20), o.de(3), o.de(2)], [4, 2, 4, 2]);
  const s = onceProbable(actas, h, { fuera: new Set([13, 20]) }); assert.equal(s.por, 1); assert.ok(s.once.includes(2) && !s.once.includes(20)); assert.equal(s.duda, 0);
  assert.equal(onceProbable(actas, h, { fuera: new Set([3, 4]) }), null); // no llegan a once
  const d = onceProbable(actas, h, { linea: id => id < 8 || id === 20 ? 'def' : id === 8 ? 'ext' : 'med' }); assert.equal(d, null); // siete defensas: no salen diez
  assert.equal(aciertoOnce(actas, [h]), 0); for (const k of ['e', 'f']) juega(k, once(13, ...diez.slice(1), 20)); assert.equal(aciertoOnce(actas, [h]), 11);
});
test('el once ideal: los que más veces han sido titulares, con un solo portero', () => {
  const actas = {}, h = [], juega = (k, l, casa = true, v = 3) => { const f = l.map(id => [id, `J${id}`, id]); actas[k] = { v, l: casa ? [[f, []], [[], []]] : [[[], []], [f, []]] }; h.push({ p: { id: k }, casa }); };
  assert.equal(onceIdeal(actas, h), null); juega('a', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]); juega('b', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12], false); juega('c', [13, 20, 3, 4, 5, 6, 7, 8, 9, 10, 12]); juega('d', [13, 20, 3, 4, 5, 6, 7, 8, 9, 10, 0]);
  const M = { 1: 90, 13: 200, 2: 100, 20: 180, 12: 170 }, o = onceIdeal(actas, h, { min: id => M[id] || 0 }), en = [...o.once].sort((a, b) => a - b);
  assert.equal(o.por, 13); assert.deepEqual(en, [3, 4, 5, 6, 7, 8, 9, 10, 12, 20]); // 2, 12 y 20 empatan a dos: entran los de más minutos
  assert.equal(onceIdeal(actas, h, { linea: id => id < 9 ? 'def' : 'med' }).once.filter(id => id < 9).length, 5); // no caben más de cinco defensas
});
test('el titular que vuelve de una sanción entra en el once probable', () => {
  const diez = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11], h = 'abcd'.split('').map(id => ({ p: { id }, casa: true })), l = ids => [[ids.map(id => [id, `J${id}`, id]), []], [[], []]];
  const actas = t => ({ a: { v: 3, l: l([1, ...diez.slice(0, 9), 20]) }, b: { v: 3, l: l([1, ...diez.slice(0, 9), 20]) }, c: { v: 3, t, l: l([1, ...diez]) }, d: { v: 3, l: l([1, ...diez.slice(1), 20]) } });
  assert.ok(!onceProbable(actas([]), h).once.includes(2)); assert.ok(onceProbable(actas([[80, 0, 'r', 'J2', 2]]), h).once.includes(2)); assert.ok(!onceProbable(actas([[80, 0, 'a', 'J2', 2]]), h).once.includes(2));
  assert.equal(onceProbable(actas([[80, 0, 'r', 'J2', 2]]), h).de(2), 3); // y sale «3 de…» con los que pudo jugar
  const P = (ids, t = []) => ({ t, l: [[ids.map(id => [id, `J${id}`, id]), []], [[], []]] }), a = id => [5, 0, 'a', 'J', id], s = l => [...porSancion(l, l.map(() => 0))];
  assert.deepEqual(s([P([1, 2], [[9, 0, 'r', 'J1', 1]]), P([2]), P([2]), P([2]), P([2])]), [[1, [1, 2, 3]]]); // tras una roja, hasta tres
  assert.deepEqual(s([P([1], [[9, 0, 'd', 'J1', 1]]), P([2]), P([1]), P([2])]), [[1, [1]]]); // en cuanto vuelve, se acabó
  assert.deepEqual(s([...Array.from({ length: 5 }, () => P([1], [a(1)])), P([2]), P([2])]), [[1, [5]]]); assert.deepEqual(s([P([1], [a(1)]), P([2])]), []); // la quinta amarilla, uno; las demás, ninguno
});
test('los puestos: los que dicen, los dichos; si no, por el dorsal y los goles', () => {
  const ids = [2, 3, 4, 5, 6, 8, 10, 7, 9, 11], fila = [1, ...ids].map(id => [id, `J${id}`, id]), actas = {}, h = 'abcd'.split('').map(id => { actas[id] = { v: 3, g: [[20, 0, 'J9', '', 9], [30, 0, 'J11', 'p', 11]], c: [[60, 0, 'S', 'J7', 20, 7]], t: [], l: [[fila, [[12, 'S', 20]]], [[], []]] }; return { p: { id }, casa: true }; });
  const o = coloca(ids, actas, h); assert.ok(o.aprox); assert.deepEqual(o.filas.map(l => [...l].sort((a, b) => a - b)), [[7, 9, 11], [6, 8, 10], [2, 3, 4, 5]]);
  assert.deepEqual([o.filas[0], o.filas[2][0], o.filas[2][3]], [[11, 9, 7], 3, 2]); // cada uno en su lado
  const s = coloca(ids, actas, h, { def: [9, 7, 11], med: [2, 3, 4, 5], ext: [6, 8], del: [10] }); assert.deepEqual(s, { filas: [[6, 10, 8], [2, 3, 4, 5], [9, 7, 11]], aprox: false });
  const r = coloca(ids, actas, h, { def: [2, 3], med: [4, 6, 8, 10, 7], ext: [], del: [9, 11, 5] }); assert.ok(r.aprox); assert.deepEqual(r.filas[2], [2, 3, 4]); assert.deepEqual(r.filas[1], [6, 8, 10, 7]); // con dos atrás, baja uno del medio
  const P = { def: [3, 4, 5, 2], med: [6, 8, 10, 7], ext: [9], del: [11] }, B = { izq: [3], der: [2], lateral: [8], central: [6] }, sin = (...x) => coloca([...ids.filter(i => !x.includes(i)), ...x.map((_, k) => 20 + k)], actas, h, { ...P, del: [11, 20, 21] }, B).filas;
  assert.deepEqual(coloca(ids, actas, h, P, B), { filas: [[9, 11], [6, 8, 10, 7], [3, 4, 5, 2]], aprox: false }); // con cuatro atrás, nadie baja
  assert.deepEqual(sin(2)[2], [3, 4, 5, 8]); assert.deepEqual(sin(3)[2], [8, 4, 5, 2]); assert.deepEqual(sin(4)[2], [3, 5, 6, 2]); // falta una banda, el lateral; falta un central, el central
  assert.deepEqual(sin(2), [[9, 11, 20], [6, 10, 7], [3, 4, 5, 8]]);
  const m = coloca(ids, actas, h, { def: [9] }); assert.ok(m.aprox && m.filas[2].includes(9)); // uno que no se sabe no mueve a los que sí
  for (const j of deduce(actas, h).values()) assert.ok(Math.abs(j.p.reduce((a, b) => a + b) - 1) < 1e-6);
});
test('portero es el primero del once, quien entra por él y, si lo expulsan, quien ya lo ha sido; el suplente que sale a jugar de campo, no', () => {
  const once = (...l) => l.map((id, k) => [k + 1, `J${id}`, id]), P = (j, x, y) => ({ id: `${j}-car-his`, j, a: 'car', b: 'his', x, y }), de = (x, c = [], t = [], g = []) => ({ v: 3, g, c, t, l: [[once(...x), once(...[1, 2, 3, 4].filter(i => !x.includes(i)))], [once(9), []]] });
  const J = jugadores({
    '1-car-his': de([1, 3], [[60, 0, 'J2', 'J1', 2, 1]], [], [[20, 1, 'J9', '', 9], [70, 1, 'J9', '', 9], [80, 1, 'J9', '', 9]]), // entra por el portero
    '2-car-his': de([2, 3], [[30, 0, 'J1', 'J3', 1, 3]], [], [[50, 1, 'J9', '', 9]]), // el otro portero entra de campo
    '3-car-his': de([1, 3], [[41, 0, 'J2', 'J3', 2, 3], [70, 0, 'J4', 'J2', 4, 2]], [[40, 0, 'r', 'J1', 1]], []) // expulsan al portero
  }, [P(1, 0, 3), P(2, 0, 1), P(3, 0, 0)]);
  assert.deepEqual(dePortero(J[1]), { n: 2, min: 100, g: 1 }); assert.deepEqual(dePortero(J[2]), { n: 3, min: 149, g: 3 }); assert.equal(dePortero(J[3]).n, 0); assert.equal(dePortero(J[4]).n, 0);
});
