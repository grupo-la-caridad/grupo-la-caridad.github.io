// Calendario de un equipo en formato iCalendar, con las horas en UTC según el cambio de hora europeo.
const domingo = (a, m) => { const d = new Date(Date.UTC(a, m, 0)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return d; }; // último domingo del mes anterior a `m`
export function utc(f, hora, mas = 0) {
  const [a, m, d] = f.split('-').map(Number), [H, M] = hora.split(':').map(Number), t = Date.UTC(a, m - 1, d, H, M);
  const verano = t >= +domingo(a, 3) + 72e5 && t < +domingo(a, 10) + 108e5;
  return new Date(t - (verano ? 72e5 : 36e5) + mas * 6e4).toISOString().replace(/[-:]|\.000/g, '');
}
const limpia = x => String(x).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
// Las líneas de más de 74 bytes se parten, como pide el formato
function parte(l) {
  const e = new TextEncoder(), o = []; let s = '', n = 0;
  for (const c of l) { const b = e.encode(c).length; if (n + b > 74) { o.push(s); s = ' '; n = 1; } s += c; n += b; }
  o.push(s); return o.join('\r\n');
}
// partidos: [{ id, j, f, h, a, b, x, y, provisional }]
export function ics(nombre, partidos, { nom, campo, sello, web = '', liga = '' }) {
  const l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Grupo de La Caridad//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${limpia(nombre)}`, 'X-WR-TIMEZONE:Europe/Madrid', 'REFRESH-INTERVAL;VALUE=DURATION:PT12H', 'X-PUBLISHED-TTL:PT12H'];
  for (const p of partidos) {
    const j = p.x != null, titulo = j ? `${nom(p.a)} ${p.x}–${p.y} ${nom(p.b)}` : `${nom(p.a)} – ${nom(p.b)}`, dia = p.f.replace(/-/g, ''), sig = new Date(Date.UTC(...p.f.split('-').map((v, k) => k === 1 ? v - 1 : k === 2 ? +v + 1 : +v))).toISOString().slice(0, 10).replace(/-/g, '');
    l.push('BEGIN:VEVENT', `UID:${p.id}@grupo-la-caridad`, `DTSTAMP:${sello}`,
      ...(p.provisional ? [`DTSTART;VALUE=DATE:${dia}`, `DTEND;VALUE=DATE:${sig}`] : [`DTSTART:${utc(p.f, p.h)}`, `DTEND:${utc(p.f, p.h, 110)}`]),
      `SUMMARY:${limpia(titulo)}`, `LOCATION:${limpia(campo(p.a))}`, `DESCRIPTION:${limpia(`Jornada ${p.j}.${p.provisional ? ' Hora por confirmar.' : ''}${web ? `\n${web}${liga}#partido-${p.id}` : ''}`)}`, ...(web ? [`URL:${web}${liga}#partido-${p.id}`] : []), 'TRANSP:TRANSPARENT', 'END:VEVENT');
  }
  l.push('END:VCALENDAR', ''); return l.map(parte).join('\r\n');
}
