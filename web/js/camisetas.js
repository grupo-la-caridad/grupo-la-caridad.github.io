// Camisetas de los equipos: dibujo genérico, sin marcas ni patrocinadores, con los colores de cada club.
// En el Grupo 3, el tipo de dibujo y los colores salen de Football Kit Archive y Wikipedia; el tono exacto es aproximado.
// De Salas y Belmonte solo se saben los colores que les pone La Mina del Fútbol.
// Donde no hay dato la camiseta queda en gris.

import { archivo, esOficial } from './escudos.js';

export const FUENTE_KIT = 'https://www.footballkitarchive.com/';
const GRIS = ['#93a1ab', '#93a1ab', '#6c7b86'];

// t: dibujo · c: [principal, segundo, cuello y puños] · te: temporada del dato · u: página del dato · w: dato de Wikipedia · m: página en La Mina del Fútbol · f: colores de la federación · e: los del escudo
export const KITS = {
  car: { t: 'lisa', c: ['#d8232b', '#b3151c', '#b3151c'], te: '2023-24', u: 'la-caridad-cf-2023-24-home-kit/270036' },
  tap: { t: 'rayitas', c: ['#1f5fc0', '#ffffff', '#ffffff'], te: '2024-25', u: 'real-tapia-cf-2024-25-home-kit/310814' },
  sal: { t: 'lisa', c: ['#c4282f', '#ffffff', '#ffffff'], m: 'salas-cd' },
  ver: { t: 'lisa', c: ['#d02a2f', '#1b1a1d', '#1b1a1d'], te: '2024-25', u: 'versalles-cf-2024-25-home-kit-367865/' },
  pil: { t: 'rayas', c: ['#1f8a4c', '#ffffff', '#1f8a4c'], te: '2023-24', u: 'cd-pillarno-2023-24-home-kit-269939/' },
  lla: { t: 'grafica', c: ['#8c2342', '#ffffff', '#ffffff'], te: '2024-25', u: 'llaranes-cf-b-2024-25-home-kit-367869/' },
  pod: { t: 'grafica', c: ['#ffffff', '#2b9a5b', '#2b9a5b'], te: '2024-25', u: 'podes-cf-2024-25-home-kit/309310' },
  cam: { t: 'mitades', c: ['#23935a', '#ffffff', '#1a6f43'], te: '2024-25', u: 'cd-los-campos-2024-25-home-kit-367871/' },
  his: { t: 'lisa', c: ['#1c7a45', '#17181a', '#cda345'], te: '2025-26', u: 'club-hispano-b-2025-26-home-kit-401259/' },
  boa: { t: 'lisa', c: ['#ffffff', '#1f2e5c', '#d23238'], te: '2023-24', u: 'boal-cf-2023-24-home-kit-309303/' },
  cas: { t: 'lisa', c: ['#f4c21f', '#1c4fa0', '#1c4fa0'], w: 1 },
  mar: { t: 'rayitas', c: ['#ffffff', '#d23238', '#d23238'], te: '2023-24', u: 'cd-marino-de-cudillero-2023-24-home-kit-269940/' },
  rai: { t: 'franja', c: ['#ffffff', '#2463b5', '#d23238'], te: '2023-24', u: 'cd-raices-2023-24-home-kit-278474/' },
  bel: { t: 'lisa', c: ['#1f7a57', '#ffffff', '#ffffff'], m: 'ud-belmonte' },
  esp: { t: 'lisa', c: ['#1d1d20', '#f5c52b', '#f5c52b'], te: '2024-25', u: 'ud-la-espina-2024-25-home-kit-367864/' },
  bar: { t: 'lisa', c: ['#1fae4b', '#10231a', '#10231a'], w: 1 },
  // Las otras categorías, con los colores de la ficha de cada club en la federación; si allí no están, los de su escudo
  and: { t: 'rayas', c: ['#d0262e', '#1f55b0', '#1f55b0'], f: 1 }, ast: { t: 'lisa', c: ['#d0262e', '#1f55b0', '#1f55b0'], f: 1 },
  avs: { t: 'rayas', c: ['#1f55b0', '#ffffff', '#1f55b0'], f: 1 }, pra: { t: 'lisa', c: ['#d0262e', '#ffffff', '#ffffff'], f: 1 },
  cau: { t: 'lisa', c: ['#ffffff', '#1d1d20', '#1d1d20'], f: 1 }, sie: { t: 'rayas', c: ['#d0262e', '#ffffff', '#d0262e'], f: 1 },
  col: { t: 'lisa', c: ['#8c2342', '#ffffff', '#ffffff'], f: 1 }, cov: { t: 'lisa', c: ['#1f55b0', '#ffffff', '#ffffff'], f: 1 },
  lea: { t: 'lisa', c: ['#1d1d20', '#ffffff', '#ffffff'], f: 1 }, con: { t: 'lisa', c: ['#d0262e', '#1f55b0', '#1f55b0'], f: 1 },
  smt: { t: 'lisa', c: ['#1f55b0', '#ffffff', '#ffffff'], f: 1 }, gij: { t: 'rayas', c: ['#8c2342', '#ffffff', '#8c2342'], f: 1 },
  cea: { t: 'lisa', c: ['#d0262e', '#1f55b0', '#1f55b0'], f: 1 }, lan: { t: 'rayas', c: ['#1f55b0', '#d0262e', '#1f55b0'], f: 1 },
  lln: { t: 'lisa', c: ['#1c8a4a', '#ffffff', '#ffffff'], f: 1 }, mos: { t: 'rayas', c: ['#1f55b0', '#ffffff', '#1f55b0'], f: 1 },
  ent: { t: 'rayas', c: ['#d0262e', '#ffffff', '#d0262e'], f: 1 }, spo: { t: 'rayas', c: ['#d0262e', '#ffffff', '#d0262e'], f: 1 },
  tin: { t: 'lisa', c: ['#ffffff', '#d0262e', '#d0262e'], f: 1 }, tui: { t: 'lisa', c: ['#1f55b0', '#ffffff', '#ffffff'], f: 1 },
  eur: { t: 'lisa', c: ['#ffffff', '#1f55b0', '#1f55b0'], f: 1 }, fre: { t: 'lisa', c: ['#1c8a4a', '#1d1d20', '#1d1d20'], f: 1 },
  pum: { t: 'lisa', c: ['#d0262e', '#ffffff', '#ffffff'], f: 1 }, avb: { t: 'rayas', c: ['#1f55b0', '#ffffff', '#1f55b0'], e: 1 },
  len: { t: 'lisa', c: ['#1c8a4a', '#1d1d20', '#1d1d20'], f: 1 }, roc: { t: 'lisa', c: ['#ffffff', '#1b2a52', '#1b2a52'], f: 1 },
  val: { t: 'lisa', c: ['#1f55b0', '#ffffff', '#ffffff'], f: 1 }, can: { t: 'lisa', c: ['#d0262e', '#1f55b0', '#1f55b0'], f: 1 },
  nal: { t: 'lisa', c: ['#1c8a4a', '#1d1d20', '#1d1d20'], f: 1 }, nav: { t: 'rayas', c: ['#1b2a52', '#8c2342', '#8c2342'], f: 1 },
  spc: { t: 'rayas', c: ['#d0262e', '#ffffff', '#d0262e'], f: 1 }, tit: { t: 'lisa', c: ['#d0262e', '#1f55b0', '#1f55b0'], f: 1 },
  scl: { t: 'lisa', c: ['#f4c21f', '#1f55b0', '#1f55b0'], f: 1 }, uni: { t: 'lisa', c: ['#1c8a4a', '#1d1d20', '#1d1d20'], f: 1 },
  hia: { t: 'lisa', c: ['#1c8a4a', '#1d1d20', '#1d1d20'], f: 1 }, pto: { t: 'lisa', c: ['#1c8a4a', '#ffffff', '#ffffff'], f: 1 },
  rib: { t: 'lisa', c: ['#d0262e', '#1f55b0', '#1f55b0'], f: 1 }, vds: { t: 'lisa', c: ['#1f55b0', '#ffffff', '#ffffff'], f: 1 },
  gru: { t: 'lisa', c: ['#1c8a4a', '#ffffff', '#ffffff'], f: 1 }, mob: { t: 'rayas', c: ['#1f55b0', '#ffffff', '#1f55b0'], f: 1 },
  nvi: { t: 'lisa', c: ['#d0262e', '#1f55b0', '#1f55b0'], f: 1 }, juv: { t: 'lisa', c: ['#1f55b0', '#ffffff', '#ffffff'], f: 1 },
  bca: { t: 'lisa', c: ['#1c8a4a', '#1d1d20', '#1d1d20'], f: 1 }, mtm: { t: 'lisa', c: ['#ffffff', '#1d1d20', '#1d1d20'], f: 1 },
  mur: { t: 'lisa', c: ['#f4c21f', '#1f55b0', '#1f55b0'], f: 1 }, prb: { t: 'lisa', c: ['#d0262e', '#1f55b0', '#1f55b0'], f: 1 },
  nar: { t: 'lisa', c: ['#d0262e', '#1f55b0', '#1f55b0'], f: 1 }, crr: { t: 'lisa', c: ['#1f55b0', '#ffffff', '#ffffff'], f: 1 },
  efr: { t: 'lisa', c: ['#1f55b0', '#ffffff', '#ffffff'], f: 1 }, goz: { t: 'lisa', c: ['#1f55b0', '#ffffff', '#ffffff'], f: 1 },
  sid: { t: 'lisa', c: ['#8c2342', '#ffffff', '#ffffff'], f: 1 }, uco: { t: 'lisa', c: ['#1d1d20', '#f4c21f', '#f4c21f'], f: 1 },
  lua: { t: 'lisa', c: ['#d0262e', '#1d1d20', '#1d1d20'], f: 1 }, veg: { t: 'lisa', c: ['#f4c21f', '#1d1d20', '#1d1d20'], f: 1 },
  tre: { t: 'lisa', c: ['#1f6fb8', '#ffffff', '#ffffff'], e: 1 }, cor: { t: 'lisa', c: ['#ffffff', '#1f5fa8', '#1f5fa8'], e: 1 }
};
export const kit = i => KITS[i] || { t: 'lisa', c: GRIS }, sinColor = i => kit(i).c === GRIS;

