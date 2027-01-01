// Escudos de los equipos. Se enseña el de cada club si está en escudos/; mientras falte, este dibujo propio hecho con sus colores.
// Si un club cede el suyo, basta con guardarlo en web/escudos/<equipo>.svg o .png y la web lo usa en su lugar (ver README).

// Perfiles, en un lienzo de 120 × 140
const FORMA = {
  heater: 'M12 9H108Q111 9 111 12V68C111 101 90 121 60 135C30 121 9 101 9 68V12Q9 9 12 9Z',
  suizo: 'M9 19C27 23 45 19 60 7C75 19 93 23 111 19V74C111 104 89 122 60 135C31 122 9 104 9 74Z',
  espanol: 'M13 9H107Q111 9 111 13V82C111 113 88 133 60 133C32 133 9 113 9 82V13Q9 9 13 9Z',
  frances: 'M13 9H107Q111 9 111 13V106C111 119 102 123 90 123H76C67 123 62 127 60 134C58 127 53 123 44 123H30C18 123 9 119 9 106V13Q9 9 13 9Z',
  redondo: 'M60 13A57 57 0 1 1 60 127A57 57 0 1 1 60 13Z',
  pico: 'M60 6L108 21Q111 22 111 25V76C111 104 87 122 60 135C33 122 9 104 9 76V25Q9 22 12 21Z',
  hexa: 'M60 5L108 30Q111 32 111 35V101Q111 105 108 107L60 135L12 107Q9 105 9 101V35Q9 32 12 30Z',
  ovalo: 'M60 6C90 6 108 36 108 70C108 104 90 134 60 134C30 134 12 104 12 70C12 36 30 6 60 6Z',
  banderin: 'M13 9H107Q111 9 111 13V86Q111 89 109 91L60 135L11 91Q9 89 9 86V13Q9 9 13 9Z'
};
// Letras de Archivo, ya convertidas en trazos: [margen, ancho, dibujo] a 100 de alto
const L = {
  "LC": [10.8, 216.9, 'M10.8 100V-0.3H45.7V73H106.9V100ZM171.5 101.7Q151 101.7 137.5 95.9Q124 90 117.2 78.4Q110.5 66.9 110.5 49.9Q110.5 24.7 126 11.3Q141.6 -2 171.7 -2Q188.3 -2 200.9 3.3Q213.5 8.6 220.6 18.2Q227.7 27.9 227.7 41H193.9Q193.9 35.6 191.1 31.4Q188.3 27.3 183.3 25Q178.2 22.6 171.2 22.6Q162.6 22.6 157.1 25.9Q151.5 29.1 149 34.7Q146.4 40.2 146.4 47.2V52.4Q146.4 59.2 149 64.8Q151.6 70.4 156.9 73.7Q162.3 77.1 170.6 77.1Q178.4 77.1 183.8 74.9Q189.2 72.7 192.1 68.7Q194.9 64.7 194.9 59.3H227.7Q227.7 72 221 81.6Q214.3 91.1 201.7 96.4Q189.2 101.7 171.5 101.7Z'],
  "T": [3.4, 114.6, 'M43.2 100V26.7H3.4V-0.3H118V26.7H78.2V100Z'],
  "S": [6.3, 110.5, 'M64.8 101.7Q52.5 101.7 41.9 100.2Q31.3 98.7 23.3 95Q15.4 91.3 10.8 84.6Q6.3 78 6.3 67.9Q6.3 67.6 6.3 67.1Q6.3 66.6 6.4 66H40.2Q40.1 66.6 40.1 67.1Q40.1 67.6 40.1 68.1Q40.1 72.4 42.8 74.8Q45.4 77.1 50.3 77.9Q55.1 78.7 61.3 78.7Q63.8 78.7 66.5 78.6Q69.2 78.6 71.8 78.2Q74.3 77.8 76.4 77.1Q78.4 76.4 79.7 75.1Q80.9 73.9 80.9 72Q80.9 69.3 77.9 67.8Q74.8 66.3 69.6 65.4Q64.3 64.5 57.9 63.7Q51.4 62.9 44.5 61.7Q37.6 60.5 31.1 58.3Q24.6 56.2 19.4 52.6Q14.2 49 11.1 43.5Q8.1 37.9 8.1 30Q8.1 21.3 12.4 15.2Q16.7 9 24.2 5.2Q31.6 1.5 41.2 -0.3Q50.8 -2 61.3 -2Q72 -2 81.4 -0.3Q90.9 1.4 98.1 5.1Q105.3 8.8 109.4 14.6Q113.6 20.5 113.6 28.9V30.6H80.1V30Q80.1 27.2 78.3 24.9Q76.6 22.6 72.8 21.2Q68.9 19.8 62.7 19.8Q56.4 19.8 52.2 20.7Q48 21.6 46 23.1Q44 24.6 44 26.4Q44 29 47 30.6Q50.1 32.1 55.3 33Q60.5 33.9 67 34.7Q73.4 35.6 80.4 36.7Q87.3 37.8 93.8 39.8Q100.2 41.8 105.5 45.2Q110.7 48.7 113.7 53.9Q116.8 59.1 116.8 66.8Q116.8 79.2 110 86.9Q103.2 94.6 91.4 98.2Q79.6 101.7 64.8 101.7Z'],
  "V": [1.5, 127.1, 'M46.7 100 1.5 -0.3H39.9L57 43Q57.9 45.1 59.4 49.1Q60.8 53.1 62.4 57.6Q64 62 65.2 65.7H66.3Q67.4 62.4 68.8 58.2Q70.3 53.9 71.8 49.9Q73.3 45.8 74.4 43L91.8 -0.3H128.6L83.6 100Z'],
  "P": [10.8, 107.7, 'M10.8 100V-0.3H85.4Q95.2 -0.3 102.7 4.1Q110.1 8.5 114.3 16.4Q118.5 24.2 118.5 34.5Q118.5 45 114.3 52.9Q110 60.9 102.5 65.2Q95 69.5 85.4 69.5H45.7V100ZM45.7 45H75.1Q80.6 45 83.2 42.4Q85.9 39.7 85.9 34.7Q85.9 31.2 84.7 28.9Q83.5 26.6 81.1 25.5Q78.7 24.3 75.1 24.3H45.7Z'],
  "LL": [10.8, 200.1, 'M10.8 100V-0.3H45.7V73H106.9V100ZM114.7 100V-0.3H149.7V73H210.9V100Z'],
  "C": [6.6, 117.2, 'M67.5 101.7Q47.1 101.7 33.6 95.9Q20 90 13.3 78.4Q6.6 66.9 6.6 49.9Q6.6 24.7 22.1 11.3Q37.7 -2 67.7 -2Q84.4 -2 97 3.3Q109.6 8.6 116.7 18.2Q123.7 27.9 123.7 41H89.9Q89.9 35.6 87.2 31.4Q84.4 27.3 79.3 25Q74.3 22.6 67.3 22.6Q58.6 22.6 53.1 25.9Q47.6 29.1 45 34.7Q42.4 40.2 42.4 47.2V52.4Q42.4 59.2 45 64.8Q47.6 70.4 53 73.7Q58.3 77.1 66.7 77.1Q74.4 77.1 79.9 74.9Q85.3 72.7 88.1 68.7Q91 64.7 91 59.3H123.7Q123.7 72 117.1 81.6Q110.4 91.1 97.8 96.4Q85.2 101.7 67.5 101.7Z'],
  "H": [10.8, 118.3, 'M10.8 100V-0.3H45.7V35.6H94.2V-0.3H129.1V100H94.2V62.6H45.7V100Z'],
  "B": [10.8, 112.6, 'M10.8 100V-0.3H91.8Q99.9 -0.3 106.5 2.8Q113.2 6 117.1 11.5Q121.1 17.1 121.1 24.3Q121.1 31.6 118.7 36.3Q116.2 41 112.2 43.7Q108.1 46.4 103.3 47.7V48.3Q108.9 49.4 113.4 52.3Q118 55.1 120.7 60.2Q123.4 65.3 123.4 73.3Q123.4 81.3 119.3 87.3Q115.2 93.3 108.3 96.6Q101.3 100 92.7 100ZM45.7 76.7H79.2Q83.1 76.7 85.4 74.3Q87.7 72 87.7 67.3Q87.7 65.2 86.7 63.3Q85.6 61.5 83.6 60.5Q81.7 59.5 79.2 59.5H45.7ZM45.7 38.8H76.9Q79.6 38.8 81.4 37.7Q83.3 36.6 84.3 34.5Q85.4 32.5 85.4 29.4Q85.4 26.2 82.9 24Q80.4 21.7 76.9 21.7H45.7Z'],
  "M": [10.8, 141.7, 'M10.8 100V-0.3H64.1L75.6 36Q76.6 38.8 77.7 42.9Q78.9 47 80 51.3Q81.1 55.6 81.9 58.9H83Q83.7 56.1 84.8 52.1Q85.9 48.1 87.1 43.8Q88.4 39.5 89.4 36L100.9 -0.3H152.5V100H118V58.4Q118 54.1 118.1 49.3Q118.1 44.4 118.3 39.8Q118.4 35.2 118.4 32H117.2Q116.4 35.2 115.1 39.5Q113.9 43.8 112.7 48Q111.4 52.1 110.3 55.2L95.4 100H65.7L50.7 55.2Q49.3 51 47.9 46.6Q46.6 42.2 45.5 38.3Q44.5 34.4 43.8 32H42.6Q42.8 34.7 42.9 39Q43 43.4 43 48.4Q43.1 53.4 43.1 58.4V100Z'],
  "R": [10.8, 116.5, 'M10.8 100V-0.3H90.9Q102.2 -0.3 109.7 4.3Q117.2 9 121 16.5Q124.8 24 124.8 32.6Q124.8 42.6 120.3 50.3Q115.8 58 107.5 62.6L127.2 100H87.8L72.6 68H45.7V100ZM45.7 43.8H79.6Q83.6 43.8 86.3 41.1Q89 38.5 89 33.8Q89 30.8 87.7 28.6Q86.5 26.4 84.4 25.2Q82.3 24.1 79.6 24.1H45.7Z'],
  "E": [10.9, 102.6, 'M10.9 100V-0.3H112.3V24.4H46V37.6H103.1V61.1H46V75.3H113.5V100Z'],
  "LC_e": [7.9, 149.8, 'M7.9 100V-0.3H36.9V75.9H75.4V100ZM119.2 101.7Q104.8 101.7 95.5 96.1Q86.1 90.4 81.5 78.9Q76.9 67.3 76.9 49.8Q76.9 23.5 87.7 10.7Q98.4 -2.1 119.5 -2.1Q131.5 -2.1 140 2.3Q148.6 6.8 153.2 16.3Q157.7 25.9 157.7 41H129.9Q129.9 34.7 128.9 30.3Q127.8 25.9 125.3 23.6Q122.9 21.3 118.6 21.3Q113.9 21.3 111.2 23.7Q108.5 26.2 107.5 30.7Q106.4 35.3 106.4 41.8V57.9Q106.4 64.5 107.6 69.1Q108.7 73.6 111.3 76Q114 78.4 118.6 78.4Q123.1 78.4 125.7 76.2Q128.3 74 129.5 69.7Q130.7 65.4 130.7 59.3H157.7Q157.7 74 153.3 83.4Q148.8 92.7 140.2 97.2Q131.6 101.7 119.2 101.7Z']
};
const letra = (k, x, y, h, color, extra = '') => { const [m, w, d] = L[k], e = h / 100; return `<path transform="translate(${(x - (m + w / 2) * e).toFixed(2)} ${(y - h / 2).toFixed(2)}) scale(${e.toFixed(4)})" d="${d}" fill="${color}" ${extra}/>`; };
const caja = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`, poli = (p, c) => `<polygon points="${p}" fill="${c}"/>`;
const barras = (l, w, c) => l.map(x => caja(x, 0, w, 140, c)).join('');
const disco = (y, r, c, b, g = 4) => `<circle cx="60" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="${g}"/>`;
const ola = (y, c) => `<path d="M0 ${y}q10-8 20 0t20 0 20 0 20 0 20 0 20 0" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/>`;
const dos = (i, corte, a, b) => `<g clip-path="url(#k1-${i})">${a}</g><g clip-path="url(#k2-${i})">${b}</g>`, cortes = (i, p1, p2) => `<clipPath id="k1-${i}"><polygon points="${p1}"/></clipPath><clipPath id="k2-${i}"><polygon points="${p2}"/></clipPath>`;

// f: perfil, b: borde, l: línea interior, d: dibujo; antes: recortes propios
export const ESCUDO = {
  car: { f: 'heater', b: '#8f1219', d: () => caja(0, 0, 120, 140, '#d4222a') + letra('LC_e', 60, 56, 50, '#fff') + ola(97, '#fff') + ola(109, '#fff') },
  tap: { f: 'suizo', b: '#12376f', d: () => caja(0, 0, 120, 140, '#1f5fc0') + barras([17, 33, 49, 65, 81, 97], 6, '#fff') + disco(68, 30, '#1f5fc0', '#fff') + letra('T', 60, 68, 34, '#fff') },
  sal: { f: 'espanol', b: '#26313a', d: () => caja(0, 0, 120, 140, '#5a6a76') + caja(0, 92, 120, 50, '#43525d') + letra('S', 60, 64, 58, '#fff') },
  ver: { f: 'pico', b: '#17181b', d: () => caja(0, 0, 120, 140, '#d02a2f') + letra('V', 60, 70, 84, '#17181b', 'stroke="#fff" stroke-width="4" paint-order="stroke"') },
  pil: { f: 'heater', b: '#0f5a2f', d: () => caja(0, 0, 120, 140, '#fff') + barras([9, 38.6, 68.2, 97.8], 14.8, '#1f8a4c') + disco(62, 30, '#fff', '#14703c') + letra('P', 62, 62, 34, '#14703c') },
  lla: { f: 'redondo', b: '#561428', d: () => caja(0, 0, 120, 140, '#8c2342') + poli('0,96 120,62 120,70 0,104', '#fff') + poli('0,112 120,78 120,84 0,118', '#fff') + poli('0,126 120,92 120,96 0,130', '#fff') + letra('LL', 60, 48, 34, '#fff') },
  pod: { f: 'frances', b: '#176a3a', antes: cortes('pod', '0,0 120,0 0,140', '120,0 120,140 0,140'), d: () => caja(0, 0, 120, 140, '#fff') + poli('120,0 120,140 0,140', '#2b9a5b') + dos('pod', 0, letra('P', 62, 66, 66, '#176a3a'), letra('P', 62, 66, 66, '#fff')) },
  cam: { f: 'espanol', b: '#125a36', antes: cortes('cam', '0,0 60,0 60,140 0,140', '60,0 120,0 120,140 60,140'), d: () => caja(0, 0, 120, 140, '#fff') + caja(0, 0, 60, 140, '#1f8a55') + dos('cam', 0, letra('C', 60, 70, 64, '#fff'), letra('C', 60, 70, 64, '#176f43')) },
  his: { f: 'hexa', b: '#14201a', l: '#d8b04a', d: () => caja(0, 0, 120, 140, '#17603a') + caja(0, 0, 120, 38, '#14201a') + caja(0, 36, 120, 4, '#d8b04a') + letra('H', 60, 80, 46, '#e3bd58') },
  boa: { f: 'suizo', b: '#1f2e5c', d: () => caja(0, 0, 120, 140, '#fff') + caja(0, 0, 120, 38, '#1f2e5c') + caja(0, 38, 120, 6, '#d23238') + letra('B', 60, 82, 48, '#1f2e5c') },
  cas: { f: 'banderin', b: '#173f80', d: () => caja(0, 0, 120, 140, '#f6c624') + poli('0,104 60,78 120,104 120,140 0,140', '#1c4fa0') + poli('0,94 60,68 120,94 120,99 60,73 0,99', '#1c4fa0') + letra('C', 60, 42, 40, '#173f80') },
  mar: { f: 'ovalo', b: '#8a1c2a', d: () => caja(0, 0, 120, 140, '#fff') + barras([17.5, 28.5, 39.5, 50.5, 61.5, 72.5, 83.5, 94.5], 5, '#d23238') + disco(70, 31, '#c4262d', '#fff', 5) + letra('M', 60, 70, 30, '#fff') },
  rai: { f: 'pico', b: '#b5202a', d: () => caja(0, 0, 120, 140, '#fff') + caja(33, 0, 54, 140, '#2463b5') + letra('R', 61, 70, 42, '#fff') },
  bel: { f: 'hexa', b: '#3c4954', d: () => caja(0, 0, 120, 140, '#7d8c98') + poli('0,140 0,92 60,120 120,92 120,140', '#5a6a76') + letra('B', 60, 64, 52, '#fff') },
  esp: { f: 'heater', b: '#f2c029', l: '#17181b', d: () => caja(0, 0, 120, 140, '#1d1d20') + poli('0,112 60,82 120,112 120,122 60,92 0,122', '#f5c52b') + poli('0,132 60,102 120,132 120,142 60,112 0,142', '#f5c52b') + letra('E', 60, 49, 46, '#f5c52b') },
  bar: { f: 'redondo', b: '#10231a', d: () => caja(0, 0, 120, 140, '#1fae4b') + caja(0, 46, 120, 48, '#10231a') + caja(0, 41, 120, 3, '#fff') + caja(0, 96, 120, 3, '#fff') + letra('B', 60, 70, 34, '#fff') }
};
const GRIS = { f: 'heater', b: '#53636e', d: () => caja(0, 0, 120, 140, '#93a1ab') }, de = i => ESCUDO[i] || GRIS; // los de las otras categorías tienen todos el suyo
export const dibujo = (i, p = 'e') => {
  const e = de(i), f = FORMA[e.f];
  return `${e.antes || ''}<clipPath id="${p}c-${i}"><path d="${f}"/></clipPath><g clip-path="url(#${p}c-${i})">${e.d()}<path d="M60 0H120V140H60Z" fill="#000" opacity=".09"/><path d="${f}" fill="none" stroke="${e.l || '#fff'}" stroke-width="15"/><path d="${f}" fill="none" stroke="${e.b}" stroke-width="9"/></g>`;
};
export const simbolos = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.keys(ESCUDO).map(i => `<symbol id="e-${i}" viewBox="0 0 120 140">${dibujo(i)}</symbol>`).join('')}</svg>`;

