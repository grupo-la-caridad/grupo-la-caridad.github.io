// Busca los datos nuevos de todas las categorías, una detrás de otra. Si una falla, las demás siguen.
// Uso: node herramientas/todas.mjs [--comunicados] [--goleadores]
import { spawnSync } from 'node:child_process';
import { ligas, ruta } from './comun.mjs';

// Las actas que se piden como mucho a la federación en cada pasada, a repartir. Van despacio: si se está publicando un cambio, pocas, para no hacer esperar
const l = ligas().reverse(), TOPE = Math.ceil((process.env.GITHUB_EVENT_NAME === 'push' ? 8 : 36) / l.length);
for (const liga of l) { // primero la de La Caridad
  const r = spawnSync(process.execPath, [ruta('herramientas', 'actualiza.mjs'), ...process.argv.slice(2)], { stdio: 'inherit', env: { ...process.env, LIGA: liga, TOPE } });
  if (r.status) process.exitCode = 1;
}
