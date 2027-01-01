# Grupo de La Caridad

Web con los resultados, la clasificación, las estadísticas y las previsiones de la Tercera Asturfútbol, Grupo 3 (2026/27), el grupo de La Caridad CF, y de otras tres categorías: Tercera Federación (Grupo 2, el de Asturias), Primera Asturfútbol (la «Preferente») y Segunda Asturfútbol, Grupo 1. Está en https://grupo-la-caridad.github.io/ y se publica sola desde este repositorio. El README explica de dónde salen los datos y cómo está hecha; aquí está lo que hace falta para cambiar algo sin romper nada.

Contesta en español, corto y sin tecnicismos. Si lo que pide el dueño está claro, hazlo y publícalo sin preguntar; pregunta solo cuando se pueda entender de dos maneras muy distintas. «Quita esto» es quitarlo del todo, no esconderlo.

## Cada cambio

1. `git pull --rebase` antes de empezar: GitHub guarda datos nuevos en `datos/` varias veces al día.
2. Haz el cambio y míralo con `npm run ver` (http://127.0.0.1:8080), a 390 px y a 1180 px de ancho, en claro y en oscuro.
3. `npm test`, `npm run construye` y `npm run comprueba`. El último abre todas las páginas con el Chrome del ordenador; `node herramientas/comprueba.mjs 320` lo hace a otro ancho y `node herramientas/comprueba.mjs 390 segunda`, solo con una categoría.
4. Un commit con el título en español y `git push` a `main`. Sin ramas ni pull requests, salvo que la sesión no pueda subir a `main`.
5. El push lanza *Actions* → *Actualizar y publicar la web*, que tarda un minuto o dos y no publica si falla una prueba. Espera a que acabe y mira la web de verdad antes de decir que está. Un móvil que ya tenga la web abre primero su copia y cambia solo a la nueva en un segundo o dos; si ya se está usando, espera a que se salga y se vuelva.

El dueño no quiere que salga su nombre: ni en la web, ni en el código, ni en la firma de los cambios. Antes del primer commit en una carpeta recién clonada: `git config user.name "Grupo de La Caridad"` y `git config user.email grupo-la-caridad@users.noreply.github.com`.

Hacen falta Node 22 o más nuevo y Chrome. No hay dependencias ni nada que compilar, y así tiene que seguir.

## Dónde está cada cosa

- `web/js/ligas.js`: las cuatro categorías (`rfef`, `primera`, `segunda` y `g3`), con cuántos suben y bajan y el trozo de mapa de cada una. La de La Caridad, `g3`, es la que sale sin elegir nada; las demás van en la dirección, `?liga=segunda#tabla`, y se cambian con el botón de arriba a la izquierda. Los datos de `g3` están en `datos/` y los de las otras, en `datos/<categoría>/`, con los mismos archivos y además `viajes.json` (los kilómetros). De dónde se lee cada una lo dice `herramientas/fuentes.mjs`; `todas.mjs` lanza `actualiza.mjs` una vez por categoría. Casi todo el código sirve para las cuatro: si se cambia algo, hay que mirarlo también en otra.
- `web/js/nucleo.js`: las cuentas, sin página. `web/js/liga.js`: junta los datos en `S` y pone nombres y frases.
- `web/js/app.js`: menú, direcciones (`#tabla`, `#equipo-car`, `#equipo-car-plantilla`, `#partido-14-pil-car`) y todos los clics, por su atributo `data-`. `web/js/ui.js`: lo que el visitante tiene elegido.
- `web/js/paginas/`: cada página es una función que devuelve `{ titulo, nav, html, graf }`. `web/js/piezas.js`: lo que se repite (paneles, filas, iconos). `web/js/graficos.js`: los gráficos.
- `web/js/jugadores.js`: las cuentas de cada jugador, sacadas de las actas; la plantilla y su página están en `web/js/paginas/jugador.js` (`#jugador-<número de ficha>`). Se le sigue por ese número, no por el nombre, porque hay compañeros que se llaman igual. En el acta, la segunda amarilla sale como otra amarilla más: `dobles` la convierte en expulsión, y así cuadra con los comunicados. Los goleadores y las tarjetas llegan sin número: `empareja` les busca la ficha y, ante la duda, los deja sin ella.
- `web/js/paginas/cesped.js`: el campo con las camisetas en su sitio. Lo usan el once probable, el once ideal de cada equipo y las alineaciones de los partidos jugados (`paginas/acta.js`).
- `web/js/paginas/once.js`: el once probable, en la página del próximo partido, y el once ideal, en la plantilla de cada equipo. Quién sale lo calcula `onceProbable` (`jugadores.js`) con las últimas alineaciones; de qué juega cada uno, `web/js/colocar.js`, que lo deduce del dorsal, los goles y los cambios porque el acta no lo dice (con La Caridad acertaba 17 de 22). Lo que ha dicho el dueño va en `web/js/puestos.js`, por número de ficha y sin nombres, y manda sobre lo deducido; ahí va también quién baja del medio a la defensa cuando falta gente atrás (`ATRAS`): si llega alguien nuevo a La Caridad, pregúntale el puesto.
- `web/js/compartir.js`: las imágenes que se comparten. `web/js/escudos.js` y `web/js/camisetas.js`: escudos, camisetas y telas.
- `web/sw.js`: la copia que guarda cada móvil. Lleva la huella de cada archivo para bajar solo los que cambian y no mezclar nunca dos versiones; las pone `construye.mjs`. Lo prueba `pruebas/copia.test.mjs`.
- `web/css/web.css`: todos los estilos. Primero el móvil; lo ancho, a partir de 620 y de 980 px.
- Un partido se llama `<jornada>-<local>-<visitante>`: `14-pil-car`. Equipos: tap Tapia, sal Salas, ver Versalles, pil Pillarno, lla Llaranes, pod Podes, cam Los Campos, car La Caridad, his Hispano B, boa Boal, cas Castros, mar Marino, rai Raíces, bel Belmonte, esp La Espina, bar Barcia B. Los de las otras categorías, en su `equipos.json`; ninguno repite código con otro. `otros` son los demás nombres con los que sale un equipo, `fem` los que van con «la» y `fid` su número en la federación. Lo prueba `pruebas/ligas.test.mjs`.

## Lo que ha pedido el dueño

- Las cuatro categorías, con lo mismo en todas (1 de enero de 2027). Menos lo que es de La Mina, que solo se lee para el Grupo 3: en las demás, los goleadores se cuentan de las actas. En ellas no hay equipo de la casa: en la portada sale el que elija cada uno y, si no, el primero.
- Aspecto muy profesional. Los escudos de los clubes van por delante de las camisetas. Los escudos los ha mandado él (los 56 de las otras categorías, el 1 de enero de 2027): no copies otros de internet; si falta uno, pídeselo.
- Todo automático: nada que haya que apuntar, pegar o mandar cada semana.
- No le gusta ver lo mismo en dos sitios.
- Los resultados, siempre con los mismos colores: verde, ganado; amarillo, empatado; rojo, perdido.
- El menú, igual en el ordenador y en el móvil: Inicio, Partidos, Tabla, Estadísticas, Previsión y Equipos. «Campos y viajes» va dentro de Equipos. Arriba solo están la categoría, el menú, la lupa y el botón del tema, sin título; al pie solo va cuándo se revisaron los datos por última vez, haya cambios o no (mandó quitar las fuentes y el aviso de web de aficionado).
- Botón de tema claro u oscuro arriba a la derecha y, a su lado, la lupa: busca equipos y jugadores desde cualquier página (`web/js/paginas/buscar.js`). La página se pinta y la casilla se enfoca dentro del mismo toque; si se hace después, el iPhone no abre el teclado.
- La ficha de un equipo, en cuatro pestañas (las aprobó el 30 de diciembre de 2026): Resumen, Partidos, Plantilla y Cifras. Arriba de Plantilla va el «Once ideal» que pidió ese mismo día: los que más veces han sido titulares (`onceIdeal`), en el campo y sin poner cuántas. Todos sus partidos están ahí; los enlaces antiguos a `#partidos-car` llevan a esa pestaña.
- En Estadísticas, las pestañas son Equipos (antes «Goles»), Jugadores y Rachas; las tarjetas van dentro de Jugadores (`#goleadores-tarjetas`). Lo pidió así el 30 de diciembre de 2026. «Jugadores» tiene cinco botones, que caben siempre sin arrastrar: Goles (de La Mina), Tarjetas (de los comunicados), Minutos, Minutos por gol y Desde el banquillo (de las actas). El orden es el que pidió.
- En la cabecera de un partido, la caja lleva el día encima y la hora en grande (la eligió él entre cuatro); debajo solo va cuántos días faltan. Los escudos se colocan desde la caja, para que ni el más ancho quede pegado a ella. Vio varias ideas para el resultado final (casillas, franja de color, goleadores) y prefirió dejarlo como estaba. En las listas, el resultado lleva guion en medio.
- El nombre de un jugador, salga donde salga, lleva a su ficha. Y sale con apellido: en equipos como el Pillarno el acta trae solo el nombre de pila o el mote, y lo completa `todos` (`paginas/jugador.js`) con los comunicados y los goleadores.
- La ficha de un partido por jugar, en tres pestañas (`#partido-14-pil-car-jugadores`): Previa, Jugadores y Pronóstico. La de uno ya jugado va seguida, sin pestañas.
- El once probable (30 de diciembre de 2026): sobre el campo, para los 16 equipos, con nombre y apellido, y avisando debajo de que no es oficial y de que los puestos son aproximados. Los partidos que uno se pierde por sanción no le cuentan en contra. Mandó quitar cuántos de los últimos partidos fue titular cada uno («3 de 5»). Las alineaciones de los partidos jugados van igual, en el campo y de un equipo cada vez, con los goles, las tarjetas y los cambios de cada uno, y los suplentes debajo. La expulsión por dos amarillas es una sola tarjeta, mitad amarilla y mitad roja (la eligió él: una amarilla con una roja al lado le parecía roja directa).
- En «Partido a partido» de un jugador, dibujos en vez de solo texto (lo pidió el 30 de diciembre de 2026): una figura para titular, sale del banquillo, sentado en el banquillo y no convocado, y una barra con los 90 minutos y cada gol, tarjeta o cambio en su sitio. Las flechas de los cambios no se mueven nunca de su minuto, aunque no quepan los demás dibujos: una vez pasó y se entendía otra cosa.
- El tiempo que hará, en una línea de la cabecera del partido, en Inicio y en su página (la eligió él el 30 de diciembre de 2026: no quiso ni el cuadro con litros y viento, ni por horas, ni en las listas). Solo la última semana: más allá acierta poco. El enlace a Open-Meteo va debajo porque ellos lo piden.
- Las camisetas llevan en el pecho el escudo de verdad de cada club. Los colores de las otras tres categorías son los de la ficha de cada club en la federación.
- En la clasificación, los cinco últimos resultados por colores al lado del nombre. La vista normal es la que hay: probó una más apretada con todas las cifras y le gustaba más esta. Lo demás sale con el botón «Vista extendida».
- Al añadir la web al móvil sale el logo que mandó el 28 de diciembre de 2026: escudo en un aro, fondo rojo, blanco y azul y «LA CARIDAD CF» (con las letras rectas y sin los dos brochazos de abajo, como pidió después; `web/img/app-*.png`; el «-m» es el mismo, más pequeño, para los móviles que recortan en círculo). Si se cambia, hay que subir el `?3` de `index.html` y del manifiesto para que los móviles lo vuelvan a pedir. En la pestaña del navegador, el escudo solo.
- Quitado a petición suya, y no se vuelve a poner:
  - el dibujo de la portería con los goles, «Dónde se esperan más goles», «El resultado que más se repite», «Marcan los dos», «Tres o más», «Todos los cruces» y la página «Datos y método»;
  - la tira de escudos de arriba, en el móvil y en el ordenador;
  - en Inicio, «Opciones de acabar entre los cinco primeros» y «Lo que se juega» (este sigue en la página del partido, y en el móvil va al final), el gráfico del puesto con los cinco últimos, los goles a favor y en contra con quién los marca, «En qué se distingue» y «Tarjetas del equipo»: todo eso está en la ficha del equipo o en Estadísticas;
  - la pestaña Récords: de ella quedan las rachas más largas, en «Rachas»;
  - en Partidos, «Tu quiniela» y «El calendario de un equipo» (el de cada uno está en su ficha, en «Partidos»); en Tabla, «Puntos de más y de menos»; en Tarjetas, «Juego limpio» y «Tarjetas en cada jornada»;
  - en Estadísticas → Equipos (antes «Goles»), los goleadores (tienen su apartado), «Gol a gol», «En casa», «Fuera» y «Racha marcando»;
  - en la ficha de un partido ya jugado, los cinco anteriores de cada equipo y «Los dos equipos, hoy»; en los que faltan, los cinco últimos (los de los dos equipos juntos) y «Cómo llegan» siguen (30 de diciembre de 2026);
  - en Previsión, «Cómo han cambiado las opciones»;
  - la frase debajo del título en Clasificación, Estadísticas → Equipos, «Cómo puede acabar» y Equipos (30 de diciembre de 2026: no le gustaba cómo quedaba). En Estadísticas → Equipos, el título es «Estadísticas» y no «3,9 goles por partido».

## Los datos

- En los marcadores manda futbolasturiano.es; en el día y la hora, la federación, que los pone antes que nadie (lo pidió el dueño el 29 de diciembre de 2026), y mientras allí no estén, La Mina del Fútbol; en el campo, La Mina. El campo lo dice el partido de la ida: el de la vuelta se juega en el otro.
- Lo que él confirma se escribe en `datos/aclarado.json`: `"9-cas-car"` (el primero es el local), `"13-tap-esp 5-2"` o `"13-bel-mar 2027-01-03 12:00"`. El resto de `datos/` lo escribe el programa: no lo cambies a mano.
- Cuántos suben y bajan en cada categoría sale de la circular de la federación de junio de 2026, que recogió futbolasturiano.es: bajan seis de Primera y cuatro de cada grupo de Segunda. Si un equipo asturiano baja de Segunda Federación, baja uno más de cada categoría, y eso no se sabe hasta el final.
- La Mina autorizó leer los resultados, los horarios y los goleadores del Grupo 3, como mucho cada media hora y poniendo siempre que son suyos, con enlace. Nada más. Como ya no va al pie, se firma debajo de cada lista: `deMina` en los goleadores y `deQuienEs` en horarios y resultados. De la media hora se encarga `actualiza.mjs`, que apunta la última lectura en `datos/hecho.json`: así, publicar varias veces seguidas no la lee de más. La lee `herramientas/mina.mjs`; no entres en su página desde la sesión.
- En el repositorio no hay nombres de jugadores. `goleadores.json`, `actas.json`, `castigos.json` y `noticias.json` (los titulares nombran fichajes), los de `datos/` y los de cada categoría, no se suben nunca: viven en la web publicada. En el minuto a minuto de cada partido, y en Estadísticas → Jugadores → Tarjetas, las tarjetas llevan el nombre, como pidió el dueño.
- asturfutbol.es, la web de la federación: el dueño confirmó el 27 de diciembre de 2026 que hay permiso. El 1 de enero de 2027 confirmó que vale también para las otras tres categorías. De allí salen solo dos cosas, poniendo que son suyas y con enlace: el día y la hora de los próximos partidos (`datos/federacion.json`) y las actas de los jugados (goles con su minuto, cambios, tarjetas y alineaciones). Las lee `herramientas/actas.mjs`, despacio: cada acta, una sola vez, y los horarios, cada dos horas o más y solo de las jornadas cercanas. Los marcadores que da a un programa son falsos a propósito: no los uses ni intentes descifrarlos.
- El tiempo sale de Open-Meteo, gratis para webs sin negocio si se dice que es suyo, con enlace. Lo lee `herramientas/tiempo.mjs`, con una sola consulta cada dos horas o más, y lo deja en `datos/tiempo.json`; lo dibuja `web/js/cielo.js`. Tiene un tope diario por conexión: si un día contesta 429, se queda lo que había y se vuelve a probar en la siguiente pasada. Lo que tiene más de un día no se enseña.
- No leas lapreferente.com, ceroacero.es ni BeSoccer: no lo permiten.
- Si toda una jornada sale el domingo a las 12:00, o si en la federación un partido sale sin hora, es que aún no hay horario: se enseña como «hora por confirmar». Lo decide `provisional`, en `liga.js`, y `construye.mjs` pone la lista en `liga.json` (`porConfirmar`) para el widget del móvil del dueño, que lee ese archivo: si se cambia de sitio o de forma, hay que cambiar también el widget.
- Cuándo se buscan datos lo decide `herramientas/reloj.mjs`, que se da cuerda solo desde `reloj.yml`. No lo cambies por un `schedule` de GitHub: el 27 y el 28 de diciembre de 2026 solo hizo 3 de 17 pasadas. Si la web deja de revisarse, mira en *Actions* → *Reloj* si hay una vuelta esperando y si el entorno `media-hora` conserva su espera de 30 minutos.

## Estilo

- Textos en español de España, cortos y llanos. Sin emojis.
- Letra de 13 px como mínimo, botones de 44 px de alto y nada que se salga de la pantalla a 320 px.
- Comentarios en español, solo para explicar lo que no se ve en el código.
