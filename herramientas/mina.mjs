// La Mina del Fútbol (laminadelfutbol.es), con su permiso. De allí salen tres cosas del Grupo 3 y nada más: los resultados y los
// horarios, para comprobar los de futbolasturiano.es y tenerlos si allí tardan, y los goleadores.
// Los resultados son una sola petición. La tabla de goleadores la dibuja su página, así que se abre con un Chrome que no carga
// imágenes ni cuenta como visita, y solo de lunes a viernes: la ponen al día los miércoles.
import { letras, llano } from './lee.mjs';
import { pide, espera, UA } from './red.mjs';
import { abre } from './chrome.mjs';
import { DE } from './fuentes.mjs';

const WEB = (process.env.MINA || 'https://www.laminadelfutbol.es').replace(/\/+$/, '');
export const RESULTADOS = `${WEB}/${DE.mina?.resultados}`, GOLEADORES = `${WEB}/estadisticas?comp=${DE.mina?.goleadores}`;

/* ---------- sin red: interpretar y cruzar ---------- */
// «Club Hispano B» → his. Tiene que ser el nombre entero: «Hispano» a secas es el primer equipo, que juega en otra categoría
const clave = s => llano(s).replace(/\b(real|club|cd|cf|ud|up|uc|sd|cdb)\b/g, ' ').replace(/\s+/g, ' ').trim();
export function nombres(equipos) {
  const m = new Map([['marino cudillero', 'mar']]); for (const [i, e] of Object.entries(equipos)) for (const n of [e.c, e.n, ...(e.otros || [])]) m.set(clave(n), i);
  return t => t.length < 40 ? m.get(clave(t)) ?? null : null;
}
// El texto de una página, un trozo por etiqueta: «Real Tapia», «5-3», «UD La Espina», «19/12», «15:45»
export const trozos = html => letras(html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1>/gi, '\n').replace(/<[^>]+>/g, '\n')).split('\n').map(t => t.replace(/[\s\u00a0]+/g, ' ').trim()).filter(Boolean);

