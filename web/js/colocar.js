// De qué juega cada uno cuando nadie lo ha dicho. El acta solo deja saber quién es el portero; los demás se deducen, y es una aproximación:
// por el dorsal (del 2 al 5, atrás; el 9, arriba), por los goles, por lo que les cambian, por quién entra por quién y porque en cada once hay
// unos cuatro defensas, tres medios y tres delanteros. Las cuentas salen de lo que pasa en las actas del grupo. Sin página, para poder probarlo.
const L = ['def', 'med', 'del'], GOL = [0.05, 0.14, 0.4], CAMBIO = [0.2, 0.36, 0.6], CUANTOS = [4, 3.2, 2.8];
const DORSAL = { 2: [20, 3, 1], 3: [22, 3, 1], 4: [19, 7, 1.5], 5: [18, 8, 1.5], 6: [7, 22, 3], 7: [2, 8, 19], 8: [3, 24, 5], 9: [1, 2, 28], 10: [1, 17, 18], 11: [3, 6, 22] };
const SALE = [[0.45, 0.2, 0.35], [0.22, 0.4, 0.38], [0.15, 0.3, 0.55]]; // de qué juega el que entra, según de qué jugaba el que sale
const suma = l => l.reduce((a, b) => a + b, 0), reparte = v => { const m = Math.max(...v), e = v.map(x => Math.exp(x - m)), t = suma(e); return e.map(x => x / t); };

// Devuelve Map(id → { p: [defensa, medio, delantero], de 0 a 1, d: su dorsal más repetido })
export function deduce(actas, historial, { sabidos = new Map(), sinDorsal = false } = {}) {
  const X = new Map(), onces = [], cambios = [], de = id => { if (!X.has(id)) X.set(id, { min: 0, g: 0, t: 0, c: 0, dor: {}, en: [] }); return X.get(id); };
  for (const m of historial) {
    const A = actas?.[m.p.id], s = m.casa ? 0 : 1; if (!(A?.v >= 3)) continue; const c = A.c.filter(x => x[1] === s && x[4] && x[5]);
    const l = A.l[s][0].slice(1).filter(x => x[2]); onces.push(l.map(x => x[2]));
    for (const [d, , id] of l) { const j = de(id), sale = c.find(x => x[5] === id)?.[0]; j.t++; j.min += Math.min(90, sale ?? 90); if (sale < 85) j.c++; if (d) j.dor[d] = (j.dor[d] || 0) + 1; }
    for (const x of c) { const j = de(x[4]); j.min += Math.max(1, 90 - Math.min(90, x[0])); if (x[0] > 0) cambios.push([x[5], x[4]]); }
    for (const [d, , id] of A.l[s][1]) if (id && X.has(id) && d) de(id).dor[d] = (de(id).dor[d] || 0) + 0.5;
    for (const g of A.g || []) if (g[1] === s && g[3] !== 'o' && g[3] !== 'p' && X.has(g[4])) X.get(g[4]).g++;
  }
  // Los equipos que salen siempre del 1 al 11 reparten el dorsal según el puesto: ahí pesa el doble
  const uno = [...X.values()].flatMap(j => Object.entries(j.dor)), fijo = suma(uno.filter(([d]) => d < 12).map(x => x[1])) < 0.6 * suma(uno.map(x => x[1])), peso = fijo ? 1.6 : 3;
  for (const j of X.values()) {
    const n = suma(Object.values(j.dor)); j.d = +(Object.entries(j.dor).sort((a, b) => b[1] - a[1])[0]?.[0] || 0);
    j.v = L.map((_, k) => 0.8 * (j.g * Math.log(GOL[k]) - GOL[k] * j.min / 90) + 0.7 * (j.c * Math.log(CAMBIO[k]) + (j.t - j.c) * Math.log(1 - CAMBIO[k])) + (n && !sinDorsal ? peso * suma(Object.entries(j.dor).map(([d, c]) => c * Math.log((DORSAL[d]?.[k] ?? 9) / 9))) / n : 0));
    j.p = reparte(j.v);
  }
  for (const [id, k] of sabidos) if (X.has(id)) { X.get(id).fijo = L.map(x => x === k ? 1 : 0); X.get(id).p = X.get(id).fijo; }
  for (let v = 0; v < 25; v++) {
    const mas = new Map([...X.keys()].map(id => [id, [0, 0, 0]])), en = new Map([...X.keys()].map(id => [id, [0, 0, 0]]));
    for (const o of onces) { // en cada once, lo que sobra o falta en cada línea
      const f = [1, 1, 1]; for (let r = 0; r < 6; r++) { const s = [0, 0, 0]; for (const id of o) { const p = X.get(id).p.map((x, k) => x * f[k] + 1e-9), t = suma(p); p.forEach((x, k) => { s[k] += x / t; }); } f.forEach((_, k) => { f[k] *= CUANTOS[k] * o.length / 10 / s[k]; }); }
      for (const id of o) mas.get(id).forEach((_, k, a) => { a[k] += Math.log(f[k]); });
    }
    for (const [sa, en2] of cambios) { const a = X.get(sa), b = X.get(en2); if (!a || !b) continue; L.forEach((_, k) => { en.get(en2)[k] += Math.log(suma(a.p.map((x, q) => x * SALE[q][k])) * 3); en.get(sa)[k] += Math.log(suma(b.p.map((x, q) => x * SALE[k][q])) * 3); }); }
    for (const [id, j] of X) if (!j.fijo) { const q = reparte(j.v.map((x, k) => x + (j.t ? mas.get(id)[k] / j.t : 0) + 0.4 * en.get(id)[k])); j.p = j.p.map((x, k) => (x + q[k]) / 2); }
  }
  return X;
}

