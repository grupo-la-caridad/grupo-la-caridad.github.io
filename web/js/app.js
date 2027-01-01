// Arranque, rutas y acciones.
import { dobles } from './jugadores.js';
import { S, N, EQUIPOS, CASA, LIGA, LIGAS, al, pon, elige, favorito, guarda, abreCon, jornada, pron, nom, alDia } from './liga.js';
import { simbolos, usaOficiales } from './escudos.js';
import { tinte, icono, oscuro } from './piezas.js';
import { monta, globos } from './graficos.js';
import { ui, ganchos, marca, marcas, ponMarcas } from './ui.js';
import { inicio } from './paginas/inicio.js';
import { partidos } from './paginas/partidos.js';
import { partido } from './paginas/partido.js';
import { tabla, evolucion } from './paginas/tabla.js';
import { equipos, campos, equipo } from './paginas/equipos.js';
import { jugador } from './paginas/jugador.js';
import { buscar, hallado } from './paginas/buscar.js';
import { favoritosPag as favoritos, ligasFavoritas } from './paginas/favoritos.js';
import { ponResumen, todas } from './resumenes.js';
import { goles, rachas, listaGoles, listaTarjetas } from './paginas/estadisticas.js';
import { goleadores, listaGoleadores } from './paginas/goleadores.js';
import { prevision, animar, quiniela, comparar, tablaQuiniela, resumenQuiniela } from './paginas/prevision.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], raiz = document.documentElement;
export const PAGINAS = { inicio, partidos, partido, tabla, evolucion, equipos, campos, equipo, jugador, goles, goleadores, rachas, buscar, favoritos, prevision, animar, quiniela, comparar };
const NAV = [['inicio', 'Inicio', ''], ['partidos', 'Partidos', 'partidos'], ['tabla', 'Tabla', 'tabla'], ['goles', 'Estadísticas', 'goles'], ['prevision', 'Previsión', 'prevision'], ['equipos', 'Equipos', 'equipos']];
const CON_ACTAS = ['partido', 'equipo', 'jugador', 'goleadores'];
let ahora = null, vuelo = null;

/* ---------- marco ---------- */
function marco() {
  $('#nav').innerHTML = NAV.map(([k, t, h]) => `<a href="#${h}" data-nav="${k}">${t}</a>`).join('');
  $('#pie-nav').innerHTML = NAV.map(([k, t, h]) => `<a href="#${h}" data-nav="${k}">${icono(k)}${t}</a>`).join('');
  // El botón de la categoría: dice cuál se ve y despliega las demás
  const otras = S.ligas.length > 1; $('#cual').hidden = !otras; $('#cual').innerHTML = otras ? `<b>${LIGA.c}</b>${LIGA.g && `<span>${LIGA.g}</span>`}${icono('abajo')}` : '';
  $('#cuales').innerHTML = S.ligas.map(k => `<a href="./?liga=${k}" data-abre="${k}"${LIGAS[k] === LIGA ? ' aria-current="true"' : ''}><b>${LIGAS[k].c}</b><span>${LIGAS[k].g}</span></a>`).join('');
  $('#favos').innerHTML = icono('estrella'); $('#lupa').innerHTML = icono('lupa');
  $('#cuando').textContent = alDia() ? `Datos revisados ${alDia()}.` : '';
  color();
}
const color = () => raiz.style.setProperty('--yo', !S.mio ? 'var(--dato)' : S.mio === CASA ? 'var(--rojo)' : tinte(S.mio));
// Al cambiar de categoría se sigue en el mismo apartado; lo que es de un equipo, un jugador o un partido lleva a la lista de la otra
const MISMO = { inicio: '', equipo: 'equipos', jugador: 'equipos', partido: 'partidos', favoritos: '', buscar: '' }, apartado = r => r.n === 'goleadores' ? r.t : MISMO[r.n] ?? r.n;

