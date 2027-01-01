// Los dieciséis equipos, sus camisetas, sus campos y la ficha de cada uno.
import { S, N, CASA, IDS, EQUIPOS, KM, MINUTOS, COORD, marcan, nom, nomT, largo, el, delC, pc, plural, puesto, campo, sim, entre, primeros, salvados, LIGA, NUM, proximos, provisional, frases, tarjetas, lista as enLista } from '../liga.js';
import { TIERRA } from '../viajes.js';
import { esc, titulo, pestanas, panel, enlace, insignia, forma, suyo, lista, fila, cifras, frasesHtml, conRes, datosGol, mio, trayecto, durac, mapaDe, selector, barraEq, May, racha, estrella } from '../piezas.js';
import { lineaPuesto, golAgol, espejo, barras, dispersion, mapa } from '../graficos.js';
import { escudo, esOficial } from '../escudos.js';
import { camiseta, kit, FUENTE_KIT, sinColor } from '../camisetas.js';
import { calendario } from './partidos.js';
import { camino } from './inicio.js';
import { deEquipo } from './goleadores.js';
import { plantilla, fuente } from './jugador.js';
import { ideal } from './once.js';
import { porCuartos } from '../jugadores.js';
import { RACHAS } from './estadisticas.js';
import { ui, ganchos } from '../ui.js';

const PEST = () => KM ? [['equipos', 'Equipos'], ['campos', 'Campos y viajes']] : null;
const puestoDe = r => `<span style="font-size:inherit;color:inherit;margin:0"><b class="${mio(r.id) ? 'yo' : ''}">${nomT(r.id)}</b><span>${r.pos}.º, ${r.pts} puntos</span></span>`;
export function equipos(arg) {
  if (arg === 'mio') return { titulo: 'Elige tu equipo', nav: 'equipos', html: `${titulo('Elige tu equipo', 'Saldrá en la portada cada vez que abras esta categoría.')}<div class="cuerpo">${panel('', `<div class="album">${S.tabla.map(r => `<button data-sigue="${r.id}">${escudo(r.id, 72)}${puestoDe(r)}</button>`).join('')}</div>`)}</div>` };
  const at = i => Math.exp(S.modelo.at[i]), de = i => Math.exp(-S.modelo.de[i]);
  const p100 = v => Math.round(Math.abs(v * 100 - 100));
  const html = `${titulo('Equipos', '', { pest: PEST() ? pestanas(PEST(), 'equipos') : '' })}
<div class="cuerpo">${panel('', `<div class="album">${S.tabla.map(r => `<a href="#equipo-${r.id}" data-vuela>${escudo(r.id, 72)}${puestoDe(r)}</a>`).join('')}</div>`)}
${panel('Las camisetas', `<div class="tendal">${S.tabla.map(r => `<a href="#equipo-${r.id}">${camiseta(r.id, 92)}<span>${nomT(r.id)}</span></a>`).join('')}</div><p class="nota">Dibujos aproximados con los colores de cada club.${IDS.some(sinColor) ? ` En gris, los que faltan: ${IDS.filter(sinColor).map(nom).join(' y ')}.` : ''}</p>`)}
${panel('Ataque y defensa', '<p>Cuanto más a la derecha, más marca; cuanto más arriba, menos encaja. Las dos líneas son la media del grupo.</p><div data-graf="disp"></div>')}</div>`;
  return { titulo: 'Equipos', nav: 'equipos', html, graf: { disp: dispersion(IDS.map(i => ({ id: i, x: at(i), y: de(i), t: nom(i), on: mio(i), tip: `${largo(i)}\nMarca un ${p100(at(i))} % ${at(i) > 1 ? 'más' : 'menos'} que la media\nEncaja un ${p100(de(i))} % ${de(i) > 1 ? 'más' : 'menos'}` }))) } };
}

