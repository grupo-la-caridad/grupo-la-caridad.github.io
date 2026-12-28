// Juega miles de veces lo que queda de liga y guarda el resultado, para que la web no tenga que calcularlo en cada móvil.
// Uso: node herramientas/prevision.mjs   (si los resultados no han cambiado, no hace nada)
import { datos, escribeJson, leeJson } from './comun.mjs';
import * as L from '../web/js/liga.js';

const FINALES = +(process.env.FINALES || 60000), PALANCAS = +(process.env.PALANCAS || 20000), V = 4;
const r4 = v => Math.round(v * 1e4) / 1e4, red = o => JSON.parse(JSON.stringify(o, (k, v) => typeof v === 'number' ? r4(v) : v));

export function prevision(d = datos()) {
  L.pon({ ...d, prevision: null }); const f = L.firma(), ya = d.prevision;
  if (ya?.f === f && ya.v === V && ya.sim.n === FINALES) return ya;
  const { S, N, IDS } = L, base = { partidos: S.partidos, ids: IDS, modelo: S.modelo }, sim = red(N.simular({ ...base, n: FINALES }));
  delete sim.porPts; delete sim.sig;
  S.sim_ = sim; const pal = {};
  for (const i of IDS) { const p = L.calculaPalancas(i, PALANCAS); if (p) pal[i] = red(p); }
  return { v: V, f, sim, pal };
}
if (process.argv[1]?.endsWith('prevision.mjs')) {
  const t = Date.now(), p = prevision(), nueva = escribeJson('prevision.json', p);
  console.log(nueva ? `Previsiones rehechas en ${Math.round((Date.now() - t) / 1000)} s.` : 'Previsiones al día.');
}
