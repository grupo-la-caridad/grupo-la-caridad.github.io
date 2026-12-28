// Cálculos puros (sin página): clasificación, rachas, sanciones, modelo de goles y simulación.

export const pct = v => Math.round(v * 100);
export const orden = ps => [...ps].sort((p, q) => p.f < q.f ? -1 : p.f > q.f ? 1 : p.h < q.h ? -1 : p.h > q.h ? 1 : p.j - q.j);
export const jugado = p => p.x != null && p.y != null;

/* ---------- Clasificación ---------- */
export function tabla(partidos, ids, { sede = 'total', ultimos = 0 } = {}) {
  const T = Object.fromEntries(ids.map(i => [i, { id: i, pj: 0, g: 0, e: 0, p: 0, gf: 0, gc: 0, dg: 0, pts: 0 }]));
  const suma = (r, a, b) => {
    r.pj++; r.gf += a; r.gc += b; r.dg = r.gf - r.gc;
    if (a > b) { r.g++; r.pts += 3; } else if (a === b) { r.e++; r.pts++; } else r.p++;
  };
  const js = orden(partidos.filter(jugado));
  if (ultimos) {
    for (const i of ids) {
      js.filter(p => p.a === i || p.b === i).slice(-ultimos).forEach(p => suma(T[i], p.a === i ? p.x : p.y, p.a === i ? p.y : p.x));
    }
  } else for (const p of js) {
    if (T[p.a] && sede !== 'fuera') suma(T[p.a], p.x, p.y);
    if (T[p.b] && sede !== 'casa') suma(T[p.b], p.y, p.x);
  }
  const f = Object.values(T).sort((q, r) => r.pts - q.pts || r.dg - q.dg || r.gf - q.gf || (q.id < r.id ? -1 : 1));
  f.forEach((r, i) => { r.pos = i + 1; });
  return f;
}
export function evolucion(partidos, ids, hasta) {
  const E = Object.fromEntries(ids.map(i => [i, []]));
  for (let j = 1; j <= hasta; j++) for (const r of tabla(partidos.filter(p => p.j <= j), ids)) E[r.id].push({ j, pos: r.pos, pts: r.pts, dg: r.dg });
  return E;
}

/* ---------- Un equipo ---------- */
export function historial(partidos, id) {
  return orden(partidos.filter(p => jugado(p) && (p.a === id || p.b === id))).map(p => {
    const casa = p.a === id, gf = casa ? p.x : p.y, gc = casa ? p.y : p.x;
    return { p, casa, rival: casa ? p.b : p.a, gf, gc, r: gf > gc ? 'G' : gf === gc ? 'E' : 'P' };
  });
}
// Cada racha: `act`, la que lleva ahora; `max`, la más larga, y `l`, sus partidos (de dos iguales, la última)
export function rachas(h) {
  const c = {
    ganando: m => m.r === 'G', invicto: m => m.r !== 'P', empatando: m => m.r === 'E', sinGanar: m => m.r !== 'G', perdiendo: m => m.r === 'P',
    marcando: m => m.gf > 0, sinMarcar: m => m.gf === 0, aCero: m => m.gc === 0, encajando: m => m.gc > 0
  };
  const o = {};
  for (const k in c) {
    let act = 0, max = 0, n = 0, fin = 0;
    h.forEach((m, i) => { n = c[k](m) ? n + 1 : 0; if (n && n >= max) { max = n; fin = i + 1; } });
    for (let i = h.length - 1; i >= 0 && c[k](h[i]); i--) act++;
    o[k] = { act, max, l: h.slice(fin - max, fin) };
  }
  return o;
}
export function cifras(h) {
  const n = h.length || 1, s = f => h.filter(f).length;
  const gf = h.reduce((a, m) => a + m.gf, 0), gc = h.reduce((a, m) => a + m.gc, 0);
  return {
    n: h.length, gf, gc, gfm: gf / n, gcm: gc / n, aCero: s(m => m.gc === 0), sinMarcar: s(m => m.gf === 0),
    ptsm: h.reduce((a, m) => a + (m.r === 'G' ? 3 : m.r === 'E' ? 1 : 0), 0) / n
  };
}

