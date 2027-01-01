// Busca resultados, horarios, sanciones y titulares nuevos en futbolasturiano.es, los comprueba con La Mina del Fútbol,
// que además pone los goleadores, añade los horarios y las actas de la federación y el tiempo que hará, y lo guarda todo en datos/.
// Pide lo mínimo: ocho o nueve consultas en cada pasada, con pausas, y los comunicados y los goleadores solo cuando toca.
// Si una web de origen no contesta o lo que llega no cuadra, se queda con lo que había.
// Uso: [LIGA=segunda] node herramientas/actualiza.mjs [--comunicados] [--goleadores]     (una categoría; todas.mjs las hace todas)
import { datos, leeJson, escribeJson, conMina, direccion, carpeta } from './comun.mjs';
import { LIGA, DE, COMUNICADOS } from './fuentes.mjs';
import { pide, UA } from './red.mjs';
import * as L from './lee.mjs';
import * as M from './mina.mjs';
import * as F from './actas.mjs';
import { pideTiempo } from './tiempo.mjs';
import * as N from '../web/js/nucleo.js';

const API = 'https://www.futbolasturiano.es/wp-json', PAGINA = `https://www.futbolasturiano.es/categoria/${DE.pagina}/`;
const avisos = [];
const intenta = async (que, f) => { try { return await f(); } catch (e) { avisos.push(`${que}: ${e.message}`); return null; } };

const D = { ...datos(), partidos: leeJson('partidos.json') }, ids = Object.keys(D.equipos), pares = D.partidos.map(p => [p[3], p[6]]), cambios = [];

/* resultados: por número de partido, que por fecha hay muchos iguales y entre una página y otra se pierde alguno */
const api = DE.liga && await intenta('Resultados', async () => {
  const o = []; let tot = 1;
  for (let p = 1; p <= tot && p < 8; p++) {
    const r = await pide(`${API}/wp/v2/sp_event?sp_league=${DE.liga}&sp_season=${DE.temporada}&per_page=100&page=${p}&orderby=id&order=desc&_fields=id,date,teams,results,outcome,day`); if (r.fin) break;
    tot = r.paginas; o.push(...L.partidosApi(r.d, D.equipos));
  }
  if (o.filter(x => x.x !== null).length < D.partidos.filter(p => p[4] !== null).length - 3) throw new Error(`solo llegan ${o.length} partidos`);
  return o;
});
/* horarios de lo que falta */
const horas = DE.liga && await intenta('Horarios', async () => { const h = L.horarios((await pide(PAGINA, false)).d, D.equipos, pares), n = Object.keys(h).length; if (n < 20) throw new Error(`solo se reconocen ${n} partidos`); return h; });
let filas = D.partidos;
if (api || horas) await intenta('Partidos', () => { const r = L.junta(D.partidos, api || [], horas || {}); filas = r.filas; cambios.push(...r.cambios); });

/* La Mina del Fútbol: lo que falte y lo que no coincida. Se lee como mucho cada media hora, aunque se publique más a menudo: es lo que autorizó */
const h = leeJson('hecho.json'), leida = h.mina ?? h.actualizado, toca = M.toca(leida), ahora = new Date().toISOString().replace(/\.\d+/, ''); if (!toca) console.log(`La Mina no se lee: la última vez fue ${leida}, hace menos de media hora.`);
let mina = D.mina; const cruce = toca && DE.mina && await intenta('La Mina, resultados', async () => M.cruza(filas, await M.pideResultados(D.equipos, filas), { aclarado: leeJson('aclarado.json', []) }));
if (cruce) {
  const que = { solo: 'resultado de La Mina', horas: 'hora de La Mina', dudas: 'no dicen lo mismo' }; if (String(mina?.gira || '') !== String(cruce.gira)) cambios.push(`campo cambiado: ${cruce.gira.join(' y ') || 'ninguno'}`);
  for (const k in que) for (const id of new Set([...Object.keys(mina?.[k] || {}), ...Object.keys(cruce[k])])) if (JSON.stringify(mina?.[k]?.[id]) !== JSON.stringify(cruce[k][id])) cambios.push(`${que[k]}, ${id}: ${JSON.stringify(cruce[k][id]) ?? 'ya no'}`);
  mina = cruce;
}