/* ---------- rutas ---------- */
function leer() {
  const t = decodeURIComponent(location.hash.slice(1)), k = t.indexOf('-'), n = k < 0 ? t : t.slice(0, k), a = k < 0 ? '' : t.slice(k + 1);
  if (n === 'partidos' && EQUIPOS[a]) return { n: 'equipo', a: `${a}-partidos`, t }; // las direcciones de antes siguen valiendo
  if (n === 'tarjetas') return { n: 'goleadores', a: 'tarjetas', t };
  return Object.hasOwn(PAGINAS, n) ? { n, a, t } : { n: 'inicio', a: '', t: '' };
}
function centra() { for (const e of $$('.pest [aria-current],.fichas:not(.envuelve) [aria-pressed=true]')) { const c = e.parentElement, a = e.getBoundingClientRect(), b = c.getBoundingClientRect(); c.scrollLeft += a.left - b.left - (b.width - a.width) / 2; } }
function pinta(r) {
  const v = PAGINAS[r.n](r.a) || PAGINAS.inicio(); ahora = r; if (CON_ACTAS.includes(r.n) && !actas) pideActas(); if (r.n === 'favoritos' || r.n === 'buscar') pideResumenes();
  for (const a of $$('[data-abre]')) a.href = `./?liga=${a.dataset.abre}${apartado(r) && `#${apartado(r)}`}`;
  $('#vista').innerHTML = v.html; monta($('#vista'), v.graf || {}); const web = CASA ? 'Grupo de La Caridad' : LIGA.n; document.title = r.n === 'inicio' ? web : `${v.titulo} | ${web}`;
  for (const a of $$('[data-nav]')) if (a.dataset.nav === v.nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  centra();
}
// Vuelve a pintar lo mismo sin mover la página ni perder el foco
export function repinta() {
  if (document.activeElement?.id === 'busca') return void ($('#hallado').innerHTML = hallado()); // quitar la casilla cerraría el teclado
  const a = document.activeElement, y = scrollY, k = a?.closest('#vista') && (a.id ? `#${a.id}` : a.tagName.toLowerCase() + [...a.attributes].filter(x => x.name.startsWith('data-') || x.name === 'href').map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join(''));
  pinta(ahora || leer()); scrollTo(0, y); if (k) try { $(k, $('#vista'))?.focus({ preventScroll: true }); } catch { /* ya no está */ }
}
// Al cambiar de apartado dentro de la ficha de un equipo o de un partido, o de las listas de jugadores, la página no se mueve
const mismas = (a, b) => a.n === b?.n && (a.n === 'goleadores' || (a.n === 'equipo' && a.a.split('-')[0] === b.a.split('-')[0]) || (a.n === 'partido' && a.a.split('-').slice(0, 3).join() === b.a.split('-').slice(0, 3).join()));
function va(y = 0) {
  const r = leer(), hace = () => { if (vuelo) vuelo.style.viewTransitionName = ''; pinta(r); scrollTo(0, y); const d = vuelo && $('.cosido.vuela'); if (d) d.style.viewTransitionName = 'escudo'; vuelo = null; };
  if (!document.startViewTransition || !ahora || matchMedia('(prefers-reduced-motion: reduce)').matches) return hace();
  if (vuelo) vuelo.style.viewTransitionName = 'escudo';
  document.startViewTransition(hace).finished.finally(() => { const d = $('.cosido.vuela'); if (d) d.style.viewTransitionName = ''; });
}

/* ---------- avisos y tema ---------- */
let reloj = 0;
export function avisa(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ve'); clearTimeout(reloj); reloj = setTimeout(() => a.classList.remove('ve'), 3200); }
function tema(cambia) {
  if (cambia) { const t = oscuro() ? 'light' : 'dark'; window.TEMA = t; guarda('tema', t); raiz.dataset.theme = t; ganchos.tema?.(t); return; } // al cambiar el atributo se vuelve a pintar todo
  const b = $('#tema'), t = oscuro() ? 'Tema claro' : 'Tema oscuro'; b.innerHTML = icono(oscuro() ? 'sol' : 'luna'); b.setAttribute('aria-label', t); b.title = t;
  $('meta[name=theme-color]').content = oscuro() ? '#131c24' : '#1b2833';
}

/* ---------- acciones ---------- */
function calendario(i) {
  const u = new URL(`calendario/${i}.ics`, location.href.split('#')[0]).href.replace(/^https?/, 'webcal');
  location.href = /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? u : `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(u)}`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b || b.disabled) return; const d = b.dataset;
  if (b.id === 'lupa' || 'buscar' in d) { // todo dentro del toque: si no, el iPhone no abre el teclado
    e.preventDefault(); if (ahora.n !== 'buscar') { try { history.replaceState({ y: scrollY }, ''); history.pushState(null, '', '#buscar'); } catch { /* al volver irá a la portada */ } ui.busca = ''; pinta({ n: 'buscar', a: '', t: 'buscar' }); scrollTo(0, 0); }
    const c = $('#busca'); c.focus(); c.select(); return;
  }
  if (b.tagName === 'A' && b.hash && b.getAttribute('href').startsWith('#')) {
    if (b.hash === location.hash || (b.getAttribute('href') === '#' && !location.hash)) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if ('vuela' in d) vuelo = b.querySelector('.cosido,.esc'); try { history.replaceState({ y: scrollY }, ''); } catch { /* al volver empezará arriba */ } return;
  }
  if (d.abre) { abreCon(d.abre, true); if (d.abre === LIGA.id) { e.preventDefault(); $('#cuales').hidePopover(); } return; }
  if (d.ics) { e.preventDefault(); return (ganchos.calendario || calendario)(d.ics); }
  if (b.id === 'tema') return tema(true);
  if (d.sigue) { elige(d.sigue); color(); avisa(`Ya tienes ${al(d.sigue)} en Inicio y en tus favoritos.`); if (ahora.n === 'equipos') { location.hash = ''; return; } return repinta(); }
  if (d.fav) {
    const antes = S.mio, si = favorito(d.fav); $$(`[data-fav="${d.fav}"]`).forEach(x => x.setAttribute('aria-pressed', si));
    if (S.mio !== antes) { color(); if (ahora.n === 'equipo') repinta(); } return avisa(si ? `Añadido a favoritos. ${S.mio !== antes ? 'Saldrá también en Inicio.' : 'Los tienes en la estrella de arriba.'}` : 'Quitado de favoritos.');
  }
  if (d.sede) { ui.sede = d.sede; return repinta(); }
  if ('vista' in d) { ui.toda = !ui.toda; guarda('toda', ui.toda); return repinta(); }
  if (d.evo) { ui.evo = d.evo; return repinta(); }
  if (d.sel) { const k = ui.sel.indexOf(d.sel); if (k >= 0) { if (ui.sel.length > 1) ui.sel.splice(k, 1); } else { ui.sel.push(d.sel); if (ui.sel.length > 4) ui.sel.splice(ui.sel[0] === S.yo ? 1 : 0, 1); } return repinta(); }
  if (d.metrica) { ui.metrica = d.metrica; $$('[data-metrica]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#lista-goles').innerHTML = listaGoles(); return centra(); }
  if (d.gole != null || 'goltodos' in d) { if (d.gole != null) ui.golE = d.gole; else ui.golTodos = true; $$('[data-gole]').forEach(x => x.setAttribute('aria-pressed', x.dataset.gole === ui.golE)); $('#lista-gol').innerHTML = listaGoleadores(); return centra(); }
  if (d.tare != null || 'tartodos' in d) { if (d.tare != null) ui.tarE = d.tare; else ui.tarTodos = true; $$('[data-tare]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tare === ui.tarE)); $('#lista-tar').innerHTML = listaTarjetas(); return centra(); }
  if (d.once) { ui.once = d.once; return repinta(); }
  if ('pltodos' in d) { ui.plTodos = true; return repinta(); }
  if (d.qj) { ui.qj = +d.qj; ahora = { ...ahora, a: '' }; return repinta(); }
  if (d.marca) { marca(d.p, d.marca); const m = marcas()[d.p]; $$(`[data-p="${d.p}"]`).forEach(x => x.setAttribute('aria-pressed', x.dataset.marca === m)); return setTimeout(actualizaQ, 30); }
  if (d.rellena) { const M = { ...marcas() }; jornada(+d.rellena).filter(p => !N.jugado(p)).forEach(p => { M[p.id] ||= pron(p).fav; }); ponMarcas(M); ganchos.guardaMarcas?.(M, `${d.rellena}-`); return repinta(); }
  if (d.borra) { ponMarcas(Object.fromEntries(Object.entries(marcas()).filter(([k]) => !k.startsWith(`${d.borra}-`)))); ganchos.guardaMarcas?.(marcas(), `${d.borra}-`); return repinta(); }
  if (d.comparte) { b.disabled = true; import('./compartir.js').then(m => m.comparte(d.comparte, d.id, avisa)).catch(() => avisa('No se ha podido crear la imagen.')).finally(() => { b.disabled = false; }); return; }
  ganchos.clic?.(b, d);
});
export function actualizaQ() { const a = $('#q-tabla'), b = $('#q-res'); if (a) a.innerHTML = tablaQuiniela(ui.qj); if (b) b.innerHTML = resumenQuiniela(); }
document.addEventListener('input', e => { if (e.target.id === 'busca') { ui.busca = e.target.value; $('#hallado').innerHTML = hallado(); } });
document.addEventListener('submit', e => { e.preventDefault(); document.activeElement?.blur(); }); // «Buscar» en el teclado: lo cierra y deja ver la lista
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'vj') { ui.vj = t.value; ahora = { ...ahora, a: '' }; repinta(); }
  if (t.id === 'da' || t.id === 'db') { const o = t.id === 'da' ? 'db' : 'da'; if (ui[o] === t.value) ui[o] = ui[t.id]; ui[t.id] = t.value; ahora = { ...ahora, a: '' }; repinta(); }
});

