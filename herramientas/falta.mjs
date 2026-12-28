// ¿Hace falta volver a publicar? En las revisiones programadas sin novedades no se monta la web otra vez.
// Compara la fecha de los datos de aquí con la de los que hay en la web. Ante la duda, se publica.
// Uso en GitHub: node herramientas/falta.mjs >> "$GITHUB_OUTPUT"
import { datos, direccion } from './comun.mjs';

const aqui = datos().hecho.actualizado; let alli = null;
if (process.env.GITHUB_EVENT_NAME === 'schedule') {
  try { const r = await fetch(`${direccion()}datos/liga.json?${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(20000) }); if (r.ok) alli = (await r.json()).hecho?.actualizado ?? null; } catch { /* no contesta: se publica */ }
}
console.error(alli === aqui ? `La web ya está al día (${aqui}).` : `Hay que publicar: aquí ${aqui}, en la web ${alli ?? 'no se sabe'}.`);
console.log(`publica=${alli !== aqui}`);