/* los horarios de la federación: salen antes que en ningún sitio y mandan sobre los demás */
const aObjetos = l => l.map(([j, f, h, a, x, y, b]) => ({ id: `${j}-${a}-${b}`, j, f, h, a, b, x, y })), tocaFed = F.toca(h.federacion); let fed = D.federacion;
await intenta('Horarios de la federación', async () => {
  const ps = aObjetos(conMina(filas, mina && { ...mina, horas: {}, solo: {} })), n = F.ponHoras(ps, tocaFed ? await F.pideHoras(ps, D.equipos, { aviso: a => avisos.push(a) }) : {}, fed);
  for (const id of new Set([...Object.keys(fed?.horas || {}), ...Object.keys(n.horas)])) if (JSON.stringify(fed?.horas[id]) !== JSON.stringify(n.horas[id]) && ps.some(p => p.id === id && p.x === null)) cambios.push(`hora de la federación, ${id}: ${n.horas[id]?.slice(0, 2).join(' ') ?? 'ya no'}`);
  fed = n;
});

/* comprobación con la tabla publicada, solo con lo que sale de la misma web */
const objetos = aObjetos(conMina(filas, mina, fed)), tabla = N.tabla(aObjetos(filas), ids);
const oficial = DE.liga && await intenta('Clasificación', async () => L.tablaApi((await pide(`${API}/sportspress/v2/sp_table/${DE.tabla}?_fields=id,data`)).d, D.equipos)), dif = L.compara(tabla, oficial);
if (dif?.length) avisos.push(`La clasificación no coincide con la publicada en: ${dif.map(i => D.equipos[i].c).join(', ')}`);

/* lo que lleva nombres no se guarda en el repositorio: está en la web publicada y de ahí se coge mientras no haya otra cosa.
   Si la web se acaba de mudar y en su sitio aún no hay nada, se coge de la dirección de antes, que se escribe al lanzar la pasada a mano */
const publicado = async f => {
  for (const w of [direccion(), process.env.ANTES?.trim()]) if (w) {
    const r = await fetch(`${w.replace(/\/*$/, '/')}datos/${carpeta()}${f}?${Date.now()}`, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) });
    if (r.ok) return r.json(); if (r.status !== 404) throw new Error(`la web publicada contesta ${r.status}`);
  }
  return null;
};
const web = await intenta('La web publicada', () => publicado('liga.json'));

/* sanciones: se leen enteras solo si hay un comunicado o un resultado nuevo */
let tarjetas = D.tarjetas, castigos = web?.castigos || D.castigos;
if (DE.liga) await intenta('Sanciones', async () => {
  const q = `${API}/wp/v2/posts?categories=${COMUNICADOS}&search=Sanciones&after=2026-08-25T00:00:00&per_page=100`, l = (await pide(`${q}&_fields=id,modified,slug`)).d.filter(p => /^sanciones/.test(p.slug)), sello = l.map(p => `${p.id}:${p.modified}`).sort().join().replace(/[^\d,:]/g, ''), corto = `${l.length}-${[...sello].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36)}`;
  // Con resultados nuevos también hay que rehacer la cuenta: quien estaba sancionado puede haber cumplido
  if (castigos && corto === D.tarjetas.sello && !cambios.some(c => /: \d+-\d+$|^resultado de La Mina/.test(c)) && !process.argv.includes('--comunicados')) return;
  const todas = []; for (let k = 0; k < l.length; k += 8) todas.push(...(await pide(`${API}/wp/v2/posts?include=${l.slice(k, k + 8).map(p => p.id).join()}&per_page=8&_fields=id,content`)).d);
  const corrige = L.porFecha(objetos), leidas = todas.flatMap(p => L.sanciones(p.content?.rendered || '', D.equipos, DE.suya, corrige)), n = L.cuentaTarjetas(leidas, objetos, ids, N), suma = (t, tope) => ids.reduce((a, i) => a + Object.entries(t.equipos[i].por).reduce((b, [j, v]) => +j <= tope ? b + v[0] + v[1] + v[2] : b, 0), 0);
  const viejo = suma(D.tarjetas, D.tarjetas.hasta), nuevo = suma(n, D.tarjetas.hasta);
  if (n.hasta < D.tarjetas.hasta || nuevo < viejo * 0.95 || nuevo > viejo * 1.1 + 12) throw new Error(`las cuentas no cuadran: había ${viejo} tarjetas hasta la J${D.tarjetas.hasta} y ahora salen ${nuevo}`);
  const c = L.castigos(leidas, objetos, ids, N); if (JSON.stringify(c) !== JSON.stringify(castigos)) { castigos = c; cambios.push('Tarjetas de cada jugador'); }
  tarjetas = { hasta: n.hasta, sello: corto, equipos: n.equipos }; if (JSON.stringify(n.equipos) !== JSON.stringify(D.tarjetas.equipos)) cambios.push(`Tarjetas hasta la J${n.hasta}`);
});

