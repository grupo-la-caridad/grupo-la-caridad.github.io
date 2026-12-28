// Una La Mina del Fútbol de mentira, con los datos en el mismo orden que la de verdad y jugadores inventados, para probar sin conexión.
// Como servidor: node pruebas/mina.mjs [puerto]
import http from 'node:http';
import { partidos } from './partidos.mjs';

export const EQUIPO = { tap: 'Real Tapia', sal: 'Salas CD', ver: 'Versalles CF', pil: 'CD Pillarno', lla: 'Llaranes CF', pod: 'Podes CF', cam: 'CD Los Campos', car: 'La Caridad CF', his: 'Club Hispano B', boa: 'Boal CF', cas: 'UD Castros', mar: 'Marino Cudillero', rai: 'CD Raíces', bel: 'UD Belmonte', esp: 'UD La Espina', bar: 'Barcia CF B' };
const N1 = ['Ada', 'Beto', 'Ciro', 'Dora', 'Elio', 'Flora', 'Galo', 'Íñigo'], N2 = ['Inventado', 'Supuesto', 'Fingido', 'Ñandú', "O'Mentira", 'de la Nada', 'Postizo', 'Irreal'];
// ponen: { '14-pil-car': { x, y, f, h, gir } }: lo que esa web dice distinto. horas: los partidos sin jugar que ya tienen hora
export const lista = (ponen = {}, horas = p => p.h !== '12:00') => partidos.map(p => ({ ...p, h: p.x !== null || horas(p) ? p.h : null, ...ponen[`${p.j}-${p.a}-${p.b}`] }));
const dia = f => f.split('-').slice(1).reverse().join('/');
// Tres maneras de escribir lo mismo: una etiqueta por dato, con los comentarios que dejan algunos programas, y con el marcador partido y los nombres repetidos
export function paginaResultados(l = lista(), forma = 1) {
  const c = forma === 2 ? '<!-- -->' : '', nom = i => forma === 3 ? `<span class="corto">${EQUIPO[i]}</span><span class="largo">${EQUIPO[i]}</span>` : `<span>${EQUIPO[i]}</span>`;
  const mar = p => forma === 3 ? `<b>${p.x}</b><i>-</i><b>${p.y}</b>` : `<div>${p.x}${c}-${c}${p.y}</div>`;
  let s = `<!doctype html><html><head><title>Resultados</title><style>.x{color:red}</style><script>var a="Jornada 3 Real Tapia 9-9 Salas CD";</script></head><body><nav><a href="/3rffpa">3ª RFFPA</a></nav><main><h1>Resultados</h1><span>3ª RFFPA - G3</span>`;
  for (let j = 1; j <= 30; j++) {
    s += forma === 3 ? `<section><h2>Jornada <span>${j}</span></h2>` : `<section><h2>Jornada ${c}${j}</h2>`; if (j === 14) s += '<em>Actual</em>'; s += `<span>${dia(l.find(p => p.j === j).f)}/${l.find(p => p.j === j).f.slice(0, 4)}</span>`;
    for (const p of l.filter(q => q.j === j)) {
      const [a, b] = p.gir ? [p.b, p.a] : [p.a, p.b], q = p.gir ? { x: p.y, y: p.x } : p;
      s += p.x !== null ? `<div class="p">${nom(a)}${mar(q)}${nom(b)}<div><span>${dia(p.f)}</span><span>${p.h}</span></div></div>` : p.h ? `<div class="p">${nom(a)}<div>${p.h}</div>${nom(b)}<div><span>${dia(p.f)}</span></div></div>` : `<div class="p">${nom(a)}<div>vs</div>${nom(b)}</div>`;
    }
    s += '</section>';
  }
  return `${s}</main><footer>© 2026 La Mina del Fútbol</footer></body></html>`;
}
// Reparte los goles de cada equipo entre nombres inventados: [[nombre, equipo, goles]], con dos jugadores más que no han marcado
export function jugadores(l = lista()) {
  const o = [];
  for (const i in EQUIPO) { let g = l.reduce((s, p) => s + (p.x === null ? 0 : p.a === i ? p.x : p.b === i ? p.y : 0), 0), k = 0; while (g > 0) { const n = Math.min(g, Math.max(1, 9 - 2 * k)); o.push([`${N1[k % 8]} ${N2[(k / 8 + k) % 8 | 0]}`, i, n]); g -= n; k++; } o.push(['Zoe Suplente', i, 0], ['Yago Portero', i, 0]); }
  return o.sort((a, b) => b[2] - a[2]);
}
export const paginaGoleadores = (js = jugadores(), hasta = 13) => `<!doctype html><html><head><title>Estadísticas</title></head><body><main><h1>Estadísticas</h1>
<table><thead><tr><th>Equipo</th><th>Puntos</th></tr></thead><tbody><tr><td>Real Tapia</td><td>35</td></tr></tbody></table>
<h2>Estadísticas de Jugadores por Competición</h2><div id="de">Cargando datos...</div>
<table id="t"><thead><tr><th>Jugador</th><th>PJ</th><th>Min.</th><th>Goles <span>▼</span></th><th>TA</th><th>TR</th></tr></thead><tbody><tr><td colspan="6">Cargando plantilla de 3ª RFFPA - Grupo 3...</td></tr></tbody></table><div><span id="n">0 jugadores</span><button id="m" hidden>Mostrar más jugadores</button></div></main>
<script>const J = ${JSON.stringify(js.map(([n, e, g]) => [n, EQUIPO[e], g]))}; let v = 50; const pon = () => { document.querySelector('#t tbody').innerHTML = J.slice(0, v).map(j => '<tr><td><div>' + j[0] + '</div><div><img alt="' + j[1] + '" src="/escudo.png"><span>' + j[1] + '</span></div></td><td>9</td><td>700\\'</td><td><span>' + j[2] + '</span></td><td>4</td><td>1</td></tr>').join(''); document.querySelector('#n').textContent = 'Mostrando ' + Math.min(v, J.length) + ' de ' + J.length; document.querySelector('#m').hidden = v >= J.length; };
document.querySelector('#m').onclick = () => { v += 50; pon(); }; fetch('/jugadores.json').then(r => r.json()).then(() => setTimeout(() => { document.querySelector('#de').textContent = '3ª RFFPA - Grupo 3 · Hasta Jornada ${hasta}'; pon(); }, 400));</script></body></html>`;

export const sirveMina = ({ resultados = paginaResultados(), goleadores = paginaGoleadores(), puerto = 0 } = {}) => new Promise(ok => {
  const pedidas = [], s = http.createServer((q, r) => {
    const u = new URL(q.url, 'http://x'); pedidas.push([u.pathname, q.headers['user-agent']]); const da = (t, d) => r.writeHead(200, { 'content-type': `${t}; charset=utf-8` }).end(d);
    if (u.pathname === '/3rffpa-g3/resultados') return da('text/html', resultados); if (u.pathname === '/estadisticas' && u.searchParams.get('comp') === '3rffpa_gc') return da('text/html', goleadores); if (u.pathname === '/jugadores.json') return da('application/json', '[]');
    r.writeHead(404).end();
  }).listen(puerto, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}`, pedidas, suelta: () => s.unref(), cierra: () => { s.closeAllConnections(); s.close(); } }));
});
if (process.argv[1]?.endsWith('pruebas/mina.mjs')) console.log((await sirveMina({ puerto: +(process.argv[2] || 0) })).url);