/* ---------- los diez en el campo ---------- */
const DIBUJOS = [[4, 3, 3, 0], [4, 4, 2, 0], [3, 4, 3, 1.5], [4, 5, 1, 1.5], [5, 3, 2, 1.5], [3, 5, 2, 2], [4, 2, 4, 2]]; // y cuánto cuesta elegir uno menos corriente
function mejorReparto(ids, X) {
  let M = new Map([['0,0,0', [0, []]]]); // cuántos van en cada línea → [lo bien que encajan, la línea de cada uno]
  for (const id of ids) { const N = new Map(); for (const [k, [v, l]] of M) for (let q = 0; q < 3; q++) { const c = k.split(',').map(Number); c[q]++; if (c[q] > 5) continue; const w = v + Math.log(X.get(id).p[q] + 1e-4), o = N.get(`${c}`); if (!o || w > o[0]) N.set(`${c}`, [w, [...l, q]]); } M = N; }
  return DIBUJOS.map(([a, b, c, x]) => { const o = M.get(`${[a, b, c]}`); return o && [o[0] - x, o[1]]; }).filter(Boolean).sort((a, b) => b[0] - a[0])[0]?.[1];
}
// Del que va más por el centro al que va más por fuera; el dorsal dice el lado cuando es de los de siempre: 3 y 11, izquierda; 2 y 7, derecha
function enLinea(l, X, dentro) {
  const lado = id => [3, 11].includes(X.get(id).d) ? -1 : [2, 7].includes(X.get(id).d) ? 1 : 0, o = [];
  [...l].sort((a, b) => Math.abs(lado(a)) - Math.abs(lado(b)) || dentro(X.get(b)) - dentro(X.get(a))).forEach((id, k) => lado(id) > 0 || (!lado(id) && k % 2) ? o.push(id) : o.unshift(id));
  return o;
}
// puestos: { def, med, ext, del } con los números de ficha de los que ya se saben. Devuelve [delanteros, medios, defensas], cada línea de izquierda a derecha, y si es una deducción
// atras: { izq, der, lateral, central }, quién cubre cada banda y qué medios bajan a la defensa cuando falta gente
export function coloca(ids, actas, historial, puestos = {}, atras) {
  const sabe = new Map(Object.entries(puestos).flatMap(([k, l]) => l.map((id, n) => [id, [k, n]]))), linea = id => sabe.get(id)?.[0], arriba = k => k === 'ext' ? 'del' : k;
  if (!ids.some(id => !sabe.has(id))) {
    const de = k => ids.filter(id => linea(id) === k).sort((a, b) => sabe.get(a)[1] - sabe.get(b)[1]), ext = de('ext'), mitad = Math.ceil(ext.length / 2), med = de('med'); let def = de('def'), aprox = false;
    if (atras) {
      const I = def.filter(id => atras.izq.includes(id)), D = def.filter(id => atras.der.includes(id)), C = def.filter(id => !I.includes(id) && !D.includes(id)), quien = k => med.find(id => atras[k].includes(id));
      while (I.length + C.length + D.length < 4 && med.length > 3) {
        const lat = quien('lateral'), cen = quien('central'), banda = !D.length ? D : !I.length ? I : null, a = lat && banda && (C.length > 1 || !cen) ? [lat, banda] : cen ? [cen, C] : null; if (!a) break;
        a[1].push(a[0]); med.splice(med.indexOf(a[0]), 1); aprox = true;
      }
      def = [...I, ...C, ...D];
    }
    if (def.length < 3 && med.length > 3) { // con menos de tres atrás, alguno del medio jugó ese día de defensa: el que más se parece a uno
      const X = deduce(actas, historial), n = med.sort((a, b) => X.get(b).p[0] - X.get(a).p[0]).splice(0, 3 - def.length); def.push(...n); med.sort((a, b) => sabe.get(a)[1] - sabe.get(b)[1]); aprox = true;
    }
    return { filas: [[...ext.slice(0, mitad), ...de('del'), ...ext.slice(mitad)], med, def], aprox };
  }
  const X = deduce(actas, historial, { sabidos: new Map([...sabe].map(([id, [k]]) => [id, arriba(k)])) }), r = sabe.size ? null : mejorReparto(ids, X);
  const f = [[], [], []]; ids.forEach((id, n) => { const p = X.get(id).p; f[r ? r[n] : p.indexOf(Math.max(...p))].push(id); });
  return { filas: [enLinea(f[2], X, j => j.p[2] + (j.d === 9 ? 1 : 0)), enLinea(f[1], X, j => 1 - j.p[2] + (j.d === 6 ? 1 : 0)), enLinea(f[0], X, j => j.p[0])], aprox: true };
}
