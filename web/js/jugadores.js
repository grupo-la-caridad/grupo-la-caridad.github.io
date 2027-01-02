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
  const J = {}, leidos = partidos.filter(p => actas?.[p.id]?.v >= 3), porteros = new Set(leidos.flatMap(p => actas[p.id].l.map(l => l[0][0]?.[2])));
  for (const p of leidos) {
    const A = actas[p.id];
    A.l.forEach((lado, s) => lado.forEach((grupo, k) => { for (const [d, n, id] of grupo) {
      if (!id) continue; const j = J[id] ||= { id, n, l: [], dor: {} }, r = rato(id, !k, A), dentro = g => r && g[0] >= r[0] && g[0] <= r[1], [gf, gc] = s ? [p.y, p.x] : [p.x, p.y];
      if (n.length > j.n.length) j.n = n; j.e = s ? p.b : p.a; if (d) j.dor[d] = (j.dor[d] || 0) + 1; // a veces el acta trae solo el mote: vale el nombre más completo
      const g = A.g || [], suyos = g.filter(x => x[4] === id), tar = A.t.filter(t => t[4] === id), ex = tar.filter(t => t[2] !== 'a');
      j.l.push({ p, casa: !s, e: j.e, rival: s ? p.a : p.b, tit: !k, r, min: r ? minutos(r) : 0, g: suyos.filter(x => x[3] !== 'o').length, pen: suyos.filter(x => x[3] === 'p').length, pp: suyos.filter(x => x[3] === 'o').length,
        por: k ? !!r && (A.c.some(c => c[4] === id && c[5] === lado[0][0]?.[2]) || (porteros.has(id) && A.t.some(t => t[4] === lado[0][0]?.[2] && t[2] !== 'a' && t[0] <= r[0]))) : id === grupo[0][2], // el acta pone al portero el primero del once. Del banquillo lo es quien entra por él o, si lo expulsan, quien ya lo ha sido otro día: a veces el portero suplente sale de jugador de campo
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
// Los partidos en los que jugó de portero, los minutos y los goles que le metieron
export const dePortero = j => { const l = j.l.filter(m => m.por), s = k => l.reduce((a, m) => a + m[k], 0); return { n: l.length, min: s('min'), g: s('contra') }; };
// De mejor a peor, con el puesto de cada uno; los que empatan lo comparten
export function porOrden(l, valor, menosEsMejor) {
  const o = l.map(j => ({ j, v: valor(j) })).sort((a, b) => (menosEsMejor ? a.v - b.v : b.v - a.v) || a.j.pj - b.j.pj || a.j.n.localeCompare(b.j.n, 'es'));
  o.forEach((x, k) => { x.pos = k && o[k - 1].v === x.v ? o[k - 1].pos : k + 1; }); return o;
}

/* ---------- quién es quién ---------- */
// La Mina y los comunicados no llevan el número de ficha y escriben los nombres a su manera: «Dani Fulano» es Daniel Fulano
const APODO = { alex: 'alejandro', nacho: 'ignacio', pepe: 'jose', paco: 'francisco', kiko: 'francisco', kike: 'enrique', quique: 'enrique', charly: 'carlos', jony: 'jonathan', jonatan: 'jonathan', litos: 'carlos', javito: 'javier' };
const DOBLE = { juanjo: 'juan jose', juanky: 'juan carlos', juanma: 'juan manuel', juanpe: 'juan pedro', josema: 'jose manuel' };
const llano = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Si lo escrito en el buscador casa con un nombre: cada palabra, con el principio de alguna de las suyas
export const coincide = (q, n) => { const t = llano(n).split(/[^a-z0-9]+/), w = llano(q).split(/[^a-z0-9]+/).filter(Boolean); return w.length > 0 && w.every(x => t.some(y => y.startsWith(x) || y === APODO[x])); };
const PARTE = /^(de|del|la|las|los|da|do|dos|el|y)$/i;
const trozos = n => llano(n).replace(/[^a-z ]/g, ' ').split(' ').filter(t => t.length > 1 && !PARTE.test(t)).flatMap(t => DOBLE[t]?.split(' ') || t);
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

// «Ana María Diez» → ['Ana María', 'Diez']. De los nombres muy largos, solo el primero
export function enDos(n) {
  const t = n.trim().split(/\s+/); let k = t.length - 1; while (k > 1 && PARTE.test(t[k - 1])) k--;
  const a = t.slice(0, k).join(' '); return [a.length > 13 ? t[0] : a, t.slice(k).join(' ')];
}
// Hay equipos en los que el acta trae solo el nombre de pila, el mote o un apellido: el resto se toma de otra lista donde salga entero
export function conApellido(corto, entero) {
  const a = enDos(entero)[1]; return !entero.trim().includes(' ') ? corto : llano(corto) === llano(a) ? entero : `${corto} ${a}`;
}
export const mismoApellido = (a, b) => llano(enDos(a)[1]) === llano(enDos(b)[1]);

/* ---------- el once probable ---------- */
// Manda lo reciente: cada partido vale un 70 % del siguiente. Probado con lo ya jugado, contar más cosas no acierta más
const PESO = 0.7, CABEN = { def: 5, med: 5, del: 4 };
// Los partidos que se perdió cada uno por sanción: Map(id → [cuáles]). El de después de la quinta amarilla y, tras una roja, los que
// estuvo sin convocar, hasta tres: el acta no dice cuántos le cayeron, y más allá ya puede ser otra cosa
export function porSancion(l, lado) {
  const o = new Map(), am = {}, va = l.map((A, k) => new Set(A.l[lado[k]].flat().map(x => x[2])));
  l.forEach((A, k) => { for (const [, s, c, , id] of A.t || []) { if (!id || s !== lado[k]) continue; if (c === 'a') { am[id] = (am[id] || 0) + 1; if (am[id] % 5) continue; } for (let q = k + 1; q < l.length && q <= k + (c === 'a' ? 1 : 3) && !va[q].has(id); q++) o.set(id, [...new Set([...(o.get(id) || []), q])]); } });
  return o;
}
// Los diez primeros de la lista que caben: ni el portero ni más de los que entran en cada línea
function losDiez(l, por, linea) {
  const once = [], van = {}; for (const id of l) { const s = linea(id), k = s === 'ext' ? 'del' : s; if (id === por || once.length === 10 || (k && van[k] >= CABEN[k])) continue; once.push(id); if (k) van[k] = (van[k] || 0) + 1; }
  return once;
}
// historial: los partidos jugados del equipo, en orden. fuera: los que no pueden jugar. linea(id): su puesto, si se sabe, para no juntar a seis defensas.
// Devuelve { por, once: los diez de campo, duda: el otro portero, cerca: los tres siguientes, n, de(id): en cuántos de los n últimos fue titular }
export function onceProbable(actas, historial, { fuera = new Set(), linea = () => null } = {}) {
  const H = historial.filter(m => actas?.[m.p.id]?.v >= 3), lado = m => actas[m.p.id].l[m.casa ? 0 : 1], l = H.map(m => lado(m)[0].map(x => x[2])); if (l.length < 3) return null;
  const P = new Map(), C = new Map(); // el acta pone siempre primero al portero
  l.forEach((t, k) => t.forEach((id, n) => { if (!id || fuera.has(id)) return; const M = n ? C : P; M.set(id, (M.get(id) || 0) + PESO ** (l.length - 1 - k)); }));
  // Los partidos que uno se perdió por sanción no le cuentan en contra: es como si no se hubieran jugado
  const no = porSancion(H.map(m => actas[m.p.id]), H.map(m => m.casa ? 0 : 1)), peso = k => PESO ** (l.length - 1 - k), todo = l.reduce((a, _, k) => a + peso(k), 0);
  for (const [id, ks] of no) for (const M of [P, C]) if (M.has(id)) M.set(id, M.get(id) * todo / (todo - ks.reduce((a, k) => a + peso(k), 0)));
  const orden = M => [...M].sort((a, b) => b[1] - a[1]).map(x => x[0]), [por, ...otros] = orden(P), once = losDiez(orden(C), por, linea);
  if (!por || once.length < 10) return null;
  const de = id => l.filter((_, k) => !no.get(id)?.includes(k)).slice(-5).filter(t => t.includes(id)).length;
  return { por, once, duda: otros.find(id => de(id) > 1 && l.slice(-3).some(t => t[0] === id)) || 0, cerca: orden(C).filter(id => !once.includes(id) && id !== por && de(id)).slice(0, 3), n: Math.min(5, l.length), de };
}
// Los once que más veces han salido de titulares en toda la temporada; a igualdad, quien suma más minutos. Devuelve { por, once } o null si aún no hay once
export function onceIdeal(actas, historial, { min = () => 0, linea = () => null } = {}) {
  const P = new Map(), C = new Map(); for (const m of historial) { const A = actas?.[m.p.id]; if (A?.v >= 3) A.l[m.casa ? 0 : 1][0].forEach(([, , id], n) => { if (id) { const M = n ? C : P; M.set(id, (M.get(id) || 0) + 1); } }); }
  const orden = M => [...M].sort((a, b) => b[1] - a[1] || min(b[0]) - min(a[0])).map(x => x[0]), por = orden(P)[0], once = losDiez(orden(C), por, linea);
  return por && once.length === 10 ? { por, once } : null;
}
// Cuántos de los once acierta de media, probándolo en cada partido ya jugado solo con los de antes y sin los que ese día estaban sancionados
export function aciertoOnce(actas, historiales) {
  let bien = 0, n = 0;
  for (const h of historiales) {
    const H = h.filter(m => actas?.[m.p.id]?.v >= 3), no = porSancion(H.map(m => actas[m.p.id]), H.map(m => m.casa ? 0 : 1));
    H.forEach((m, k) => {
      const t = actas[m.p.id].l[m.casa ? 0 : 1][0].map(x => x[2]); if (k < 5 || t.length !== 11 || !t.every(Boolean)) return;
      const o = onceProbable(actas, H.slice(0, k), { fuera: new Set([...no].filter(([, ks]) => ks.includes(k)).map(([id]) => id)) }); if (o) { bien += [o.por, ...o.once].filter(id => t.includes(id)).length; n++; }
    });
  }
  return n ? bien / n : 0;
}
