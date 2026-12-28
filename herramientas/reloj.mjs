// El reloj de la web. GitHub se salta la mayoría de las horas programadas de un repositorio nuevo, así que no se le puede confiar el horario:
// aquí se decide si ya toca buscar datos, y en ese caso se lanza web.yml. Lo usa .github/workflows/reloj.yml, y web.yml al acabar, por si estaba parado.
// Uso en GitHub: node herramientas/reloj.mjs vuelta     una vuelta del reloj: ha esperado media hora, mira y deja en marcha la siguiente
//                node herramientas/reloj.mjs arranca    mira, y pone el reloj en marcha si se había parado
import { datos } from './comun.mjs';

const MIN = 6e4;
// La hora de aquí, escrita como si fuera UTC para poder restarla de la de los partidos, que también es la de aquí
const aqui = t => Date.parse(`${new Date(t).toLocaleString('sv-SE', { timeZone: 'Europe/Madrid' }).replace(' ', 'T')}Z`);

// Cuántos minutos se dejan pasar de una revisión a la siguiente. Las vueltas son de media hora larga: por eso se pide algo menos que 30, 120 y 180.
export function cada(partidos, ahora = Date.now()) {
  const t = aqui(ahora), hora = new Date(t).getUTCHours(), faltan = partidos.filter(p => p[4] === null).map(p => Date.parse(`${p[1]}T${p[2]}:00Z`));
  if (hora >= 1 && hora < 7) return Infinity; // de noche no sale nada
  if (faltan.some(k => t > k + 105 * MIN && t < k + 12 * 60 * MIN)) return 25; // hay un partido acabado del que falta el resultado
  return faltan.some(k => Math.floor(k / 864e5) === Math.floor(t / 864e5)) ? 115 : 175; // en día de partido, algo más a menudo
}

export async function reloj(modo, { ahora = Date.now(), partidos = datos().partidos, env = process.env, dice = console.log } = {}) {
  const api = async (ruta, cuerpo) => {
    const r = await fetch(`${env.GITHUB_API_URL || 'https://api.github.com'}/repos/${env.GITHUB_REPOSITORY}/actions/${ruta}`, { method: cuerpo ? 'POST' : 'GET', headers: { authorization: `Bearer ${env.GH_TOKEN}`, accept: 'application/vnd.github+json' }, body: cuerpo && JSON.stringify(cuerpo), signal: AbortSignal.timeout(30000) });
    if (!r.ok) throw new Error(`GitHub contesta ${r.status} a ${ruta}`); const t = await r.text(); return t ? JSON.parse(t) : null;
  };
  const lanza = f => api(`workflows/${f}/dispatches`, { ref: 'main' }), pasadas = async f => (await api(`workflows/${f}/runs?per_page=20`)).workflow_runs, hace = r => (ahora - Date.parse(r.created_at)) / MIN;

  const [ultima] = await pasadas('web.yml'), van = ultima ? hace(ultima) : Infinity, c = cada(partidos, ahora), toca = van >= c;
  dice(`La última revisión empezó hace ${Math.round(van)} minutos y ${c === Infinity ? 'de noche no se mira' : `ahora se mira cada ${c}`}: ${toca ? 'toca' : 'todavía no'}.`);
  if (toca) await lanza('web.yml');

  // La cuerda. La espera la pone el entorno «media-hora»; si no está puesta, esta vuelta no lanza otra, porque girarían sin parar
  if (modo === 'vuelta') {
    const espera = hace(await api(`runs/${env.GITHUB_RUN_ID}`));
    if (espera >= 20) await lanza('reloj.yml'); else dice('::warning::El reloj no se da cuerda: falta poner «Wait timer: 30 minutes» en Settings → Environments → media-hora.');
    return { toca, sigue: espera >= 20 };
  }
  const vueltas = (await pasadas('reloj.yml')).filter(r => r.event === 'workflow_dispatch' && r.status !== 'completed'), atascadas = vueltas.filter(r => hace(r) >= 100); // más de hora y media
  for (const r of atascadas) await api(`runs/${r.id}/cancel`, {});
  if (vueltas.length === atascadas.length) await lanza('reloj.yml'); return { toca, sigue: true };
}
if (process.argv[1]?.endsWith('reloj.mjs')) await reloj(process.argv[2]);
