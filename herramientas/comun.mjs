// Lo que comparten los programas que preparan la web: leer y escribir los datos.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ruta = (...p) => path.join(RAIZ, ...p);
const DATOS = process.env.DATOS || ruta('datos'); // las pruebas usan otra carpeta
export const leeJson = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(DATOS, f), 'utf8')); } catch (e) { if (d !== undefined) return d; throw e; } };
// Una línea por elemento, para que en el historial de cambios se vea qué partido se ha movido
const lineas = o => Array.isArray(o) ? `[\n${o.map(x => ' ' + JSON.stringify(x)).join(',\n')}\n]\n` : `{\n${Object.entries(o).map(([k, v]) => ` ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n}\n`;
export function escribeJson(f, o) {
  const t = lineas(o), r = path.join(DATOS, f); if (fs.existsSync(r) && fs.readFileSync(r, 'utf8') === t) return false;
  fs.writeFileSync(r, t); return true;
}
// partidos.json es lo que dice futbolasturiano.es; mina.json, lo que cambia con La Mina del Fútbol: el campo de algún partido, horas y resultados
// que faltan; y federacion.json, los horarios de la federación, que van por delante de los otros dos
export function conMina(filas, m, fed) {
  if (!m && !fed) return filas; m ??= { gira: [], solo: {}, horas: {} }; const G = new Set(m.gira);
  return filas.map(([j, f, h, a, x, y, b]) => { if (G.has(`${j}-${a}-${b}`)) [a, x, y, b] = [b, y, x, a]; const id = `${j}-${a}-${b}`, r = x === null && m.solo[id], t = x === null && (fed?.horas[id] || m.horas[id] || (fed?.sin[id] && h === '12:00' && [fed.sin[id], h])); return [j, t ? t[0] : f, t ? t[1] : h, a, r ? r[0] : x, r ? r[1] : y, b]; });
}
export function datos() {
  const mina = leeJson('mina.json', null), federacion = leeJson('federacion.json', null); return { equipos: leeJson('equipos.json'), partidos: conMina(leeJson('partidos.json'), mina, federacion), mina, federacion, goleadores: leeJson('goleadores.json', null), castigos: leeJson('castigos.json', null), tarjetas: leeJson('tarjetas.json'), noticias: leeJson('noticias.json', []), tiempo: leeJson('tiempo.json', null), hecho: leeJson('hecho.json'), prevision: leeJson('prevision.json', null) };
}
// Dirección pública de la web, según el repositorio en el que corre
export function direccion() {
  if (process.env.WEB) return process.env.WEB.replace(/\/*$/, '/');
  const [dueno, repo] = (process.env.GITHUB_REPOSITORY || 'grupo-la-caridad/grupo-la-caridad.github.io').split('/');
  return repo === `${dueno}.github.io` ? `https://${repo}/` : `https://${dueno}.github.io/${repo}/`;
}