/* ---------- campos y viajes ---------- */
export function campos(arg) {
  if (!KM) return equipos(); const [caja, zona, donde] = LIGA.mapa;
  if (IDS.includes(arg)) ui.vj = arg; const i = ui.vj || S.yo, V = IDS.filter(k => k !== i).map(k => ({ r: k, km: KM[i][k], min: MINUTOS[i][k], p: S.partidos.find(p => p.a === k && p.b === i) })).sort((a, b) => b.km - a.km), miles = v => Math.round(v).toLocaleString('es-ES', { useGrouping: 'always' });
  const tot = Object.fromEntries(IDS.map(k => [k, 2 * Object.values(KM[k]).reduce((a, v) => a + v, 0)])), o = [...IDS].sort((a, b) => tot[b] - tot[a]);
  const pts = IDS.map(k => ({ id: k, x: COORD[k][0], y: COORD[k][1], t: nom(k), on: k === i, tip: `${largo(k)}\n${campo(k)}${k === i ? '' : `\n${trayecto(i, k)}`}` })), cerca = pts.filter(p => p.x > zona[0] && p.x < zona[1] && p.y > zona[2] && p.y < zona[3]);
  const html = `${titulo('Campos y viajes', `${May(el(i))} hace ${miles(tot[i])} kilómetros en una temporada, contando ida y vuelta a los ${NUM[IDS.length - 1]} campos.`, { pest: pestanas(PEST(), 'campos') })}
<div class="cuerpo par"><div class="col">${panel(`Los ${NUM[IDS.length]} campos`, `<div data-graf="mapa"></div><h3>${cerca.length} campos ${donde}</h3><div data-graf="zona"></div><p class="nota">El recuadro del primer mapa, ampliado. Toca un escudo para ver el campo y la distancia.</p>`)}</div>
<div class="col">${panel(`Los viajes ${delC(i)} ${nomT(i)}`, `${selector('vj', i, { rotulo: 'Ver otro equipo' })}<div style="--v:124px">${V.map(v => barraEq(v.r, v.km, V[0].km, `${Math.round(v.km)} km<small>${durac(v.min)}</small>`)).join('')}</div><p class="nota">Solo la ida, de pueblo a pueblo.</p>`)}</div>
${panel('Kilómetros en toda la temporada', `<div class="en-dos" style="--v:62px">${o.map(k => barraEq(k, tot[k], tot[o[0]], miles(tot[k]))).join('')}</div><p class="nota">Mapa: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">colaboradores de OpenStreetMap</a>. Rutas en coche calculadas con OSRM.</p>`, { cl: 'todo' })}</div>`;
  return { titulo: 'Campos y viajes', nav: 'equipos', html, graf: { mapa: mapa(pts, { caja, tierra: TIERRA, recuadro: zona, sinTexto: cerca.map(c => c.id), titulo: `Los ${NUM[IDS.length]} campos en el mapa de Asturias` }), zona: mapa(cerca, { caja: zona, tierra: TIERRA, titulo: `Campos ${donde}` }) } };
}

