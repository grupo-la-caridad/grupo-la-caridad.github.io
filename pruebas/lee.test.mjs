import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../herramientas/lee.mjs';
import * as N from '../web/js/nucleo.js';
import { EQ, ids, partidos, evento, pagina, comunicado, CLUB } from './fuente.mjs';

const pares = partidos.map(p => [p.a, p.b]);
test('los partidos de la API se leen todos, con su marcador', () => {
  const r = L.partidosApi(partidos.map(evento), EQ); assert.equal(r.length, 240);
  r.forEach((p, k) => assert.deepEqual([p.a, p.b, p.f, p.h, p.x, p.y], ['a', 'b', 'f', 'h', 'x', 'y'].map(c => partidos[k][c])));
});
test('un cero a cero jugado no se confunde con un partido sin jugar', () => {
  const p = { j: 14, f: '2027-01-10', h: '12:00', a: 'pil', b: 'car', x: 0, y: 0 }, e = evento(p, 1); assert.equal(L.partidosApi([e], EQ)[0].x, 0);
  const s = { ...evento({ ...p, x: null, y: null }, 1), results: { 18323: { goals: 0 }, 18320: { goals: 0 } } }; assert.equal(L.partidosApi([s], EQ)[0].x, null);
});
for (const forma of [1, 2]) test(`los horarios se leen de la página (forma ${forma})`, () => {
  const h = L.horarios(pagina(forma), EQ, pares), n = partidos.filter(p => h[`${p.a}-${p.b}`]); assert.equal(n.length, 240);
  for (const p of partidos) assert.deepEqual(h[`${p.a}-${p.b}`], { f: p.f, h: p.h });
});
test('cada club del comunicado va a su equipo y los filiales no se mezclan', () => {
  for (const i of ids) { assert.equal(L.deQuien(CLUB[i], EQ), i); assert.equal(L.deQuien(CLUB[i].replace(/"(.)"/, '«$1»'), EQ), i); }
  for (const c of ['C. Hispano «A»', 'Barcia C.F. «A»', 'Salas C.D. «B»', 'C.D. Riosa «A»', 'Navia C.F. «A»', 'C.D. Praviano «B»']) assert.equal(L.deQuien(c, EQ), null, c);
});
test('las sanciones salen del bloque del Grupo 3 y de nadie más', () => {
  const l = [['A', 'UNO UNO, ANA «ANI»', 'car', 0], ['A', 'DOS DOS, LUIS', 'his', 0], ['C', 'TRES TRES, PEPE «PEPE»', 'pil', 1], ['D', 'CUATRO CUATRO, JUAN', 'bar', 1], ['E', 'CINCO CINCO, RAUL «RULO»', 'boa', 3], ['O', 'CINCO CINCO, RAUL «RULO»', 'boa', 2]];
  const r = L.sanciones(comunicado(13, l), EQ); assert.deepEqual(r.map(x => [x[0], x[2], x[3], x[4]]), l.map(x => [13, x[0], x[3], x[2]]));
  const c = L.cuentaTarjetas([...r, ...r], partidos.map(p => ({ ...p, id: `${p.j}-${p.a}-${p.b}`, ...(p.j > 13 && { x: null, y: null }) })), ids, N); // repetido: cuenta una vez
  assert.deepEqual(c.equipos.car.por, { 13: [1, 0, 0] }); assert.deepEqual(c.equipos.boa.por, { 13: [0, 0, 1] }); assert.equal(c.equipos.boa.bajas, 1); assert.equal(c.hasta, 13);
  assert.ok(!/UNO|CINCO|ANA/i.test(JSON.stringify(c)), 'ningún nombre llega a lo que se guarda');
  const q = L.castigos([...r, ...r], partidos.map(p => ({ ...p, id: `${p.j}-${p.a}-${p.b}`, ...(p.j > 13 && { x: null, y: null }) })), ids, N); // los nombres van aparte
  assert.deepEqual(q.car, [['Ana Uno', 1, 0, 0, 0]]); assert.deepEqual(q.boa, [['Raúl Cinco', 0, 1, 5, 0]]); assert.deepEqual(q.tap, []);
});
test('los titulares son los de los equipos del grupo', () => {
  const p = (t, u = 'https://www.futbolasturiano.es/x/') => ({ date: '2026-12-20T11:19:23', link: u, title: { rendered: t } });
  assert.deepEqual(L.titulares([p('Suspendido el Belmonte &#8211; Marino de Cudillero')])[0].e, ['mar', 'bel']);
  assert.equal(L.titulares([p('Sanciones 15-12-2026'), p('Cambio de técnico en La Fresneda &#8216;B&#8217;'), p('El Marino de Luanco ficha'), p('Boal', 'https://otra.web/')]).length, 0);
  assert.equal(L.titulares([p('Horarios para los partidos aplazados por el temporal')]).length, 1);
});
test('si desaparecen muchos resultados de golpe no se toca nada', () => {
  const filas = partidos.map(p => [p.j, p.f, p.h, p.a, p.x, p.y, p.b]), api = L.partidosApi(partidos.map(evento), EQ);
  assert.deepEqual(L.junta(filas, api, {}), { filas, cambios: [] });
  assert.throws(() => L.junta(filas, api.map((p, k) => k < 20 ? { ...p, x: null, y: null } : p), {}), /Desaparecen/);
});
test('la tabla calculada aquí se compara con la publicada', () => {
  const T = N.tabla(partidos, ids), O = Object.fromEntries(T.map(r => [r.id, { ...r }])); assert.deepEqual(L.compara(T, O), []); O.car.pts -= 3; assert.deepEqual(L.compara(T, O), ['car']); assert.equal(L.compara(T, null), null);
});

test('si el comunicado se equivoca de jornada, manda la fecha', () => {
  const j = L.porFecha([{ j: 4, f: '2026-10-04' }, { j: 5, f: '2026-10-11' }, { j: 5, f: '2026-10-11' }, { j: 5, f: '2026-11-01' }, { j: 6, f: '2026-10-18' }]);
  assert.equal(j(4, 'Primera AsturFútbol – JORNADA:4 (11-10-2026)'), 5); assert.equal(j(5, 'JORNADA:5 (11-10-26)'), 5); assert.equal(j(5, 'JORNADA:5 (18-10-2026)'), 6); assert.equal(j(4, 'JORNADA:4 (25-12-2026)'), 4); assert.equal(j(4, 'JORNADA:4'), 4);
  const t = '<p>Primera AsturFútbol – Temporada: 2026-2027 – JORNADA:1 (20-09-2026)</p><p>I.- JUGADORES</p><p>1.- AMONESTACIÓN</p><p>PÉREZ PÉREZ, JUAN (C.D. Uno «A»)</p>', E = { uno: { c: 'Uno', largo: 'CD Uno', campo: '', slug: 'uno' } };
  assert.equal(L.sanciones(t, E).length, 0); assert.equal(L.sanciones(t, E, /PRIMERA/)[0][0], 1); assert.equal(L.sanciones(t, E, /PRIMERA/, () => 2)[0][0], 2);
});
