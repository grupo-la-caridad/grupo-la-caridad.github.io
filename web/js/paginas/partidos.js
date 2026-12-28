// Jornadas y calendario de un equipo.
import { S, N, IDS, EQUIPOS, nom, nomT, al, plural, pc, n1, lista as enLista, jornada, suyos, sorpresas, provisional, delC, fLarga } from '../liga.js';
import { titulo, panel, porDias, suyo, lista, selector, frasesHtml, May } from '../piezas.js';
import { tablaHtml } from './tabla.js';
import { ganchos } from '../ui.js';

export const calendario = i => `<div class="bots"><a class="bot sec" data-ics="${i}" href="calendario/${i}.ics">Añadir al calendario del móvil</a></div>${ganchos.calendario ? '' : '<p class="nota">El calendario se actualiza solo: si cambia una hora, cambia también en tu móvil.</p>'}`;

// Lo más llamativo de una jornada ya jugada
export function cronica(j) {
  const o = [], l = jornada(j).filter(N.jugado), x = sorpresas().find(v => v.p.j === j); if (!l.length) return o;
  const g = l.reduce((a, p) => a + p.x + p.y, 0), m = [...l].sort((a, b) => Math.abs(b.x - b.y) - Math.abs(a.x - a.y) || b.x + b.y - a.x - a.y)[0], d = Math.abs(m.x - m.y);
  o.push([g, `goles en ${plural(l.length, 'partido', 'partidos')}, ${n1(g / l.length)} de media.`]);
  if (d > 2) o.push([`${Math.max(m.x, m.y)}\u2013${Math.min(m.x, m.y)}`, `le metió ${nom(m.x > m.y ? m.a : m.b)} ${al(m.x > m.y ? m.b : m.a)}, el resultado más abultado.`]);
  if (x && x.v < 0.3) o.push([pc(x.v), `es lo que daba el pronóstico a ${x.s === 'X' ? `que empatasen ${nom(x.p.a)} y ${nom(x.p.b)}` : `que ganase ${nom(x.s === '1' ? x.p.a : x.p.b)}`}: la sorpresa de la jornada.`]);
  if (j > 1 && S.evo[IDS[0]][j - 1]) {
    const c = IDS.map(i => [i, S.evo[i][j - 2].pos - S.evo[i][j - 1].pos]), mx = Math.max(...c.map(v => v[1])), mn = Math.min(...c.map(v => v[1])), q = v => c.filter(z => z[1] === v).map(z => nom(z[0]));
    if (mx > 1) o.push([`+${mx}`, `puestos ${q(mx).length > 1 ? 'suben' : 'sube'} ${enLista(q(mx))}.`]);
    if (mn < -1) o.push([`\u2212${-mn}`, `puestos ${q(mn).length > 1 ? 'bajan' : 'baja'} ${enLista(q(mn))}.`]);
  }
  return o;
}
function deEquipo(i) {
  const l = N.orden(suyos(i)), h = l.filter(N.jugado), q = l.filter(p => !N.jugado(p));
  const html = `${titulo(`Calendario ${delC(i)} ${nomT(i)}`, `${plural(h.length, 'partido jugado', 'partidos jugados')} y ${q.length} por jugar.`, { antes: `<a class="volver" href="#partidos-j${S.jSig}">Ver por jornadas</a>` })}
<div class="cuerpo par"><div class="col">${panel(q.length ? 'Por jugar' : 'No le queda ninguno', `${q.length ? lista(q, p => suyo(p, i)) : ''}${q.some(provisional) ? '<p class="nota">El día es el del calendario de la liga; la hora se confirma la semana del partido.</p>' : ''}`)}${panel('Llévatelo', `${q.length ? calendario(i) : ''}${selector('solo', i, { rotulo: 'Ver otro equipo' })}`)}</div>
<div class="col">${panel('Jugados', lista(h.reverse(), p => suyo(p, i)))}</div></div>`;
  return { titulo: `Calendario de ${nom(i)}`, nav: 'partidos', html };
}
export function partidos(arg) {
  if (EQUIPOS[arg]) return deEquipo(arg);
  const m = /^j(\d{1,2})$/.exec(arg || ''), j = m ? Math.min(30, Math.max(1, +m[1])) : S.jSig, l = jornada(j), ju = l.filter(N.jugado), q = l.filter(p => !N.jugado(p)), dias = [...new Set(l.map(p => p.f))];
  const texto = !ju.length ? `${May(fLarga(dias[0]))}${dias.length > 1 ? ` y ${plural(dias.length - 1, 'día más', 'días más')}` : ''}.` : q.length ? `${plural(ju.length, 'partido jugado', 'partidos jugados')} y ${q.length} ${q.length === 1 ? 'pendiente' : 'pendientes'}.` : `${ju.reduce((a, p) => a + p.x + p.y, 0)} goles en ${ju.length} partidos.`;
  const nums = `<nav class="pest nums" aria-label="Jornadas">${Array.from({ length: 30 }, (_, k) => `<a href="#partidos-j${k + 1}" ${k + 1 === j ? 'aria-current="page"' : ''} aria-label="Jornada ${k + 1}">${k + 1}</a>`).join('')}</nav>`;
  const cr = cronica(j), ev = S.evo[IDS[0]][j - 1] && ju.length > 4, tras = ev ? N.tabla(S.partidos.filter(p => p.j <= j), IDS) : null;
  // Sin nada más que enseñar, los ocho partidos van a lo ancho, de dos en dos
  const lista8 = panel('', `${porDias(l)}${q.length ? '<p class="nota">La barra reparte las opciones: a la izquierda gana el de casa, en medio empatan y a la derecha gana el de fuera.</p>' : ''}`, { cl: cr.length ? '' : 'de-dos' });
  const html = `${titulo(`Jornada ${j}`, texto, { pest: nums })}
${cr.length ? `<div class="cuerpo dos"><div class="col">${lista8}</div><div class="col">${panel('Lo que dejó la jornada', frasesHtml(cr))}</div>${tras ? panel(`La tabla tras la jornada ${j}`, tablaHtml(tras), { cl: 'todo' }) : ''}</div>` : `<div class="cuerpo">${lista8}</div>`}`;
  return { titulo: `Jornada ${j}`, nav: 'partidos', html };
}
