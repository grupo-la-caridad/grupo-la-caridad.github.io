// El tiempo que hará en los partidos de los próximos días. Sale de Open-Meteo (https://open-meteo.com), que lo da gratis a las webs
// sin negocio si se dice que es suyo, con enlace. Una sola consulta para todos los campos, y como mucho cada dos horas.
import { pide } from './red.mjs';
import { datos } from './comun.mjs';

const DIAS = 7, QUE = ['temperature_2m', 'precipitation_probability', 'weather_code']; // más allá de una semana acierta poco
const dia = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
export const cercanos = (partidos, hoy = Date.now()) => partidos.filter(p => p.x === null && p.f >= dia(hoy) && Date.parse(p.f) - Date.parse(dia(hoy)) <= DIAS * 864e5);

const hora = (f, h) => `${f}T${String(h).padStart(2, '0')}:00`;
// Lo que toca a un partido: [código del cielo, grados, % de que llueva].
// Cada hora trae la lluvia de la hora de antes: un partido de 15:45 va de las 16 a las 18
export function delPartido(p, H) {
  const [h, m] = p.h.split(':').map(Number), a = H.time.indexOf(hora(p.f, h)) + 1, n = Math.ceil((h * 60 + m + 110) / 60) - h; if (!a || a + n > H.time.length) return null;
  const [grados, lluvia, cielo] = QUE.map(k => H[k].slice(a, a + n)); if ([grados, lluvia, cielo].some(l => l.some(v => typeof v !== 'number'))) return null;
  return [Math.max(...cielo), Math.round(grados.reduce((x, v) => x + v, 0) / n), Math.max(...lluvia)];
}
export const direccionDe = (ps, E = datos().equipos) => `https://api.open-meteo.com/v1/forecast?latitude=${ps.map(p => E[p.a].xy[1]).join()}&longitude=${ps.map(p => E[p.a].xy[0]).join()}&hourly=${QUE.join()}&timezone=Europe%2FMadrid&forecast_days=${DIAS + 1}`;
// { id: [día, hora, ...lo de arriba] }. El día y la hora van para no enseñarlo si después cambian el partido
export async function pideTiempo(partidos, hoy) {
  const ps = cercanos(partidos, hoy); if (!ps.length) return {};
  const { d } = await pide(direccionDe(ps)), l = [d].flat(); if (l.length !== ps.length || l.some(x => !x?.hourly?.time)) throw new Error('la respuesta no se entiende');
  return Object.fromEntries(ps.flatMap((p, k) => { const v = delPartido(p, l[k].hourly); return v ? [[p.id, [p.f, p.h, ...v]]] : []; }));
}