/* ---------- Tarjetas y sanciones ---------- */
// tarjetas: [jornada, jugador, tipo, partidos]. A amarilla, C quinta amarilla, D doble amarilla, E roja directa, O sanción añadida.
export function fichas(tarjetas, partidos, jugadores) {
  const F = {};
  const por = {};
  for (const [j, id, t, k] of tarjetas) (por[id] ||= []).push({ j, t, k });
  for (const id in jugadores) {
    const eq = jugadores[id].e, mias = (por[id] || []).sort((a, b) => a.j - b.j);
    const f = { id, eq, am: 0, dob: 0, roj: 0, ciclo: 0, pend: 0, sanc: 0, baja: 0, jor: {}, lista: mias };
    for (const m of historial(partidos, eq)) {
      const cs = mias.filter(c => c.j === m.p.j);
      if (f.pend > 0 && !cs.length) { f.pend--; f.baja++; f.jor[m.p.j] = 'S'; }
      for (const c of cs) {
        if (c.t === 'A') { f.am++; f.ciclo++; }
        if (c.t === 'C') { f.am++; f.ciclo = 0; }
        if (c.t === 'D') f.dob++;
        if (c.t === 'E') f.roj++;
        if (c.k) { f.pend += c.k; f.sanc += c.k; }
        const v = f.jor[m.p.j] || '';
        f.jor[m.p.j] = v + c.t;
      }
    }
    f.aper = f.ciclo === 4;
    F[id] = f;
  }
  return F;
}

/* ---------- Modelo de goles: Poisson con ataque y defensa ---------- */
function resolver(A, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let m = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k;
    [A[i], A[m]] = [A[m], A[i]]; [b[i], b[m]] = [b[m], b[i]];
    for (let k = i + 1; k < n; k++) {
      const f = A[k][i] / A[i][i]; if (!f) continue;
      for (let c = i; c < n; c++) A[k][c] -= f * A[i][c];
      b[k] -= f * b[i];
    }
  }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; }
  return x;
}
export function ajustar(partidos, ids, lam = 3) {
  const n = ids.length, ix = Object.fromEntries(ids.map((t, i) => [t, i])), d = 2 + 2 * n, js = partidos.filter(jugado);
  const w = new Float64Array(d); w[0] = js.length ? Math.log(js.reduce((s, p) => s + p.x + p.y, 0) / js.length / 2 || 1) : 0;
  for (let it = 0; it < 60; it++) {
    const g = new Float64Array(d), H = Array.from({ length: d }, () => new Float64Array(d));
    const obs = (vars, y) => {
      let e = 0; for (const [k, s] of vars) e += s * w[k];
      const l = Math.exp(e);
      for (const [k, s] of vars) { g[k] += s * (y - l); for (const [m, t] of vars) H[k][m] += s * t * l; }
    };
    for (const p of js) {
      const a = ix[p.a], b = ix[p.b];
      obs([[0, 1], [1, 1], [2 + a, 1], [2 + n + b, -1]], p.x);
      obs([[0, 1], [2 + b, 1], [2 + n + a, -1]], p.y);
    }
    for (let k = 0; k < d; k++) { if (k > 1) { g[k] -= lam * w[k]; H[k][k] += lam; } H[k][k] += 1e-9; }
    const s = resolver(H, g); let mx = 0;
    for (let k = 0; k < d; k++) { const v = Math.max(-1, Math.min(1, s[k])); w[k] += v; mx = Math.max(mx, Math.abs(s[k])); }
    if (mx < 1e-9) break;
  }
  const at = {}, de = {};
  ids.forEach((t, i) => { at[t] = w[2 + i]; de[t] = w[2 + n + i]; });
  return { mu: w[0], casa: w[1], at, de };
}
export const esperados = (M, a, b) => [Math.exp(M.mu + M.casa + M.at[a] - M.de[b]), Math.exp(M.mu + M.at[b] - M.de[a])];
export const K = 20, RHO = -0.1;
const FAC = [1]; for (let i = 1; i < K; i++) FAC[i] = FAC[i - 1] * i;
export function rejilla(l1, l2) {
  const G = new Float64Array(K * K), a = [], b = []; let s = 0;
  for (let i = 0; i < K; i++) { a[i] = Math.exp(-l1) * l1 ** i / FAC[i]; b[i] = Math.exp(-l2) * l2 ** i / FAC[i]; }
  for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) {
    let v = a[i] * b[j];
    if (i < 2 && j < 2) v *= Math.max(0, i === 0 && j === 0 ? 1 - l1 * l2 * RHO : i === 0 ? 1 + l1 * RHO : j === 0 ? 1 + l2 * RHO : 1 - RHO);
    G[i * K + j] = v; s += v;
  }
  let p1 = 0, px = 0, p2 = 0;
  for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) { const v = G[i * K + j] /= s; if (i > j) p1 += v; else if (i === j) px += v; else p2 += v; }
  return { G, p1, px, p2 };
}
export function pronostico(M, a, b) {
  const [l1, l2] = esperados(M, a, b), r = rejilla(l1, l2), t = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) t.push([r.G[i * K + j], i, j]);
  t.sort((q, s) => s[0] - q[0]);
  const fav = r.p1 >= r.px && r.p1 >= r.p2 ? '1' : r.p2 >= r.px ? '2' : 'X';
  const de = s => t.find(([, i, j]) => s === '1' ? i > j : s === '2' ? i < j : i === j).slice(1);
  return { l1, l2, p1: r.p1, px: r.px, p2: r.p2, G: r.G, fav, top: t.slice(0, 5), de };
}
export const signo = p => p.x > p.y ? '1' : p.x < p.y ? '2' : 'X';