let oficiales = new Set(); // equipos que tienen su escudo de verdad en escudos/<equipo>.webp y, en pequeño, en escudos/m/<equipo>.webp
export const usaOficiales = l => { oficiales = new Set(Array.isArray(l) ? l : []); };
export const esOficial = i => oficiales.has(i);
export const archivo = (i, t) => `escudos/${t > 72 ? '' : 'm/'}${i}.webp`; // el pequeño basta hasta 72 px de ancho, también en pantallas de móvil
export const escudo = (i, t = 28, cl = '') => esOficial(i) ? `<img class="esc of ${cl}" src="${archivo(i, t)}" alt="" decoding="sync" style="--t:${t}px">` : `<svg class="esc ${cl}" viewBox="0 0 120 140" style="--t:${t}px" aria-hidden="true"><use href="#e-${i}"/></svg>`;
// El escudo grande sobre la tela, con un ribete blanco para que se despegue de ella. Mientras llega el grande se ve el pequeño.
export const cosido = (i, cl = '') => esOficial(i) ? `<img class="cosido of ${cl}" src="${archivo(i, 999)}" alt="" decoding="sync" style="background-image:url(${archivo(i, 0)})">` : `<svg class="cosido ${cl}" viewBox="0 0 120 140" aria-hidden="true"><path d="${FORMA[de(i).f]}" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><use href="#e-${i}"/></svg>`;
// El dibujo suelto, para pintarlo en una imagen
export const escudoSVG = i => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" width="600" height="700">${dibujo(i, 's')}</svg>`;
