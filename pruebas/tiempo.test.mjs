// El tiempo de los partidos, con una respuesta inventada en el formato de Open-Meteo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cercanos, delPartido, pideTiempo, direccionDe } from '../herramientas/tiempo.mjs';
import { cieloDe, elTiempo } from '../web/js/cielo.js';
import * as L from '../web/js/liga.js';
import { leeJson } from '../herramientas/comun.mjs';
import { partidos, EQ } from './partidos.mjs';

const HOY = Date.parse('2027-01-08T09:00:00Z'), dias = ['2027-01-07', '2027-01-08', '2027-01-09', '2027-01-10', '2027-01-11'], time = dias.flatMap(d => Array.from({ length: 24 }, (_, h) => `${d}T${String(h).padStart(2, '0')}:00`));
const pon = (base, cambia = {}) => time.map(t => cambia[t.slice(8)] ?? base);
const H = { time, temperature_2m: pon(9.2, { '10T16:00': 8, '10T17:00': 7, '10T18:00': 6 }), precipitation: pon(0.5, { '10T15:00': 3, '10T16:00': 1, '10T17:00': 2, '10T18:00': 0.4, '10T19:00': 9 }), precipitation_probability: pon(20, { '10T17:00': 80, '10T19:00': 100 }), weather_code: pon(3, { '10T17:00': 63, '10T19:00': 95 }), wind_speed_10m: pon(20, { '10T16:00': 32 }), wind_gusts_10m: pon(35.4, { '10T18:00': 61.7 }) };
const p = { id: '14-pil-car', a: 'pil', b: 'car', f: '2027-01-10', h: '15:45', x: null, y: null };

test('a cada partido le toca lo de sus horas y la lluvia del día de antes', () => {
  assert.deepEqual(delPartido(p, H), [63, 7, 3.4, 80, 24, 62, 15]); // 23 horas a 0,5 y una a 3 son 14,5
  assert.equal(delPartido({ ...p, h: '12:00' }, H)[2], 1); assert.equal(delPartido({ ...p, f: '2027-01-17' }, H), null); assert.equal(delPartido({ ...p, h: '23:30' }, { ...H, time: time.slice(0, 96) }), null);
  assert.equal(delPartido(p, { ...H, wind_gusts_10m: pon(null) }), null);
});
test('solo se piden los de los próximos siete días, todos de una vez, y una respuesta rara no vale', async () => {
  const l = [p, { ...p, id: 'b', a: 'boa', f: '2027-01-08' }, { ...p, id: 'c', f: '2027-01-16' }, { ...p, id: 'd', f: '2027-01-07' }, { ...p, id: 'e', x: 1, y: 0 }], fuera = globalThis.fetch, pedidas = []; let da = [{ hourly: H }, { hourly: H }];
  assert.deepEqual(cercanos(l, HOY).map(q => q.id), ['14-pil-car', 'b']); assert.match(direccionDe(l.slice(0, 2)), /latitude=43\.5245,43\.4286&longitude=-5\.9797,-6\.8183&/);
  globalThis.fetch = async u => { pedidas.push(u); return new Response(JSON.stringify(da)); };
  try {
    const r = await pideTiempo(l, HOY); assert.deepEqual(Object.keys(r), ['14-pil-car', 'b']); assert.deepEqual(r['14-pil-car'].slice(0, 4), ['2027-01-10', '15:45', 63, 7]); assert.equal(pedidas.length, 1);
    da = { hourly: H }; assert.deepEqual(Object.keys(await pideTiempo([p], HOY)), ['14-pil-car']); await assert.rejects(pideTiempo(l, HOY), /no se entiende/); assert.deepEqual(await pideTiempo([], HOY), {});
  } finally { globalThis.fetch = fuera; }
});
test('el panel sale con su firma, y no si es viejo o han cambiado la hora', () => {
  const q = partidos.find(x => x.x === null && x.h !== '12:00') || partidos.find(x => x.x === null), id = `${q.j}-${q.a}-${q.b}`, visto = new Date().toISOString(), con = (hora, v = visto, c = [82, -2, 14.2, 95, 30, 71, 26]) => {
    const l = partidos.map(x => [x.j, x.f, x === q ? '16:15' : x.h, x.a, x.x, x.y, x.b]); L.pon({ equipos: EQ, partidos: l, tarjetas: leeJson('tarjetas.json'), tiempo: { visto: v, partidos: { [id]: [q.f, hora, ...c] } } }); return elTiempo(L.S.porId[id]);
  };
  const t = con('16:15'); assert.match(t, /Chubascos fuertes/); assert.match(t, /−2°/); assert.match(t, /<b>14<\/b><span>litros por/); assert.match(t, /rachas de 71/); assert.match(t, /26 litros/); assert.match(t, /href="https:\/\/open-meteo\.com\/"/);
  assert.equal(con('16:00'), ''); assert.equal(con('16:15', '2026-01-01T00:00:00Z'), ''); assert.ok(!con('16:15', visto, [0, 12, 0, 5, 8, 15, 3]).includes('24 horas'));
  assert.deepEqual([0, 1, 2, 3, 48, 55, 61, 67, 75, 81, 86, 99].map(c => cieloDe(c)[0]), ['Despejado', 'Despejado', 'Nubes y claros', 'Nublado', 'Niebla', 'Llovizna', 'Lluvia débil', 'Lluvia helada', 'Nieve', 'Chubascos', 'Nieve', 'Tormenta']);
});
