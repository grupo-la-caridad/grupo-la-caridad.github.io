// Lo que puede pasar: opciones de cada uno, a quién animar, la quiniela y el cara a cara.
import { S, N, IDS, nom, nomT, largo, el, al, del, pc, n1, plural, lista as enLista, puesto, pron, sim, historia, apoyos, metaDe, proximos, jornada, fCorta, previo } from '../liga.js';
import { esc, titulo, pestanas, panel, barra, barraEq, mio, fila, lista, cifras, diverge, selector, reparto, colores, May, suyo } from '../piezas.js';
import { opciones as gOpciones, intervalos, barras } from '../graficos.js';
import { escudo } from '../escudos.js';
import { tablaHtml } from './tabla.js';
import { comparacion } from './partido.js';
import { ui, ganchos, marcas } from '../ui.js';

const PEST = [['prevision', 'Cómo puede acabar'], ['animar', 'A quién animar'], ['quiniela', '¿Y si…?'], ['comparar', 'Cara a cara']];
const veces = v => { const n = Math.round(v * 10); return n >= 10 ? 'casi siempre' : n <= 0 ? 'casi nunca' : `${n} de cada 10 veces`; };
const NUME = ['', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];

export function prevision() {
  const m = sim(), o = [...IDS].sort((a, b) => m.eq[b].pts - m.eq[a].pts), c = [...IDS].sort((a, b) => m.eq[b].camp - m.eq[a].camp)[0], pr = [...IDS].sort((a, b) => m.eq[b].top5 - m.eq[a].top5).filter(i => m.eq[i].top5 > 0.005), H = historia();
  const M2 = { ...S.modelo, at: { ...S.modelo.at, medio: 0 }, de: { ...S.modelo.de, medio: 0 } };
  const ap = Object.fromEntries(IDS.map(i => [i, proximos(i).map(p => { const q = p.a === i ? N.pronostico(M2, 'medio', p.b) : N.pronostico(M2, p.a, 'medio'); return q.px + 3 * (p.a === i ? q.p1 : q.p2); })])), todos = IDS.flatMap(i => ap[i]), md = todos.reduce((a, v) => a + v, 0) / (todos.length || 1);
  const cal = IDS.map(i => [i, ap[i].reduce((a, v) => a + v - md, 0)]).sort((a, b) => b[1] - a[1]), fin = !todos.length;
  const lucha = H ? [...IDS].sort((a, b) => (b === S.yo) - (a === S.yo) || Math.abs(m.eq[a].top5 - 0.5) - Math.abs(m.eq[b].top5 - 0.5)).slice(0, 3) : [];
  const COL = ['var(--yo)', 'var(--s2)', 'var(--s3)'];
  const html = `${titulo(fin ? 'La liga ha terminado' : 'Cómo puede acabar', fin ? `${nomT(S.tabla[0].id)}, campeón con ${S.tabla[0].pts} puntos.` : `${nomT(c)} acaba primero ${veces(m.eq[c].camp)}. El quinto puesto sale, de media, con ${m.quinto} puntos.`, { pest: pestanas(PEST, 'prevision') })}
<div class="cuerpo dos"><div class="col">
  ${panel('Entre los cinco primeros', `<div>${pr.map(i => barraEq(i, m.eq[i].top5, 1, pc(m.eq[i].top5))).join('')}</div><p class="nota">Asciende el primero; del segundo al quinto juegan la promoción. Es lo que sale al jugar ${m.n.toLocaleString('es-ES')} veces lo que falta de liga, según lo que marca y encaja cada uno. No sabe de lesiones ni de fichajes.</p>`)}
  ${H && H.length > 2 ? panel('Cómo han cambiado las opciones', `<div data-graf="hi"></div><p class="clave">${lucha.map((i, k) => `<span><i class="bola" style="--c:${COL[k]}"></i>${nomT(i)}</span>`).join('')}</p><p class="nota">Opciones de acabar entre los cinco primeros tras cada jornada, calculadas solo con lo que se sabía entonces.</p>`) : ''}
  ${panel('En qué puesto acaba cada uno', `<div class="calor fino" style="grid-template-columns:auto repeat(16,minmax(0,1fr))"><span></span>${Array.from({ length: 16 }, (_, k) => `<span class="h">${k + 1}</span>`).join('')}${o.map(i => `<a class="r${mio(i) ? ' yo' : ''}" href="#equipo-${i}" aria-label="${esc(nom(i))}">${escudo(i, 21)}<span class="solo-ancho-i">${nomT(i)}</span></a>${m.eq[i].pos.map((v, k) => `<span class="c" data-tip="${esc(nom(i))}, ${k + 1}.º: ${pc(v)}" style="${v >= 0.005 ? `background:color-mix(in srgb,var(--${mio(i) ? 'yo' : 'dato'}) ${Math.round(12 + 88 * Math.min(1, v / 0.6))}%,var(--papel))` : ''}"></span>`).join('')}`).join('')}</div><p class="nota">Cuanto más intenso, más probable. Toca una casilla para ver el porcentaje.</p>`)}
</div><div class="col">
  ${panel('Puntos al final', '<div data-graf="int"></div><p class="nota">La barra cubre ocho de cada diez finales; el círculo y el número, la media.</p>')}
  ${fin ? '' : panel(`El calendario ayuda ${esc(al(cal[0][0]))}`, `<p>Puntos de más o de menos que daría a un equipo medio lo que le queda a cada uno.</p>${diverge(cal)}`)}
</div></div>`;
  return { titulo: 'Previsión', nav: 'prevision', html, graf: { int: intervalos(o.map(i => ({ id: i, t: nom(i), a: m.eq[i].p10, b: m.eq[i].p90, m: m.eq[i].pts, on: mio(i), tip: `${largo(i)}\nMedia ${n1(m.eq[i].pts)} puntos\nEntre ${m.eq[i].p10} y ${m.eq[i].p90}` }))), hi: H && gOpciones(lucha.map((i, k) => ({ id: i, color: COL[k], v: H.map(x => ({ j: x.j, v: x.t[i] })) })).reverse(), { nombre: nom }) } };
}

