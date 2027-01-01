// Piezas que se repiten en todas las páginas: filas de partido, barras, cabeceras… Cada una devuelve HTML.
import { S, favoritos, CASA, EQUIPOS, IDS, N, KM, MINUTOS, nom, nomT, pc, n1, plural, fCorta, fDia, fLarga, diasHasta, pron, provisional, jornada, MINA, FEDERACION } from './liga.js';
import { escudo, cosido } from './escudos.js';
import { tela, color, mezcla, contraste, parecidos } from './camisetas.js';

export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const May = t => t[0].toUpperCase() + t.slice(1);
export const mio = i => i === S.mio;
export const oscuro = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
export const tinte = (i, noche = oscuro()) => color(i, noche);
// Los colores de dos rivales: si se parecen (rojo contra rojo), uno pasa a neutro; La Caridad conserva siempre el suyo
export function pareja(a, b, noche = oscuro()) {
  let x = tinte(a, noche), y = tinte(b, noche); const otro = noche ? '#e3ebf0' : '#2c3b48';
  if (parecidos(x, y)) { if (b === CASA) x = otro; else y = otro; } return [x, y];
}
// Casilla de un mapa de calor: el color aguado sobre el papel y la tinta que mejor se lee encima
export function casilla(c, parte) {
  const n = oscuro(), papel = n ? '#18222b' : '#ffffff', f = mezcla(papel, c, parte), t = ['#000000', '#ffffff'].sort((a, b) => contraste(b, f) - contraste(a, f))[0]; return `background:${f};color:${t}`;
}
export const durac = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
export const trayecto = (a, b) => `${Math.round(KM[a][b])} km, unos ${durac(MINUTOS[a][b])} en coche`;
export const mapaDe = i => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`campo de fútbol ${EQUIPOS[i].campo} ${EQUIPOS[i].lugar} Asturias`)}`;

/* ---------- iconos ---------- */
const TRAZO = {
  abajo: '<path d="M6 9.5l6 6 6-6"/>',
  inicio: '<path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z"/>',
  partidos: '<rect x="4" y="5.5" width="16" height="14.5" rx="1.5"/><path d="M4 10.5h16M8.5 3v4M15.5 3v4"/>',
  tabla: '<path d="M4 6h2M4 12h2M4 18h2M10 6h10M10 12h10M10 18h7"/>',
  goles: '<path d="M4 20V11M9.5 20V5M15 20v-7M20.5 20V8.5"/>',
  prevision: '<path d="M4 17.5 9.5 11l4 3.5L20 6.5M15 6.5h5v5"/>',
  equipos: '<path d="M12 3.6 19 6v6.2c0 3.8-2.7 6.6-7 8.3-4.3-1.7-7-4.5-7-8.3V6zM12 3.6v16.9M5.2 11.4h13.6"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.8M12 19.2V21M3 12h1.8M19.2 12H21M5.6 5.6l1.3 1.3M17.1 17.1l1.3 1.3M18.4 5.6l-1.3 1.3M6.9 17.1l-1.3 1.3"/>',
  luna: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  estrella: '<path d="M12 3.4l2.65 5.5 6 .8-4.4 4.2 1.1 6L12 17l-5.35 2.9 1.1-6-4.4-4.2 6-.8z"/>',
  lupa: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4 21 21"/>',
  columnas: '<path d="M8.5 5.5v13M15.5 5.5v13M4 12h-.5M20.5 12H20"/><rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/>',
  comparte: '<path d="M12 15V4M8 7.5 12 3.5l4 4M5 12.5V20h14v-7.5"/>',
  calendario: '<rect x="4" y="5.5" width="16" height="14.5" rx="1.5"/><path d="M4 10.5h16M8.5 3v4M15.5 3v4M12 13v4M10 15h4"/>'
};
export const icono = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${TRAZO[k]}</svg>`;

