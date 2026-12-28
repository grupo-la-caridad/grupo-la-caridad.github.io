// Peticiones a las webs de origen: de una en una, con pausas y diciendo siempre quién pregunta.
import { direccion } from './comun.mjs';

export const UA = `grupo-la-caridad/1.0 (+${direccion()})`, espera = ms => new Promise(r => setTimeout(r, ms));
const PAUSA = +(process.env.PAUSA ?? 1500); let pedidas = 0;
export async function pide(url, json = true) {
  for (let k = 1; ; k++) {
    try {
      if (pedidas++) await espera(PAUSA);
      const r = await fetch(url, { headers: { 'user-agent': UA, accept: json ? 'application/json' : 'text/html' }, signal: AbortSignal.timeout(45000) });
      if (r.status === 400 && json) return { fin: true }; // pedir una página que no existe
      if (!r.ok) throw new Error(`${r.status} en ${url}`);
      return json ? { d: await r.json(), paginas: +(r.headers.get('x-wp-totalpages') || 1) } : { d: await r.text() };
    } catch (e) { if (k === 3) throw e; await espera(5 * PAUSA * k); }
  }
}