/* ---------- a quién animar ---------- */
const finLiga = k => ({ titulo: 'Previsión', nav: 'prevision', html: `${titulo('La liga ha terminado', `${May(el(S.yo))} acaba ${puesto(S.fila[S.yo].pos)} con ${plural(S.fila[S.yo].pts, 'punto', 'puntos')}.`, { pest: pestanas(PEST, k) })}<div class="cuerpo">${panel('', '<div class="bots"><a class="bot" href="#tabla">Ver la clasificación</a></div>')}</div>` });
export function animar() {
  const i = S.yo, A = apoyos(i); if (!A) return finLiga('animar');
  const { mios, otros, igual, base } = A, mt = metaDe(i), px = A.prox, casa = px.a === i, riv = casa ? px.b : px.a, mio1 = mios.find(x => x.p.id === px.id && x.va >= 0.01), v = [...mios, ...otros].filter(x => x.va >= 0.01), quieto = !v.length, con = otros.filter(x => x.con).map(x => x.con), Q = nomT(i);
  // Dos escalas: la de sus partidos y la de los demás, que mueven bastante menos
  const escala = l => { const lo0 = Math.min(base, ...l.map(x => x.mal)), hi0 = Math.max(base, ...l.map(x => x.bien)), ho = (hi0 - lo0) * 0.22 || 0.1, lo = lo0 - ho, hi = hi0 + ho; return n => `${(100 * (n - lo) / (hi - lo)).toFixed(2)}%`; }, XS = [escala(mios), escala(otros)];
  const rango = (x, X = XS[+!mios.includes(x)]) => `<span class="rango" style="--a:${X(Math.min(x.mal, base))};--h:${X(base)};--b:${X(Math.max(x.bien, base))}"><i class="mal"></i><i class="bien"></i><u></u><span class="x">${pc(x.mal)}</span><span class="y">${pc(x.bien)}</span></span>`;
  const filaA = x => `<a class="anima" href="#partido-${x.p.id}">${x.con ? escudo(x.con, 44) : `<span class="par">${escudo(x.p.a, 26)}${escudo(x.p.b, 26)}</span>`}<span class="q"><b class="${x.con === i ? 'yo' : ''}">${x.con ? nomT(x.con) : `${nomT(x.p.a)} y ${nomT(x.p.b)}`}</b><span>${x.con ? `si gana ${esc(al(x.contra))}` : 'si empatan'}${mios.includes(x) ? '' : ` (${pc(x.prob)})`}, ${fCorta(x.p.f)}</span></span>${rango(x)}</a>`;
  // Con quién se juega las plazas que quedan entre los cinco primeros
  const m = sim(), top = mt.k === 'top5', fijos = IDS.filter(k => m.eq[k].top5 >= 0.85), pelean = IDS.filter(k => m.eq[k].top5 > 0.03 && m.eq[k].top5 < 0.85), pl = 5 - fijos.length, lucha = top && pelean.includes(i) && pl > 0 && pelean.length > 1;
  const cerca = (lucha ? pelean.filter(k => k !== i) : IDS.filter(k => k !== i && A.delante[k] > 0.03 && A.delante[k] < 0.97)).sort((a, b) => A.delante[b] - A.delante[a]).slice(0, 8);
  const dir = N.orden(S.partidos.filter(p => !N.jugado(p) && ((p.a === i && cerca.includes(p.b)) || (p.b === i && cerca.includes(p.a)))));
  const h1 = quieto ? base > 0.5 ? 'Casi seguro' : 'Casi imposible' : con.length ? `Esta jornada, con ${esc(enLista(con.slice(0, 3).map(nomT)))}` : 'Esta jornada solo cuenta lo suyo';
  const p1 = quieto ? `Ningún resultado de esta jornada cambia ya las opciones ${esc(del(i))} ${mt.de}: ${pc(base)}.` : con.length ? `De los demás partidos, ${con.length > 1 ? 'los suyos son los que más cuentan' : 'el suyo es el que más cuenta'} para que ${esc(el(i))} pueda ${mt.t}.` : `Ningún otro partido cambia de verdad las opciones ${esc(del(i))}.`;
  const html = `${titulo(h1, p1, { pest: pestanas(PEST, 'animar') })}
<div class="cuerpo dos"><div class="col">
  ${quieto ? panel('Lo que falta de la jornada', lista(N.orden([...mios, ...igual].map(x => x.p)), p => fila(p))) : `
  ${mio1 ? panel(`${!otros.length || mio1.peso > otros[0].peso ? 'Lo que más pesa: ganar' : 'Lo suyo'} ${esc(casa ? al(riv) : `en el campo ${del(riv)}`)}`, `<p>Si gana, ${Q} pasa del ${pc(base)} al ${pc(mio1.v[casa ? '1' : '2'])}. Si empata, se queda en el ${pc(mio1.v.X)}, y si pierde baja al ${pc(mio1.v[casa ? '2' : '1'])}.</p><div class="lista">${mios.map(x => filaA(x)).join('')}</div>`) : ''}
  ${otros.length ? panel('Los que más ayudan', `<div class="lista">${otros.map(x => filaA(x)).join('')}</div><p class="nota">Opciones ${esc(del(i))} ${mt.de}. La raya son las de hoy, ${pc(base)}, y la barra va del peor al mejor resultado de cada partido. Entre paréntesis, lo probable que es ese resultado.</p>`) : ''}
  ${igual.length ? panel('Estos dan igual', `${lista(N.orden(igual.map(x => x.p)), p => fila(p))}<p class="nota">Gane quien gane, sus opciones cambian menos de un punto.</p>`) : ''}`}
</div><div class="col">
  ${A.cara - A.cruz >= 0.02 ? panel(`Si todo sale de cara, ${pc(A.cara)}`, `${cifras([[pc(A.cruz), 'todo en contra'], [pc(base), 'hoy'], [pc(A.cara), 'todo de cara']], 3).replace('--m:3', '--n:3;--m:3')}<p class="nota">Contando los ${mios.length + otros.length + igual.length} partidos que quedan hasta el final de la jornada ${px.j}, el suyo incluido. Que salga todo a la vez es casi imposible.</p><div class="bots"><a class="bot sec" href="#quiniela">Probar resultados</a></div>`) : ''}
  ${cerca.length ? panel(lucha ? `${pl === 1 ? 'Queda una plaza' : `Quedan ${NUME[pl]} plazas`} para ${NUME[pelean.length] || pelean.length} equipos` : 'Quién puede acabar por delante', `${lucha && fijos.length ? `<p>${esc(enLista(fijos.map(nomT)))} ${fijos.length > 1 ? 'acaban' : 'acaba'} casi siempre entre los cinco primeros. Con estos se juega ${Q} lo que queda:</p>` : ''}<div>${cerca.map(k => barraEq(k, A.delante[k], 1, pc(A.delante[k]))).join('')}</div><p class="nota">Veces que cada uno acaba por delante ${esc(del(i))}.</p>`) : ''}
  ${dir.length ? panel(`Le ${dir.length === 1 ? 'queda' : 'quedan'} ${NUME[dir.length] || dir.length} ${dir.length === 1 ? 'duelo directo' : 'duelos directos'}`, lista(dir, p => suyo(p, i))) : ''}
</div></div>`;
  return { titulo: 'A quién animar', nav: 'prevision', html };
}

