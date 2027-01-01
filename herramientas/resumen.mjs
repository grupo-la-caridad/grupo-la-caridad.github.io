// Lo justo de cada equipo y de cada jugador de una categoría, para enseñarlos en Favoritos y en el buscador sin cargar las categorías enteras.
// Se hace con la liga ya puesta en `S` y con sus actas en `S.actas`.
import { S, N, IDS, nomT, largo, proximos, provisional } from '../web/js/liga.js';
import { todosLosJugadores, avisoDe, conFicha } from '../web/js/paginas/jugador.js';

const partido = (p, i) => { const r = p.a === i ? p.b : p.a; return { id: p.id, j: p.j, f: p.f, h: provisional(p) ? null : p.h, a: p.a, b: p.b, x: p.x, y: p.y, r, n: nomT(r), de: p.ok, solo: p.solo }; };
export function resumen() {
  const equipos = {}, jugadores = {};
  for (const i of IDS) {
    const { pos, pts, pj } = S.fila[i], ult = S.hist[i].at(-1)?.p, prox = proximos(i)[0], con = conFicha(i), acta = con.at(-1)?.p; // acta: el último partido del que se sabe quién jugó
    equipos[i] = { n: nomT(i), largo: largo(i), pos, pts, pj, ult: ult && partido(ult, i), prox: prox && partido(prox, i), acta: acta && partido(acta, i), actas: con.length };
  }
  for (const j of todosLosJugadores()) {
    const m = j.l.find(m => m.p.id === equipos[j.e].acta?.id); // sin él, no fue convocado
    jugadores[j.id] = { n: j.n, e: j.e, d: j.d || undefined, pj: j.pj, min: j.min, g: j.g, am: j.am, ro: j.ro, aviso: avisoDe(j) || undefined, m: m && { tit: m.tit, min: m.min, r: m.r, hechos: m.hechos } };
  }
  return { equipos, jugadores };
}
