# LABO — instrucciones para Claude Code

LABO (nombre provisional) es una web app instalable (PWA) de juegos educativos para niños de unos 6 años (1º de primaria). Uso privado, no es una app pública. Todo en español.

Este archivo resume las reglas que no se pueden romper. La fuente de verdad son los documentos de diseño, fuera del repositorio:
- `../00_brief/decisiones-sistema-y-app.md`: todas las decisiones de producto, sistema y juegos. **Si algo de aquí lo contradice, manda ese documento.**
- `../01_diseno/sistema-visual.md`: referencia práctica de color, tipografía, retícula y piezas.
- `../01_diseno/recortes/prototipo-hoja-recortes-01.html`: prototipo aprobado del generador de recortes.

Ojo: este repositorio irá a GitHub Pages y en la versión gratuita será público. Aquí va solo el código de la app. Nunca: datos personales, nombres de niños, contraseñas, PIN, correos, claves ni los documentos de diseño. Los commits se firman con el correo privado de GitHub (`…@users.noreply.github.com`), no con el correo real.

## Técnica (decidido)
- PWA que funciona sin conexión (service worker + manifest). Prioridad Android; compatible con iPhone/iPad y con navegador de escritorio.
- Pantalla completa (`display: fullscreen` en el manifiesto) para que el niño no pulse sin querer los botones del sistema (Adrian, 08/12/2026). Sin `requestFullscreen()` ni capturar el atrás.
- Móvil en vertical como base. Ninguna pantalla se rompe al girar el móvil.
- Ratón y táctil con el mismo código: eventos de puntero (`pointerdown/move/up/cancel`). Nada depende del hover. "Mantener pulsado" funciona igual con ratón.
- Pantallas anchas: composición de tablet centrada, ancho máximo ~800–960 px, kraft a los lados.
- Datos solo en el dispositivo: sin cuentas, sin servidor, sin analítica. Perfiles desde el primer día.
- Coste cero: ningún servicio de pago.
- Audio: sonidos de interfaz e instrumentos **generados en el navegador con Web Audio** (`src/audio/sonidos.js`), sin archivos de sonido; voz solo con la del dispositivo (Web Speech API, es-ES) y solo cuando el niño la pide. El audio se desbloquea con el toque en JUGAR de la pantalla de arranque.
- Rendimiento: color plano y cantos sólidos. Sin filtros, desenfoques ni texturas. Animar solo con `transform`, nunca trazados.
- Alojamiento: GitHub Pages.

## Base técnica (decidido el 04/12/2026)
- **JavaScript sin framework**, módulos ES nativos.
- **Sin herramienta de build:** GitHub Pages sirve `04_codigo` tal cual. Nada de Vite ni empaquetadores. Si algún día hace falta, se añade sin reescribir el código.
- **Cero dependencias:** `package.json` solo tiene comandos. No se instala ningún paquete sin permiso del autor.
- **Guardado: IndexedDB** detrás de `src/datos/almacen.js` (get/put/delete/list). El resto de la app no toca IndexedDB directamente. Los tests usan `src/datos/memoria.js`, con la misma interfaz. Pedir `navigator.storage.persist()`. El esquema guarda `versionEsquema` para migrar.
- **Tests: `node --test`** con `node:assert`. En `pruebas/`, con la misma forma que `src/`. Lo táctil y visual se prueba a mano en Android.
- Tests de foto fija del generador: SVG de piezas de referencia guardados; si cambian, el test falla (protege los monstruos guardados).
- Pruebas en Android sobre GitHub Pages (https): por wifi con http el service worker no funciona.
- Fuente Bricolage Grotesque alojada en `recursos/fuentes/` (licencia OFL), nunca desde Google Fonts.
- El service worker solo sirve `index.html` para la raíz de la app; el resto de navegaciones del sitio (como `profesoras/`) van a la red.
- Rutas siempre relativas: la web vive en una subcarpeta de github.io.