/* ---------- ficha ---------- */
const TRAMOS = ['1–15', '16–30', '31–45', '46–60', '61–75', '76–90'], tramo = k => `del ${TRAMOS[k].replace('–', ' al ')}`;
// En qué momento caen los goles. Sale de las actas, que llegan un poco después que la página
function cuando(i) {
  if (!S.conActa.size) return ''; const t = 'Cuándo marca y cuándo encaja'; if (!S.actas) return panel(t, '<p class="nota" style="min-height:330px">Un momento…</p>');
  const { n, f, c } = porCuartos(S.actas, S.hist[i]), sum = l => l.reduce((a, v) => a + v, 0), tot = sum(f); if (tot + sum(c) < 5) return '';
  const pico = (l, que) => { const m = Math.max(...l), k = l.flatMap((v, j) => v === m ? [j] : []); return m > 1 && k.length < 3 ? `Cuando más ${que} es ${enLista(k.map(tramo)).replace('del', 'del minuto')}: ${m} goles${k.length > 1 ? ' en cada tramo' : ''}.` : ''; };
  const tras = sum(f.slice(3)), txt = [pico(f, 'marca'), pico(c, 'encaja'), tot > 4 ? `Después del descanso ${tras === 1 ? 'llega' : 'llegan'} ${tras} de sus ${tot} goles.` : ''].filter(Boolean).join(' ');
  return panel(t, `${txt ? `<p>${txt}</p>` : ''}<div data-graf="cuando"></div><p class="nota">Por cuartos de hora: arriba, los que marca; abajo, los que encaja. El descuento cuenta con el último tramo de cada parte.</p>${fuente(i, n)}`);
}
const APARTADOS = [['', 'Resumen'], ['partidos', 'Partidos'], ['plantilla', 'Plantilla'], ['cifras', 'Cifras']];
export function equipo(arg) { // «car», o «car-plantilla» para otro apartado
  const [i, ap = ''] = (arg || '').split('-'); if (!EQUIPOS[i] || !APARTADOS.some(([k]) => k === ap)) return null;
  const e = EQUIPOS[i], f = S.fila[i], h = S.hist[i], m = sim().eq[i], q = proximos(i), T = tarjetas(i), R = N.rachas(h), rs = RACHAS.filter(([k]) => R[k].max > 1).sort((a, b) => R[b[0]].max - R[a[0]].max), k = kit(i);
  const de = s => N.tabla(S.partidos, IDS, { sede: s }).find(r => r.id === i), B = [['Total', f], ['En casa', de('casa')], ['Fuera', de('fuera')]];
  const cara = !CASA || i === CASA ? [] : N.orden(S.partidos.filter(p => (p.a === i && p.b === CASA) || (p.b === i && p.a === CASA)));
  const dentro = {
    '': () => `<div class="col">
  ${q.length ? panel('Próximo partido', lista(q.slice(0, 1), p => suyo(p, i))) : ''}
  ${panel('Balance', `<table><thead><tr><th class="l"><span class="sr">Dónde</span></th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>GF</th><th>GC</th><th>Pts</th></tr></thead><tbody>${B.map(([t, r]) => `<tr><td class="l" style="font-weight:620">${t}</td><td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${r.gf}</td><td>${r.gc}</td><td style="font-weight:800">${r.pts}</td></tr>`).join('')}</tbody></table>`)}
  ${panel('Cómo puede acabar', `<div data-graf="fin"></div><p>${entre(i) >= 0.005 ? `Acaba entre ${primeros()} el ${pc(entre(i))} de las veces${m.camp >= 0.005 ? ` y primero, el ${pc(m.camp)}` : ''}. ` : `Ya casi no puede llegar a ${primeros()}. `}${LIGA.baja && entre(i, salvados()) < .995 ? `Desciende el ${pc(1 - entre(i, salvados()))}. ` : ''}Lo normal es que termine con unos ${Math.round(m.pts)} puntos.</p>`, { mas: enlace('#prevision', 'Previsión') })}
</div><div class="col">
  ${panel('En qué se distingue', frasesHtml(frases(i).slice(0, 7)))}
  ${cara.length ? panel('Con La Caridad', `${lista(cara, p => fila(p, { barra: false, fecha: true }))}<div class="bots"><a class="bot sec" href="#comparar-${i}">Comparar cara a cara</a></div>`) : ''}
  ${panel('Camiseta y campo', `<div class="percha">${camiseta(i, 132)}<div><p>${sinColor(i) ? 'No he encontrado los colores de su camiseta, por eso sale en gris.' : `Dibujo aproximado${k.u ? ` de la de ${k.te}, según <a href="${FUENTE_KIT}${k.u}" target="_blank" rel="noopener">Football Kit Archive</a>` : k.m ? `: solo se saben los colores que le pone <a href="https://www.laminadelfutbol.es/equipos/${k.m}" target="_blank" rel="noopener">La Mina del Fútbol</a>` : k.f ? ', con los colores que le pone la <a href="https://www.asturfutbol.es/" target="_blank" rel="noopener">Federación Asturiana</a>' : k.e ? ', con los colores de su escudo' : ', con los colores que da Wikipedia'}.`}${esOficial(i) ? '' : ' El escudo es un diseño propio, no el oficial.'}</p></div></div><p>${esc(campo(i))}.${e.nota ? ` ${esc(e.nota)}` : ''}${CASA && i !== CASA && KM ? ` Está a ${trayecto(CASA, i)}, desde La Caridad.` : ''}</p><div class="bots"><a class="bot sec" href="${mapaDe(i)}" target="_blank" rel="noopener">Cómo llegar</a>${e.slug ? `<a class="bot sec" href="https://www.futbolasturiano.es/equipo/${e.slug}/" target="_blank" rel="noopener">En futbolasturiano.es</a>` : ''}</div>`, KM ? { mas: enlace(`#campos-${i}`, 'Sus viajes') } : {})}
</div>`,
    partidos: () => `<div class="col">
  ${q.length ? panel('Próximos partidos', `${lista(q, p => suyo(p, i))}${q.some(provisional) ? '<p class="nota">El día es el del calendario de la liga; la hora se confirma la semana del partido.</p>' : ''}${calendario(i)}`) : ''}
</div><div class="col">
  ${h.length ? panel('Resultados', lista([...h].reverse(), g => suyo(g.p, i))) : ''}
</div>`,
    plantilla: () => `<div class="col">
  ${ideal(i)}
  ${plantilla(i)}
</div><div class="col">
  ${marcan(i).length ? panel(`Han marcado ${plural(marcan(i).length, 'jugador', 'jugadores')}`, deEquipo(i), { mas: enlace('#goleadores', 'Todo el grupo') }) : ''}
  ${ganchos.equipo?.(i) || (T ? panel('Tarjetas', cifras([[T.am, T.am === 1 ? 'amarilla' : 'amarillas'], [T.dob + T.roj, T.dob + T.roj === 1 ? 'expulsión' : 'expulsiones']], 2), { mas: enlace('#goleadores-tarjetas', 'Todas') }) : '')}
</div>`,
    cifras: () => `<div class="col">
  ${panel(camino(i), '<div data-graf="puesto"></div><p class="nota">Verde, ganado; amarillo, empatado; rojo, perdido.</p>')}
  ${panel('Gol a gol', '<div class="rueda" data-graf="gg"></div><p class="nota">Bolas llenas, los que marca; huecas, los que encaja. En medio, el rival.</p>')}
</div><div class="col">
  ${cuando(i)}
  ${rs.length ? panel('Rachas más largas', `<div class="lista" style="--n:${R[rs[0][0]].max}">${rs.map(([k, t]) => racha(R[k], t)).join('')}</div>`, { mas: enlace('#rachas', 'Todo el grupo') }) : ''}
</div>`
  }[ap]();
  const html = `${insignia(i, `<h1>${nomT(i)}</h1><p>${esc(e.n)}. ${esc(campo(i))}.</p><p><b>${May(puesto(f.pos))}</b> con ${plural(f.pts, 'punto', 'puntos')} en ${f.pj} partidos.</p>${forma(i, 6)}<div class="bots">${estrella(`equipo-${LIGA.id}-${i}`, { t: 'Favorito' })}${mio(i) ? '' : `<button class="bot sec" data-sigue="${i}">Poner en mi portada</button>`}${CASA && i === S.yo && i !== CASA ? `<button class="bot sec" data-sigue="${CASA}">Quitar de mi portada</button>` : ''}</div>${pestanas(APARTADOS.map(([k, t]) => [`equipo-${i}${k && `-${k}`}`, t]), `equipo-${arg}`)}`)}
<div class="cuerpo dos">${dentro}</div>`;
  const color = mio(i) ? 'var(--yo)' : 'var(--dato)', Q = porCuartos(S.actas, h);
  return { titulo: nom(i), nav: 'equipos', html, graf: { puesto: lineaPuesto(conRes(i), { color }), gg: golAgol(datosGol(i), { color }), cuando: espejo(TRAMOS.map((x, k) => ({ x, f: Q.f[k], c: Q.c[k], tip: `${May(tramo(k))}\nMarca ${Q.f[k]} y encaja ${Q.c[k]}` })), { color }), fin: barras(m.pos.map((v, n) => ({ x: n + 1, v, on: n < 5, tip: `${n + 1}.º: ${pc(v)}` })), { alto: 150, valores: false, titulo: 'Probabilidad de cada puesto final', color }) } };
}
