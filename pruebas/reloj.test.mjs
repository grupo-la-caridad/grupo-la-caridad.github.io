// El reloj: cuándo toca buscar datos y que se dé cuerda sin girar de más, con un GitHub de mentira.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { cada, reloj } from '../herramientas/reloj.mjs';

const P = (f, h, x = null) => [14, f, h, 'pil', x, x, 'car'];

test('cada cuánto se mira', () => {
  const dom = [P('2027-01-10', '12:00'), P('2027-01-10', '16:30')], t = s => Date.parse(s);
  assert.equal(cada(dom, t('2027-01-10T09:00:00Z')), 115, 'día de partido, sin acabar ninguno');
  assert.equal(cada(dom, t('2027-01-10T12:44:00Z')), 115, 'el de las 12:00 aún se juega'); assert.equal(cada(dom, t('2027-01-10T12:46:00Z')), 25, 'ya ha acabado');
  assert.equal(cada([P('2027-01-10', '12:00', 1), dom[1]], t('2027-01-10T12:46:00Z')), 115, 'con el resultado puesto, no hay prisa');
  assert.equal(cada(dom, t('2027-01-10T22:30:00Z')), 25, 'a las once y media de la noche aún puede salir'); assert.equal(cada(dom, t('2027-01-11T03:00:00Z')), Infinity, 'de noche, no');
  assert.equal(cada(dom, t('2027-01-11T09:00:00Z')), 175, 'el lunes'); assert.equal(cada([P('2027-05-09', '17:00')], t('2027-05-09T16:50:00Z')), 25, 'en verano son dos horas menos');
});

const ahora = Date.parse('2026-12-28T21:00:00Z'), hace = m => new Date(ahora - m * 6e4).toISOString();
async function gira(modo, { web = 200, yo = 31, vueltas = [] }) {
  const lanzadas = [], avisos = [], s = http.createServer((q, r) => {
    const f = q.url.match(/workflows\/(\w+)\.yml\/(\w+)/); r.setHeader('content-type', 'application/json');
    if (q.method === 'POST') { lanzadas.push(f ? f[1] : q.url.replace(/.*runs\//, '')); r.writeHead(f ? 204 : 202).end(f ? '' : '{}'); return; }
    r.end(JSON.stringify(f ? { workflow_runs: f[1] === 'web' ? [{ event: 'push', status: 'completed', created_at: hace(web) }] : vueltas } : { created_at: hace(yo) }));
  });
  await new Promise(ok => s.listen(0, '127.0.0.1', ok));
  try { const o = await reloj(modo, { ahora, partidos: [P('2027-01-10', '12:00')], env: { GITHUB_API_URL: `http://127.0.0.1:${s.address().port}`, GITHUB_REPOSITORY: 'a/b', GITHUB_RUN_ID: '7', GH_TOKEN: 'x' }, dice: x => avisos.push(x) }); return { ...o, lanzadas, avisos }; } finally { s.close(); }
}

test('cada vuelta mira y deja en marcha la siguiente', async () => {
  assert.deepEqual((await gira('vuelta', {})).lanzadas, ['web', 'reloj']); assert.deepEqual((await gira('vuelta', { web: 40 })).lanzadas, ['reloj'], 'si se miró hace poco, solo sigue');
});
test('sin la espera puesta no se queda girando', async () => {
  const o = await gira('vuelta', { yo: 0.3 }); assert.deepEqual(o.lanzadas, ['web']); assert.equal(o.sigue, false); assert.ok(o.avisos.some(a => /media-hora/.test(a)), 'lo avisa');
});
test('se arranca solo si está parado', async () => {
  const v = (status, m, event = 'workflow_dispatch') => ({ id: m, status, event, created_at: hace(m) });
  assert.deepEqual((await gira('arranca', { web: 5, vueltas: [v('waiting', 12), v('completed', 43)] })).lanzadas, [], 'ya está en marcha');
  assert.deepEqual((await gira('arranca', { web: 5, vueltas: [v('completed', 43)] })).lanzadas, ['reloj'], 'parado');
  assert.deepEqual((await gira('arranca', { web: 5, vueltas: [v('waiting', 300)] })).lanzadas, ['300/cancel', 'reloj'], 'atascado: se corta y se empieza otra');
  assert.deepEqual((await gira('arranca', { web: 5, vueltas: [v('in_progress', 0, 'schedule')] })).lanzadas, ['reloj'], 'la que mira no cuenta como vuelta');
});
