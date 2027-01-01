// Portada: el próximo partido, la clasificación, la jornada y los titulares.
import { S, N, nom, nomT, puesto, plural, fCorta, pron, jornada } from '../liga.js';
import { esc, panel, enlace, duelo, cuandoTxt, reparto, porDias, lista, fila, insignia, icono, titulo } from '../piezas.js';
import { elTiempo } from '../cielo.js';
import { tablaCorta, botonVista } from './tabla.js';

export function noticias(l) {
  return `<div class="lista">${l.map(x => `<a class="noticia" href="${esc(x.u)}" target="_blank" rel="noopener"><span>${fCorta(x.f)}</span><b>${esc(x.t)}</b></a>`).join('')}</div><p class="nota">Titulares de futbolasturiano.es.</p>`;
}
// Resumen en una frase del camino hecho
export function camino(i) {
  const e = S.evo[i], v = e.map(x => x.pos), u = v[v.length - 1], mn = Math.min(...v), mx = Math.max(...v);
  if (v.length < 4) return `${u}.º tras ${plural(v.length, 'jornada', 'jornadas')}`;
  if (mn === mx) return `${u}.º desde el principio`;
  const jm = e[v.indexOf(mn)].j, jp = e[v.lastIndexOf(mx)].j;
  if (u === mn) return `En su mejor puesto: ${u}.º`;
  if (u === mx) return `En su peor puesto: ${u}.º`;
  return jm < jp ? `Fue ${mn}.º en la J${jm}, cayó al ${mx}.º y ahora es ${u}.º` : `Del ${mx}.º en la J${jp} al ${u}.º de hoy`;
}
export function inicio() {
  const i = S.yo, f = S.fila[i], p = S.prox, u = S.ult, sin = !S.mio, j = sin ? S.jSig : p?.j ?? 0;
  const pend = N.orden(S.partidos.filter(x => !N.jugado(x) && x.j <= j)), que = pend.some(x => x.j < j) ? 'Próximos partidos' : `Jornada ${j}`;
  // Sin equipo propio no hay ninguno que destacar: delante va la jornada entera
  const cab = p ? duelo(p, { h1: `<h1 class="sr">Próximo partido: ${nom(p.a)} – ${nom(p.b)}</h1>`, dentro: `<p class="cuando">${cuandoTxt(p)}</p>${elTiempo(p)}${reparto(p, pron(p), true)}<div class="bots"><a class="bot" style="flex:1" href="#partido-${p.id}">Ver el partido</a><button class="bot sec" data-comparte="partido" data-id="${p.id}" aria-label="Compartir el partido" title="Compartir">${icono('comparte')}</button></div>` })
    : sin && pend.length ? titulo(que, '', { extra: `<div class="bots"><a class="bot sec" href="#equipos-mio">${icono('estrella')}Elige tu equipo</a></div>` })
    : insignia(i, `<h1>${nomT(i)}, ${puesto(f.pos)}</h1><p>La liga ha terminado: ${plural(f.pts, 'punto', 'puntos')} en ${f.pj} partidos.</p>`);
  const html = `${cab}
<div class="cuerpo dos mezcla">
  <div class="col">
    ${pend.length ? panel(sin ? '' : que, porDias(pend), { mas: enlace(`#partidos-j${j}`, `Jornada ${j}`), cl: sin ? 'o1' : 'o3' }) : ''}
    ${panel(`Resultados de la jornada ${u}`, lista(jornada(u).filter(N.jugado), x => fila(x)), { mas: enlace(`#partidos-j${u}`, 'Ver más'), cl: 'o5' })}
  </div>
  <div class="col">
    ${panel('Clasificación', tablaCorta(i) + botonVista(), { mas: enlace('#tabla', 'Completa'), cl: 'o2' })}
    ${S.noticias.length ? panel('Noticias', noticias(S.noticias.slice(0, 5)), { cl: 'o9' }) : ''}
  </div>
</div>`;
  return { titulo: 'Inicio', nav: 'inicio', html };
}
