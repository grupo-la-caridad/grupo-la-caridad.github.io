// Lo justo de cada categoría (su resumen.json, que hace herramientas/resumen.mjs): sus equipos y sus jugadores. Con ello, los favoritos y
// el buscador enseñan las cuatro a la vez sin cargarlas enteras.
import { S, LIGA, LIGAS } from './liga.js';

export const R = {}; // por categoría; `null`: no ha llegado
export const ponResumen = (l, d) => { R[l] = d ?? R[l] ?? null; };
export const faltan = ls => ls.some(l => R[l] === undefined);
// La que se está viendo, delante
export const todas = () => [LIGA.id, ...S.ligas.filter(l => l !== LIGA.id && LIGAS[l])];
export const adonde = (l, h) => `${l === LIGA.id ? '' : `./?liga=${l}`}#${h}`;