/* ---------- color ---------- */
const rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
const luz = h => {
  const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contraste = (a, b) => { const x = luz(a), y = luz(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export const mezcla = (a, b, t) => '#' + rgb(a).map((v, k) => Math.round(v + (rgb(b)[k] - v) * t).toString(16).padStart(2, '0')).join('');
// El color de un equipo para barras y textos, ajustado para que se lea sobre el papel claro u oscuro
export function color(i, oscuro) {
  if (i === 'car') return oscuro ? '#f0616a' : '#c81e27';
  const { c } = kit(i), papel = oscuro ? '#18222b' : '#ffffff';
  let k = sinColor(i) ? '#5a6a76' : luz(c[0]) > 0.75 ? c[1] : c[0];
  for (let n = 0; n < 24 && contraste(k, papel) < 4.6; n++) k = mezcla(k, oscuro ? '#ffffff' : '#0d151b', 0.08);
  return k;
}

// ¿Se confunden dos colores puestos uno al lado del otro? Distancia en Oklab
const lab = h => {
  const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0514 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b), s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s, 0.0259 * l + 0.7828 * m - 0.8087 * s];
};
export const parecidos = (a, b) => Math.hypot(...lab(a).map((v, k) => v - lab(b)[k])) < 0.095;

/* ---------- dibujo ---------- */
const CORTE = 'M35 7.5C30 10 24 11.8 19 14.3C15.5 16 13.6 18.6 12 22L2.7 41.4C1.8 43.4 2.4 45.3 4.3 46.2L16.2 51.8C18.1 52.7 19.9 52 20.9 50.2L25.5 42V89C25.5 92 27.3 93.8 30.3 94.2C43 95.9 57 95.9 69.7 94.2C72.7 93.8 74.5 92 74.5 89V42L79.1 50.2C80.1 52 81.9 52.7 83.8 51.8L95.7 46.2C97.6 45.3 98.2 43.4 97.3 41.4L88 22C86.4 18.6 84.5 16 81 14.3C76 11.8 70 10 65 7.5C60 19 40 19 35 7.5Z';
const r = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const espejo = s => `${s}<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`;
const PUNO = '<path d="M1 45.5 18.8 54 23.6 45.4 5.4 36.6Z"/>';
const TRAMA = {
  lisa: () => '',
  rayas: () => [-4.1, 12.4, 28.9, 45.4, 61.9, 78.4, 94.9].map(x => r(x, 0, 9.2, 100)).join(''),
  rayitas: () => Array.from({ length: 15 }, (_, k) => r(2.2 + k * 6.8, 0, 1.5, 100)).join(''),
  mitades: () => r(50, 0, 50, 100),
  franja: () => r(39.5, 0, 21, 100),
  grafica: () => [[96, 15], [79, 10.5], [65, 7], [54, 4.5], [45.5, 2.6]].map(([y, h]) => `<path d="M-10 ${y + 10.5}V${y - h + 10.5}L110 ${y - h - 31.5}V${y - 31.5}Z"/>`).join('')
};

// La camiseta en un cuadro de 100 × 100, con el escudo del club en el pecho. En las muy pequeñas va en el centro y más grande, para que se distinga
const pecho = (i, t) => { const [x, y, n] = t < 60 ? [36, 23, 28] : [54, 23.5, 16]; return esOficial(i) ? `<image href="${archivo(i, n * t / 100)}" x="${x}" y="${y}" width="${n}" height="${n}"/>` : `<use href="#e-${i}" x="${x}" y="${y}" width="${n}" height="${n}"/>`; };
export function camiseta(i, t = 120, cl = '') {
  const { t: tipo, c } = kit(i), [a, b, d] = c, id = `cam-${i}-${Math.round(t)}`;
  const vivo = tipo === 'lisa' ? `<g fill="${b}">${espejo('<path d="M5.4 36.6 23.6 45.4 24.9 42.6 6.7 33.8Z"/>')}</g>` : '';
  return `<svg class="camiseta ${cl}" width="${t}" height="${t}" viewBox="0 0 100 100" aria-hidden="true"><clipPath id="${id}"><path d="${CORTE}"/></clipPath>
<g clip-path="url(#${id})"><rect width="100" height="100" fill="${a}"/><g fill="${b}">${TRAMA[tipo]()}</g>${vivo}<g fill="${d}">${espejo(PUNO)}</g>
<path d="M58 97C64 82 66.5 62 63.5 42 62 32 66 22 73 9L100 14V100Z" fill="#04121c" opacity=".12"/><path d="M25.5 42C30 46 32.5 55 32 66 31.7 75 30 84 31 95H25Z" fill="#fff" opacity=".13"/>
<path d="M24.5 13C22.5 24 24 34 25.5 42M75.5 13C77.5 24 76 34 74.5 42" fill="none" stroke="#04121c" stroke-opacity=".2"/><path d="M27 45C33 50 37 57 38.5 67M73 45C68 49 64.5 54 63 60M46 95C47 84 46 76 43.5 69" fill="none" stroke="#04121c" stroke-opacity=".1" stroke-width="1.6" stroke-linecap="round"/></g>
<path d="M38.2 6.2C43 8.8 57 8.8 61.8 6.2 58 14.8 42 14.8 38.2 6.2Z" fill="${mezcla(a, '#04121c', 0.42)}"/><path d="M35 7.5C40 19 60 19 65 7.5L61.8 6.2C58 14.8 42 14.8 38.2 6.2Z" fill="${d}"/>
${pecho(i, t)}<path d="${CORTE}" fill="none" stroke="#04121c" stroke-opacity=".22" stroke-width=".8"/></svg>`;
}
// Un paño con la tela de la camiseta, para las cabeceras
export function tela(i, cl = '') {
  const { t, c } = kit(i), id = `luz-${i}`;
  return `<svg class="tela ${cl}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".32" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#04121c" stop-opacity=".12"/><stop offset=".68" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#04121c" stop-opacity=".22"/></linearGradient><pattern id="${id}-p" width="1.1" height="1.1" patternUnits="userSpaceOnUse"><circle cx=".3" cy=".3" r=".16" fill="#04121c" opacity=".16"/><circle cx=".85" cy=".85" r=".16" fill="#04121c" opacity=".16"/></pattern></defs><rect width="100" height="100" fill="${c[0]}"/><g fill="${c[1]}">${TRAMA[t]()}</g><rect width="100" height="100" fill="url(#${id}-p)"/><rect width="100" height="100" fill="url(#${id})"/></svg>`;
}
