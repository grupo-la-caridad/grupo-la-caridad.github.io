// De dónde se lee cada categoría: los códigos que tiene en futbolasturiano.es y en La Mina del Fútbol. Los de la federación están en web/js/ligas.js.
// `suya` es el título que lleva en los comunicados de sanciones, que traen juntas todas las categorías.
// Cada pasada lee una categoría, la de la variable LIGA; sin ella, la de La Caridad.
import { LIGAS } from '../web/js/ligas.js';

const T = 403, FUENTES = { // T: la temporada 2026/27 en futbolasturiano.es
  rfef: { liga: 6, temporada: T, tabla: 17362, categoria: 20, pagina: '3rfef', suya: /TERCERA\s+FEDERACION\W+GRUPO\s+II\b/ },
  primera: { liga: 164, temporada: T, tabla: 17361, categoria: 21, pagina: '1asturfutbol', suya: /PRIMERA\s+ASTUR\s*FUTBOL/ },
  segunda: { liga: 165, temporada: T, tabla: 18310, categoria: 22, pagina: '2asturfutbol', suya: /SEGUNDA\s+ASTUR\s*FUTBOL.*GRUPO\s*1/ },
  g3: { liga: 650, temporada: T, tabla: 18572, categoria: 23, pagina: '3asturfutbol', suya: /TERCERA\s+ASTUR\s*FUTBOL.*GRUPO\s*3/, mina: { resultados: '3rffpa-g3/resultados', goleadores: '3rffpa_gc', rotulo: 'Grupo 3' } }
};
export const LIGA = LIGAS[process.env.LIGA || 'g3'], DE = FUENTES[LIGA.id] || {};
// Los comunicados son los mismos para todas y alguno solo está apuntado en una
export const COMUNICADOS = Object.values(FUENTES).map(f => f.categoria).join();
