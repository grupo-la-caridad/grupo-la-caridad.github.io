// Las cuentas de cada jugador, sacadas de las actas. Sin página, para poder probarlas.

// En el acta, la segunda amarilla de uno es otra amarilla más, sin decir que lo expulsan: aquí pasa a ser 'd'.
// Así salen las mismas cuentas que en los comunicados: una expulsión y ninguna amarilla de las que se acumulan
export function dobles(actas) {
  for (const A of Object.values(actas || {})) { const una = new Set(); for (const t of [...(A.t || [])].sort((a, b) => a[0] - b[0])) { const k = `${t[1]}-${t[4] || t[3]}`; if (t[2] !== 'a' || !(t[4] || t[3])) continue; if (una.has(k)) t[2] = 'd'; una.add(k); } }
  return actas;
}
// Cuánto jugó uno: [minuto en el que entra, minuto en el que sale], o null si no salió del banquillo
function rato(id, titular, A) {
  const en = titular ? 0 : A.c.find(c => c[4] === id)?.[0]; if (en === undefined) return null;
  const sale = A.c.find(c => c[5] === id && c[0] >= en)?.[0] ?? Infinity, roja = A.t.find(t => t[4] === id && t[2] !== 'a' && t[0] >= en)?.[0] ?? Infinity;
  return [en, Math.min(sale, roja)];
}
// El descuento no cuenta: un partido entero son 90. A quien entra al final se le pone uno
const minutos = ([en, sa]) => Math.max(1, Math.min(90, Math.floor(sa)) - Math.min(90, Math.floor(en)));

// Todos los jugadores, por su número de ficha: { id, n nombre, e equipo, d dorsal, l: [un partido en el que estuvo convocado], y los totales }
export function jugadores(actas, partidos) {
  const J = {};
  for (const p of partidos) {
    const A = actas?.[p.id]; if (!A || !(A.v >= 3)) continue;
    A.l.forEach((lado, s) => lado.forEach((grupo, k) => { for (const [d, n, id] of grupo) {
      if (!id) continue; const j = J[id] ||= { id, n, l: [], dor: {} }, r = rato(id, !k, A), dentro = g => r && g[0] >= r[0] && g[0] <= r[1], [gf, gc] = s ? [p.y, p.x] : [p.x, p.y];
      if (n.length > j.n.length) j.n = n; j.e = s ? p.b : p.a; if (d) j.dor[d] = (j.dor[d] || 0) + 1; // a veces el acta trae solo el mote: vale el nombre más completo
      const g = A.g || [], suyos = g.filter(x => x[4] === id), tar = A.t.filter(t => t[4] === id), ex = tar.filter(t => t[2] !== 'a');
      j.l.push({ p, casa: !s, e: j.e, rival: s ? p.a : p.b, tit: !k, r, min: r ? minutos(r) : 0, g: suyos.filter(x => x[3] !== 'o').length, pen: suyos.filter(x => x[3] === 'p').length, pp: suyos.filter(x => x[3] === 'o').length,
        am: ex.some(t => t[2] === 'd') ? 0 : tar.length - ex.length, ro: ex.length, hechos: [...suyos.map(x => [x[0], x[3] === 'o' ? 'o' : 'g']), ...tar.map(t => [t[0], t[2]])], res: gf > gc ? 'G' : gf < gc ? 'P' : 'E', con: g.filter(x => x[1] === s && dentro(x)).length, contra: g.filter(x => x[1] !== s && dentro(x)).length });
    } }));
  }
  for (const j of Object.values(J)) {
    const s = k => j.l.reduce((a, m) => a + m[k], 0); j.l.sort((a, b) => a.p.j - b.p.j); j.e = j.l.at(-1).e; j.d = +(Object.entries(j.dor).sort((a, b) => b[1] - a[1])[0]?.[0] || 0); delete j.dor;
    Object.assign(j, { conv: j.l.length, pj: j.l.filter(m => m.r).length, tit: j.l.filter(m => m.tit).length, min: s('min'), g: s('g'), pen: s('pen'), pp: s('pp'), am: s('am'), ro: s('ro'), con: s('con'), contra: s('contra') });
  }
  return J;
}