export const porJornadas = o => { const c = {}; for (const k in o) { const j = k.split('-')[0]; c[j] = (c[j] || 0) + 1; } return Object.entries(c).map(([j, n]) => `${j}:${n}`).join(' '); };
// filas: las de partidos.json. Devuelve { '13-tap-esp': { x, y, f, h, gir } }, con los goles en el orden de aquí;
// `gir` dice que allí el partido está con el local y el visitante al revés
function empareja(T, quien, filas) {
  const pares = {}, o = {}, año = +filas[0][1].slice(0, 4); let j = 0, m = null, rotulo = false;
  for (const [n, , , a, , , b] of filas) pares[`${n}-${a}-${b}`] = pares[`${n}-${b}-${a}`] = { id: `${n}-${a}-${b}`, a };
  const cierra = () => {
    const c = m, p = c?.b && pares[`${j}-${c.a}-${c.b}`]; m = null; if (!p) return;
    const medio = c.medio.join(' '), todo = `${medio} ${c.cola.slice(0, 6).join(' ')}`, gir = p.a !== c.a;
    const r = /(?:^|\s)(\d{1,2})\s*[-–]\s*(\d{1,2})(?=\s|$)/.exec(medio), h = /(?:^|\s)(\d{1,2}:[0-5]\d)(?=\s|$)/.exec(todo), d = /(?:^|\s)(\d{1,2})\/(\d{1,2})(?=\s|$)/.exec(todo);
    const v = { x: r ? +r[gir ? 2 : 1] : null, y: r ? +r[gir ? 1 : 2] : null, f: d ? `${+d[2] > 7 ? año : año + 1}-${d[2].padStart(2, '0')}-${d[1].padStart(2, '0')}` : null, h: h ? h[1].padStart(5, '0') : null, gir };
    o[p.id] = p.id in o && JSON.stringify(o[p.id]) !== JSON.stringify(v) ? null : v; // si sale dos veces y no dice lo mismo, no vale
  };
  for (const t of T) {
    const g = /^Jornada(?:\s+(\d{1,2})(?!\d)|$)/i.exec(t); if (g) { cierra(); j = +(g[1] || 0); rotulo = !j; continue; }
    if (rotulo) { rotulo = false; if (/^\d{1,2}$/.test(t)) { j = +t; continue; } } if (!j) continue; // «Jornada» y el número, en dos trozos
    const e = quien(t);
    if (!e) { if (m) (m.b ? m.cola : m.medio).push(t); continue; }
    if (m && !m.b) { if (e !== m.a) m.b = e; } else if (!m || m.cola.length || e !== m.b) { cierra(); m = { a: e, medio: [], cola: [] }; }
  }
  cierra(); for (const k in o) if (!o[k]) delete o[k]; return o;
}
export function resultados(T, equipos, filas) {
  const quien = nombres(equipos), de = new Map(T.map(t => [t, quien(t)])), lee = otros => empareja(T, t => otros[t] ?? de.get(t), filas), cuantos = o => Object.keys(o).length; let o = lee({}), llaman = {};
  // Tienen que estar casi todos los que ya se han jugado; de los que quedan, basta con las jornadas que esa web tenga puestas
  const hechos = filas.filter(l => l[4] !== null).map(l => `${l[0]}-${l[3]}-${l[6]}`), vale = () => cuantos(o) >= Object.keys(equipos).length / 2 && hechos.filter(k => o[k]).length >= hechos.length * .9;
  // Si a un equipo lo llaman de otra manera, no sale en ningún partido y descoloca los que van detrás en cada jornada. Su nombre es
  // el texto repetido con el que más partidos cuadran. Vale para uno o dos equipos a la vez
  const sin = Object.keys(equipos).filter(e => !Object.keys(o).some(k => k.includes(`-${e}`)));
  if (!vale() && sin.length && sin.length < 3) {
    const veces = {}; for (const t of T) if (t.length < 40 && /\p{L}{3}/u.test(t) && !de.get(t)) veces[t] = (veces[t] || 0) + 1;
    const prueba = (k, otros) => { if (k < sin.length) { for (const t in veces) if (veces[t] > 9 && !otros[t]) prueba(k + 1, { ...otros, [t]: sin[k] }); return; } const p = lee(otros); if (cuantos(p) > cuantos(o)) { o = p; llaman = otros; } };
    prueba(0, {}); if (vale()) for (const t in llaman) console.log(`La Mina llama «${t}» a ${equipos[llaman[t]].c}`);
  }
  if (!vale()) throw new Error(`solo se reconocen ${cuantos(o)} de ${filas.length} partidos${cuantos(o) ? `, por jornadas ${porJornadas(o)}` : ''}`);
  return o;
}

