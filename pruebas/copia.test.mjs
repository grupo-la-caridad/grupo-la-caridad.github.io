// La copia que guarda cada móvil (web/sw.js): al salir una versión nueva se bajan solo los archivos que cambian y nunca se mezclan dos versiones.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { ruta } from '../herramientas/comun.mjs';
import { construye } from '../herramientas/construye.mjs';

const corta = t => createHash('sha256').update(t).digest('hex').slice(0, 12), fuente = fs.readFileSync(ruta('web', 'sw.js'), 'utf8');
const OTROS = { 'escudos/m/lan.webp': corta('Langreo'), 'escudos/m/can.webp': corta('Candás nuevo') }; // los de otras categorías
const programa = web => { const l = JSON.stringify(Object.fromEntries(Object.entries(web).map(([u, t]) => [u, corta(t)]))); return fuente.replace("'__VERSION__'", JSON.stringify(corta(l))).replace("'__ARCHIVOS__'", l).replace("'__OTROS__'", JSON.stringify(OTROS)); };
class Copia { m = new Map(); async match(u) { return this.m.get(u)?.clone(); } async put(u, r) { this.m.set(u, r); } async keys() { return [...this.m.keys()].map(u => ({ url: `https://web/${u}` })); } }
// Instala el programa de `web` en un móvil que ya tiene `copias` y con un servidor que da `hay`; devuelve lo que ha tenido que bajar
async function instala(copias, web, hay = web) {
  const pide = [], oye = {}, caches = { keys: async () => [...copias.keys()], delete: async k => copias.delete(k), open: async k => copias.get(k) ?? copias.set(k, new Copia()).get(k) };
  const fetch = async u => { const l = u.split('?')[0]; pide.push(l); return new Response(hay[l] ?? '', { status: l in hay ? 200 : 404 }); };
  vm.runInNewContext(programa(web), { caches, fetch, crypto, Response, URL, self: { addEventListener: (n, f) => { oye[n] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } } });
  const lanza = n => new Promise((ok, mal) => oye[n]({ waitUntil: p => p.then(ok, mal) })); await lanza('install'); await lanza('activate'); return pide.sort();
}
const tiene = async copias => { assert.equal(copias.size, 1); const [c] = copias.values(), o = {}; for (const [u, r] of c.m) if (u !== 'huellas') o[u] = await r.clone().text(); return o; };
const UNA = { './': 'página', 'js/a.js': 'a', 'js/b.js': 'b', 'css/web.css': 'verde' }, OTRA = { ...UNA, 'js/b.js': 'b nueva', 'js/c.js': 'c' };

test('la primera vez se baja todo, y con una versión nueva solo lo que ha cambiado', async () => {
  const movil = new Map(); assert.deepEqual(await instala(movil, UNA), Object.keys(UNA).sort()); assert.deepEqual(await tiene(movil), UNA);
  const suyo = { 'datos/liga.json': 'datos de ayer', 'datos/rfef/liga.json': 'datos de la otra', 'escudos/m/lan.webp': 'Langreo' }, c = [...movil.values()][0].m; // y el escudo que ha cambiado no se queda
  for (const u in suyo) c.set(u, new Response(suyo[u])); c.set('escudos/m/can.webp', new Response('Candás')); c.set('huellas', new Response(JSON.stringify({ ...JSON.parse(await c.get('huellas').clone().text()), 'escudos/m/can.webp': corta('Candás') })));
  assert.deepEqual(await instala(movil, OTRA), ['./', 'js/b.js', 'js/c.js']); assert.deepEqual(await tiene(movil), { ...OTRA, ...suyo });
});
test('si algún archivo llega mal o todavía es el de antes, el móvil sigue con la versión que tenía', async () => {
  const movil = new Map(); await instala(movil, UNA);
  await assert.rejects(instala(movil, OTRA, { ...OTRA, 'js/b.js': 'b' }), /js\/b\.js/); assert.deepEqual(await tiene(movil), UNA);
  const { 'js/c.js': _, ...falta } = OTRA; await assert.rejects(instala(movil, OTRA, falta), /js\/c\.js/); assert.deepEqual(await tiene(movil), UNA);
  await instala(movil, OTRA); assert.deepEqual(await tiene(movil), OTRA);
});
test('las huellas que se publican son las de los archivos de la web', () => {
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'web-')); construye(dist); const l = JSON.parse(/ARCHIVOS = (\{.*?\}), HUELLAS/.exec(fs.readFileSync(path.join(dist, 'sw.js'), 'utf8'))[1]);
  for (const f of ['./', 'js/app.js', 'css/web.css', 'escudos/car.webp']) assert.ok(l[f], f); assert.ok(!Object.keys(l).some(f => f.startsWith('datos/')));
  for (const [f, h] of Object.entries(l)) assert.equal(corta(fs.readFileSync(path.join(dist, f === './' ? 'index.html' : f))), h, f); fs.rmSync(dist, { recursive: true, force: true });
});