/* ---------- Simulación del resto de la liga ---------- */
function azar(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function simular({ partidos, ids, modelo, n = 10000, semilla = 2026, fijos = {}, foco = 'car', prox = null }) {
  const N = ids.length, ix = Object.fromEntries(ids.map((t, i) => [t, i])), r = azar(semilla), fi = ix[foco];
  const bp = new Int16Array(N), bf = new Int16Array(N), bc = new Int16Array(N), hx = new Int8Array(N * N).fill(-1), hy = new Int8Array(N * N).fill(-1);
  const pen = [];
  for (const p of partidos) {
    const a = ix[p.a], b = ix[p.b];
    if (jugado(p)) {
      bf[a] += p.x; bc[a] += p.y; bf[b] += p.y; bc[b] += p.x; hx[a * N + b] = p.x; hy[a * N + b] = p.y;
      if (p.x > p.y) bp[a] += 3; else if (p.x < p.y) bp[b] += 3; else { bp[a]++; bp[b]++; }
    } else {
      const { G } = rejilla(...esperados(modelo, p.a, p.b)), f = fijos[p.id], C = [], V = []; let s = 0;
      for (let k = 0; k < K * K; k++) {
        const i = k / K | 0, j = k % K; if (f && (f === '1' ? i <= j : f === '2' ? i >= j : i !== j)) continue;
        if (G[k] < 1e-7) continue; s += G[k]; C.push(s); V.push(k);
      }
      pen.push({ a, b, C: Float64Array.from(C, v => v / s), V: Uint16Array.from(V), id: p.id });
    }
  }
  const pos = ids.map(() => new Float64Array(N)), sum = new Float64Array(N), hist = ids.map(() => ({})), quinto = {}, porPts = {}, sig = { '1': [0, 0, 0], X: [0, 0, 0], '2': [0, 0, 0] };
  const P = new Int16Array(N), F = new Int16Array(N), D = new Int16Array(N), X = new Int8Array(N * N), Y = new Int8Array(N * N), o = new Array(N);
  const mini = new Int16Array(N), miniD = new Int16Array(N);
  for (let it = 0; it < n; it++) {
    P.set(bp); F.set(bf); D.set(bc); X.set(hx); Y.set(hy); let sg = null;
    for (const m of pen) {
      const u = r(), C = m.C; let lo = 0, hi = C.length - 1;
      while (lo < hi) { const md = lo + hi >> 1; if (C[md] < u) lo = md + 1; else hi = md; }
      const k = m.V[lo], x = k / K | 0, y = k % K, a = m.a, b = m.b;
      F[a] += x; D[a] += y; F[b] += y; D[b] += x; X[a * N + b] = x; Y[a * N + b] = y;
      if (x > y) P[a] += 3; else if (x < y) P[b] += 3; else { P[a]++; P[b]++; }
      if (m.id === prox) sg = x > y ? '1' : x < y ? '2' : 'X';
    }
    for (let i = 0; i < N; i++) { o[i] = i; mini[i] = 0; miniD[i] = 0; }
    o.sort((a, b) => P[b] - P[a]);
    // empates a puntos: primero los partidos entre los empatados, después la diferencia general
    for (let i = 0; i < N;) {
      let j = i + 1; while (j < N && P[o[j]] === P[o[i]]) j++;
      if (j - i > 1) {
        for (let q = i; q < j; q++) for (let s = i; s < j; s++) if (q !== s) {
          const a = o[q], b = o[s], x = X[a * N + b], y = Y[a * N + b]; if (x < 0) continue;
          miniD[a] += x - y; miniD[b] += y - x;
          if (x > y) mini[a] += 3; else if (x < y) mini[b] += 3; else { mini[a]++; mini[b]++; }
        }
        const t = o.slice(i, j).sort((a, b) => mini[b] - mini[a] || miniD[b] - miniD[a] || (F[b] - D[b]) - (F[a] - D[a]) || F[b] - F[a]);
        for (let q = i; q < j; q++) o[q] = t[q - i];
      }
      i = j;
    }
    let pf = 0;
    for (let k = 0; k < N; k++) { const i = o[k]; pos[i][k]++; sum[i] += P[i]; hist[i][P[i]] = (hist[i][P[i]] || 0) + 1; if (i === fi) pf = k; }
    quinto[P[o[4]]] = (quinto[P[o[4]]] || 0) + 1;
    const q = porPts[P[fi]] ||= [0, 0, 0]; q[0]++; if (pf < 5) q[1]++; if (pf === 0) q[2]++;
    if (sg) { sig[sg][0]++; if (pf < 5) sig[sg][1]++; if (pf === 0) sig[sg][2]++; }
  }
  const cuantil = (h, v) => { let s = 0; for (const k of Object.keys(h).map(Number).sort((a, b) => a - b)) { s += h[k]; if (s >= v * n) return k; } return 0; };
  const eq = {};
  ids.forEach((t, i) => {
    const p = Array.from(pos[i], v => v / n);
    eq[t] = { pos: p, camp: p[0], prom: p[1] + p[2] + p[3] + p[4], top5: p[0] + p[1] + p[2] + p[3] + p[4], pts: sum[i] / n, p10: cuantil(hist[i], .1), p90: cuantil(hist[i], .9), med: p.reduce((s, v, k) => s + v * (k + 1), 0) };
  });
  return { n, eq, quinto: cuantil(quinto, .5), porPts, sig };
}

/* ---------- A quién animar ---------- */
// Cuánto cambian las opciones de `foco` de acabar entre los `corte` primeros según termine cada partido de `mira`.
// Cada final de liga se juega una sola vez; después se cambia el signo de un partido y se vuelve a mirar la tabla.
// Al comparar siempre sobre la misma liga, la diferencia se debe a ese partido y no al azar del sorteo.
export function palancas({ partidos, ids, modelo, mira = [], n = 10000, semilla = 2026, foco = 'car', corte = 5 }) {
  const N = ids.length, ix = Object.fromEntries(ids.map((t, i) => [t, i])), r = azar(semilla), fi = ix[foco], SG = ['1', 'X', '2'];
  const bp = new Int16Array(N), bf = new Int16Array(N), bc = new Int16Array(N), hx = new Int8Array(N * N).fill(-1), hy = new Int8Array(N * N).fill(-1), pen = [];
  const saco = (G, f) => { const C = [], V = []; let s = 0; for (let k = 0; k < K * K; k++) { const i = k / K | 0, j = k % K; if ((f === '1' && i <= j) || (f === '2' && i >= j) || (f === 'X' && i !== j) || G[k] < 1e-7) continue; s += G[k]; C.push(s); V.push(k); } return { C: Float64Array.from(C, v => v / s), V: Uint16Array.from(V) }; };
  const saca = (q, u) => { const C = q.C; let lo = 0, hi = C.length - 1; while (lo < hi) { const md = lo + hi >> 1; if (C[md] < u) lo = md + 1; else hi = md; } return q.V[lo]; };
  for (const p of partidos) {
    const a = ix[p.a], b = ix[p.b];
    if (jugado(p)) {
      bf[a] += p.x; bc[a] += p.y; bf[b] += p.y; bc[b] += p.x; hx[a * N + b] = p.x; hy[a * N + b] = p.y;
      if (p.x > p.y) bp[a] += 3; else if (p.x < p.y) bp[b] += 3; else { bp[a]++; bp[b]++; }
    } else { const { G } = rejilla(...esperados(modelo, p.a, p.b)), w = mira.includes(p.id); pen.push({ a, b, id: p.id, todo: saco(G), s: w ? SG.map(f => saco(G, f)) : null, k: 0, u: 0, n: [0, 0, 0] }); }
  }
  const P = new Int16Array(N), F = new Int16Array(N), D = new Int16Array(N), X = new Int8Array(N * N), Y = new Int8Array(N * N), ig = new Int8Array(N), mp = new Int16Array(N), md_ = new Int16Array(N), del = new Float64Array(N);
  const pon = (m, k, t) => { const x = k / K | 0, y = k % K, a = m.a, b = m.b; F[a] += t * x; D[a] += t * y; F[b] += t * y; D[b] += t * x; if (x > y) P[a] += 3 * t; else if (x < y) P[b] += 3 * t; else { P[a] += t; P[b] += t; } if (t > 0) { X[a * N + b] = x; Y[a * N + b] = y; } };
  // ¿Entra? Con `cuenta`, además, quién acaba por delante
  const entra = cuenta => {
    let mas = 0, e = 0; const pf = P[fi];
    for (let i = 0; i < N; i++) { if (P[i] > pf) { mas++; if (cuenta) del[i]++; } else if (P[i] === pf) ig[e++] = i; }
    if (!cuenta) { if (mas >= corte) return 0; if (mas + e <= corte) return 1; }
    if (e > 1) {
      for (let q = 0; q < e; q++) mp[ig[q]] = md_[ig[q]] = 0;
      for (let q = 0; q < e; q++) for (let s = 0; s < e; s++) if (q !== s) { const a = ig[q], b = ig[s], x = X[a * N + b], y = Y[a * N + b]; if (x < 0) continue; md_[a] += x - y; md_[b] += y - x; if (x > y) mp[a] += 3; else if (x < y) mp[b] += 3; else { mp[a]++; mp[b]++; } }
      for (let q = 0; q < e; q++) { const i = ig[q]; if (i === fi) continue; const d = mp[i] - mp[fi] || md_[i] - md_[fi] || (F[i] - D[i]) - (F[fi] - D[fi]) || F[i] - F[fi] || (i < fi ? 1 : -1); if (d > 0) { mas++; if (cuenta) del[i]++; } }
    }
    return mas < corte ? 1 : 0;
  };
  const vistos = pen.filter(m => m.s); let base = 0;
  for (let it = 0; it < n; it++) {
    P.set(bp); F.set(bf); D.set(bc); X.set(hx); Y.set(hy);
    for (const m of pen) { m.u = r(); m.k = saca(m.todo, m.u); pon(m, m.k, 1); }
    base += entra(true);
    for (const m of vistos) {
      pon(m, m.k, -1);
      for (let q = 0; q < 3; q++) { const k = saca(m.s[q], m.u); pon(m, k, 1); m.n[q] += entra(false); pon(m, k, -1); }
      pon(m, m.k, 1);
    }
  }
  return { n, base: base / n, por: Object.fromEntries(vistos.map(m => [m.id, { '1': m.n[0] / n, X: m.n[1] / n, '2': m.n[2] / n }])), delante: Object.fromEntries(ids.filter(i => i !== foco).map(i => [i, del[ix[i]] / n])) };
}

/* ---------- Aciertos ---------- */
// Aciertos del modelo jornada a jornada, usando solo lo jugado antes de cada una
export function comprobarModelo(partidos, ids, desde = 6) {
  const R = []; const js = partidos.filter(jugado), max = Math.max(0, ...js.map(p => p.j));
  for (let j = desde; j <= max; j++) {
    const M = ajustar(js.filter(p => p.j < j), ids), l = js.filter(p => p.j === j); if (!l.length) continue;
    R.push({ j, n: l.length, ok: l.filter(p => pronostico(M, p.a, p.b).fav === signo(p)).length });
  }
  return R;
}
