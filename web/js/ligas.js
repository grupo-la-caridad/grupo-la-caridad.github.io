// Las categorías que lleva la web, de arriba abajo. La de La Caridad, `g3`, es la que sale si no se elige otra y tiene sus datos en datos/.
// Las demás los tienen en su carpeta (datos/segunda/) y van en la dirección: ?liga=segunda#tabla. Ningún equipo repite código con los de otra.
//   n  nombre entero   c, g  los dos renglones del botón   casa  el equipo de la portada: sin él, el primero de la tabla
//   sube  cuántos ascienden directamente   corte  hasta qué puesto se juega el ascenso   baja  cuántos descienden
//   mina  su página en La Mina del Fútbol, si se lee   fed  competición y grupo en la web de la federación
//   mapa  qué trozo de Asturias sale en «Campos y viajes», el recuadro que se amplía y cómo se llama: [oeste, este, sur, norte]
export const LIGAS = {
  rfef: { n: 'Tercera Federación, Grupo 2', c: 'Tercera Federación', g: 'Grupo 2', sube: 1, corte: 5, baja: 3, fed: [22880342, 22922739], mapa: [[-6.86, -4.6, 43.05, 43.72], [-5.96, -5.54, 43.215, 43.585], 'en el centro de Asturias'] },
  primera: { n: 'Primera Asturfútbol', c: 'Primera Asturfútbol', g: '', sube: 3, corte: 3, baja: 6, fed: [22880345, 22932421], mapa: [[-6.82, -4.66, 43.05, 43.72], [-6.04, -5.45, 43.2, 43.63], 'en el centro de Asturias'] },
  segunda: { n: 'Segunda Asturfútbol, Grupo 1', c: 'Segunda Asturfútbol', g: 'Grupo 1', sube: 1, corte: 5, baja: 4, fed: [22880346, 22943553], mapa: [[-7.16, -5.66, 43.1, 43.72], [-6.22, -5.73, 43.28, 43.645], 'en el centro de Asturias'] },
  g3: { n: 'Tercera Asturfútbol, Grupo 3', c: 'Tercera Asturfútbol', g: 'Grupo 3', casa: 'car', sube: 1, corte: 5, baja: 0, mina: '3rffpa/g3', fed: [22880347, 23036378], mapa: [[-7.07, -5.8, 43.23, 43.7], [-6.05, -5.83, 43.5, 43.632], 'en torno a Avilés'] }
};
for (const k in LIGAS) LIGAS[k].id = k;
