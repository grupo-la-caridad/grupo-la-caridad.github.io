import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ruta, conMina, leeJson } from '../herramientas/comun.mjs';
import { busca } from '../herramientas/chrome.mjs';
import { EQ, ids, partidos } from './fuente.mjs';
import { EQUIPO, lista, paginaResultados, jugadores, paginaGoleadores, sirveMina } from './mina.mjs';

const s = await sirveMina(); process.env.MINA = s.url; process.env.PAUSA = '5'; test.after(() => s.cierra());
const M = await import('../herramientas/mina.mjs'), filas = partidos.map(p => [p.j, p.f, p.h, p.a, p.x, p.y, p.b]), lee = (l, forma = 1) => M.resultados(M.trozos(paginaResultados(l, forma)), EQ, filas);
const marcados = Object.fromEntries(ids.map(i => [i, partidos.reduce((a, p) => a + (p.x === null ? 0 : p.a === i ? p.x : p.b === i ? p.y : 0), 0)])), filasDe = js => js.filter(j => j[2]).map(([n, e, g]) => [[n, EQUIPO[e]], g]);

test('cada nombre de La Mina va a su equipo y los de otras categorías no se cuelan', () => {
  const q = M.nombres(EQ); for (const i of ids) { assert.equal(q(EQUIPO[i]), i); assert.equal(q(EQ[i].n), i); }
  for (const t of ['CD Rai\u0301ces', 'CD Ra\u0131\u0301ces', 'CD Raíces\u200b', 'CD\u00a0RAÍCES']) assert.equal(q(t), 'rai', escape(t));
  for (const t of ['Club Hispano', 'Barcia CF', 'La Caridad CF B', 'Marino de Luanco', 'UD Salas B', 'Jornada 3', 'vs', '12:00', 'Real', '']) assert.equal(q(t), null, t);
});
for (const forma of [1, 2, 3]) test(`los resultados y las horas se leen enteros (forma ${forma})`, () => {
  const R = lee(lista(), forma); assert.equal(Object.keys(R).length, 240);
  for (const p of partidos) { const r = R[`${p.j}-${p.a}-${p.b}`]; assert.deepEqual([r.x, r.y, r.gir], [p.x, p.y, false]); if (p.x !== null || p.h !== '12:00') assert.deepEqual([r.f, r.h], [p.f, p.h]); else assert.equal(r.h, null); }
  assert.deepEqual(M.cruza(filas, R), { gira: [], solo: {}, horas: {}, dudas: {} });
});
const k = o => `${o.j}-${o.a}-${o.b}`, kr = o => `${o.j}-${o.b}-${o.a}`;
test('si los marcadores no son iguales, vale el de futbolasturiano.es y se apunta el otro', () => {
  const u = partidos.find(p => p.x !== null), C = M.cruza(filas, lee(lista({ [k(u)]: { x: u.x + 1 } }))); assert.deepEqual(C, { gira: [], solo: {}, horas: {}, dudas: { [k(u)]: { r: [u.x + 1, u.y] } } }); assert.deepEqual(conMina(filas, C), filas);
  assert.deepEqual(M.cruza(filas, lee(lista({ [k(u)]: { x: u.x + 1 } })), { aclarado: [`${k(u)} ${u.x}-${u.y}`] }).dudas, {}, 'si alguien lo ha confirmado, ya no es una duda');
  assert.deepEqual(M.cruza(filas, lee(lista({ [k(u)]: { x: u.x + 1 } })), { aclarado: [`${k(u)} ${u.x + 1}-${u.y}`] }).dudas, { [k(u)]: { r: [u.x + 1, u.y] } }, 'si lo confirmado es otra cosa, sigue siéndolo');
});
test('si la hora no es la misma, vale la de La Mina y se apunta la otra', () => {
  const t = partidos.find(p => p.x === null && partidos.filter(o => o.j === p.j && o.f === p.f && o.h === '12:00').length < 6), f2 = `${t.f.slice(0, 8)}28`, R = lee(lista({ [k(t)]: { h: '12:00', f: f2 } })), C = M.cruza(filas, R);
  assert.deepEqual(C.horas, { [k(t)]: [f2, '12:00', 1] }); assert.deepEqual(C.dudas, { [k(t)]: { h: [t.f, t.h] } }); assert.deepEqual(conMina(filas, C).find(l => l[0] === t.j && l[3] === t.a).slice(1, 3), [f2, '12:00']);
  assert.deepEqual(M.cruza(filas, R, { aclarado: [`${k(t)} ${f2} 12:00`] }), { ...C, dudas: {} });
});
test('si un partido se jugó en el otro campo, se cambia ese y el de la otra vuelta', () => {
  const v = partidos.find(p => p.x !== null && p.x !== p.y), w = partidos.find(p => p.a === v.b && p.b === v.a), R = lee(lista({ [k(v)]: { gir: true } }), 2), C = M.cruza(filas, R), J = conMina(filas, C);
  assert.deepEqual(C.gira.sort(), [k(v), k(w)].sort()); assert.deepEqual([C.solo, C.horas], [{}, {}]); assert.deepEqual(C.dudas, { [kr(v)]: { campo: 1 }, [kr(w)]: { campo: 1 } });
  assert.deepEqual(J.find(l => l[0] === v.j && l[3] === v.b).slice(3), [v.b, v.y, v.x, v.a]); assert.equal(new Set(J.map(l => l[3] + l[6])).size, 240, 'cada cruce, una vez en cada campo');
  assert.deepEqual(M.cruza(filas, R, { aclarado: [kr(v)] }).dudas, {}, 'confirmado uno, valen los dos'); assert.deepEqual(M.cruza(filas, lee(lista()), { aclarado: [kr(v)] }).gira.sort(), C.gira, 'y aunque La Mina no lo diga');
  const T = l => Object.fromEntries(l.map(([j, , , a, x, y, b]) => [`${j}-${[a, b].sort()}`, x === null ? '' : a < b ? `${x}-${y}` : `${y}-${x}`])); assert.deepEqual(T(J), T(filas), 'los goles siguen siendo de cada uno');
});
test('si La Mina cambia de campo la ida y se olvida de la vuelta, o al revés, manda la ida', () => {
  const v = partidos.find(p => p.x !== null && p.x !== p.y), w = partidos.find(p => p.a === v.b && p.b === v.a), nada = { gira: [], solo: {}, horas: {}, dudas: {} }, R = lee(lista({ [k(w)]: { gir: true } })); assert.ok(v.j < w.j && R[k(w)].gir);
  assert.deepEqual(M.cruza(filas, R), nada, 'la ida está igual en las dos webs'); assert.deepEqual(M.cruza(filas, lee(lista({ [k(v)]: { gir: true } }))).gira.sort(), [k(v), k(w)].sort());
  delete R[k(v)]; assert.deepEqual(M.cruza(filas, R).gira.sort(), [k(v), k(w)].sort(), 'si allí no está la ida, vale la vuelta'); assert.deepEqual(M.cruza(filas, lee(lista({ [k(v)]: { gir: true } })), { aclarado: [k(v)] }), nada, 'y si alguien confirma que estaba bien, no se toca');
});
test('lo que falta se coge de La Mina: resultados acabados y horas de verdad', () => {
  const n = partidos.filter(p => p.x === null && partidos.filter(o => o.j === p.j && o.f === p.f && o.h === '12:00').length > 5), [p, q, r, z] = n;
  const R = lee(lista({ [k(p)]: { x: 1, y: 2, h: '16:00' }, [k(q)]: { x: 0, y: 0, h: '22:00' }, [k(r)]: { h: '17:15' }, [k(z)]: { h: '12:00' } })), C = M.cruza(filas, R, { ahora: `${p.f} 23:00` });
  assert.deepEqual(C.solo, { [k(p)]: [1, 2] }, 'a las once de la noche, el de las diez va por la mitad'); assert.deepEqual(C.horas, { [k(r)]: [r.f, '17:15'], [k(z)]: [z.f, '12:00'] }); assert.deepEqual(C.dudas, {});
  const J = conMina(filas, C), de = o => J.find(f => f[0] === o.j && f[3] === o.a); assert.deepEqual(de(p).slice(4, 6), [1, 2]); assert.deepEqual(de(q).slice(4, 6), [null, null]); assert.equal(de(r)[2], '17:15'); assert.equal(filas.filter(f => f[4] !== null).length + 1, J.filter(f => f[4] !== null).length);
});
test('si la página cambia y no se reconoce, no se toca nada', () => {
  assert.throws(() => M.resultados(M.trozos('<h2>Jornada 1</h2><p>Real Tapia</p><p>2-2</p><p>CD Los Campos</p>'), EQ, filas), /solo se reconocen 1 de 240/); assert.throws(() => M.resultados(M.trozos('<html><body>Un momento…</body></html>'), EQ, filas), /solo se reconocen 0/);
});
test('La Mina puede no tener puestas todas las jornadas, pero sí los partidos jugados', () => {
  const hasta = j => M.resultados(M.trozos(paginaResultados().split(`<h2>Jornada ${j + 1}</h2>`)[0]), EQ, filas), R = hasta(17);
  assert.equal(Object.keys(R).length, 136); assert.deepEqual(M.cruza(filas, R), { gira: [], solo: {}, horas: {}, dudas: {} }); assert.throws(() => hasta(10), /solo se reconocen 80 de 240 partidos, por jornadas 1:8 2:8 .*10:8$/);
});
test('si La Mina cambia el nombre de un equipo, o de dos, se reconocen igual', () => {
  const con = (...l) => { let h = paginaResultados(); for (const [a, b] of l) h = h.replaceAll(EQUIPO[a], b); return M.resultados(M.trozos(h.replaceAll('</section>', '<p>Ver la jornada</p></section>')), EQ, filas); };
  assert.deepEqual(con(['rai', 'Raíces de Arriba']), lee(lista())); assert.deepEqual(con(['tap', 'At. Tapiego'], ['bar', 'Filial de Barcia']), lee(lista()));
  assert.throws(() => M.resultados(M.trozos(paginaResultados().replaceAll(/CD Raíces|Salas CD|UD Castros|Boal CF|Podes CF/g, 'Otro')), EQ, filas), /solo se reconocen/, 'si no se sabe quién es quién, no vale');
});
test('los goleadores se reparten por equipos, de más a menos', () => {
  const G = M.goleadores(filasDe(jugadores()), EQ, marcados); for (const i of ids) { const l = G[i] || []; assert.equal(l.reduce((a, x) => a + x[1], 0), marcados[i]); assert.ok(l.every((x, k) => !k || l[k - 1][1] >= x[1])); }
});
test('una lista de goleadores que no cuadra se descarta', () => {
  const l = filasDe(jugadores()), G = M.goleadores(l, EQ, marcados);
  assert.throws(() => M.goleadores(l.map(([t, g]) => [[t[0], 'Navia CF'], g]), EQ, marcados), /no se entiende/); // otra categoría
  assert.throws(() => M.goleadores(l.map(([t, g]) => [t, g + 9]), EQ, marcados), /le salen/); assert.throws(() => M.goleadores(l.slice(0, 5), EQ, marcados), /no se entiende/);
  assert.throws(() => M.goleadores(l.map(([t], k) => [t, 1]), EQ, marcados, G), /había/); assert.throws(() => M.goleadores(l.filter(([t]) => t[1] !== EQUIPO.boa), EQ, marcados, G), /no sale nadie de Boal/);
  const x = M.goleadores([...l, [['<img src=x onerror=alert(1)>', EQUIPO.tap], 1], [['Pepe', EQUIPO.tap], 1.5]], EQ, marcados); assert.ok(!JSON.stringify(x).includes('<'));
});
test('quien se da de baja en La Mina desaparece también de aquí', () => {
  const l = filasDe(jugadores()), G = M.goleadores(l, EQ, marcados), [quien] = G.car[0], H = M.goleadores(l.filter(([t]) => !(t[0] === quien && t[1] === EQUIPO.car)), EQ, marcados, G); assert.ok(!H.car.some(x => x[0] === quien)); assert.equal(H.tap.length, G.tap.length);
});
test('lo aclarado se escribe de una de estas tres maneras', () => { for (const t of leeJson('aclarado.json', [])) assert.match(t, /^\d{1,2}-[a-z]{3}-[a-z]{3}( \d{1,2}-\d{1,2}| \d{4}-\d\d-\d\d \d\d:\d\d)?$/); });
test('la lista de goleadores no se guarda en el repositorio', () => { assert.match(fs.readFileSync(ruta('.gitignore'), 'utf8'), /^datos\/\*\*\/goleadores\.json$/m); });
test('la tabla de goleadores se lee entera de la página, y solo nombre, equipo y goles', { skip: busca() ? false : 'no hay Chrome' }, async () => {
  const js = jugadores(), t = await M.pideGoleadores(), con = js.filter(j => j[2]); assert.equal(t.hasta, 13); assert.equal(t.filas.length, con.length); assert.ok(js.length > 50, 'hay que pedir más filas');
  assert.deepEqual(t.filas[0], [[con[0][0], EQUIPO[con[0][1]]], con[0][2]]); assert.deepEqual(M.goleadores(t.filas, EQ, marcados), M.goleadores(filasDe(js), EQ, marcados)); assert.ok(t.json[0].endsWith('/jugadores.json'));
  assert.ok(s.pedidas.length && s.pedidas.every(([, ua]) => /^grupo-la-caridad\/1\.0 \(\+https:/.test(ua)), 'dice quién es'); assert.ok(!s.pedidas.some(([r]) => r.endsWith('.png')), 'no carga imágenes');
});
test('los resultados se piden una sola vez', async () => { const n = s.pedidas.length, R = await M.pideResultados(EQ, filas); assert.equal(Object.keys(R).length, 240); assert.equal(s.pedidas.length, n + 1); });
test('La Mina se lee como mucho cada media hora', () => {
  const m = 60000, t = Date.parse('2027-01-03T12:07:00Z'), hace = n => M.toca(new Date(t - n * m).toISOString(), t);
  assert.deepEqual([0, 10, 29, 30, 60].map(hace), [false, false, false, true, true]); assert.equal(M.toca(undefined, t), true);
});