/* titulares */
const antes = web?.noticias?.length ? web.noticias : D.noticias; let noticias = antes;
if (DE.liga) await intenta('Titulares', async () => { noticias = L.titulares((await pide(`${API}/wp/v2/posts?categories=${DE.categoria}&per_page=30&_fields=date,link,title`)).d, antes, DE.mina ? null : D.equipos); });

/* el tiempo de los próximos partidos */
if (F.toca(D.tiempo?.visto)) await intenta('El tiempo', async () => { escribeJson('tiempo.json', { visto: ahora, partidos: await pideTiempo(objetos) }); });

if (castigos) escribeJson('castigos.json', castigos);

/* goleadores */
let gol = web?.goleadores || D.goleadores; const dia = new Date().getUTCDay();
if (toca && DE.mina?.goleadores && (!gol || (dia > 0 && dia < 6) || process.argv.includes('--goleadores'))) await intenta('La Mina, goleadores', async () => {
  const marcados = Object.fromEntries(N.tabla(objetos, ids).map(r => [r.id, r.gf])), t = await M.pideGoleadores(), nueva = { hasta: t.hasta, equipos: M.goleadores(t.filas, D.equipos, marcados, gol?.equipos) };
  console.log(`La Mina: ${Object.values(nueva.equipos).flat().length} goleadores hasta la J${t.hasta}.${t.json.length ? ` La tabla sale de ${t.json.join(' y ')}` : ''}`);
  if (gol && t.hasta < gol.hasta) throw new Error(`la lista es de la J${t.hasta} y ya había una de la J${gol.hasta}`);
  if (JSON.stringify(nueva) !== JSON.stringify(gol)) { gol = nueva; cambios.push(`Goleadores hasta la J${t.hasta}`); }
});
if (gol) escribeJson('goleadores.json', gol);

/* actas de la federación: también llevan nombres, así que se guardan igual que los goleadores, solo en la web publicada */
await intenta('Actas', async () => {
  const antes = await publicado('actas.json') ?? leeJson('actas.json', null); if (antes) escribeJson('actas.json', antes);
  const { actas, nuevas } = await F.pideActas(objetos, D.equipos, antes, { aviso: a => avisos.push(a), ...(process.env.TOPE && { tope: +process.env.TOPE }) }); escribeJson('actas.json', actas); if (!DE.mina) escribeJson('goleadores.json', F.goleadoresDe(actas, objetos)); if (nuevas.length) cambios.push(`Actas: ${nuevas.join(', ')}`);
});

escribeJson('partidos.json', filas); if (mina) escribeJson('mina.json', mina); if (fed) escribeJson('federacion.json', fed); escribeJson('tarjetas.json', tarjetas); escribeJson('noticias.json', noticias); if (JSON.stringify(noticias) !== JSON.stringify(antes)) cambios.push('Titulares');
// actualizado: la última vez que cambió algo. revisado: la última vez que contestó futbolasturiano.es o La Mina, hubiera novedades o no
const hecho = { actualizado: cambios.length ? new Date().toISOString().replace(/\.\d+/, '') : h.actualizado, revisado: api || cruce ? ahora : h.revisado ?? h.actualizado, distinta: dif ?? h.distinta ?? [], mina: toca ? ahora : leida, federacion: tocaFed ? ahora : h.federacion }; escribeJson('hecho.json', hecho);

console.log(cambios.length ? `${LIGA.n}. Cambios:\n${cambios.map(c => `- ${c}`).join('\n')}` : `${LIGA.n}. Sin cambios.`); for (const a of avisos) console.log(`::warning::${a}`);
if (DE.liga && !api && !horas) { // un fallo suelto no importa; si dura y La Mina tampoco contesta, que el aviso llegue
  const dias = (Date.now() - new Date(h.actualizado)) / 864e5; console.log('futbolasturiano.es no contesta.'); if (dias > 12 && toca && !cruce) process.exitCode = 1;
}
