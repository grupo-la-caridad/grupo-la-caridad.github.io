// Los equipos y los jugadores que ha marcado el visitante, de cualquier categoría. Se abre con la estrella de arriba.
import { LIGA, LIGAS, fDia, diasHasta, plural } from '../liga.js';
import { esc, panel, titulo, estrella, icono, gep, tinte } from '../piezas.js';
import { escudo } from '../escudos.js';
import { favoritos } from '../ui.js';
import { filaPartido, miles } from './jugador.js';
import { BALON } from './acta.js';

// Lo justo de cada categoría (su resumen.json). `null`: no ha llegado
const R = {};
export const ponResumen = (l, d) => { R[l] = d ?? R[l] ?? null; };
const partes = k => { const [t, l, i] = k.split('-'); return { k, t, l, i }; }, mios = t => favoritos().map(partes).filter(x => LIGAS[x.l] && x.t === t);
export const ligasFavoritas = () => [...new Set([...mios('equipo'), ...mios('jugador')].map(x => x.l))];

const adonde = (l, h) => `${l === LIGA.id ? '' : `./?liga=${l}`}#${h}`;
const quien = ({ k, l }, i, h, n, s) => `<div class="quien"><a href="${adonde(l, h)}">${escudo(i, 42)}<span><b>${n}</b><span>${s}</span></span></a>${estrella(k, { de: n })}</div>`;
const dia = f => ({ 0: 'hoy', 1: 'mañana' })[diasHasta(f)] || fDia(f);
function equipo(x) {
  const e = R[x.l].equipos[x.i]; if (!e) return '';
  const linea = (t, p, dcha) => p ? `<a class="pf" href="${adonde(x.l, `partido-${p.id}`)}"><span class="que">${t}</span>${escudo(p.r, 26)}<span class="q"><b>${p.n}</b><span>${p.a === x.i ? 'En casa' : 'Fuera'}, ${dia(p.f)}</span></span>${dcha(p)}</a>` : '';
  const res = p => { const [gf, gc] = p.a === x.i ? [p.x, p.y] : [p.y, p.x]; return `<span class="r">${gep(gf > gc ? 'G' : gf < gc ? 'P' : 'E')}${p.x}–${p.y}</span>`; };
  return `<article class="favo">${quien(x, x.i, `equipo-${x.i}`, e.n, `${LIGAS[x.l].c}, ${e.pos}.º con ${plural(e.pts, 'punto', 'puntos')}`)}${linea('Último', e.ult, res)}${linea('Próximo', e.prox, p => `<span class="r${p.h ? '' : ' sin'}">${p.h || 'Hora por<br>confirmar'}</span>`)}</article>`;
}
function jugador(x) {
  const j = R[x.l].jugadores[x.i], e = R[x.l].equipos[j?.e]; if (!j) return '';
  const cifra = (d, v, a, b) => `<span>${d}<b>${miles(v)}</b> ${v === 1 ? a : b}</span>`, m = j.m && { ...j.m, casa: e.acta.a === j.e, r: j.m.r && [j.m.r[0], j.m.r[1] ?? Infinity] }; // en el archivo, «hasta el final» va vacío
  return `<article class="favo" style="--t:${tinte(j.e)}">${quien(x, j.e, `jugador-${x.i}`, esc(j.n), `${e.n}, ${LIGAS[x.l].c}`)}${j.aviso ? `<p class="avi">${j.aviso}</p>` : ''}
  <p class="cif">${cifra(BALON, j.g, 'gol', 'goles')}${cifra('<i class="tar"></i>', j.am, 'amarilla', 'amarillas')}${j.ro ? cifra('<i class="tar r"></i>', j.ro, 'expulsión', 'expulsiones') : ''}${cifra('', j.pj, 'partido', 'partidos')}${cifra('', j.min, 'minuto', 'minutos')}</p>
  ${e.actas < 0.85 * e.pj ? `<p class="nota">De momento, contados ${e.actas} de los ${e.pj} partidos de su equipo.</p>` : ''}<p class="rot">${e.acta.id === e.ult.id ? 'Último partido' : 'Último partido con acta'}</p>${filaPartido(e.acta, j.e, m, { n: e.acta.n, href: adonde(x.l, `partido-${e.acta.id}`) })}</article>`;
}
// Lo que es de la federación y de La Mina va firmado y con enlace, como en las demás páginas
function firma(E, J) {
  const p = E.flatMap(x => { const e = R[x.l].equipos[x.i]; return e ? [e.ult, e.prox] : []; }).filter(Boolean), de = d => p.some(q => q.x === null && q.de === d), fed = [de('fed') && 'horarios', J.length && 'actas'].filter(Boolean).join(' y '), mina = [de('mina') && 'horarios', p.some(q => q.solo) && 'resultados'].filter(Boolean).join(' y '), a = (h, t) => `<a href="${h}" target="_blank" rel="noopener">${t}</a>`, May = t => t[0].toUpperCase() + t.slice(1);
  return fed || mina ? `<p class="nota">${[fed && `${May(fed)} de la ${a('https://www.asturfutbol.es/', 'Federación Asturiana')}.`, mina && `${May(mina)} de ${a(`https://www.laminadelfutbol.es/${LIGAS.g3.mina}`, 'La Mina del Fútbol')}.`].filter(Boolean).join(' ')}</p>` : '';
}
export function favoritosPag() {
  const E = mios('equipo'), J = mios('jugador'), l = ligasFavoritas(), da = html => ({ titulo: 'Favoritos', nav: 'favoritos', html: `${titulo('Favoritos')}<div class="cuerpo favos">${html}</div>` });
  const busca = `<div class="bots"><button class="bot sec" data-buscar>${icono('lupa')}Buscar para añadir</button></div>`;
  if (!l.length) return da(panel('Aún no tienes favoritos', `<p>Toca la estrella en la ficha de un equipo o de un jugador y lo verás siempre aquí: cómo quedó, cuándo juega y qué hizo en el último partido.</p><p>Puedes mezclar equipos y jugadores de todas las categorías.</p><div class="bots"><a class="bot" href="#equipos">Ver los equipos</a><button class="bot sec" data-buscar>${icono('lupa')}Buscar</button></div>`));
  if (l.some(k => R[k] === undefined)) return da('<section class="panel" style="min-height:60vh"><p class="nota">Un momento…</p></section>');
  const llegan = x => R[x.l], e = E.filter(llegan), j = J.filter(llegan), he = e.map(equipo).join(''), hj = j.map(jugador).join('');
  return da(`${he ? panel('Equipos', `<div class="lista">${he}</div>`) : ''}${hj ? panel('Jugadores', `<div class="lista">${hj}</div>`) : ''}<section class="panel todo">${l.some(k => !R[k]) ? '<p>No han llegado todos los datos. Comprueba la conexión y vuelve a entrar.</p>' : ''}${busca}${firma(e, j)}</section>`);
}