## Comandos
- `npm test`: tests automáticos.
- `npm run servir`: servidor local (`scripts/servir.js`, Node sin dependencias).
- `npm run recortes`: exporta los SVG fijos a `recursos/recortes/`.
- `npm run desbordes`: abre cada pantalla en móviles de varios tamaños (320 × 568, 360 × 640, 412 × 915, girados…) y falla si algo obliga a desplazar, se sale de la pantalla o baja de 72 px táctiles. Necesita Playwright instalado aparte (no es dependencia del proyecto) y no forma parte de `npm test`. Pasarlo cuando se toque una pantalla o su maquetación. Las pantallas reciben `ancho` y `alto` útiles y deben caber en ellos.
- `npm run version`: actualiza la lista de archivos y la versión de la caché del service worker. Ejecutarlo antes de cada commit: `npm test` falla si `sw.js` no está al día.

## Estructura
```
index.html, manifest.webmanifest, sw.js (en la raíz), package.json
recursos/   iconos/ fuentes/ recortes/ (SVG exportados, no se editan)
src/        main.js, navegacion.js
  estilos/    tokens.css, base.css
  recortes/   generador (no importa nada del resto)
  datos/      almacen, memoria, perfiles, nevera, papelera, ajustes y progreso (dificultad automática)
  audio/      sonidos y voz
  interfaz/   piezas reutilizables: ficha, arrastre y encaje, bandeja, herramientas, mano fantasma, tira de tanda, consigna
  pantallas/  arranque, primera vez, casa, área, nevera, tirar, rincón de mayores
  juegos/<juego>/  pantalla.js + logica.js (sin DOM, con test) + niveles o datos
profesoras/ página para recoger la opinión de profesoras (index.html, datos, resumen.js con test); no es parte de la app ni de su caché
pruebas/    tests automáticos
scripts/    servir.js, exportar-recortes.js, version.js
```
Reglas:
1. `recortes/` no importa nada del resto; funciona igual en Node y en el navegador.
2. `interfaz/` usa `recortes/`; `pantallas/` y `juegos/` usan `interfaz/`, `datos/` y `audio/`.
3. Un juego nunca importa de otro juego. Lo compartido sube a `interfaz/`.
4. Todo `logica.js` es puro (sin DOM ni guardado) y tiene test.
5. Nombres de archivo en español, minúsculas, sin tildes, eñes ni espacios.

Decidido: copia de seguridad (exportar e importar en un archivo) desde el rincón de mayores; el formato de guardado tiene que permitirlo.

## Generador de recortes (sección 15 del documento de decisiones)
- Única fuente de todas las piezas gráficas. Excepción aprobada por Adrian (07/12/2026): los 71 dibujos del Taller de palabras (y los 25 más de La primera letra, aprobados el 21/12 y el 22/12/2026) son SVG planos propios en `src/interfaz/dibujos/` (compartidos por el Taller y El intruso), fuera del generador. Módulo ES sin dependencias en `src/recortes/recortes.js`, el mismo en Node y en el navegador.
- Interfaz: `cut(forma, ancho, alto, { id, giro })`, `ficha({...})`, `pegatina({...})`, `cordon(d, color)`.
- Determinista: semilla = FNV-1a de `id|talla|nº de contorno` → mulberry32. **Sin semilla global**: la del prototipo es solo un control de la hoja de pruebas.
- Lo que no cambia se exporta a SVG con `npm run recortes`; esos SVG nunca se editan a mano. Lo que tiene estados o lo crea el niño se genera en tiempo real, con caché por (id, forma, medida, giro, versión).
- Lo guardado (un monstruo) guarda ids, parámetros y la versión del generador, nunca el SVG.

## Sistema visual (resumen; detalle en sistema-visual.md y `src/estilos/tokens.css`)
- Fichas de cartón con borde a tijera, todas las esquinas vivas, ningún ángulo de menos de ~35°. Canto de 8 px (4 en fichas de 48).
- Estados: reposo, pulsada (baja 4), arrastrada (+40 px sobre el dedo, solo con dedo o lápiz), encajada (a ras con reborde de 2 px), inactiva.
- El color identifica el área: Crear caléndula, Números y lógica cobalto, Letras tomate, Música hoja. El tomate nunca significa error.
- Bricolage Grotesque. Solo mayúsculas para los niños.
- Retícula de 8 px. Zonas táctiles de 72 px mínimo (teclas del teclado de letras: 50 × 64). "Volver" siempre arriba a la izquierda.
- Sin trazo fino en la interfaz. Excepción: lo que dibuja el niño dentro de un lienzo de juego (mínimo ~6 px).

