// El tiempo de un partido, dibujado. Los códigos del cielo son los de la Organización Meteorológica Mundial.
import { tiempoDe, EQUIPOS, n1 } from './liga.js';
import { esc, panel, cifras } from './piezas.js';

const NUBE = '<path class="nube" d="M15 33a8 8 0 0 1-.6-16A11 11 0 0 1 35.5 15.5 8.8 8.8 0 0 1 35 33z"/>', SOL = (x, y, r) => `<circle class="sol" cx="${x}" cy="${y}" r="${r}"/><path class="rayos" d="${Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4, f = d => `${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`; return `M${f(r + 3.5)}L${f(r + 7)}`; }).join('')}"/>`;
const gotas = n => `<path class="gotas" d="${[[24], [18, 29], [15, 24, 33], [12, 20, 28, 36]][n - 1].map(x => `M${x} 37l-2.5 6.5`).join('')}"/>`;
const CIELO = [ // desde qué código, qué se dice y qué se dibuja
  [95, 'Tormenta', `${NUBE}<path class="rayo" d="M26 30l-6 8.5h5l-2.5 7.5 8-10h-5l3-6z"/>`], [85, 'Nieve', 'nieve'], [82, 'Chubascos fuertes', NUBE + gotas(4)], [81, 'Chubascos', NUBE + gotas(3)], [80, 'Chubascos débiles', NUBE + gotas(2)],
  [71, 'Nieve', 'nieve'], [66, 'Lluvia helada', NUBE + gotas(3)], [65, 'Lluvia fuerte', NUBE + gotas(4)], [63, 'Lluvia', NUBE + gotas(3)], [61, 'Lluvia débil', NUBE + gotas(2)], [51, 'Llovizna', NUBE + gotas(1)],
  [45, 'Niebla', `${NUBE}<path class="bruma" d="M10 38.5h28M15 43.5h18"/>`], [3, 'Nublado', NUBE], [2, 'Nubes y claros', SOL(32, 15, 6.5) + NUBE], [0, 'Despejado', SOL(24, 24, 9)]
];
const NIEVE = `${NUBE}<path class="copos" d="M16 39h.01M24 42h.01M32 39h.01"/>`;
export const cieloDe = c => CIELO.find(([k]) => c >= k).slice(1);

export function elTiempo(p) {
  const t = tiempoDe(p); if (!t) return ''; const [dice, dibujo] = cieloDe(t.cielo);
  return panel('El tiempo', `<div class="cielo"><svg viewBox="0 0 48 48" aria-hidden="true">${dibujo === 'nieve' ? NIEVE : dibujo}</svg><b>${String(t.grados).replace('-', '\u2212')}°</b><span>${dice}</span></div>
    ${cifras([[`${t.prob}\u00a0%`, 'de que llueva'], [t.litros && t.litros < 10 ? n1(t.litros) : Math.round(t.litros), 'litros por metro cuadrado'], [t.viento, `km/h de viento, con rachas de ${t.rachas}`]], 3).replace('--m:3', '--n:3;--m:3')}
    ${t.antes >= 10 ? `<p>En las 24 horas de antes se esperan ${t.antes} litros por metro cuadrado.</p>` : ''}
    <p class="nota">En ${esc(EQUIPOS[p.a].lugar)}, mientras se juega. Previsión de <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>, que se afina según se acerca el día.</p>`, { cl: 'o1 clima' });
}
