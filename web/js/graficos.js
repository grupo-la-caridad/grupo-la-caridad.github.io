// Gráficos en SVG dibujados al ancho real del hueco, con un globo de datos al tocar o pasar por encima.
import { esc } from './piezas.js';
import { archivo, esOficial } from './escudos.js';
const NS = 'http://www.w3.org/2000/svg';

/* ---------- montaje ---------- */
const vivos = new Map();
const mira = new ResizeObserver(es => {
  for (const e of es) { const w = Math.round(e.contentRect.width), d = vivos.get(e.target); if (d && w && w !== d.w) { d.w = w; pinta(e.target, d); } }
});
function pinta(el, d) { el.innerHTML = d.f(d.w); if (el.classList.contains('rueda')) el.scrollLeft = 1e5; } // los que no caben ruedan de lado y empiezan por lo último
export function monta(raiz, mapa) {
  for (const [el] of vivos) if (!el.isConnected) { mira.unobserve(el); vivos.delete(el); }
  for (const el of raiz.querySelectorAll('[data-graf]')) {
    const f = mapa[el.dataset.graf]; if (!f) continue;
    const s = getComputedStyle(el), d = { f, w: Math.round(el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)) || 340 };
    vivos.set(el, d); pinta(el, d); mira.observe(el);
  }
}
const svg = (w, h, s, titulo) => `<svg class="graf" xmlns="${NS}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(titulo)}">${s}</svg>`;
const f1 = v => v.toFixed(1);
const esq = (i, x, y, t) => `<${esOficial(i) ? `image href="${archivo(i, t)}"` : `use href="#e-${i}"`} x="${f1(x - t / 2)}" y="${f1(y - t * 7 / 12)}" width="${f1(t)}" height="${f1(t * 7 / 6)}"/>`;
const toque = (x, y, w, h, tip) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="transparent" tabindex="0" data-tip="${esc(tip)}"/>`;

/* ---------- puesto en la tabla, jornada a jornada ---------- */
// datos: [{ j, pos, r: 'G' | 'E' | 'P', tip }]
export function lineaPuesto(datos, { color = 'var(--yo)' } = {}) {
  return w => {
    const max = Math.min(16, Math.max(8, ...datos.map(d => d.pos + 1))), al = 22, n = datos.length, L = 32, R = datos[n - 1].pos > 9 ? 60 : 46, T = 6, h = T + al * max + 24;
    const x = i => L + (w - L - R) * (n > 1 ? i / (n - 1) : 0.5), y = p => T + al * (p - 0.5), an = (w - L - R) / Math.max(1, n - 1);
    let s = `<rect x="${L - 10}" y="${y(1) - al / 2}" width="${w - L - R + 20}" height="${al}" fill="var(--zona)" opacity=".2"/><rect x="${L - 10}" y="${y(2) - al / 2}" width="${w - L - R + 20}" height="${al * 4}" fill="var(--zona2)" opacity=".18"/>`;
    for (const p of [1, 5, 10, 16]) if (p <= max) s += `<line class="guia" x1="${L - 10}" x2="${w - R + 10}" y1="${y(p)}" y2="${y(p)}"/><text x="${L - 15}" y="${y(p) + 4.5}" text-anchor="end">${p}</text>`;
    s += `<path class="lin" stroke-width="2.5" stroke="${color}" d="${datos.map((d, i) => `${i ? 'L' : 'M'}${f1(x(i))} ${y(d.pos)}`).join('')}"/>`;
    const paso = Math.max(1, Math.ceil(30 / an));
    datos.forEach((d, i) => {
      const c = { G: 'var(--gana)', E: 'var(--empata)', P: 'var(--pierde)' }[d.r];
      s += c ? `<circle cx="${f1(x(i))}" cy="${y(d.pos)}" r="5" fill="${c}" stroke="var(--papel)" stroke-width="2"/>` : '';
      if ((n - 1 - i) % paso === 0) s += `<text x="${f1(x(i))}" y="${h - 4}" text-anchor="middle">J${d.j}</text>`;
    });
    const u = datos[n - 1]; s += `<text class="t" x="${f1(x(n - 1) + 14)}" y="${y(u.pos) + 7}" style="font-size:21px;font-weight:820;font-stretch:108%">${u.pos}.º</text>`;
    datos.forEach((d, i) => { s += toque(x(i) - an / 2, 0, an, h, d.tip); });
    return svg(w, h, s, 'Puesto en la tabla en cada jornada');
  };
}

/* ---------- todos los equipos a la vez ---------- */
// E: { id: [{ j, v }] }, destacados: [[id, color]]
export function madeja(E, destacados, { alto = 420, inverso = true, min = 1, max = 16, etiqueta, nombre, marcas = [1, 5, 10, 16] }) {
  return w => {
    const ids = Object.keys(E), n = E[ids[0]].length, ancho = w > 560, L = 26, R = ancho ? 128 : 40, T = 14, B = 26, h = alto, D = Object.fromEntries(destacados);
    const x = i => L + (w - L - R) * (n > 1 ? i / (n - 1) : 0.5), y = v => T + (h - T - B) * (inverso ? (v - min) / (max - min || 1) : 1 - (v - min) / (max - min || 1));
    const d = v => v.map((p, i) => `${i ? 'L' : 'M'}${f1(x(i))} ${f1(y(p.v))}`).join('');
    let s = '';
    for (const m of marcas) s += `<line class="guia" x1="${L}" x2="${w - R}" y1="${y(m)}" y2="${y(m)}"/><text x="${L - 7}" y="${y(m) + 4.5}" text-anchor="end">${m}</text>`;
    for (const k of ids) if (!D[k]) s += `<path class="lin" stroke="var(--gris)" stroke-width="1.5" d="${d(E[k])}"/>`;
    for (const [k, c] of destacados) s += `<path class="lin" stroke="var(--papel)" stroke-width="6" d="${d(E[k])}"/><path class="lin" stroke="${c}" stroke-width="3" d="${d(E[k])}"/>`;
    // los escudos del final se separan para no pisarse
    const et = ids.map(k => ({ k, y: y(E[k][n - 1].v) })).sort((a, b) => a.y - b.y), hue = 24;
    for (let i = 1; i < et.length; i++) if (et[i].y - et[i - 1].y < hue) et[i].y = et[i - 1].y + hue;
    const so = et[et.length - 1].y - (h - 13);
    if (so > 0) { et[et.length - 1].y -= so; for (let i = et.length - 2; i >= 0; i--) if (et[i + 1].y - et[i].y < hue) et[i].y = et[i + 1].y - hue; }
    for (const e of et) s += `<g${D[e.k] || !destacados.length ? '' : ' opacity=".55"'}>${esq(e.k, w - R + 22, e.y, 19)}</g>${ancho ? `<text x="${w - R + 38}" y="${e.y + 4.5}" ${D[e.k] ? 'class="t"' : ''}>${esc(nombre(e.k))}</text>` : ''}`;
    const an = (w - L - R) / Math.max(1, n - 1), paso = Math.max(1, Math.ceil(30 / an));
    for (let i = 0; i < n; i++) if ((n - 1 - i) % paso === 0) s += `<text x="${f1(x(i))}" y="${h - 4}" text-anchor="middle">J${E[ids[0]][i].j}</text>`;
    for (let i = 0; i < n; i++) s += toque(x(i) - an / 2, 0, an, h, `Jornada ${E[ids[0]][i].j}\n${destacados.map(([k]) => `${nombre(k)}: ${etiqueta(E[k][i])}`).join('\n')}`);
    return svg(w, h, s, 'Evolución por jornada');
  };
}

/* ---------- barras verticales ---------- */
// items: [{ x, v, tip, on }]
export function barras(items, { alto = 170, fmt = v => v, titulo = '', valores = true, color = 'var(--dato)', apagado = 'var(--dato2)' }) {
  return w => {
    const T = valores ? 24 : 6, B = 24, h = alto, n = items.length, m = Math.max(1e-9, ...items.map(i => i.v)), a = w / n, y = v => T + (h - T - B) * (1 - v / m);
    const paso = Math.max(1, Math.ceil((Math.max(1, ...items.map(i => String(i.x).length)) * 7 + 4) / a));
    let s = `<line class="eje" x1="0" x2="${w}" y1="${h - B + 0.5}" y2="${h - B + 0.5}"/>`;
    items.forEach((d, i) => {
      const bw = Math.min(40, a - 3), x = i * a + (a - bw) / 2, top = y(d.v), r = Math.min(3, bw / 2, Math.max(0, h - B - top));
      if (d.v > 0) s += `<path d="M${f1(x)} ${h - B}V${f1(top + r)}q0 ${-r} ${r} ${-r}h${f1(bw - 2 * r)}q${r} 0 ${r} ${r}V${h - B}z" fill="${d.on === false ? apagado : color}"/>`;
      if (valores && d.v > 0 && (a > 21 || d.on === true)) s += `<text class="t" x="${f1(x + bw / 2)}" y="${f1(top - 6)}" text-anchor="middle">${fmt(d.v)}</text>`;
      if ((n - 1 - i) % paso === 0) s += `<text x="${f1(x + bw / 2)}" y="${h - 6}" text-anchor="middle">${esc(d.x)}</text>`;
      s += toque(i * a, 0, a, h, d.tip);
    });
    return svg(w, h, s, titulo);
  };
}

/* ---------- opciones a lo largo de la liga ---------- */
// series: [{ id, color, v: [{ j, v }] }] con v entre 0 y 1
export function opciones(series, { alto = 230, nombre }) {
  return w => {
    const js = series[0].v.map(p => p.j), n = js.length, L = 46, R = 46, T = 12, B = 26, h = alto, x = i => L + (w - L - R) * (n > 1 ? i / (n - 1) : 0.5), y = v => T + (h - T - B) * (1 - v), an = (w - L - R) / Math.max(1, n - 1);
    let s = [0, 0.5, 1].map(v => `<line class="guia" x1="${L}" x2="${w - R + 8}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 7}" y="${y(v) + 4.5}" text-anchor="end">${v * 100}${v === 1 ? ' %' : ''}</text>`).join('');
    for (const q of series) s += `<path class="lin" stroke="${q.color}" stroke-width="3" d="${q.v.map((p, i) => `${i ? 'L' : 'M'}${f1(x(i))} ${f1(y(p.v))}`).join('')}"/><circle cx="${f1(x(n - 1))}" cy="${f1(y(q.v[n - 1].v))}" r="5" fill="${q.color}" stroke="var(--papel)" stroke-width="2"/>`;
    // las cifras del final se separan para no pisarse
    const et = series.map(q => ({ n: Math.round(q.v[n - 1].v * 100), y: y(q.v[n - 1].v) })).sort((a, b) => a.y - b.y);
    for (let i = 1; i < et.length; i++) if (et[i].y - et[i - 1].y < 18) et[i].y = et[i - 1].y + 18;
    const so = et[et.length - 1].y - (h - B); if (so > 0) for (const e of et) e.y -= so;
    for (const e of et) s += `<text class="t" x="${f1(x(n - 1) + 12)}" y="${f1(e.y + 5)}" style="font-size:16px">${e.n}</text>`;
    const paso = Math.max(1, Math.ceil(32 / an));
    js.forEach((j, i) => { if ((n - 1 - i) % paso === 0) s += `<text x="${f1(x(i))}" y="${h - 4}" text-anchor="middle">J${j}</text>`; s += toque(x(i) - an / 2, 0, an, h, `Tras la jornada ${j}\n${series.map(q => `${nombre(q.id)}: ${Math.round(q.v[i].v * 100)} %`).join('\n')}`); });
    return svg(w, h, s, 'Opciones de acabar entre los cinco primeros tras cada jornada');
  };
}

/* ---------- gol a gol ---------- */
// Una columna por partido, con el escudo del rival en medio. Arriba los marcados, abajo los encajados. l: [{ j, rival, gf, gc, tip }]
export function golAgol(l, { color = 'var(--yo)' } = {}) {
  return hueco => {
    const n = l.length || 1, w = hueco / n < 22 ? n * 24 : hueco, a = w / n, S = Math.min(30, a - 3), mf = Math.max(1, ...l.map(d => d.gf)), mc = Math.max(1, ...l.map(d => d.gc)), pg = Math.min(16, a * 0.6, 170 / Math.max(mf, mc)), r = pg / 2 - 0.8;
    const T = 20, y0 = T + pg * mf + 8 + S * 7 / 12, h = Math.round(y0 + S * 7 / 12 + 8 + pg * mc + 42);
    let s = '';
    l.forEach((d, i) => {
      const x = a * (i + 0.5), ya = y0 - S * 7 / 12 - 7, yb = y0 + S * 7 / 12 + 7;
      s += esq(d.rival, x, y0, S);
      for (let k = 0; k < d.gf; k++) s += `<circle cx="${f1(x)}" cy="${f1(ya - pg * (k + 0.5))}" r="${f1(r)}" fill="${color}"/>`;
      for (let k = 0; k < d.gc; k++) s += `<circle cx="${f1(x)}" cy="${f1(yb + pg * (k + 0.5))}" r="${f1(r - 0.8)}" fill="none" stroke="var(--suave)" stroke-width="1.6"/>`;
      if (d.gf) s += `<text class="t" x="${f1(x)}" y="${f1(ya - pg * d.gf - 5)}" text-anchor="middle">${d.gf}</text>`;
      if (d.gc) s += `<text x="${f1(x)}" y="${f1(yb + pg * d.gc + 14)}" text-anchor="middle">${d.gc}</text>`;
      if (a >= 28 || (n - 1 - i) % 2 === 0) s += `<text x="${f1(x)}" y="${h - 4}" text-anchor="middle">J${d.j}</text>`;
      s += toque(a * i, 0, a, h, d.tip);
    });
    return svg(w, h, s, 'Goles marcados y encajados en cada partido').replace('<svg ', `<svg style="max-width:none" `);
  };
}

/* ---------- ataque frente a defensa ---------- */
// pts: [{ id, x, y, t, tip, on }], ejes en escala logarítmica alrededor de 1
export function dispersion(pts, { alto = 380 } = {}) {
  return w => {
    const L = 6, R = 6, T = 26, B = 30, h = alto, lx = v => Math.log(v), X = pts.map(p => lx(p.x)), Y = pts.map(p => lx(p.y));
    const mx = Math.max(...X.map(Math.abs)) * 1.14, y0 = Math.min(...Y) - 0.17, y1 = Math.max(...Y) + 0.17;
    const x = v => L + 16 + (w - L - R - 32) * (lx(v) + mx) / (2 * mx), y = v => T + (h - T - B) * (lx(v) - y0) / (y1 - y0);
    let s = `<rect x="${f1(x(1))}" y="${T}" width="${f1(w - x(1))}" height="${f1(y(1) - T)}" fill="var(--zona)" opacity=".09"/><line class="eje" x1="${x(1)}" x2="${x(1)}" y1="${T}" y2="${h - B}"/><line class="eje" x1="0" x2="${w}" y1="${y(1)}" y2="${y(1)}"/>`;
    s += `<text x="${w - 2}" y="${h - 9}" text-anchor="end">marca más</text><text x="2" y="${h - 9}">marca menos</text><text x="2" y="15">encaja menos</text>`;
    const caja = [], S = p => p.on ? 30 : 24, orden = [...pts].sort((a, b) => (b.on ? 1 : 0) - (a.on ? 1 : 0) || a.y - b.y); let tx = '', encima = '';
    for (const p of orden) {
      const cx = x(p.x), cy = y(p.y), an = p.t.length * 6.7 + 4, q = S(p) / 2; let pos = null;
      for (const [dx, dy, anc] of [[q + 4, 4.5, 'start'], [-q - 4, 4.5, 'end'], [0, -q - 6, 'middle'], [0, q + 16, 'middle'], [q, q + 9, 'start'], [-q, -q - 2, 'end'], [q, -q - 2, 'start'], [-q, q + 9, 'end']]) {
        const xa = anc === 'start' ? cx + dx : anc === 'end' ? cx + dx - an : cx - an / 2, b = [xa, cy + dy - 11, xa + an, cy + dy + 3];
        if (b[0] < 0 || b[2] > w) continue;
        if (caja.some(c => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]) || pts.some(o => { const z = S(o) / 2; return o !== p && x(o.x) > b[0] - z && x(o.x) < b[2] + z && y(o.y) > b[1] - z && y(o.y) < b[3] + z; })) continue;
        pos = [dx, dy, anc]; caja.push(b); break;
      }
      const c = esq(p.id, cx, cy, S(p)); if (p.on) encima += c; else s += c;
      if (pos) tx += `<text class="halo${p.on ? ' t' : ''}" x="${f1(cx + pos[0])}" y="${f1(cy + pos[1])}" text-anchor="${pos[2]}">${esc(p.t)}</text>`;
      tx += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="18" fill="transparent" tabindex="0" data-tip="${esc(p.tip)}"/>`;
    }
    return svg(w, h, s + encima + tx, 'Ataque y defensa de cada equipo');
  };
}

