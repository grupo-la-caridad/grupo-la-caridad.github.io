# Grupo de La Caridad

Web con los resultados, la clasificación, las estadísticas y las previsiones de la **Tercera Asturfútbol, Grupo 3** (temporada 2026/27), el grupo de La Caridad CF. Con el botón de arriba a la izquierda se cambia a otras tres categorías, que tienen lo mismo: Tercera Federación (Grupo 2), Primera Asturfútbol y Segunda Asturfútbol (Grupo 1).

**https://grupo-la-caridad.github.io/**

![Los dieciséis equipos del grupo](web/img/previa.png)

## Qué tiene

- **Inicio**: el próximo partido, la clasificación, la jornada y los titulares. En las otras categorías, el partido es el del equipo favorito de cada uno y, si no tiene, no sale ninguno.
- **Partidos**: todas las jornadas, con el pronóstico de los que faltan y lo más llamativo de los jugados. Cada partido tiene su ficha, con la previa, el once probable y el pronóstico si está por jugar, y con el minuto a minuto y las alineaciones si ya se ha jugado, y se puede compartir como imagen.
- **Tabla**: total, en casa, fuera y últimas cinco, con los cinco últimos resultados de cada equipo por colores, y la evolución por jornadas.
- **Estadísticas**: goles y tarjetas de cada equipo, las listas de jugadores (goles, tarjetas, minutos, minutos por gol, goles saliendo del banquillo y porteros menos goleados) y las rachas más largas partido a partido.
- **Previsión**: cómo puede acabar la liga, a quién animar esta jornada, qué pasaría si… y un cara a cara.
- **Equipos**: ficha de cada uno, con su resumen, sus partidos, su plantilla con el once que más ha jugado y sus cifras, camisetas, campos y kilómetros de cada viaje.
- La lupa de arriba busca equipos y jugadores de todas las categorías desde cualquier página.
- La estrella de arriba lleva a los favoritos: los equipos y jugadores que marca cada uno, de cualquiera de las categorías. Se guardan en su móvil, sin registrarse.
- Calendario de cada equipo al que suscribirse desde el móvil, tema claro u oscuro y uso sin conexión.

## Se actualiza sola

`.github/workflows/web.yml` busca datos nuevos, los guarda en `datos/`, rehace las previsiones y publica la web. Al pie se ve cuándo se miró por última vez. Se puede lanzar a mano en la pestaña *Actions* → *Actualizar y publicar la web* → *Run workflow*.

La lanza `.github/workflows/reloj.yml`: cada media hora mientras falte el resultado de un partido que ya ha acabado, cada dos horas en día de partido y cada tres el resto del tiempo, menos de madrugada (`herramientas/reloj.mjs`). No se usa el horario de GitHub porque en un repositorio nuevo se salta la mayoría de las horas: cada vuelta del reloj espera media hora, mira si toca y deja en marcha la siguiente. La espera la pone GitHub, sin gastar máquina: en *Settings → Environments → media-hora* tiene que estar marcado *Wait timer* con 30 minutos. Si el reloj se para, lo vuelve a arrancar cualquier publicación.

Hay tres webs de origen. A las dos primeras, cada pasada les hace nueve o diez consultas en total por categoría, con pausas y diciendo quién pregunta:

