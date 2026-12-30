// Abre todas las páginas de dist/ en un móvil de mentira y mira que ninguna falle, se salga de la pantalla o enseñe un dato roto.
// Uso: node herramientas/comprueba.mjs [ancho]
import { sirve } from './sirve.mjs';
import { abre } from './chrome.mjs';
import { datos, leeJson } from './comun.mjs';
import * as L from '../web/js/liga.js';

L.pon({ ...datos(), prevision: null }); const { S, N, IDS } = L, ancho = +(process.argv[2] || 390), s = await sirve(0), c = await abre(ancho, 844);
if (!c) { console.log('::warning::No hay Chrome: no se han podido abrir las páginas.'); s.cierra(); process.exit(0); }
const j = S.partidos.filter(N.jugado), q = S.partidos.filter(p => !N.jugado(p)), P = ['', 'partidos', `partidos-j${S.ult}`, 'partidos-j1', 'partidos-j30', 'partidos-car', ...[j[0], j[j.length - 1], q[0], q[q.length - 1]].filter(Boolean).map(p => `partido-${p.id}`), ...q.filter(p => p.a === 'car' || p.b === 'car').slice(0, 1).flatMap(p => ['', '-jugadores', '-pronostico'].map(x => `partido-${p.id}${x}`)), ...q.slice(-1).flatMap(p => ['-jugadores', '-pronostico'].map(x => `partido-${p.id}${x}`)), 'tabla', 'evolucion', 'equipos', 'campos', ...IDS.map(i => `equipo-${i}`), ...['car', S.tabla[0].id].flatMap(i => ['partidos', 'plantilla', 'cifras'].map(k => `equipo-${i}-${k}`)), 'buscar', 'goles', 'goleadores', 'goleadores-minutos', 'goleadores-ritmo', 'goleadores-banquillo', 'goleadores-tarjetas', 'rachas', 'tarjetas', 'prevision', 'animar', 'quiniela', 'comparar', 'comparar-tap', 'no-existe'];
// Tres jugadores: el primero de un acta, el último y uno que no existe, que lleva a la portada
const uno = Object.values(leeJson('actas.json', { partidos: {} }).partidos).find(A => A.v >= 3); if (uno) P.push(`jugador-${uno.l[0][0][0][2]}`, `jugador-${uno.l[1].flat().at(-1)[2]}`, 'jugador-1');
const mal = [];
try {
  await c.va(s.url); for (let k = 0; k < 100 && !await c.evalua('!!document.querySelector("#vista section")'); k++) await new Promise(r => setTimeout(r, 100));
  for (const p of P) {
    const r = await c.evalua(`new Promise(ok => { location.hash = ${JSON.stringify(p)}; setTimeout(() => { const v = document.querySelector('#vista'), t = v.innerText, d = document.documentElement; ok({ n: t.length, roto: (/undefined|NaN|\\bnull\\b|\\[object/.exec(t) || [])[0], sale: d.scrollWidth - d.clientWidth, h1: v.querySelectorAll('h1').length, svg: [...v.querySelectorAll('svg')].some(x => /NaN|undefined/.test(x.outerHTML)) }); }, 260); })`);
    if (r.n < 80) mal.push(`${p}: casi vacía`); if (r.roto) mal.push(`${p}: sale «${r.roto}»`); if (r.sale > 0) mal.push(`${p}: se sale ${r.sale} px`); if (r.h1 !== 1) mal.push(`${p}: ${r.h1} títulos`); if (r.svg) mal.push(`${p}: gráfico roto`);
  }
  for (const e of c.errores) mal.push(e.split('\n').slice(0, 3).join(' '));
} finally { await c.cierra(); s.cierra(); }
console.log(mal.length ? mal.map(m => `::error::${m}`).join('\n') : `${P.length} páginas abiertas a ${ancho} px sin fallos.`); if (mal.length) process.exitCode = 1;