/* ---------- puntos finales previstos ---------- */
// filas: [{ id, t, a, b, m, on, tip }]
export function intervalos(filas) {
  return w => {
    const L = 122, R = 34, al = 31, T = 4, B = 24, h = T + al * filas.length + B, lo = Math.min(...filas.map(f => f.a)), hi = Math.max(...filas.map(f => f.b)), x = v => L + (w - L - R) * (v - lo) / (hi - lo || 1);
    let s = '';
    for (let v = Math.ceil(lo / 20) * 20; v <= hi; v += 20) s += `<line class="guia" x1="${x(v)}" x2="${x(v)}" y1="${T}" y2="${h - B}"/><text x="${x(v)}" y="${h - 6}" text-anchor="middle">${v}</text>`;
    filas.forEach((f, i) => {
      const y = T + al * i + al / 2;
      s += `${esq(f.id, 12, y, 21)}<text ${f.on ? 'class="t" style="fill:var(--yo);font-size:14.5px"' : 'style="font-size:14.5px;fill:var(--tinta)"'} x="31" y="${y + 5}">${esc(f.t)}</text><line x1="${f1(x(f.a))}" x2="${f1(x(f.b))}" y1="${y}" y2="${y}" stroke="${f.on ? 'var(--yo)' : 'var(--dato2)'}" stroke-width="8"/><circle cx="${f1(x(f.m))}" cy="${y}" r="5" fill="var(--papel)" stroke="${f.on ? 'var(--yo)' : 'var(--dato)'}" stroke-width="3"/><text class="t" x="${f1(x(f.b) + 9)}" y="${y + 5}">${Math.round(f.m)}</text>${toque(0, y - al / 2, w, al, f.tip)}`;
    });
    return svg(w, h, s, 'Puntos finales previstos');
  };
}

