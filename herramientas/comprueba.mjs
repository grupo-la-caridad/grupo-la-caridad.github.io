// Abre todas las páginas de dist/, de todas las categorías, en un móvil de mentira y mira que ninguna falle, se salga de la pantalla o enseñe un dato roto.
// Uso: node herramientas/comprueba.mjs [ancho] [categoría]
import { sirve } from './sirve.mjs';
import { abre } from './chrome.mjs';
import { datos, leeJson, ligas, usa } from './comun.mjs';
import * as L from '../web/js/liga.js';

const ancho = +(process.argv[2] || 390), s = await sirve(0), mal = [], c = await abre(ancho, 844); let cuantas = 0;
if (!c) { console.log('::warning::No hay Chrome: no se han podido abrir las páginas.'); s.cierra(); process.exit(0); }
// Favoritos de todas las categorías: dos equipos y un jugador de cada una
const FAVORITOS = ligas().flatMap(l => { usa(l); const uno = Object.values(leeJson('actas.json', { partidos: {} }).partidos).find(A => A.v >= 3); return [...Object.keys(leeJson('equipos.json')).slice(0, 2).map(i => `equipo-${l}-${i}`), ...(uno ? [`jugador-${l}-${uno.l[0][0][0][2]}`] : [])]; });
try {
  for (const liga of ligas()) {
    if (process.argv[3] && process.argv[3] !== liga) continue; usa(liga); L.pon({ ...datos(), prevision: null }); const { S, N, IDS } = L;
    const j = S.partidos.filter(N.jugado), q = S.partidos.filter(p => !N.jugado(p)), P = ['', 'partidos', `partidos-j${S.ult}`, 'partidos-j1', `partidos-j${S.fin}`, `partidos-${S.yo}`, ...[j[0], j[j.length - 1], q[0], q[q.length - 1]].filter(Boolean).map(p => `partido-${p.id}`), ...q.filter(p => p.a === S.yo || p.b === S.yo).slice(0, 1).flatMap(p => ['', '-jugadores', '-pronostico'].map(x => `partido-${p.id}${x}`)), ...q.slice(-1).flatMap(p => ['-jugadores', '-pronostico'].map(x => `partido-${p.id}${x}`)), 'tabla', 'evolucion', 'equipos', 'campos', ...IDS.map(i => `equipo-${i}`), ...[...new Set([S.yo, S.tabla[0].id])].flatMap(i => ['partidos', 'plantilla', 'cifras'].map(k => `equipo-${i}-${k}`)), 'buscar', 'goles', 'goleadores', 'goleadores-minutos', 'goleadores-ritmo', 'goleadores-banquillo', 'goleadores-porteros', 'goleadores-tarjetas', 'rachas', 'favoritos', 'tarjetas', 'prevision', 'animar', 'quiniela', 'comparar', `comparar-${S.tabla[0].id}`, 'no-existe'];
    // Tres jugadores: el primero de un acta, el último y uno que no existe, que lleva a la portada
    const uno = Object.values(leeJson('actas.json', { partidos: {} }).partidos).find(A => A.v >= 3); if (uno) P.push(`jugador-${uno.l[0][0][0][2]}`, `jugador-${uno.l[1].flat().at(-1)[2]}`, 'jugador-1');
    const carga = async () => { await c.evalua('window.vieja = 1'); await c.va(`${s.url}?liga=${liga}`); for (let k = 0; k < 100 && !await c.evalua('!window.vieja && !!document.querySelector("#vista section")'); k++) await new Promise(r => setTimeout(r, 100)); }, abre = async antes => { await carga(); await c.evalua(antes); await carga(); };
    // Primero como quien entra por primera vez, sin equipo propio, y después con los favoritos
    const SIN = ['', 'partidos', 'tabla', 'animar', 'quiniela', 'comparar', 'rachas'], SON = `localStorage.setItem('grupo-caridad:favoritos', ${JSON.stringify(JSON.stringify(FAVORITOS))})`; await abre('localStorage.clear()');
    for (const p of [...SIN, null, ...P]) {
      if (p === null) { await abre(SON); continue; }
      cuantas++;
      const r = await c.evalua(`new Promise(ok => { location.hash = ${JSON.stringify(p)}; setTimeout(() => { const v = document.querySelector('#vista'), t = v.innerText, d = document.documentElement; ok({ n: t.length, roto: (/undefined|NaN|\\bnull\\b|\\[object/.exec(t) || [])[0], sale: d.scrollWidth - d.clientWidth, h1: v.querySelectorAll('h1').length, favos: v.querySelectorAll('.favo').length, svg: [...v.querySelectorAll('svg')].some(x => /NaN|undefined/.test(x.outerHTML)) }); }, 260); })`);
      if (r.n < 80) mal.push(`${liga}, ${p}: casi vacía`); if (r.roto) mal.push(`${liga}, ${p}: sale «${r.roto}»`); if (r.sale > 0) mal.push(`${liga}, ${p}: se sale ${r.sale} px`); if (r.h1 !== 1) mal.push(`${liga}, ${p}: ${r.h1} títulos`); if (p === 'favoritos' && r.favos !== FAVORITOS.length) mal.push(`${liga}, ${p}: salen ${r.favos} de ${FAVORITOS.length}`); if (r.svg) mal.push(`${liga}, ${p}: gráfico roto`);
    }
  }
  for (const e of c.errores) mal.push(e.split('\n').slice(0, 3).join(' '));
} finally { await c.cierra(); s.cierra(); }
console.log(mal.length ? mal.map(m => `::error::${m}`).join('\n') : `${cuantas} páginas abiertas a ${ancho} px sin fallos.`); if (mal.length) process.exitCode = 1;
