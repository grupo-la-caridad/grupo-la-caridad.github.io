// Interpreta lo que publica futbolasturiano.es: partidos, clasificación, horarios, sanciones y titulares.
// Son funciones sin red ni disco, para poder probarlas con ejemplos (pruebas/lee.test.mjs).

const MES = { ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6, jul: 7, ago: 8, sep: 9, oct: 10, nov: 11, dic: 12 };
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', laquo: '«', raquo: '»', ndash: '–', mdash: '—', middot: '·', lsquo: '‘', rsquo: '’' };
export const letras = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&([a-z]+);/gi, (t, n) => ENT[n.toLowerCase()] ?? t);
export const texto = html => letras(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/[\s\u00a0]+/g, ' ').trim();
// Sin acentos, mayúsculas, comillas ni caracteres invisibles. La «í» puede venir hecha con una i sin punto y un acento aparte
export const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]|\p{Cf}/gu, '').replace(/ı/g, 'i').toLowerCase().replace(/[‘’'"«»“”`´.]/g, '').replace(/\s+/g, ' ').trim();
const entero = v => { const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v; return Number.isInteger(n) && n >= 0 && n < 60 ? n : null; };

/* ---------- nombres ---------- */
// Las actas y los comunicados mezclan apellidos con tilde y sin ella: a los más corrientes se les pone
const TILDE = Object.fromEntries('Álvarez Benítez Díaz Díez Domínguez Fernández García Gómez González Gutiérrez Hernández Ibáñez Jiménez López Márquez Martín Martínez Méndez Menéndez Muñiz Núñez Peláez Pérez Ramírez Rodríguez Sánchez Suárez Vázquez Velázquez Adán Adrián Álex Andrés Ángel Aarón César Cristóbal Germán Héctor Iván Jesús Joaquín José Julián Martín Matías Nicolás Óscar Ramón Raúl Rubén Saúl Sebastián Tomás Víctor Álvaro'.split(' ').map(n => [llano(n), n]));
const PARTE = /^(de|del|la|las|los|da|do|dos|van|von|el|san|y)$/i;
const mayus = p => TILDE[llano(p)] || p.toLowerCase().replace(/(^|[-'’])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
// «LOPEZ RODRIGUEZ, FULANO» → «Fulano López». El primer apellido lleva sus partículas: «DE LA FUENTE GIL» → «de la Fuente»
export function corto(t) {
  const [ap, no = ''] = t.replace(/\s+/g, ' ').trim().split(/\s*,\s*/), a = ap.split(' '); let k = 0; while (k < a.length - 1 && PARTE.test(a[k])) k++;
  return [...no.split(' ').filter(Boolean).map(mayus), ...a.slice(0, k + 1).map(p => PARTE.test(p) ? p.toLowerCase() : mayus(p))].join(' ');
}

/* ---------- partidos de la API ---------- */
// equipos: { tap: { fid, slug, n, c }, … }. Devuelve [{ a, b, f, h, x, y }]
export function partidosApi(lista, equipos) {
  const por = Object.fromEntries(Object.entries(equipos).map(([i, e]) => [e.fid, i])), o = [];
  for (const e of lista) {
    const [a, b] = (e.teams || []).map(t => por[t]), m = /^(\d{4}-\d\d-\d\d)T(\d\d:\d\d)/.exec(e.date || ''); if (!a || !b || a === b || !m) continue;
    const r = e.results || {}, x = entero(r[equipos[a].fid]?.goals), y = entero(r[equipos[b].fid]?.goals);
    const fin = t => { const v = r[t]?.outcome ?? e.outcome?.[t]; return Array.isArray(v) ? v.length > 0 : !!v; }; // sin signo no está jugado, aunque ponga cero a cero
    const j = x !== null && y !== null && fin(equipos[a].fid) && fin(equipos[b].fid);
    o.push({ a, b, f: m[1], h: m[2], x: j ? x : null, y: j ? y : null });
  }
  return o;
}

/* ---------- clasificación oficial ---------- */
export function tablaApi(t, equipos) {
  const d = t?.data; if (!d) return null; const o = {};
  for (const [i, e] of Object.entries(equipos)) { const r = d[e.fid]; if (!r) return null; o[i] = { pj: +r.p, g: +r.w, e: +r.d, p: +r.l, gf: +r.f, gc: +r.a, pts: +r.pts }; }
  return o;
}

/* ---------- horarios de la página de la categoría ---------- */
// Cada partido enlaza a /evento/<local>-<visitante>/. Su fecha y su hora son las últimas que aparecen antes del enlace,
// y como segunda opinión se busca «10 Ene · 12:00 Local vs Visitante» en el texto. Si las dos no coinciden, el partido se deja como estaba.
export function horarios(html, equipos, pares, { inicio = 2026 } = {}) {
  const año = m => m >= 8 ? inicio : inicio + 1, pon = (o, k, f, h) => { (o[k] ||= new Set()).add(`${f} ${h}`); }, A = {}, B = {};
  const FE = /(\d{1,2})\s+(?:de\s+)?(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-záéíóú]*\.?(?:\s+(?:de\s+)?\d{4})?[^\d]{0,12}(\d{1,2}:\d\d)/gi, ISO = /datetime="(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d)/g;
  const fecha = (d, m, h) => { const n = MES[m.toLowerCase().slice(0, 3)]; return [`${año(n)}-${String(n).padStart(2, '0')}-${String(d).padStart(2, '0')}`, h.padStart(5, '0')]; };
  const slug = {}; for (const [a, b] of pares) slug[`${equipos[a].slug}-${equipos[b].slug}`] = `${a}-${b}`;
  let ant = 0;
  for (const m of html.matchAll(/href=["'][^"']*\/evento\/([a-z0-9-]+)\/?["']/gi)) {
    const e = m[1].toLowerCase(), k = slug[e] || slug[e.replace(/-\d+$/, '')], z = html.slice(Math.max(ant, m.index - 4000), m.index); if (!k) { ant = m.index; continue; }
    const iso = [...z.matchAll(ISO)].pop(), fe = iso ? null : [...texto(z).matchAll(FE)].pop();
    if (iso) pon(A, k, iso[1], iso[2]); else if (fe) pon(A, k, ...fecha(fe[1], fe[2], fe[3]));
    if (iso || fe) ant = m.index; // otro enlace del mismo partido no vuelve a leer la fecha del siguiente
  }
  // Los nombres, tal como salen en la página, con comillas o sin ellas
  const T = llano(texto(html)), nombres = {}; for (const [i, e] of Object.entries(equipos)) for (const n of [e.n, ...(e.otros || [])]) nombres[llano(n)] = i;
  const N = Object.keys(nombres).sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  for (const m of T.matchAll(new RegExp(`(\\d{1,2})\\s+(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-z]*\\s*[·|,-]?\\s*(\\d{1,2}:\\d\\d)\\s*(${N})\\s*(?:vs|\\d+\\s*-\\s*\\d+)\\s*(${N})(?![a-z])`, 'g'))) {
    const k = `${nombres[m[4]]}-${nombres[m[5]]}`; pon(B, k, ...fecha(m[1], m[2], m[3]));
  }
  const o = {}, uno = s => s && s.size === 1 ? [...s][0] : null;
  for (const [a, b] of pares) { const k = `${a}-${b}`, x = uno(A[k]), y = uno(B[k]); if ((x && y && x !== y) || !(x || y)) continue; const [f, h] = (x || y).split(' '); o[k] = { f, h }; }
  return o;
}

/* ---------- comunicados de sanciones ---------- */
const CLUB = c => llano(c).replace(/\b(real|cd|cf|ud|c f|c d|u d|club)\b/g, ' ').replace(/\s+/g, ' ').trim();
export function deQuien(club, equipos) { // «Real Tapia C.F. "A"» → tap. Los filiales («B») solo valen para los que juegan aquí con el suyo
  const m = /^(.*?)\s*[«"“]\s*([A-Z])\s*[»"”]?\s*$/.exec(club.trim()), n = CLUB(m ? m[1] : club), f = (m?.[2] || 'A').toLowerCase();
  for (const [i, e] of Object.entries(equipos)) {
    const c = llano(e.c), letra = / ([b-d])$/.exec(c)?.[1] || 'a', base = c.replace(/ [b-d]$/, ''); if (letra !== f) continue;
    if ([base, ...(e.otros || []).map(CLUB)].some(x => n.includes(x))) return i; // `otros`: cómo lo llaman en otros sitios
  }
  return null;
}
const TIPO = t => /ACUMULACI/.test(t) ? 'C' : /DOBLE AMONESTACI/.test(t) ? 'D' : /INFRACCI|REGLAS DE JUEGO/.test(t) ? 'E' : /OTRAS SUSPENSIONES/.test(t) ? 'O' : /AMONESTACI/.test(t) ? 'A' : null;
// Devuelve [[jornada, quién, tipo, partidos, equipo, nombre]]. «Quién» es el nombre sin tildes, para que la cuenta sea la misma aunque un día lo escriban de otra forma.
// El comunicado trae la jornada y su fecha, y a veces se equivoca de número: si en esa fecha se jugó otra, es la otra
export function porFecha(partidos) {
  const dia = {}; for (const p of partidos) { const d = dia[p.j] ||= {}; d[p.f] = (d[p.f] || 0) + 1; }
  const de = Object.entries(dia).map(([j, d]) => [+j, new Date(Object.entries(d).sort((a, b) => b[1] - a[1])[0][0]) / 864e5]);
  return (j, t) => { const f = /\((\d+)-(\d+)-(\d+)\)/.exec(t); if (!f) return j; const v = Date.UTC(f[3] % 100 + 2000, f[2] - 1, f[1]) / 864e5, lejos = x => Math.abs(x - v), suya = de.find(x => x[0] === j); if (suya && lejos(suya[1]) <= 3) return j; return de.find(x => lejos(x[1]) <= 1)?.[0] ?? j; };
}
export function sanciones(html, equipos, suya = /TERCERA\s+ASTUR\s*FUTBOL.*GRUPO\s*3/, corrige = j => j) {
  const o = [], h = html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|h\d|li|div|blockquote)>/gi, '\n').replace(/<(h\d)[^>]*>/gi, '\n@@ '), lineas = letras(h.replace(/<[^>]+>/g, '')).replace(/\u00a0/g, ' ').split('\n').map(l => l.trim()).filter(Boolean);
  let j = 0, tipo = null, jug = true;
  for (const l of lineas) {
    const t = l.replace(/^@@ /, ''), M = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(), g = /JORNADA\s*:?\s*(\d+)/.exec(M);
    if (g && /TEMPORADA|GRUPO|ASTURFUTBOL/.test(M)) { j = suya.test(M) && !/FEMENIN/.test(M) ? corrige(+g[1], t) : 0; tipo = null; jug = true; continue; }
    if (!j) continue;
    if (/^(I|II|III|IV)\s*[-.]?\s*(JUGADORES|CLUBES|ENTRENADORES|DELEGADOS|OTROS)/.test(M)) { jug = /JUGADORES/.test(M); tipo = null; continue; }
    if (/^\d+\s*[.-]/.test(M) && !/\([^)]*«/.test(t)) { tipo = TIPO(M); continue; }
    if (!jug || !tipo) continue;
    // El último paréntesis antes de la sanción es el club: «APELLIDOS, NOMBRE «APODO» (Club "A") 1 partido…»
    const m = /^(.+?)\s*\(([^()]*)\)\s*(.*)$/.exec(t); if (!m) continue; const eq = deQuien(m[2], equipos); if (!eq) continue;
    const quien = llano(m[1].replace(/[«"“].*$/, '')).replace(/[^a-z ,]/g, ''), k = tipo === 'A' ? 0 : +(/(\d+)\s*partido/i.exec(m[3])?.[1] || (tipo === 'O' ? 0 : 1));
    o.push([j, quien, tipo, k, eq, m[1].replace(/[«"“].*$/, '').trim()]);
  }
  return o;
}
// Junta los comunicados: si uno repite lo de otro, cuenta una vez
function porJugador(filas, partidos, { fichas }) {
  const vistas = new Set(), T = [], J = {}; let hasta = 0;
  for (const [j, q, t, k, e] of filas) { const id = `${e}|${q}`, c = `${j}|${id}|${t}`; if (vistas.has(c)) continue; vistas.add(c); J[id] = { e }; T.push([j, id, t, k]); hasta = Math.max(hasta, j); }
  return { hasta, F: Object.values(fichas(T, partidos, J)) };
}
// Las de cada equipo, sin nombres: es lo que se guarda en el repositorio
export function cuentaTarjetas(filas, partidos, ids, N) {
  const { hasta, F } = porJugador(filas, partidos, N), eq = {};
  for (const i of ids) {
    const l = F.filter(f => f.eq === i), por = {};
    for (const f of l) for (const c of f.lista) { const n = { A: 0, C: 0, D: 1, E: 2 }[c.t]; if (n !== undefined) (por[c.j] ||= [0, 0, 0])[n]++; }
    eq[i] = { por, bajas: l.filter(f => f.pend > 0).length, aper: l.filter(f => f.aper && !f.pend).length };
  }
  return { hasta, equipos: eq };
}
// Las de cada jugador, que solo van en la web publicada: { equipo: [[nombre, amarillas, expulsiones, partidos de sanción que le quedan, 1 si está a una amarilla]] }
export function castigos(filas, partidos, ids, N) {
  const nombre = {}, tildes = s => s.normalize('NFD').length; for (const [, q, , , e, n] of filas) { const k = `${e}|${q}`; if (!nombre[k] || tildes(n) > tildes(nombre[k])) nombre[k] = n; }
  const { F } = porJugador(filas, partidos, N), v = f => [corto(nombre[f.id]), f.am, f.dob + f.roj, f.pend, f.aper && !f.pend ? 1 : 0];
  return Object.fromEntries(ids.map(i => [i, F.filter(f => f.eq === i).map(v).sort((a, b) => b[1] + b[2] - a[1] - a[2] || a[0].localeCompare(b[0], 'es'))]));
}

/* ---------- titulares ---------- */
const NOMBRE = { tap: /\bTapia\b/, sal: /\bSalas\b/, ver: /\bVersalles\b/, pil: /\bPillarno\b/, lla: /\bLlaranes\b/, pod: /\bPodes\b/, cam: /\bLos Campos\b/, car: /\bLa Caridad\b/, his: /\bHispano\b/, boa: /\bBoal\b/, cas: /\bCastros\b/, mar: /\bMarino\b(?! de Luanco)/, rai: /\bRa[ií]ces\b/, bel: /\bBelmonte\b/, esp: /\bLa Espina\b/, bar: /\bBarcia\b/ };
// En las demás categorías, el nombre corto sin la letra del filial, o como los llaman allí
const APODO = { cov: 'Cova|Covadonga', gij: 'Indus|Gijón Industrial', avs: 'Stadium', eur: 'Europa', uni: 'Uni|Universidad', pto: 'Puerto de Vega|Puerto Vega' }, pelado = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const nombres = equipos => equipos ? Object.fromEntries(Object.entries(equipos).map(([i, e]) => { const r = new RegExp(`(?<![A-Za-z])(${pelado(APODO[i] || e.c.replace(/ B$/, '')).replace(/[’']/g, '.')})(?![A-Za-z])`); return [i, { test: t => r.test(pelado(t)) }]; })) : NOMBRE;
export function titulares(lista, antes = [], equipos = null, tope = 20) {
  const o = new Map(antes.map(n => [n.u, n])), NOM = nombres(equipos);
  for (const p of lista) {
    const t = texto(p.title?.rendered ?? p.title ?? ''), f = (p.date || '').slice(0, 10); if (!t || !/^\d{4}-\d\d-\d\d$/.test(f) || !/^https:\/\/www\.futbolasturiano\.es\//.test(p.link || '') || /^Sanciones\b/i.test(t)) continue;
    const e = Object.keys(NOM).filter(i => NOM[i].test(t)); if (!e.length && !/^(Horarios|Partidos|Calendario|Aplazad|Suspendid)/i.test(t) && !(equipos && /\b(Tercera RFEF|Primera AF|Segunda AF)\b/.test(t))) continue;
    o.set(p.link, { f, t, u: p.link, e });
  }
  return [...o.values()].sort((a, b) => a.f < b.f ? 1 : a.f > b.f ? -1 : 0).slice(0, tope);
}

/* ---------- juntar y comprobar ---------- */
// partidos: filas [j, f, h, a, b, …]. Devuelve las nuevas y la lista de cambios; lanza un error si lo que llega no tiene sentido.
export function junta(filas, api, horas) {
  const P = Object.fromEntries(api.map(p => [`${p.a}-${p.b}`, p])), cambios = []; let perdidos = 0;
  const nuevas = filas.map(([j, f, h, a, x, y, b]) => {
    const p = P[`${a}-${b}`], t = horas[`${a}-${b}`]; let F = f, H = h, X = x, Y = y;
    if (p) { F = p.f; H = p.h; if (p.x !== null) { X = p.x; Y = p.y; } else if (x !== null) { perdidos++; X = Y = null; } }
    if (t && X === null) { F = t.f; H = t.h; } // la página de la categoría manda en los que faltan por jugar
    if (X !== x || Y !== y) cambios.push(X === null ? `J${j} ${a}-${b}: sin resultado` : `J${j} ${a}-${b}: ${X}-${Y}`); else if (F !== f || H !== h) cambios.push(`J${j} ${a}-${b}: ${F} ${H}`);
    return [j, F, H, a, X, Y, b];
  });
  if (perdidos > 3) throw new Error(`Desaparecen ${perdidos} resultados de golpe: no se toca nada.`);
  for (const [j, f] of nuevas) if (f < '2026-09-01' || f > '2027-07-31') throw new Error(`Fecha rara en la jornada ${j}: ${f}`);
  return { filas: nuevas, cambios };
}
export function compara(tabla, oficial) { // equipos en los que la tabla calculada aquí no coincide con la publicada
  if (!oficial) return null;
  return tabla.filter(r => { const o = oficial[r.id]; return ['pj', 'g', 'e', 'p', 'gf', 'gc', 'pts'].some(k => o[k] !== r[k]); }).map(r => r.id);
}