// Los goles de un equipo por cuartos de hora: { n partidos contados, f: [los que marca en cada uno de los seis], c: [los que encaja] }.
// El descuento va con el último cuarto de su parte: el 45.02 es el 45+2
export function porCuartos(actas, historial) {
  const o = { n: 0, f: Array(6).fill(0), c: Array(6).fill(0) };
  for (const m of historial) { const g = actas?.[m.p.id]?.g; if (!g) continue; o.n++; for (const [min, lado] of g) o[(lado === 0) === m.casa ? 'f' : 'c'][Math.min(5, Math.max(0, Math.ceil(Math.floor(min) / 15) - 1))]++; }
  return o;
}

// Los goles que marcó saliendo del banquillo y en cuántos partidos salió
export const deSuplente = j => { const l = j.l.filter(m => !m.tit && m.r); return { n: l.length, g: l.reduce((a, m) => a + m.g, 0) }; };
// De mejor a peor, con el puesto de cada uno; los que empatan lo comparten
export function porOrden(l, valor, menosEsMejor) {
  const o = l.map(j => ({ j, v: valor(j) })).sort((a, b) => (menosEsMejor ? a.v - b.v : b.v - a.v) || a.j.pj - b.j.pj || a.j.n.localeCompare(b.j.n, 'es'));
  o.forEach((x, k) => { x.pos = k && o[k - 1].v === x.v ? o[k - 1].pos : k + 1; }); return o;
}

/* ---------- quién es quién ---------- */
// La Mina y los comunicados no llevan el número de ficha y escriben los nombres a su manera: «Dani Burgue» es Daniel Burgue
const APODO = { alex: 'alejandro', nacho: 'ignacio', pepe: 'jose', paco: 'francisco', kiko: 'francisco', kike: 'enrique', quique: 'enrique', charly: 'carlos', jony: 'jonathan', jonatan: 'jonathan' };
const llano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Si lo escrito en el buscador casa con un nombre: cada palabra, con el principio de alguna de las suyas
export const coincide = (q, n) => { const t = llano(n).split(/[^a-z0-9]+/), w = llano(q).split(/[^a-z0-9]+/).filter(Boolean); return w.length > 0 && w.every(x => t.some(y => y.startsWith(x) || y === APODO[x])); };
const trozos = n => llano(n).replace(/[^a-z ]/g, ' ').split(' ').filter(t => t.length > 1 && !/^(de|del|la|las|los|da|do|dos|el|y)$/.test(t));
const igual = (a, b) => a === b || APODO[a] === b || APODO[b] === a || (Math.min(a.length, b.length) > 2 && (a.startsWith(b) || b.startsWith(a)));
const dentro = (a, b) => { const [c, l] = a.length <= b.length ? [a, [...b]] : [b, [...a]]; return c.every(t => { const k = l.findIndex(x => igual(t, x)); if (k >= 0) l.splice(k, 1); return k >= 0; }) && c.length; };
// lista: [{ n }] de un equipo; suyos: sus jugadores; mismos(x, j): si las cuentas de los dos son las mismas; todo: si ya están todas las actas.
// Devuelve Map(x → id). Va de lo más seguro a lo menos, y solo vale si no hay otro candidato: ante la duda, sin ficha
export function empareja(lista, suyos, mismos, todo) {
  const o = new Map(), L = lista.map(x => [x, trozos(x.n)]), J = suyos.map(j => [j, trozos(j.n)]), junto = a => a.join(' ');
  const reglas = [(a, b) => junto(a) === junto(b), (a, b) => dentro(a, b) > 1, ...(todo ? [(a, b, x, j) => mismos(x, j) && junto(a) === junto(b), (a, b, x, j) => mismos(x, j) && a.some(t => b.some(u => igual(t, u)))] : [])];
  // En algún equipo el acta trae solo el mote o un apellido: vale si nadie más del equipo lo comparte
  if (todo) reglas.push((a, b, x, j) => b.length === 1 && a.some(t => igual(t, b[0])) && !J.some(([k, c]) => k !== j && !o.has(x) && ![...o.values()].includes(k.id) && c.some(u => a.some(t => igual(t, u)))));
  for (const r of reglas) {
    const cogidos = new Set(o.values()), l = L.filter(([x]) => !o.has(x)), js = J.filter(([j]) => !cogidos.has(j.id)), pares = l.map(([x, a]) => [x, js.filter(([j, b]) => r(a, b, x, j)).map(([j]) => j.id)]);
    for (const [x, c] of pares) if (c.length === 1 && pares.filter(p => p[1].includes(c[0])).length === 1) o.set(x, c[0]);
  }
  return o;
}