/* ---------- datos ---------- */
let visto = Date.now();
const dato = (f, l = LIGA.id) => `datos/${l === 'g3' ? '' : `${l}/`}${f}.json`;
export async function trae() { const pronto = await window.PRONTO; window.PRONTO = null; const r = pronto || await fetch(dato('liga'), { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); return r.json(); }
// Las actas van aparte, para que la web abra igual de rápido: se piden al entrar en la primera página que las usa
let actas = null;
function pideActas() {
  if (window.LIGA || !S.conActa.size) return;
  actas ??= fetch(dato('actas'), { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => { S.actas = dobles(d.partidos); }).catch(() => { actas = null; S.actas ??= {}; }).then(() => { if (CON_ACTAS.includes(ahora?.n)) repinta(); });
}
// Los favoritos y el buscador son de varias categorías: de cada una se pide solo su resumen, y otra vez si han pasado dos minutos
const pedidos = {};
function pideResumenes() {
  if (window.LIGA) return; const l = (ahora.n === 'buscar' ? todas() : ligasFavoritas()).filter(k => !(Date.now() - pedidos[k] < 12e4)); if (!l.length) return;
  Promise.all(l.map(k => { pedidos[k] = Date.now(); return fetch(dato('resumen', k), { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => ponResumen(k, d)).catch(() => { pedidos[k] -= 11e4; ponResumen(k, null); }); })).then(() => { if (ahora.n === 'favoritos' || ahora.n === 'buscar') repinta(); });
}
async function refresca() { // al volver a la web después de un rato, por si hay resultados nuevos
  if (window.LIGA || document.hidden || Date.now() - visto < 12e4) return; visto = Date.now();
  try { const d = await trae(); if (d.hecho.actualizado !== S.hecho.actualizado) { pon(d); actas = null; marco(); repinta(); avisa('Hay datos nuevos.'); } else { S.hecho = d.hecho; marco(); } } catch { /* sin conexión: valen los de antes */ }
}
// Al publicarse una versión nueva, la página se recarga sola en cuanto llega. Si llega tarde y ya se está usando, espera a que se salga de la web y se vuelva
function renueva(sw) {
  let tocada = false, nueva = false, mirado = Date.now(), desde = Date.now(); const habia = !!sw.controller;
  const recarga = () => { nueva = false; history.replaceState({ ...history.state, y: scrollY }, ''); location.reload(); };
  for (const e of ['pointerdown', 'keydown', 'wheel']) addEventListener(e, () => { tocada = true; }, { passive: true });
  sw.addEventListener('controllerchange', () => { if (!habia) return; if (tocada && !document.hidden && Date.now() - desde > 8000) nueva = true; else recarga(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return; if (nueva) return recarga(); tocada = false; desde = Date.now();
    if (Date.now() - mirado > 6e4) { mirado = Date.now(); sw.getRegistration().then(r => r?.update()).catch(() => {}); }
  });
  sw.register('sw.js').then(r => habia && r.update()).catch(() => {});
}
export async function arranca(extra) {
  const sw = $('link[rel=manifest]') && navigator.serviceWorker, copia = !!sw?.controller; if (copia) renueva(sw); // abierta desde la copia: a mirar ya si hay versión nueva
  try { pon(window.LIGA || await trae(), extra); } catch {
    $('#vista').innerHTML = '<div class="cuerpo"><section class="panel"><h1>No han llegado los datos</h1><p>Comprueba la conexión y vuelve a cargar la página.</p><div class="bots"><button class="bot" onclick="location.reload()">Volver a cargar</button></div></section></div>'; return;
  }
  usaOficiales(window.LIGA?.oficiales || S.oficiales); $('#simbolos').innerHTML = simbolos();
  if (!window.LIGA) abreCon(LIGA.id); marco(); tema(); pinta(leer()); globos(); if (history.state?.y) scrollTo(0, history.state.y);
  history.scrollRestoration = 'manual';
  addEventListener('hashchange', () => va(history.state?.y ?? (mismas(leer(), ahora) ? scrollY : 0))); // al volver atrás, a la altura en la que estaba
  const colores = () => { marco(); tema(); repinta(); }; matchMedia('(prefers-color-scheme: dark)').addEventListener('change', colores); new MutationObserver(colores).observe(raiz, { attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', refresca); document.fonts?.ready.then(centra);
  if (sw && !copia) renueva(sw); // primera visita: la copia se hace al final, sin quitarle sitio a lo que se está viendo
}
export function rehace(extra) { pon(window.LIGA, extra); marco(); repinta(); }
if (!window.LIGA?.privada) arranca();