export const enMadrid = (d = new Date()) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', dateStyle: 'short', timeStyle: 'short' }).format(d); // «2026-12-27 14:20»
const minuto = (f, h) => Date.parse(`${f}T${h}:00Z`) / 6e4;
// Junta las dos webs. En los marcadores manda futbolasturiano.es; en las horas y en el campo, La Mina, que es la que acertó
// las veces que no decían lo mismo. Devuelve, con los partidos ya en su orden bueno:
//   gira   los que tienen el campo cambiado respecto a futbolasturiano.es: el de la ida y también el de la vuelta
//   solo   resultados que en futbolasturiano.es no están todavía
//   horas  { id: [día, hora, 1 si allí pone otra] }: donde allí falta la hora (todos los partidos a las 12:00) o es distinta
//   dudas  lo que dice la web que no manda: { r: marcador de La Mina, h: día y hora de la otra, campo: 1 }
// aclarado: lo que ha confirmado alguien que lo sabe, y ya no es una duda: «9-cas-car», «13-tap-esp 5-2», «13-bel-mar 2027-01-03 12:00»
export function cruza(filas, R, { ahora = enMadrid(), aclarado = [] } = {}) {
  const o = { gira: [], solo: {}, horas: {}, dudas: {} }, doce = {}, doble = new Set(filas.map(l => l[3])).size, ya = minuto(...ahora.split(' ')), sabe = new Set(aclarado), par = (a, b) => [a, b].sort().join('-'), seguros = new Set(aclarado.filter(t => !t.includes(' ')).map(t => par(...t.split('-').slice(1))));
  for (const [j, f, h] of filas) if (h === '12:00') doce[`${j} ${f}`] = (doce[`${j} ${f}`] || 0) + 1;
  // Cada equipo juega una vez en casa, así que si se cambia un partido se cambian los dos, y dice cómo son el de la ida. El de la
  // vuelta solo cuenta si allí no está el otro: a veces cambian uno y no se acuerdan del segundo. Lo confirmado va por delante
  const vuelta = new Set(), visto = new Set(seguros);
  for (const [j, , , a, , , b] of [...filas].sort((p, q) => p[0] - q[0])) {
    const k = par(a, b), m = R[`${j}-${a}-${b}`]; if (sabe.has(`${j}-${b}-${a}`)) vuelta.add(k);
    if (m && !visto.has(k)) { visto.add(k); if (m.gir) vuelta.add(k); }
  }
  for (let [j, f, h, a, x, y, b] of filas) {
    const antes = `${j}-${a}-${b}`, m = R[antes], g = vuelta.has(par(a, b)), d = {}; let mx = m?.x ?? null, my = m?.y ?? null;
    if (g) { o.gira.push(antes); [a, b, x, y, mx, my] = [b, a, y, x, my, mx]; } if (!m) continue; const id = `${j}-${a}-${b}`, dia = m.f || f;
    if (g && !seguros.has(par(a, b))) d.campo = 1;
    if (x !== null) { if (mx !== null && (mx !== x || my !== y) && !sabe.has(`${id} ${x}-${y}`)) d.r = [mx, my]; }
    else if (mx !== null) { if (m.h ? minuto(dia, m.h) + 115 <= ya : dia < ahora.slice(0, 10)) o.solo[id] = [mx, my]; } // un marcador a medio partido no es un resultado
    else if (m.h) {
      if (h === '12:00' && doce[`${j} ${f}`] >= doble * 3 / 8) o.horas[id] = [dia, m.h];
      else if (m.h !== h || dia !== f) { o.horas[id] = [dia, m.h, 1]; if (!sabe.has(`${id} ${dia} ${m.h}`)) d.h = [f, h]; }
    }
    if (Object.keys(d).length) o.dudas[id] = d;
  }
  return o;
}

