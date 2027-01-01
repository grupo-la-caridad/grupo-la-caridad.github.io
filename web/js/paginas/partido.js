// Ficha de un partido: pronóstico, cómo llegan los dos, lo que se juega y dónde.
import { S, N, CASA, KM, EQUIPOS, MINA, marcan, nom, nomT, el, al, del, pc, n1, pron, previo, apoyos, metaDe, campo, delC, fLarga, tarjetas, bajasDe, plural } from '../liga.js';
import { esc, May, panel, enlace, duelo, cuandoTxt, reparto, gep, pestanas, frente, trayecto, mapaDe, icono, cifras, pareja, fila, casilla, oscuro, deQuienEs } from '../piezas.js';
import { ganchos } from '../ui.js';
import { escudo } from '../escudos.js';
import { deDos } from './goleadores.js';
import { conLink } from './jugador.js';
import { delActa } from './acta.js';
import { once } from './once.js';
import { elTiempo } from '../cielo.js';

const pts5 = i => S.hist[i].slice(-5).reduce((a, m) => a + (m.r === 'G' ? 3 : m.r === 'E' ? 1 : 0), 0);
export function comparacion(a, b, { sede = false } = {}) {
  const A = N.cifras(S.hist[a]), B = N.cifras(S.hist[b]), sa = N.cifras(S.hist[a].filter(m => m.casa)), sb = N.cifras(S.hist[b].filter(m => !m.casa)), ta = tarjetas(a), tb = tarjetas(b);
  const p3 = (i, casa) => { const l = S.hist[i].filter(m => m.casa === casa); return l.length ? l.reduce((x, m) => x + (m.r === 'G' ? 3 : m.r === 'E' ? 1 : 0), 0) / l.length : 0; };
  return frente(a, b, [
    ['Puntos', S.fila[a].pts, S.fila[b].pts], ['Goles a favor por partido', A.gfm, B.gfm, n1], ['Goles en contra por partido', A.gcm, B.gcm, n1, true],
    ...(sede ? [[`Puntos por partido: ${nomT(a)} en casa, ${nomT(b)} fuera`, p3(a, true), p3(b, false), n1], [`Goles por partido: ${nomT(a)} en casa, ${nomT(b)} fuera`, sa.gfm, sb.gfm, n1]] : []),
    ...(sede ? [] : [['Puntos en los últimos cinco', pts5(a), pts5(b)]]), ['Partidos sin encajar', A.aCero, B.aCero], ['Jornadas sin perder ahora', N.rachas(S.hist[a]).invicto.act, N.rachas(S.hist[b]).invicto.act],
    ...(ta && tb ? [['Tarjetas por partido', ta.porP, tb.porP, n1, true]] : [])
  ]);
}
// Probabilidad de cada marcador, de 0 a 5 goles
function marcadores(p, q) {
  const v = Array.from({ length: 36 }, (_, k) => q.G[(k / 6 | 0) * N.K + k % 6]), mx = Math.max(...v), [ca, cb] = pareja(p.a, p.b);
  return `<div class="calor" style="grid-template-columns:auto repeat(6,minmax(0,1fr))"><span class="h"></span>${[0, 1, 2, 3, 4, 5].map(k => `<span class="h">${k}</span>`).join('')}${[0, 1, 2, 3, 4, 5].map(x => `<span class="h" style="padding-right:8px">${x}</span>${[0, 1, 2, 3, 4, 5].map(y => { const z = v[x * 6 + y], c = x > y ? ca : x < y ? cb : oscuro() ? '#7f97a8' : '#8395a1'; return `<span class="c" data-tip="${esc(nom(p.a))} ${x}–${y} ${esc(nom(p.b))}: ${pc(z)}" style="${casilla(c, 0.08 + 0.8 * z / mx)}">${z >= 0.045 ? Math.round(z * 100) : ''}</span>`; }).join('')}`).join('')}</div>`;
}
function enJuego(p) { // lo que cambia para el equipo que se sigue
  const i = S.mio, A = i && apoyos(i); if (!A || !A.por[p.id]) return '';
  const x = [...A.mios, ...A.otros, ...A.igual].find(o => o.p.id === p.id), m = metaDe(i); if (!x) return '';
  if (p.a === i || p.b === i) {
    const g = p.a === i ? '1' : '2', q = g === '1' ? '2' : '1'; if (x.va < 0.01) return '';
    return panel('Lo que se juega', `<p>Opciones ${delC(i)} ${nomT(i)} ${m.de}, según cómo acabe:</p>${cifras([[pc(x.v[g]), 'si gana'], [pc(x.v.X), 'si empata'], [pc(x.v[q]), 'si pierde']], 3).replace('--m:3', '--n:3;--m:3')}`, { mas: enlace('#animar', 'A quién animar') });
  }
  return panel(`Lo que le interesa ${esc(al(i))}`, x.va < 0.01 ? `<p>${May(el(i))} ni gana ni pierde nada con este partido.</p>` : `<p><b>${x.con ? `Le conviene que gane ${esc(el(x.con))}.` : 'Le conviene el empate.'}</b> Sus opciones ${m.de} subirían ${pc(A.base) === pc(x.bien) ? 'menos de un punto' : `del ${pc(A.base)} al ${pc(x.bien)}`}; con el peor resultado ${pc(A.base) === pc(x.mal) ? 'se quedarían casi igual' : `bajarían al ${pc(x.mal)}`}.</p>`, { mas: enlace('#animar', 'A quién animar') });
}
// Los sancionados y los que se la juegan. Solo cuando es el siguiente partido de alguno de los dos: más allá no se sabe
function bajas(p) {
  const B = [p.a, p.b].map(i => ({ i, ...bajasDe(i, p) })); if (!S.castigos.length || B.every(b => b.antes.length)) return '';
  const dos = (t, k, tar, f) => `<h3>${t}</h3>${B.some(b => b[k].length) ? `<div class="dosl">${B.map(b => `<ul>${b[k].length ? b[k].map(x => `<li><b><i class="tar${tar}"></i></b><span>${conLink(x)}${f(x)}</span></li>`).join('') : `<li><b></b><span class="nadie">Nadie</span></li>`}</ul>`).join('')}</div>` : '<p>Nadie, en ninguno de los dos equipos.</p>'}`;
  const antes = B.filter(b => b.antes.length).map(b => `${May(el(b.i))} juega antes con ${el(b.antes[0].a === b.i ? b.antes[0].b : b.antes[0].a)}: sus bajas pueden cambiar.`).join(' ');
  return panel('Bajas', `${cabdos(p)}
    ${dos('Sancionados', 'fuera', ' r', x => x.pend > 1 ? `<small>le quedan ${plural(x.pend, 'partido', 'partidos')}</small>` : '')}${dos('A una amarilla de la sanción', 'justos', '', () => '')}
    <p class="nota">${antes ? `${antes} ` : ''}Según los comunicados publicados hasta la jornada ${S.tarjetas.hasta}.</p>`, { mas: enlace('#goleadores-tarjetas', 'Tarjetas') });
}
// Los cinco últimos de cada uno, frente a frente
const ultimos = p => panel('Los cinco últimos', `${cabdos(p)}<div class="cincos">${[p.a, p.b].map(i => `<div>${S.hist[i].slice(-5).reverse().map(m => `<a href="#partido-${m.p.id}">${gep(m.r)}${escudo(m.rival, 26)}<span><b>${nomT(m.rival)}</b><span><b>${m.p.x}\u2013${m.p.y}</b> ${m.casa ? 'en casa' : 'fuera'}</span></span></a>`).join('')}</div>`).join('')}</div>`);
const cabdos = p => `<div class="cabdos"><span>${escudo(p.a, 26)}${nomT(p.a)}</span><span>${nomT(p.b)}${escudo(p.b, 26)}</span></div>`;
// Un partido por jugar va en tres pestañas; el jugado, seguido
const APARTADOS = [['', 'Previa'], ['jugadores', 'Jugadores'], ['pronostico', 'Pronóstico']];
export function partido(arg) { // «14-pil-car», o «14-pil-car-jugadores» para otro apartado
  const [, id, ap = ''] = /^(\d+-\w+-\w+?)(?:-(\w+))?$/.exec(arg) || [], p = S.porId[id]; if (!p || !APARTADOS.some(([k]) => k === ap)) return null;
  const j = N.jugado(p), q = j ? p.j > 5 ? N.pronostico(previo(p.j), p.a, p.b) : null : pron(p), sg = j ? N.signo(p) : null, otro = S.partidos.find(o => o.a === p.b && o.b === p.a);
  const top = q?.top?.slice(0, 3) || [];
  const bot = `<button class="bot sec" data-comparte="partido" data-id="${p.id}">${icono('comparte')}Compartir</button>`;
  const cab = duelo(p, { h1: `<h1 class="sr">${nom(p.a)} – ${nom(p.b)}, jornada ${p.j}</h1>`, dentro: `<p class="cuando">${j ? `Jornada ${p.j}. ${May(fLarga(p.f))}.${p.solo ? ' Resultado de La Mina del Fútbol.' : p.duda?.r ? ` En La Mina del Fútbol pone ${p.duda.r.join('–')}.` : ''}` : `Jornada ${p.j}. ${cuandoTxt(p)}`}</p>${elTiempo(p)}${j ? '' : reparto(p, q, true)}<div class="bots" style="justify-content:center">${bot}${j ? '' : `<a class="bot sec" href="${mapaDe(p.a)}" target="_blank" rel="noopener">Cómo llegar</a>`}</div>${j ? '' : pestanas(APARTADOS.map(([k, t]) => [`partido-${id}${k && `-${k}`}`, t]), `partido-${id}${ap && `-${ap}`}`)}` });
  const acierto = q && j ? (() => { const v = sg === '1' ? q.p1 : sg === 'X' ? q.px : q.p2; return panel(q.fav === sg ? 'El pronóstico acertó' : v < 0.2 ? 'Una sorpresa' : 'El pronóstico falló', `<p>Antes de jugarse, ${sg === 'X' ? 'el empate tenía' : `la victoria ${delC(sg === '1' ? p.a : p.b)} ${nomT(sg === '1' ? p.a : p.b)} tenía`} un ${pc(v)} de opciones.</p>${reparto(p, q)}<p class="nota">Calculado solo con las jornadas anteriores.</p>`); })() : '';
  const vuelta = otro ? panel(otro.j < p.j ? 'El de la primera vuelta' : 'El de la segunda vuelta', fila(otro, { barra: false, fecha: true }), { cl: 'o5' }) : '';
  const donde = panel('Dónde', `<p>${esc(campo(p.a))}.${!KM ? '' : p.b === CASA ? ` Desde La Caridad, ${trayecto(CASA, p.a)}.` : p.a === CASA || !CASA ? ` Para ${esc(CASA ? nomT(p.b) : el(p.b))} son ${trayecto(p.b, p.a)}.` : ''}</p><div class="bots">${j ? `<a class="bot sec" href="${mapaDe(p.a)}" target="_blank" rel="noopener">Cómo llegar</a>` : ''}${EQUIPOS[p.a].slug ? `<a class="bot sec" href="https://www.futbolasturiano.es/evento/${(p.gira ? [p.b, p.a] : [p.a, p.b]).map(i => EQUIPOS[i].slug).join('-')}/" target="_blank" rel="noopener">En futbolasturiano.es</a>` : ''}${p.solo || p.duda ? `<a class="bot sec" href="${MINA}" target="_blank" rel="noopener">En La Mina</a>` : ''}</div>${deQuienEs([p])}`, { cl: 'o6' });
  const goles = () => marcan(p.a).length && marcan(p.b).length ? panel('Quién marca los goles', deDos(p.a, p.b), { mas: enlace('#goleadores', 'Goleadores') }) : '';
  const [pasa, onces] = j ? delActa(p) : [];
  const dentro = j ? [`${pasa}${acierto.replace('class="panel ', 'class="panel o3 ')}`, `${onces}${vuelta}${donde}`] : {
    '': () => [panel('Cómo llegan', `${cabdos(p)}${comparacion(p.a, p.b, { sede: true })}`), `${ultimos(p)}${vuelta}${donde}`],
    jugadores: () => [once(p) || goles(), once(p) ? `${bajas(p)}${goles()}` : bajas(p)],
    pronostico: () => [panel('Marcadores más probables', `${cifras(top.map(([v, x, y]) => [`${x}\u2013${y}`, `sale el ${pc(v)} de las veces`]), 3).replace('--m:3', '--n:3;--m:3')}${marcadores(p, q)}<p class="nota">En vertical, los goles ${delC(p.a)} ${nomT(p.a)}; en horizontal, los ${delC(p.b)} ${nomT(p.b)}. Cada casilla, su probabilidad en tanto por ciento. De media se esperan ${n1(q.l1)} y ${n1(q.l2)} goles.</p>`), `${enJuego(p)}${ganchos.partido?.(p) || ''}`]
  }[ap]();
  const html = `${cab}
<div class="cuerpo dos${j ? ' mezcla' : ''}"><div class="col">${dentro[0]}</div><div class="col">${dentro[1]}</div></div>`;
  return { titulo: `${nom(p.a)} – ${nom(p.b)}`, nav: 'partidos', html };
}
