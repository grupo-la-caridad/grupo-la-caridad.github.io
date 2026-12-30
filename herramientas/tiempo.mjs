// El tiempo que hará en los partidos de los próximos días. Sale de Open-Meteo (https://open-meteo.com), que lo da gratis a las webs
// sin negocio si se dice que es suyo, con enlace. Una sola consulta para todos los campos, y como mucho cada dos horas.
import { pide } from './red.mjs';
import { COORD } from '../web/js/viajes.js';

const DIAS = 7, QUE = ['temperature_2m', 'precipitation', 'precipitation_probability', 'weather_code', 'wind_speed_10m', 'wind_gusts_10m']; // más allá de una semana acierta poco
const dia = (t = Date.now()) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
export const cercanos = (partidos, hoy = Date.now()) => partidos.filter(p => p.x === null && p.f >= dia(hoy) && Date.parse(p.f) - Date.parse(dia(hoy)) <= DIAS * 864e5);

const suma = l => l.reduce((a, v) => a + v, 0), hora = (f, h) => `${f}T${String(h).padStart(2, '0')}:00`;
// Lo que toca a un partido: [código del cielo, grados, litros mientras se juega, % de que llueva, viento, rachas, litros en las 24 horas de antes].
// Cada hora trae lo que cae en la hora de antes: un partido de 15:45 va de las 16 a las 18
export function delPartido(p, H) {
  const [h, m] = p.h.split(':').map(Number), a = H.time.indexOf(hora(p.f, h)) + 1, n = Math.ceil((h * 60 + m + 110) / 60) - h; if (!a || a + n > H.time.length) return null;
  const r = (k, i = a, f = a + n) => H[k].slice(Math.max(0, i), f), R = Object.fromEntries(QUE.map(k => [k, r(k)])), q = Math.round;
  if (QUE.some(k => R[k].some(v => typeof v !== 'number'))) return null;
  return [Math.max(...R.weather_code), q(suma(R.temperature_2m) / n), +suma(R.precipitation).toFixed(1), Math.max(...R.precipitation_probability), q(suma(R.wind_speed_10m) / n), q(Math.max(...R.wind_gusts_10m)), q(suma(r('precipitation', a - 24, a)))];
}
export const direccionDe = ps => `https://api.open-meteo.com/v1/forecast?latitude=${ps.map(p => COORD[p.a][1]).join()}&longitude=${ps.map(p => COORD[p.a][0]).join()}&hourly=${QUE.join()}&timezone=Europe%2FMadrid&past_days=1&forecast_days=${DIAS + 2}`;
// { id: [día, hora, ...lo de arriba] }. El día y la hora van para no enseñarlo si después cambian el partido
export async function pideTiempo(partidos, hoy) {
  const ps = cercanos(partidos, hoy); if (!ps.length) return {};
  const { d } = await pide(direccionDe(ps)), l = [d].flat(); if (l.length !== ps.length || l.some(x => !x?.hourly?.time)) throw new Error('la respuesta no se entiende');
  return Object.fromEntries(ps.flatMap((p, k) => { const v = delPartido(p, l[k].hourly); return v ? [[p.id, [p.f, p.h, ...v]]] : []; }));
}