## Reglas de juego y anti-enganche (secciones 3 y 10)
- Fallo: la ficha rebota y vuelve sola, sin rojo, sin cruz y sin sonido feo. Pista solo tras dos fallos en el mismo reto, parcial (señala dónde mirar, nunca la respuesta); nada por tiempo.
- Todo se entiende sin sonido (excepto el área de Música, con aviso visual de volumen).
- Tandas cortas con final. Sin puntos, rachas, monedas, premios al azar, cuentas atrás, anuncios ni notificaciones.
- Nada arranca solo; salir siempre es fácil; nunca se corta a mitad de reto.
- Todo juego con retos recibe `retos` (3, 5 u 8) y su nivel (`ajustes.progreso.<juego>.nivel`: lo mueve la dificultad automática de `datos/progreso.js`; los retos, `datos/ajustes.js`); su `logica.js` define el reparto para cada tamaño en una tabla y tiene test. La tira sale de la tanda, nunca de una constante.
- Excepción decidida por Adrian (08/12/2026): Collar, modo HASTA FALLAR (ajuste del rincón, apagado por defecto, para niños mayores). Rompe a propósito "tandas con final", "sin récords" y "el fallo no corta": la cadena crece hasta el primer fallo (tope 30) y la pantalla final dice cuántas cuentas y el collar más largo (`datos/record-collar.js`). Nunca se ve un número mientras se juega y no cuenta para la dificultad automática. No se extiende a otros juegos.
- El monstruo no habla ni presiona. LABO es el nombre de la app, nunca de un personaje.