- [futbolasturiano.es](https://www.futbolasturiano.es/): resultados, calendario, campos, sanciones y titulares. La clasificación se recalcula partido a partido y se compara con la que publica.
- [La Mina del Fútbol](https://www.laminadelfutbol.es/3rffpa/g3), con su permiso: solo para el Grupo 3, los goleadores, y los resultados y horarios para comprobar los de la otra. En las demás categorías, los goleadores se cuentan de las actas. Si un marcador o una hora sale antes allí, se coge de allí. De La Mina no se lee nada más, los resultados son una sola petición y la lista de goleadores, que cambia los miércoles, solo se mira entre semana.
- [asturfutbol.es](https://www.asturfutbol.es/), la federación, con su permiso: el día y la hora de los próximos partidos, que salen allí antes que en ningún sitio, y las actas, de las que salen los goles con su minuto, los cambios, las tarjetas y las alineaciones. Cada acta se lee una vez, con diez segundos entre una y otra y con un tope de nueve por categoría en cada pasada. El marcador no se coge de allí: los goles del acta tienen que cuadrar con el que ya hay y, si no, no se enseñan.

Los horarios se miran cada dos horas o más, solo los de las jornadas cercanas.

El tiempo que hará en los partidos de la próxima semana sale de [Open-Meteo](https://open-meteo.com/), en una sola consulta cada dos horas o más.

Cuando no dicen lo mismo, en los marcadores vale futbolasturiano.es; en el día y la hora, la federación, y si allí aún no están, La Mina, y en el campo, La Mina. El campo lo dice el partido de la ida, y el de la vuelta se juega en el otro. La ficha del partido lo avisa hasta que alguien que lo sabe lo confirma en `datos/aclarado.json`.

Si una de las dos no contesta, o si lo que llega no cuadra (desaparecen resultados, las tarjetas bajan de golpe, a un equipo le salen más goleadores que goles), se queda con los últimos datos buenos.

> La primera vez hay que elegir **GitHub Actions** en *Settings → Pages → Source*. Si la web se muda a otra dirección, se lanza a mano escribiendo la de antes: de allí recoge los goleadores, las tarjetas y las actas, que no se guardan en el repositorio.

## Cómo está hecho

Sin dependencias: HTML, CSS y JavaScript a pelo, y Node 22 para preparar los datos.

| Carpeta | Qué hay |
| --- | --- |
| `web/` | La web: `js/nucleo.js` son las cuentas, `js/liga.js` junta los datos, `js/paginas/` es cada página |
| `datos/` | Lo del Grupo 3 y, en una carpeta cada una, las demás categorías: equipos, partidos, lo que cambia con La Mina, los horarios de la federación, lo confirmado a mano, tarjetas contadas por equipo y previsiones |
| `herramientas/` | Buscar datos, calcular previsiones, preparar la web y las vistas previas |
| `pruebas/` | Pruebas de la lectura de datos y de las cuentas, con dos webs de origen de mentira |

```sh
npm run ver     # prepara la web y la enseña en http://127.0.0.1:8080
npm test        # pasa las pruebas
```

### Las previsiones

Para cada equipo se estima cuánto marca y cuánto encaja, según sus rivales y la ventaja de jugar en casa (un modelo de Poisson con la corrección de Dixon y Coles). Con eso se juega 60.000 veces lo que queda de liga y se cuenta en qué puesto acaba cada uno. En *¿Y si…?* se ve cuántas veces ha acertado.

## Los escudos

Los escudos pertenecen a cada club y aquí solo sirven para identificar a los equipos. Están en `web/escudos/`, en dos tamaños y con el fondo transparente (`herramientas/escudo.py` los prepara a partir de cualquier imagen). Si falta el de un equipo, la web enseña un dibujo propio hecho con sus colores. El logo que sale al añadir la web a la pantalla de inicio del móvil lo prepara `node herramientas/previas.mjs --fijas`.

Si llevas un club y prefieres que no salga el vuestro, abre una incidencia y se cambia.

## Los nombres

En este repositorio no hay nombres de jugadores.

- **Tarjetas**: en el repositorio se guardan contadas por equipo (`datos/tarjetas.json`). Las de cada jugador, con su nombre, van en `datos/castigos.json`, que no se guarda aquí, solo en la web publicada. Lo mismo en la carpeta de cada categoría. Salen de los comunicados de sanciones que publica futbolasturiano.es.
- **Actas**: van en `datos/actas.json`, que tampoco se guarda aquí, solo en la web publicada. Llevan los nombres de quienes jugaron, marcaron o vieron una tarjeta. De ellas salen la plantilla de cada equipo y la página de cada jugador (`#jugador-<número de ficha>`), con sus convocatorias, minutos, goles y tarjetas: las cuentas las hace `web/js/jugadores.js`.
- **Titulares**: van en `datos/noticias.json`, que tampoco se guarda aquí, porque muchos nombran a algún jugador.
- **Goleadores**: la web los enseña con el nombre que les pone La Mina del Fútbol. La lista va en la web publicada y no se guarda aquí (`datos/goleadores.json` está en `.gitignore`), para que quien pida a La Mina que lo quite desaparezca también de esta web, sin dejar rastro en el historial.

## Créditos

Datos de [futbolasturiano.es](https://www.futbolasturiano.es/). Goleadores de [La Mina del Fútbol](https://www.laminadelfutbol.es/). Colores de las camisetas según [Football Kit Archive](https://www.footballkitarchive.com/), Wikipedia y las fichas de los clubes en la [federación](https://www.asturfutbol.es/). Mapa de [OpenStreetMap](https://www.openstreetmap.org/copyright) y rutas de [OSRM](https://project-osrm.org/). Tipografía [Archivo](https://github.com/Omnibus-Type/Archivo), con licencia OFL.

Web de aficionado, sin relación con la federación ni con los clubes.