// filas: [[textos de la primera celda, goles]]. Devuelve { tap: [['Nombre', 9], …], … } o lanza un error si algo no cuadra.
// marcados: los goles que lleva cada equipo. antes: la lista anterior
export function goleadores(filas, equipos, marcados, antes = null) {
  const quien = nombres(equipos), o = {}, suma = l => Object.values(l).flat().reduce((a, x) => a + x[1], 0); let raras = 0;
  for (const [t, g] of filas) {
    const e = t.slice(1).map(quien).find(Boolean), n = (t[0] || '').normalize('NFC').trim();
    if (!e || !Number.isInteger(g) || g < 1 || g > 99 || n.length > 40 || !/^\p{L}[\p{L}\p{M}'’.ªº -]+$/u.test(n)) { raras++; continue; } (o[e] ||= []).push([n, g]);
  }
  const n = Object.values(o).flat().length; const son = Object.keys(equipos).length; if (n < son || Object.keys(o).length < son * .75 || raras > n / 10) throw new Error(`la lista no se entiende: ${n} jugadores de ${Object.keys(o).length} equipos y ${raras} filas raras`);
  for (const e in o) { const s = suma({ e: o[e] }); if (s > marcados[e] + 2) throw new Error(`a ${equipos[e].c} le salen ${s} goles y lleva ${marcados[e]}`); o[e].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es')); }
  const vacios = Object.keys(antes || {}).filter(e => antes[e].length > 2 && !o[e]); if (vacios.length) throw new Error(`no sale nadie de ${vacios.map(e => equipos[e].c).join(' ni de ')}`);
  if (antes && suma(o) < suma(antes) * .8) throw new Error(`había ${suma(antes)} goles repartidos y ahora ${suma(o)}`); // que falte alguno es normal: La Mina quita a quien se lo pide
  return Object.fromEntries(Object.keys(equipos).filter(e => o[e]).map(e => [e, o[e]]));
}

/* ---------- con red ---------- */
export async function pideResultados(equipos, filas) {
  const html = (await pide(RESULTADOS, false)).d;
  try { const R = resultados(trozos(html), equipos, filas); console.log(`La Mina: ${Object.keys(R).length} partidos, por jornadas ${porJornadas(R)}`); return R; } catch (e) { throw new Error(`${e.message} (llegan ${html.length} letras; empieza por «${trozos(html).slice(0, 6).join(' | ').slice(0, 120)}»)`); }
}
const EN_PAGINA = `const t = e => (e?.textContent || '').replace(/\\s+/g, ' ').trim(), ms = n => new Promise(r => setTimeout(r, n));
  const tabla = [...document.querySelectorAll('table')].find(x => /Jugador/i.test(t(x.tHead)) && /Gol/i.test(t(x.tHead))), filas = () => [...(tabla?.tBodies[0]?.rows || [])].filter(r => r.cells.length > 3);`;
export async function pideGoleadores() {
  const c = await abre(1000, 900), json = new Set(); if (!c) throw new Error('no hay Chrome');
  try {
    await c.manda('Network.enable'); await c.manda('Network.setUserAgentOverride', { userAgent: UA }); c.al('Network.responseReceived', p => { if (/json/.test(p.response.mimeType)) json.add(p.response.url); });
    await c.manda('Network.setBlockedURLs', { urls: ['*.png*', '*.jpg*', '*.jpeg*', '*.webp*', '*.avif*', '*.gif*', '*.svg*', '*.ico*', '*.woff*', '*.mp4*', '*google-analytics*', '*googletagmanager*', '*googlesyndication*', '*doubleclick*', '*facebook*'] }).catch(() => {});
    const r = await c.va(GOLEADORES); if (r.errorText) throw new Error(r.errorText);
    for (let k = 0; !(await c.evalua(`(() => { ${EN_PAGINA} return filas().length; })()`).catch(() => 0)); k++) { if (k > 80) throw new Error('la tabla de jugadores no llega a salir'); await espera(300); }
    // La página enseña los jugadores de cincuenta en cincuenta. De cada uno solo se coge el nombre, el equipo y los goles
    const l = await c.evalua(`(async () => { ${EN_PAGINA}
      for (let k = 0; k < 20; k++) { const n = filas().length, b = [...document.querySelectorAll('button')].find(x => /mostrar m[aá]s/i.test(t(x)) && x.getClientRects().length); if (!b) break; b.click(); for (let i = 0; i < 40 && filas().length === n; i++) await ms(50); if (filas().length === n) break; }
      const col = [...tabla.tHead.rows[0].cells].findIndex(x => /Gol/i.test(t(x))), hojas = c => { const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT), o = []; while (w.nextNode()) { const v = w.currentNode.nodeValue.replace(/\\s+/g, ' ').trim(); if (v) o.push(v); } return o; };
      return { hasta: +((/${DE.mina?.rotulo}[^\\n]{0,20}Jornada (\\d+)/i.exec(document.body.innerText) || /Jornada (\\d+)/i.exec(document.body.innerText))?.[1] || 0) || null, filas: filas().map(r => [hojas(r.cells[0]), parseInt(t(r.cells[col]), 10) || 0]).filter(r => r[1] > 0) };
    })()`);
    return { ...l, json: [...json] };
  } finally { await c.cierra(); }
}
// ¿Ha pasado ya media hora desde la última lectura?
export const toca = (ultima, hoy = Date.now()) => !(hoy - Date.parse(ultima) < 18e5);
