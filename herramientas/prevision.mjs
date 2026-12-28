// Juega miles de veces lo que queda de liga y guarda el resultado, para que la web no tenga que calcularlo en cada móvil.
// Uso: node herramientas/prevision.mjs   (si los resultados no han cambiado, no hace nada)
import { datos, escribeJson, leeJson } from './comun.mjs';
import * as L from '../web/js/liga.js';

const FINALES = +(process.env.FINALES || 60000), PALANCAS = +(process.env.PALANCAS || 20000), PASADO = 10000, V = 3;
const r4 = v => Math.round(v * 1e4) / 1e4, red = o => JSON.parse(JSON.stringify(o, (k, v) => typeof v === 'number' ? r4(v) : v));

export function prevision(d = datos()) {
  L.pon({ ...d, prevision: null }); const f = L.firma(), ya = d.prevision;
  if (ya?.f === f && ya.v === V && ya.sim.n === FINALES) return ya;
  const { S, N, IDS } = L, base = { partidos: S.partidos, ids: IDS, modelo: S.modelo }, sim = red(N.simular({ ...base, n: FINALES }));
  delete sim.porPts; delete sim.sig;
  S.sim_ = sim; const pal = {};
  for (const i of IDS) { const p = L.calculaPalancas(i, PALANCAS); if (p) pal[i] = red(p); }
  // Las opciones tras cada jornada, con lo que se sabía entonces
  const antes = Object.fromEntries((ya?.v === V ? ya.historia : []).map(h => [h.j, h])), historia = [];
  for (let j = 4; j <= S.jug; j++) {
    const ps = S.partidos.map(p => p.j > j ? { ...p, x: null, y: null } : p), js = ps.filter(N.jugado); if (js.filter(p => p.j === j).length < 5) continue;
    const m = js.map(p => `${p.id}${p.x}${p.y}`).join(), g = [...m].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36);
    if (antes[j]?.g === g) { historia.push(antes[j]); continue; }
    const s = N.simular({ partidos: ps, ids: IDS, modelo: N.ajustar(ps, IDS), n: PASADO }); historia.push({ j, g, t: Object.fromEntries(IDS.map(i => [i, r4(s.eq[i].top5)])), c: Object.fromEntries(IDS.map(i => [i, r4(s.eq[i].camp)])) });
  }
  return { v: V, f, sim, pal, historia };
}
if (process.argv[1]?.endsWith('prevision.mjs')) {
  const t = Date.now(), p = prevision(), nueva = escribeJson('prevision.json', p);
  console.log(nueva ? `Previsiones rehechas en ${Math.round((Date.now() - t) / 1000)} s.` : 'Previsiones al día.');
}
