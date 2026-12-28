// Los partidos de datos/ que usan las webs de mentira. Con CAMBIA se les añaden resultados u horas inventados.
import fs from 'node:fs';
import path from 'node:path';
import { ruta } from '../herramientas/comun.mjs';

const lee = f => JSON.parse(fs.readFileSync(path.join(process.env.ORIGEN || ruta('datos'), f), 'utf8'));
export const EQ = lee('equipos.json'), ids = Object.keys(EQ);
export const cambia = JSON.parse(process.env.CAMBIA || '{}'); // { "14-pil-car": { x, y } | { f, h } }
export const partidos = lee('partidos.json').map(([j, f, h, a, x, y, b]) => ({ j, f, h, a, b, x, y, ...cambia[`${j}-${a}-${b}`] }));