/* ---------- mapa ---------- */
// Galicia, León y Cantabria, para que lo que rodea a Asturias por tierra no parezca mar
const VECINAS = [[-7.03, 43.556], [-7.5, 43.57], [-7.5, 42.5], [-4.2, 42.5], [-4.2, 43.35], [-4.55, 43.36], [-4.9, 43.3], [-6.9, 43.3], [-7, 43.5]];
// pts: [{ id, x: lon, y: lat, t, on, tip }], caja: [lon0, lon1, lat0, lat1], tierra: [[lon, lat]]
export function mapa(pts, { caja, tierra, recuadro = null, sinTexto = [], titulo = 'Mapa' }) {
  return w => {
    const [a0, a1, b0, b1] = caja, k = 0.7247, e = w / ((a1 - a0) * k), h = Math.round((b1 - b0) * e), x = v => (v - a0) * k * e, y = v => (b1 - v) * e, chico = w < 500;
    const traza = l => l.map(([a, b], i) => `${i ? 'L' : 'M'}${f1(x(a))} ${f1(y(b))}`).join('') + 'z';
    let s = `<path d="${traza(VECINAS)}" fill="var(--papel2)"/><path d="${traza(tierra)}" fill="var(--linea2)" stroke="var(--gris)" stroke-width="1.5" stroke-linejoin="round"/>`;
    const marco = recuadro ? [x(recuadro[0]), y(recuadro[3]), x(recuadro[1]), y(recuadro[2])] : null, ocupado = marco ? [marco] : []; let tx = '';
    if (marco) s += `<rect x="${f1(marco[0])}" y="${f1(marco[1])}" width="${f1(marco[2] - marco[0])}" height="${f1(marco[3] - marco[1])}" fill="none" stroke="var(--tinta)" stroke-width="1.5"/>`;
    const T = p => p.on ? chico ? 30 : 36 : sinTexto.includes(p.id) ? chico ? 13 : 19 : chico ? 21 : 28;
    for (const p of [...pts].sort((p, q) => (q.on ? 1 : 0) - (p.on ? 1 : 0))) {
      const cx = x(p.x), cy = y(p.y), an = p.t.length * 6.4 + 3, q = T(p) / 2; let pos = null;
      if (!sinTexto.includes(p.id)) for (const [dx, dy, anc] of [[q + 4, 4.5, 'start'], [-q - 4, 4.5, 'end'], [0, q + 15, 'middle'], [0, -q - 6, 'middle'], [q, q + 9, 'start'], [-q, q + 9, 'end'], [q, -q, 'start'], [-q, -q, 'end']]) {
        const xa = anc === 'start' ? cx + dx : anc === 'end' ? cx + dx - an : cx - an / 2, b = [xa, cy + dy - 11, xa + an, cy + dy + 3];
        if (b[0] < 0 || b[2] > w || b[1] < 0 || b[3] > h) continue;
        if (ocupado.some(c => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]) || pts.some(o => { const z = T(o) / 2; return o !== p && x(o.x) > b[0] - z && x(o.x) < b[2] + z && y(o.y) > b[1] - z && y(o.y) < b[3] + z; })) continue;
        pos = [dx, dy, anc]; ocupado.push(b); break;
      }
      s += esq(p.id, cx, cy, T(p));
      if (pos) tx += `<text class="halo${p.on ? ' t' : ''}" x="${f1(cx + pos[0])}" y="${f1(cy + pos[1])}" text-anchor="${pos[2]}">${esc(p.t)}</text>`;
      tx += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="16" fill="transparent" tabindex="0" data-tip="${esc(p.tip)}"/>`;
    }
    return svg(w, h, s + tx, titulo).replace('class="graf"', 'class="graf mapa"');
  };
}

/* ---------- globo de datos ---------- */
export function globos() {
  const g = document.getElementById('globo'); let t = 0;
  const pon = (el, x, y) => {
    g.textContent = el.dataset.tip; g.classList.add('ve'); const r = g.getBoundingClientRect();
    g.style.left = `${Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2))}px`; g.style.top = `${y - r.height - 16 < 8 ? y + 22 : y - r.height - 16}px`;
  };
  const quita = () => g.classList.remove('ve'), de = e => e.target.closest?.('[data-tip]');
  addEventListener('pointermove', e => { const el = de(e); if (el) { clearTimeout(t); pon(el, e.clientX, e.clientY); } else if (e.pointerType === 'mouse') quita(); });
  addEventListener('pointerdown', e => { const el = de(e); if (!el) return quita(); clearTimeout(t); pon(el, e.clientX, e.clientY); if (e.pointerType !== 'mouse') t = setTimeout(quita, 2600); });
  addEventListener('focusin', e => { const el = de(e); if (el?.matches(':focus-visible')) { const r = el.getBoundingClientRect(); pon(el, r.left + r.width / 2, r.top + Math.min(r.height / 2, 40)); } });
  addEventListener('focusout', quita); addEventListener('scroll', quita, true);
}