/* ---------- estructura ---------- */
export const panel = (titulo, dentro, { mas = '', cl = '' } = {}) => `<section class="panel ${cl}">${titulo ? `<div class="cab"><h2>${titulo}</h2>${mas}</div>` : ''}${dentro}</section>`;
panel.o = n => (t, d, op = {}) => panel(t, d, { ...op, cl: `o${n} ${op.cl || ''}` }); // en el móvil, el puesto que ocupa en la página
export const enlace = (h, t) => `<a href="${h}">${t}</a>`;
export const titulo = (h1, texto = '', { pest = '', antes = '', extra = '' } = {}) => `<header class="titulo marco-oscuro${pest ? ' con-pest' : ''}"><div class="ancho">${antes}<h1>${h1}</h1>${texto ? `<p>${texto}</p>` : ''}${extra}${pest}</div></header>`;
export const pestanas = (l, act) => `<nav class="pest" aria-label="Apartados">${l.map(([k, t]) => `<a href="#${k}" ${k === act ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
export const selector = (id, v, { rotulo = 'Equipo', antes = '' } = {}) => `<label class="campo" for="${id}" style="max-width:340px">${rotulo}<select id="${id}">${antes}${[...IDS].sort((a, b) => nom(a).localeCompare(nom(b))).map(i => `<option value="${i}" ${i === v ? 'selected' : ''}>${esc(nom(i))}</option>`).join('')}</select></label>`;

/* ---------- resultados ---------- */
const DIJO = { G: 'ganó', E: 'empató', P: 'perdió' };
export const gep = r => `<span class="gep ${r}">${r}</span>`;
// Un cuadro por partido: verde, ganado; amarillo, empatado; rojo, perdido
const cuadros = (l, rotulo, uno) => `<span class="forma" role="img" aria-label="${rotulo}: ${l.map(m => DIJO[m.r]).join(', ') || 'ninguno'}">${l.map(uno).join('')}</span>`;
export const forma = (i, n = 5, cuales = () => true) => cuadros(S.hist[i].filter(cuales).slice(-n), 'Últimos resultados', m => gep(m.r));
export const dePartido = m => `Jornada ${m.p.j}, ${m.casa ? 'en casa' : 'fuera'}\n${nom(m.p.a)} ${m.p.x}-${m.p.y} ${nom(m.p.b)}`;
// Una racha (de N.rachas) con sus partidos. `de`: lo que va delante, el equipo o la clase de racha
export function racha(r, de, { href = '', dibujo = '', mia = false } = {}) {
  const js = r.l.map(m => m.p.j), a = Math.min(...js), b = Math.max(...js), t = r.act === r.max ? `Desde la J${a}` : a === b ? `J${a}` : `J${a} a J${b}`, x = `${dibujo}<span><b>${de}</b><small>${t}</small></span>`;
  return `<div class="racha${mia ? ' mio' : ''}">${href ? `<a class="de" href="${href}">${x}</a>` : `<span class="de">${x}</span>`}${cuadros(r.l, 'Resultados', m => `<span class="gep ${m.r}" data-tip="${esc(dePartido(m))}">${m.r}</span>`)}<b class="n">${r.max}</b></div>`;
}
// Para marcar un favorito. Con texto es un botón entero; sin él, la estrella sola, y hay que decir de quién es
export const estrella = (k, { t = '', de = '' } = {}) => `<button class="${t ? 'bot sec' : 'est'}" type="button" data-fav="${k}" aria-pressed="${favoritos().includes(k)}"${t ? '' : ` aria-label="${de}, favorito" title="Favorito"`}>${icono('estrella')}${t}</button>`;
// Los escudos de todos, para elegir el equipo propio
export const album = () => `<div class="album">${S.tabla.map(r => `<button data-sigue="${r.id}">${escudo(r.id, 72)}<span style="font-size:inherit;color:inherit;margin:0"><b>${nomT(r.id)}</b><span>${r.pos}.º, ${r.pts} puntos</span></span></button>`).join('')}</div>`;
export const eqA = (i, t = 24) => `<a href="#equipo-${i}">${escudo(i, t)}<span>${nomT(i)}</span></a>`;
export const conEsc = (i, t = 24) => `${escudo(i, t)}<span>${nomT(i)}</span>`;
export const trozos = (p, q, noche) => { const [x, y] = pareja(p.a, p.b, noche); return `<span class="trozos" aria-hidden="true"><i style="flex:${q.p1};background:${x}"></i><i style="flex:${q.px}"></i><i style="flex:${q.p2};background:${y}"></i></span>`; };
export const reparto = (p, q, noche) => `<div class="reparto"><div class="n"><span><b>${pc(q.p1)}</b>gana ${nomT(p.a)}</span><span><b>${pc(q.px)}</b>empate</span><span><b>${pc(q.p2)}</b>gana ${nomT(p.b)}</span></div>${trozos(p, q, noche)}</div>`;

// Un partido visto desde fuera: local, marcador u hora, visitante
export function fila(p, { extra = '', barra = true, fecha = false } = {}) {
  const j = N.jugado(p), q = j || !barra ? null : pron(p), c = i => `${mio(i) ? 'yo' : ''}${j && (i === p.a ? p.x < p.y : p.y < p.x) ? ' perd' : ''}`;
  const pv = !j && provisional(p), medio = j ? `<span class="m r"><b>${p.x}</b>–<b>${p.y}</b></span>` : `<span class="m h${pv ? ' prov' : ''}">${fecha ? fCorta(p.f) : pv ? '–' : p.h}</span>`;
  return `<a class="partido" href="#partido-${p.id}"><span class="${c(p.a)}">${nomT(p.a)}</span>${escudo(p.a, 27)}${medio}${escudo(p.b, 27)}<span class="${c(p.b)}">${nomT(p.b)}</span>${q ? `${trozos(p, q)}<span class="por"><span>${pc(q.p1)}</span><span>empate ${pc(q.px)}</span><span>${pc(q.p2)}</span></span>` : ''}${extra ? `<span class="extra">${extra}</span>` : ''}</a>`;
}
// El mismo partido visto desde un equipo
export function suyo(p, i) {
  const casa = p.a === i, r = casa ? p.b : p.a, j = N.jugado(p);
  if (j) {
    const gf = casa ? p.x : p.y, gc = casa ? p.y : p.x;
    return `<a class="suyo" href="#partido-${p.id}">${gep(gf > gc ? 'G' : gf < gc ? 'P' : 'E')}${escudo(r, 28)}<span class="q"><b>${nomT(r)}</b><span>J${p.j}, ${casa ? 'en casa' : 'fuera'}</span></span><span class="r">${p.x}\u2013${p.y}</span></a>`;
  }
  const q = pron(p), g = casa ? q.p1 : q.p2;
  return `<a class="suyo" href="#partido-${p.id}"><span class="jn">J${p.j}</span>${escudo(r, 28)}<span class="q"><b>${nomT(r)}</b><span>${casa ? 'En casa' : 'Fuera'}</span></span><span class="r p">${fDia(p.f)}<small>gana el ${pc(g)}</small></span></a>`;
}
export const lista = (l, f) => `<div class="lista">${l.map(f).join('')}</div>`;
// Lo que se ha cogido de la federación y de La Mina del Fútbol va siempre firmado y con enlace: es la condición de su permiso
export const deQuienEs = ps => {
  const h = d => ps.find(p => p.ok === d && !N.jugado(p)), f = h('fed'), m = h('mina'), r = ps.some(p => p.solo); if (!f && !m && !r) return '';
  const fed = f && `la <a href="${esc(FEDERACION(f.j))}" target="_blank" rel="noopener">Federación Asturiana</a>`, mina = `<a href="${MINA}" target="_blank" rel="noopener">La Mina del Fútbol</a>`;
  return `<p class="nota">${[f || m ? `Horarios de ${[fed, m && mina].filter(Boolean).join(' y de ')}.` : '', r ? `Resultados de ${mina}.` : ''].join(' ').trim()}</p>`;
};
export function porDias(ps, op) {
  return [...new Set(ps.map(p => p.f))].map(f => {
    const d = ps.filter(p => p.f === f), l = [...d.filter(p => !provisional(p)), ...d.filter(provisional)], pv = provisional(l[0]); // los que no tienen hora, al final
    return `<p class="dia">${May(fLarga(f))}${pv ? ', horas por confirmar' : ''}</p>${lista(l, p => fila(p, op))}`;
  }).join('') + deQuienEs(ps);
}

/* ---------- barras y cifras ---------- */
export const barra = (t, v, max, txt, cl = '', href = '') => `<${href ? `a href="${href}"` : 'div'} class="barra ${cl}"><span>${t}</span><span class="via"><i style="width:${Math.max(0, Math.min(100, 100 * v / (max || 1))).toFixed(1)}%"></i></span><b>${txt}</b></${href ? 'a' : 'div'}>`;
export const barraEq = (i, v, max, txt, cl = '') => barra(conEsc(i), v, max, txt, `${mio(i) ? 'mio ' : ''}${cl}`, `#equipo-${i}`);
export const diverge = l => {
  const m = Math.max(...l.map(x => Math.abs(x[1]))) || 1;
  return `<div class="divs">${l.map(([i, v]) => `<a class="barra div${mio(i) ? ' mio' : ''}" href="#equipo-${i}"><span>${conEsc(i)}</span><span class="n">${v < 0 ? `<i style="width:${(100 * -v / m).toFixed(1)}%"></i>` : ''}</span><span class="p">${v >= 0 ? `<i style="width:${(100 * v / m).toFixed(1)}%"></i>` : ''}</span><b>${v >= 0.05 ? '+' : v <= -0.05 ? '\u2212' : ''}${n1(Math.abs(v))}</b></a>`).join('')}</div>`;
};
export const cifra = (v, t) => `<div><b>${v}</b><span>${t}</span></div>`;
export const cifras = (l, m = 4) => `<div class="cifras" style="--m:${m}">${l.map(([v, t]) => cifra(v, t)).join('')}</div>`;
export const frasesHtml = l => `<ul class="frases">${l.map(([a, b]) => `<li><b>${a}</b><span>${esc(b)}</span></li>`).join('')}</ul>`;
// Comparación en espejo. l: [[rótulo, valor A, valor B, formato, true si es mejor lo menor]]
export const colores = (a, b) => { const [x, y] = pareja(a, b); return `--ca:${x};--cb:${y}`; };
export const frente = (a, b, l) => `<div class="frente" style="${colores(a, b)}">${l.map(([t, x, y, f = v => v, menos]) => { const m = Math.max(x, y) || 1, pe = menos ? x > y : x < y; return `<div class="l"><b class="${x !== y && pe ? 'peor' : ''}">${f(x)}</b><span class="t">${t}<span class="v"><i style="width:${(100 * x / m).toFixed(1)}%"></i><i style="width:${(100 * y / m).toFixed(1)}%"></i></span></span><b class="${x !== y && !pe ? 'peor' : ''}">${f(y)}</b></div>`; }).join('')}</div>`;

/* ---------- cabecera de partido: las dos telas con el escudo cosido ---------- */
export function cuandoTxt(p) {
  const d = diasHasta(p.f), pv = provisional(p), dia = May(fLarga(p.f));
  const f = d > 1 ? `Faltan ${d} días.` : d === 1 ? 'Es mañana.' : d === 0 ? 'Es hoy.' : 'Falta el resultado.';
  // Si en la otra web pone otra hora, se avisa: mejor preguntar que llegar tarde
  const o = p.duda?.h ? ` Ojo: en futbolasturiano.es pone ${p.duda.h[0] === p.f ? 'las' : `el ${fLarga(p.duda.h[0])} a las`} ${p.duda.h[1]}.` : '';
  // El día y la hora ya se ven en la caja de arriba: aquí van solo para quien escucha la página
  return `<span class="sr">${dia}${pv ? '' : ` a las ${p.h}`}. </span>${f}${pv ? ' La hora está por confirmar.' : ''}${o}`;
}
export function duelo(p, { h1 = '', dentro = '' } = {}) {
  const j = N.jugado(p), pv = !j && provisional(p);
  const hoja = j ? `<span class="hoja tanteo${Math.max(p.x, p.y) > 9 ? ' diez' : ''}"><b><span class="sr">Resultado: </span>${p.x}–${p.y}</b></span>` : `<span class="hoja" aria-hidden="true"><span class="dia">${pv ? May(fLarga(p.f)).split(' ')[0] : May(fDia(p.f))}</span><b class="hora${pv ? ' fecha' : ''}">${pv ? fCorta(p.f) : p.h}</b></span>`;
  const lado = (i, l) => `<a class="${l}" href="#equipo-${i}" data-vuela tabindex="-1" aria-hidden="true">${tela(i)}${cosido(i)}</a>`, pie = i => `<a href="#equipo-${i}"><b>${nomT(i)}</b><span>${S.fila[i].pos}.º, ${plural(S.fila[i].pts, 'punto', 'puntos')}</span></a>`;
  return `<section class="duelo marco-oscuro"><div class="telas">${lado(p.a, 'iz')}${lado(p.b, 'de')}${hoja}</div><div class="dentro">${h1}<div class="nombres">${pie(p.a)}${pie(p.b)}</div>${dentro}</div></section>`;
}
export const insignia = (i, dentro) => `<section class="insignia marco-oscuro"><div class="pano">${tela(i)}${cosido(i, 'vuela')}</div><div class="ancho">${dentro}</div></section>`;

/* ---------- datos para los gráficos ---------- */
export const conRes = i => S.evo[i].map(v => { const g = S.hist[i].find(k => k.p.j === v.j); return { ...v, r: g?.r, tip: `Jornada ${v.j}: ${v.pos}.º con ${v.pts} puntos${g ? `\n${g.casa ? 'En casa' : 'Fuera'} con ${nom(g.rival)}: ${g.gf}-${g.gc}` : ''}` }; });
export const datosGol = i => S.hist[i].map(m => ({ j: m.p.j, rival: m.rival, gf: m.gf, gc: m.gc, tip: dePartido(m) }));
export const pendientesDe = j => jornada(j).filter(p => !N.jugado(p)).length;