/* ---------- ¿y si…? ---------- */
export function tablaQuiniela(j) {
  const M = marcas(), ps = S.partidos.map(p => { if (N.jugado(p) || p.j > j) return p; const q = pron(p), [x, y] = q.de(M[p.id] || q.fav); return { ...p, x, y }; });
  return tablaHtml(N.tabla(ps.filter(p => p.j <= j || N.jugado(p)), IDS), { antes: Object.fromEntries(S.tabla.map(r => [r.id, r.pos])) });
}
export function resumenQuiniela() {
  const M = marcas(), ks = Object.keys(M).filter(k => S.porId[k]), pen = ks.filter(k => !N.jugado(S.porId[k])), mt = metaDe(S.yo);
  const v = pen.length ? N.simular({ partidos: S.partidos, ids: IDS, modelo: S.modelo, n: 5000, fijos: M }).eq[S.yo][mt.k] : mt.v;
  return `<b>${pc(v)}</b><span>${pen.length ? `Opciones ${esc(del(S.yo))} ${mt.de} si se ${pen.length === 1 ? 'cumple tu marca' : `cumplen tus ${pen.length} marcas`}. Hoy, ${pc(mt.v)}.` : `Opciones ${esc(del(S.yo))} ${mt.de}. Marca resultados y mira cómo cambian.`}</span>`;
}
function aciertos() {
  const M = marcas(), h = Object.keys(M).filter(k => S.porId[k] && N.jugado(S.porId[k])); if (!h.length) return '';
  const ok = h.filter(k => M[k] === N.signo(S.porId[k])).length, el_ = h.filter(k => { const p = S.porId[k]; return (p.j > 5 ? N.pronostico(previo(p.j), p.a, p.b) : pron(p)).fav === N.signo(p); }).length;
  return panel('Tus aciertos', cifras([[`${ok} de ${h.length}`, 'los tuyos'], [`${el_} de ${h.length}`, 'los del pronóstico']], 2));
}
export function quiniela(arg) {
  const js = [...new Set(S.partidos.filter(p => !N.jugado(p) || marcas()[p.id]).map(p => p.j))].sort((a, b) => a - b); if (!js.length) return finLiga('quiniela');
  const m = /^j(\d{1,2})$/.exec(arg || ''); if (m && js.includes(+m[1])) ui.qj = +m[1]; const j = js.includes(ui.qj) ? ui.qj : ui.qj = js.includes(S.jSig) ? S.jSig : js[0], M = marcas(), l = jornada(j);
  const V = N.comprobarModelo(S.partidos, IDS), ok = V.reduce((a, x) => a + x.ok, 0), nn = V.reduce((a, x) => a + x.n, 0);
  const pick = p => { const r = N.jugado(p) ? N.signo(p) : null, q = pron(p), P = { '1': q.p1, X: q.px, '2': q.p2 }, n = { '1': `Gana ${nom(p.a)}`, X: 'Empate', '2': `Gana ${nom(p.b)}` }; return `<div class="pick"><div class="e"><span>${escudo(p.a, 27)}${nomT(p.a)}</span><small>${r ? `${p.x}\u2013${p.y}` : fCorta(p.f)}</small><span>${nomT(p.b)}${escudo(p.b, 27)}</span></div><div class="tres">${['1', 'X', '2'].map(s => `<button data-marca="${s}" data-p="${p.id}" aria-pressed="${M[p.id] === s}" class="${r === s ? 'ok' : ''}" ${r ? 'disabled' : ''} aria-label="${esc(n[s])}, ${pc(P[s])}">${s}<small>${pc(P[s])}</small></button>`).join('')}</div></div>`; };
  const html = `${titulo('¿Y si pasa esto?', 'Marca los resultados que imaginas y se rehacen la tabla y las opciones.', { pest: pestanas(PEST, 'quiniela') })}
<div class="fijo"><div class="ancho" id="q-res">${resumenQuiniela()}</div></div>
<div class="cuerpo dos"><div class="col">${panel('', `<div class="fichas" role="group" aria-label="Jornada">${js.map(k => `<button class="ficha" data-qj="${k}" aria-pressed="${k === j}">J${k}</button>`).join('')}</div><div class="lista" style="display:grid">${l.map(pick).join('')}</div><div class="bots"><button class="bot sec" data-rellena="${j}">Rellenar con el pronóstico</button><button class="bot sec" data-borra="${j}">Borrar la jornada</button></div><p class="nota">${ganchos.quiniela?.() || 'Lo que marcas se guarda solo en este dispositivo.'}</p>`)}</div>
<div class="col">${aciertos()}${panel(`La tabla después de la jornada ${j}`, `<div id="q-tabla">${tablaQuiniela(j)}</div><p class="nota">Donde no marcas, vale el resultado más probable. Las flechas comparan con la tabla de hoy.</p>`)}${panel(`El pronóstico acierta ${ok} de ${nn}`, '<div data-graf="ac"></div><p class="nota">Aciertos de 1, X o 2 en cada jornada desde la sexta, con lo que se sabía antes de jugarla.</p>')}</div></div>`;
  return { titulo: '¿Y si…?', nav: 'prevision', html, graf: { ac: barras(V.map(x => ({ x: `J${x.j}`, v: x.ok, tip: `Jornada ${x.j}: ${x.ok} de ${x.n}` })), { alto: 150, titulo: 'Aciertos del pronóstico' }) } };
}

