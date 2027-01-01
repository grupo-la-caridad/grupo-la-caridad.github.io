import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ruta, datos, ligas, carpeta, leeJson } from '../herramientas/comun.mjs';
import { ics, utc } from '../web/js/ics.js';
import * as L from '../web/js/liga.js';

const D = datos(); L.pon({ ...D, prevision: null }); const { S, N, IDS } = L;
test('el calendario está completo: 16 equipos, 30 jornadas y cada cruce una vez en cada campo', () => {
  assert.equal(IDS.length, 16); assert.equal(S.partidos.length, 240); assert.equal(new Set(S.partidos.map(p => p.a + p.b)).size, 240);
  for (let j = 1; j <= 30; j++) { const l = L.jornada(j); assert.equal(l.length, 8); assert.equal(new Set(l.flatMap(p => [p.a, p.b])).size, 16, `jornada ${j}`); }
});
test('la tabla suma lo que tiene que sumar', () => {
  const js = S.partidos.filter(N.jugado), s = k => S.tabla.reduce((a, r) => a + r[k], 0), emp = js.filter(p => p.x === p.y).length;
  assert.equal(s('pj'), 2 * js.length); assert.equal(s('gf'), s('gc')); assert.equal(s('pts'), 3 * js.length - emp); assert.equal(s('dg'), 0);
});
test('las probabilidades de cada partido suman uno', () => { for (const p of L.proximos('car')) { const q = L.pron(p); assert.ok(Math.abs(q.p1 + q.px + q.p2 - 1) < 1e-9); } });
test('la simulación reparte dieciséis puestos entre dieciséis equipos', () => {
  const m = N.simular({ partidos: S.partidos, ids: IDS, modelo: S.modelo, n: 2000 }); let t5 = 0;
  for (const i of IDS) { assert.ok(Math.abs(m.eq[i].pos.reduce((a, v) => a + v, 0) - 1) < 1e-9); t5 += m.eq[i].top5; } assert.ok(Math.abs(t5 - 5) < 1e-9);
});
test('las tarjetas son números sueltos, sin nombres', () => {
  assert.deepEqual(Object.keys(D.tarjetas.equipos).sort(), [...IDS].sort());
  for (const t of Object.values(D.tarjetas.equipos)) { assert.deepEqual(Object.keys(t).sort(), ['aper', 'bajas', 'por']); for (const v of Object.values(t.por)) assert.ok(v.length === 3 && v.every(Number.isInteger)); }
});
test('las bajas de un partido cuentan los que se juegan antes', () => {
  const [a, b, c] = L.proximos('car'), son = S.castigos; S.castigos = [{ n: 'Uno', e: 'car', pend: 1 }, { n: 'Dos', e: 'car', pend: 2 }, { n: 'Tres', e: 'car', pend: 0, aper: 1 }]; const q = p => { const x = L.bajasDe('car', p); return [x.antes.length, x.fuera.map(y => y.n).join(), x.justos.length]; };
  assert.deepEqual([q(a), q(b), q(c)], [[0, 'Uno,Dos', 1], [1, 'Dos', 0], [2, '', 0]]); assert.equal(L.bajasDe('bar', a), null); S.castigos = son;
});
test('las horas del calendario respetan el cambio de hora', () => {
  assert.equal(utc('2027-01-10', '12:00'), '20270110T110000Z'); assert.equal(utc('2027-04-04', '12:00'), '20270404T100000Z'); assert.equal(utc('2026-10-25', '12:00'), '20261025T110000Z'); assert.equal(utc('2026-10-24', '12:00'), '20261024T100000Z');
  const t = ics('La Caridad', L.suyos('car').map(p => ({ ...p, provisional: L.provisional(p) })), { nom: L.nom, campo: L.campo, sello: '20261227T030000Z', web: 'https://x.y/' });
  assert.equal(t.match(/BEGIN:VEVENT/g).length, 30); assert.ok(t.split('\r\n').every(l => new TextEncoder().encode(l).length <= 75));
});
test('no hay enlaces internos a páginas que no existen', () => {
  const js = fs.readdirSync(ruta('web/js'), { recursive: true }).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(ruta('web/js'), f), 'utf8')).join('\n') + fs.readFileSync(ruta('web/index.html'), 'utf8');
  const pag = /PAGINAS = \{([^}]+)\}/.exec(js)[1].split(',').map(x => x.split(':')[0].trim());
  for (const [, k] of js.matchAll(/(?:href="|enlace\(['`])#([a-z]{2,})/g)) assert.ok(pag.includes(k), `#${k}`);
});

test('cada escudo de club está en los dos tamaños y con la medida justa', () => {
  const dir = ruta('web', 'escudos'), ids = ligas().flatMap(l => Object.keys(leeJson(`${carpeta(l)}equipos.json`))), mide = f => { const b = fs.readFileSync(f); assert.equal(b.toString('latin1', 8, 16), 'WEBPVP8X', `${f} no es un WebP con transparencia`); return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]; };
  for (const [d, medida] of [[dir, [480, 560]], [path.join(dir, 'm'), [216, 252]]]) for (const f of fs.existsSync(d) ? fs.readdirSync(d).filter(x => x.endsWith('.webp')) : []) {
    assert.ok(ids.includes(f.slice(0, -5)), `${f} no es de ningún equipo`); assert.deepEqual(mide(path.join(d, f)), medida, f);
    assert.ok(fs.existsSync(path.join(d === dir ? path.join(dir, 'm') : dir, f)), `a ${f} le falta el otro tamaño`);
  }
});