## Fase 1 (sección 12)
Base de la app (arranque, primera vez, casa, perfiles, navegación, nevera con tirar y papelera, sistema visual, sonidos, mano fantasma) y seis juegos: Monstruos, Mesa de recortes, Robot (niveles 1 y 2), Tren de decenas (subir uno, cambio de decena y pasar de 100), Taller de palabras y Eco de ritmos.
Después se añadió Sube y baja (puerta Números y lógica): sumas y alguna resta arrastrando pasajeros de uno en uno; comparte con el Tren los dibujos de `interfaz/vagon.js`.
Después, El intruso (puerta Números y lógica): varias fichas con números, todas de la misma familia menos una, que se arrastra al hueco; niveles y orden más abajo (el reparto actual, el del 23/12), con 5, 6 u 8 fichas según la forma del reto (9 no cabían a 72 px en un móvil girado de 568). Regla de oro con test: solo el intruso está solo por la regla del reto y nadie por la otra. Usa `tarjeta` y `huecoNumero` de `interfaz/vagon.js`.
Después, el nivel DIBUJOS de El intruso (el primero y el de un niño nuevo): 5 fichas con los dibujos del Taller (`interfaz/dibujos/`), cuatro de un grupo (animales, cosas de comer, vehículos, cielo, plantas) o de un sitio (granja, selva, mar) y un intruso; etiquetas en `juegos/intruso/dibujos.js`. Regla de oro con test: el intruso no tiene el grupo ni como otra lectura (`tambien`) y ninguna otra etiqueta ni color junta a cuatro de cinco. Pista: 2 miembros marcados; «por qué»: los 4.
Después, niveles nuevos de El intruso (22/12/2026, Adrian: «con números se lía») y, el 23/12, tipos de reto que se alternan en vez de fases: orden DIBUJOS → MISMA DECENA (`una-decena`: cinco de una decena, la del 10 incluida, y uno de una cifra o lejano, nunca redondo) → DECENAS (`decenas`, trampa: 1 de 3, 2 de 5, 3 de 8) → PAREJAS (`pasajeros`: `parejas` del 1 al 9 con pasajeros) → PARES (`par-impar`: `pares`, solo cifras, con la pista que enseña los pasajeros de la última cifra) → PASAR 100 (`cien`); no hay MEZCLA (quien estaba en ella pasa a PASAR 100; quien estaba en PAREJAS o PARES antiguos, a MISMA DECENA: `RENOMBRADOS`). Cada nivel = lo de los anteriores + un tipo nuevo que sale pocas veces (`REPARTO` en `logica.js`, con test), con puente (la versión fácil de la misma regla justo antes del primer reto nuevo); las fichas dependen de la forma (`FICHAS`), no del nivel; fijar un nivel fija esa mezcla. Cada tanda de números abre con un reto de dibujos (y con 8 retos, otro en el quinto): `deOtroNivel`, no cuenta para la dificultad automática, ni él ni su pista. La regla de oro suma `cero`: el intruso nunca se delata por ser el único que acaba en 0.
Después, Mayor o menor (puerta Números y lógica): dos números con un hueco entre ellos; se arrastra al hueco el signo >, < o = de la bandeja. Niveles CON VAGONES (0–10, con puntos que guían el signo), HASTA 29, DECENAS (casi siempre con trampa, como 29 y 31) y PASAR 100; el = sale 0 o 1 vez en 3 retos, 1 en 5 y 2 en 8 (nunca el primero) y nunca tres signos seguidos iguales. La pista (tras 2 fallos) y el «por qué» marcan los pasajeros que sobran o la primera cifra que cambia, nunca el signo (`marcarCifras` vive en `interfaz/marca-cifras.js`, compartido con El intruso). Con cinco juegos, la altura de los botones del área se calcula con el alto útil (96 si caben, nunca menos de 72: `interfaz/lista-juegos.js`).
Después, La primera letra (puerta Letras, debajo de Completa la palabra): un dibujo, ESCUCHAR y un solo hueco con 6 letras (8 en DIFÍCIL; en vertical, 2 filas de 4); se arrastra la letra por la que empieza y al acertar aparece la palabra escrita. Es un modo del Taller (`modo: 'primera'`, datos y trampas en `taller-palabras/primera.js`), 79 palabras de oído (60 del Taller y 19 con dibujo nuevo) y 18 de ortografía; niveles FÁCIL (una trampa de sonido parecido y cuatro lejanas) y DIFÍCIL (hasta dos de sonido, hasta dos de forma y lejanas hasta 7). Cada tanda reparte retos «distintos» (`DISTINTOS` en `logica.js`: 1 en 3 y en 5, 2 en 8, nunca el primero ni seguidos; `reto.deOtroNivel`, que no cuentan para la dificultad automática, ni ellos ni su pista; la tanda baja de nivel solo si hubo pista en la mitad de la tanda ENTERA, `resumenTanda(tanda, totalRetos(tanda))`, igual en El intruso y Mayor o menor): en FÁCIL son retos de DIFÍCIL y solo salen con el nivel en automático y la tanda anterior sin pistas; en DIFÍCIL son retos de ortografía (B/V, H, J/G, C/Z: la bandeja lleva la buena y una sola gemela que suena igual; su pista rodea esas dos) y salen siempre, también con DIFÍCIL fijado. Nunca dos palabras con la misma inicial en una tanda. Regla de oro con test: ninguna trampa suena igual que la buena al principio de la palabra (nada de B/V, G/J, C/Z/S…: eso es ortografía), ni es de las letras `nunca` del dibujo con otro nombre.
Después, Brocha gorda empieza en «¿QUÉ PINTAS?» (`juegos/brocha/elegir.js`): HOJA EN BLANCO, el monstruo de casa, los demás monstruos y los dibujos guardados (`juego: 'brocha'`, sin piezas, solo `fondo`); sin monstruos, HAZ UN MONSTRUO. Pintar es la pantalla `pintar`; LISTO sustituye al monstruo o dibujo abierto y con la hoja nueva crea un dibujo (pintar otro monstruo no lo trae a casa). Las escenas de la Mesa no se ofrecen.