/* ---------- cara a cara ---------- */
export function comparar(arg) {
  if (IDS.includes(arg)) { ui.da = arg; ui.db = arg === S.yo ? null : S.yo; }
  const riv = S.prox ? (S.prox.a === S.yo ? S.prox.b : S.prox.a) : S.tabla[0].id, a = ui.da ||= S.yo, b = ui.db && ui.db !== a ? ui.db : ui.db = a === riv ? S.yo : riv;
  const ent = S.partidos.filter(p => (p.a === a && p.b === b) || (p.a === b && p.b === a)), qa = N.pronostico(S.modelo, a, b), qb = N.pronostico(S.modelo, b, a), xa = sim().eq[a], xb = sim().eq[b];
  const html = `${titulo('Cara a cara', '', { pest: pestanas(PEST, 'comparar'), antes: '' })}
<div class="cuerpo dos"><div class="col">${panel('', `<div class="careo"><span><a href="#equipo-${a}" aria-label="${esc(nom(a))}">${escudo(a, 92)}</a>${selector('da', a, { rotulo: '<span class="sr">Primer equipo</span>' })}</span><span><a href="#equipo-${b}" aria-label="${esc(nom(b))}">${escudo(b, 92)}</a>${selector('db', b, { rotulo: '<span class="sr">Segundo equipo</span>' })}</span></div>${comparacion(a, b)}<div class="frente" style="${colores(a, b)}"><div class="l" style="border-top:1px solid var(--linea2)"><b class="${xa.top5 < xb.top5 ? 'peor' : ''}">${pc(xa.top5)}</b><span class="t">Acabar entre los cinco primeros<span class="v"><i style="width:${100 * xa.top5}%"></i><i style="width:${100 * xb.top5}%"></i></span></span><b class="${xb.top5 < xa.top5 ? 'peor' : ''}">${pc(xb.top5)}</b></div></div>`)}</div>
<div class="col">${panel('Si jugaran hoy', `<h3>En el campo ${esc(del(a))}</h3>${reparto({ a, b }, qa)}<h3 style="margin-top:10px">En el campo ${esc(del(b))}</h3>${reparto({ a: b, b: a }, qb)}`)}${panel('Esta temporada', lista(N.orden(ent), p => fila(p, { barra: false, fecha: true })))}</div></div>`;
  return { titulo: `${nom(a)} y ${nom(b)}, cara a cara`, nav: 'prevision', html };
}
