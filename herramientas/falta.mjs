// ¿Hace falta volver a publicar? Al subir un cambio, siempre. En las revisiones también, porque la web dice cuándo se miró por última vez:
// solo se ahorra cuando las webs de origen no han contestado y todo sigue igual. Ante la duda, se publica.
// Uso en GitHub: node herramientas/falta.mjs >> "$GITHUB_OUTPUT"
import { datos, direccion } from './comun.mjs';

const sello = h => h ? `${h.actualizado}, revisado ${h.revisado}` : null, aqui = sello(datos().hecho); let alli = null;
if (process.env.GITHUB_EVENT_NAME === 'workflow_dispatch') {
  try { const r = await fetch(`${direccion()}datos/liga.json?${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(20000) }); if (r.ok) alli = sello((await r.json()).hecho); } catch { /* no contesta: se publica */ }
}
console.error(alli === aqui ? `La web ya está al día (${aqui}).` : `Hay que publicar: aquí ${aqui}; en la web, ${alli ?? 'no se sabe'}.`);
console.log(`publica=${alli !== aqui}`);
