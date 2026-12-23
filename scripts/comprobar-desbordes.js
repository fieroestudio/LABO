// Comprueba que ninguna pantalla obliga a desplazarse ni se sale de la pantalla, en varios tamaños de móvil.
// Uso: npm run desbordes   (necesita Playwright instalado aparte; no es una dependencia del proyecto)
// Con CAPTURAS=carpeta guarda además una captura de cada pantalla y tamaño.
//
// Recorre cada pantalla con el servidor local, en un navegador sin cabeza, y mide:
//   - que la página no tenga scroll (la nevera sí puede desplazar su lista: es a propósito),
//   - que los botones, bandejas y textos queden dentro de la pantalla,
//   - que cada botón mida al menos 72 × 72 (zona táctil mínima),
//   - que ningún botón esté tapado por otro elemento en su centro.
// Sale con código 1 si algo falla. No forma parte de `npm test`: necesita un navegador.

import { mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const PUERTO = Number(process.env.PUERTO) || 8099;
const URL_APP = `http://localhost:${PUERTO}/`;
const TACTIL_MIN = 72;
const TAMANO = process.env.TAMANO; // p. ej. TAMANO=320x568 para mirar solo un tamaño
const CAPTURAS = process.env.CAPTURAS; // carpeta donde guardar una captura de cada pantalla y tamaño (para compararlas a ojo con la hoja aprobada)
if (CAPTURAS) mkdirSync(CAPTURAS, { recursive: true });
const SOLO = process.env.SOLO && new RegExp(process.env.SOLO, 'i'); // p. ej. SOLO=casa

const TAMANOS = [
  [320, 568], [360, 640], [412, 915], // móviles en vertical
  [568, 320], [640, 360], [915, 412], // girados
  [375, 667], [360, 800], // otros móviles verticales habituales
  [1280, 720], [1366, 768], [1920, 1080], // ordenador
  [800, 1280], // tablet en vertical
];

// Cada pantalla: cómo llegar desde la casa (o el arranque) con acciones de texto de botón.
// Pasos: texto de un botón para pulsarlo; { segundo } para pulsar el segundo con ese texto; { hold } para mantenerlo pulsado (3,3 s: vale también para el de 2 s de TIRAR); { teclear } para el teclado de cifras;
// { ajuste: n } para abrir el ajuste n.º n (desde 0) de la lista de ajustes; { esperar } para dejar pasar ese tiempo en ms; { arrastrar } para llevar la primera casilla de la bandeja al escenario (con `en: [x, y]`, a esa fracción del papel); { pintar } para trazar una raya con la brocha por el centro del papel. `montar`: pantalla a la que no se llega
// jugando (el final de tanda, el Robot de nivel 2): se dibuja directamente. `sin`: ejecutar con el perfil vacío (sin monstruo ni PIN).
const PANTALLAS = [
  { nombre: 'arranque', sin: true, pasos: [] },
  { nombre: 'primera vez', sin: true, pasos: ['JUGAR'] },
  { nombre: 'editor (primera vez)', sin: true, pasos: ['JUGAR', 'EMPEZAR'] },
  { nombre: 'editor con paleta', sin: true, pasos: ['JUGAR', 'EMPEZAR', 'COLOR'] },
  { nombre: 'casa', pasos: ['JUGAR'] },
  { nombre: 'crear', pasos: ['JUGAR', 'CREAR'] },
  { nombre: 'mesa', pasos: ['JUGAR', 'CREAR', 'MESA DE RECORTES'] },
  { nombre: 'mesa con paleta', pasos: ['JUGAR', 'CREAR', 'MESA DE RECORTES', 'COLOR'] },
  { nombre: 'editor de monstruo', pasos: ['JUGAR', 'CREAR', 'MONSTRUOS'] },
  { nombre: 'editor: salir sin guardar', pasos: ['JUGAR', 'CREAR', 'MONSTRUOS', { arrastrar: true }, 'VOLVER'] },
  { nombre: 'editor con un monstruo (cuerpo, ojos y boca)', pasos: ['JUGAR', 'CREAR', 'MONSTRUOS', { arrastrar: true }, 'OJOS', { arrastrar: true, en: [0.4, 0.4] }, 'BOCAS', { arrastrar: true, en: [0.5, 0.65] }] },
  { nombre: 'mesa con varias formas puestas', pasos: ['JUGAR', 'CREAR', 'MESA DE RECORTES', { arrastrar: true, en: [0.25, 0.3] }, { arrastrar: true, en: [0.7, 0.35] }, { arrastrar: true, en: [0.5, 0.7] }] },
  { nombre: 'mesa: salir sin guardar', pasos: ['JUGAR', 'CREAR', 'MESA DE RECORTES', { arrastrar: true }, 'VOLVER'] },
  { nombre: '¿qué pintas? (la hoja y el monstruo de casa)', permiteScroll: '.nevera-lista', pasos: ['JUGAR', 'CREAR', 'BROCHA GORDA'] },
  { nombre: '¿qué pintas? con otro monstruo y un dibujo', otroMonstruo: true, dibujo: true, permiteScroll: '.nevera-lista', pasos: ['JUGAR', 'CREAR', 'BROCHA GORDA'] },
  { nombre: '¿qué pintas? sin monstruo (HAZ UN MONSTRUO)', permiteScroll: '.nevera-lista', sin: true, montar: 'que-pintas', pasos: ['JUGAR'] },
  { nombre: 'brocha gorda', pasos: ['JUGAR', 'CREAR', 'BROCHA GORDA', 'PINTAR'] },
  { nombre: 'brocha gorda con paleta', pasos: ['JUGAR', 'CREAR', 'BROCHA GORDA', 'PINTAR', 'COLOR'] },
  { nombre: 'brocha gorda con pintura (DESHACER activo, fina)', pasos: ['JUGAR', 'CREAR', 'BROCHA GORDA', 'PINTAR', { pintar: true }, 'FINA', { pintar: true }] },
  { nombre: 'brocha gorda con la goma en la mano (paleta abierta)', pasos: ['JUGAR', 'CREAR', 'BROCHA GORDA', 'PINTAR', { pintar: true }, 'COLOR', 'GOMA', 'COLOR'] },
  { nombre: 'brocha gorda con la goma en la mano (frotando)', pasos: ['JUGAR', 'CREAR', 'BROCHA GORDA', 'PINTAR', { pintar: true }, 'COLOR', 'GOMA', { pintar: true }] },
  { nombre: 'brocha gorda: salir sin guardar', pasos: ['JUGAR', 'CREAR', 'BROCHA GORDA', 'PINTAR', { pintar: true }, 'VOLVER'] },
  { nombre: 'brocha gorda: hoja en blanco', pasos: ['JUGAR', 'CREAR', 'BROCHA GORDA', 'HOJA EN BLANCO'] },
  { nombre: 'brocha gorda: hoja en blanco con paleta', pasos: ['JUGAR', 'CREAR', 'BROCHA GORDA', 'HOJA EN BLANCO', 'COLOR'] },
  { nombre: 'brocha gorda: hoja en blanco con pintura', pasos: ['JUGAR', 'CREAR', 'BROCHA GORDA', 'HOJA EN BLANCO', { pintar: true }] },
  { nombre: 'brocha gorda: hoja en blanco, salir sin guardar', pasos: ['JUGAR', 'CREAR', 'BROCHA GORDA', 'HOJA EN BLANCO', { pintar: true }, 'VOLVER'] },
  { nombre: 'dibujo de la nevera', dibujo: true, pasos: ['JUGAR', 'LA NEVERA', 'ABRIR'] },
  { nombre: 'dibujo de la nevera: EDITAR', dibujo: true, pasos: ['JUGAR', 'LA NEVERA', 'ABRIR', 'EDITAR'] },
  { nombre: 'letras', pasos: ['JUGAR', 'LETRAS'] },
  { nombre: 'taller', pasos: ['JUGAR', 'LETRAS', 'TALLER DE PALABRAS'] },
  { nombre: 'primera letra', pasos: ['JUGAR', 'LETRAS', 'PRIMERA LETRA'] },
  { nombre: 'primera letra difícil y 8 retos (entrando)', ajustes: { retos: 8, primera: 'dificil' }, pasos: ['JUGAR', 'LETRAS', 'PRIMERA LETRA'] },
  { nombre: 'primera letra: DINOSAURIO', montar: 'primera-dinosaurio', pasos: ['JUGAR'] },
  { nombre: 'primera letra: con la pista (tras 2 fallos)', montar: 'primera-ayuda', pasos: ['JUGAR'] },
  { nombre: 'primera letra: DINOSAURIO acertado (la palabra entera)', montar: 'primera-dinosaurio-completo', pasos: ['JUGAR'] },
  { nombre: 'primera letra: ÁRBOL acertado (con tilde)', montar: 'primera-arbol-completo', pasos: ['JUGAR'] },
  { nombre: 'primera letra: FÁCIL (4 letras en fila)', montar: 'primera-facil', pasos: ['JUGAR'] },
  { nombre: 'primera letra: ortografía HELICÓPTERO con la pista (las dos letras que suenan igual)', montar: 'primera-helicoptero-ayuda', pasos: ['JUGAR'] },
  { nombre: 'primera letra: ortografía HELICÓPTERO acertado (la palabra más larga)', montar: 'primera-helicoptero-completo', pasos: ['JUGAR'] },
  { nombre: 'completa la palabra', pasos: ['JUGAR', 'LETRAS', 'COMPLETA LA PALABRA'] },
  { nombre: 'completa la palabra: dos huecos y 8 retos', ajustes: { retos: 8, completa: 'dos-huecos' }, pasos: ['JUGAR', 'LETRAS', 'COMPLETA LA PALABRA'] },
  { nombre: 'música: aviso de volumen', pasos: ['JUGAR', 'MÚSICA'] },
  { nombre: 'música: ayuda de volumen', pasos: ['JUGAR', 'MÚSICA', 'NO SE OYE'] },
  { nombre: 'música', pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE'] },
  { nombre: 'eco de ritmos', pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE', 'ECO DE RITMOS'] },
  { nombre: 'eco de ritmos: globo del volumen', pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE', 'ECO DE RITMOS', 'PROBAR SONIDO'] },
  { nombre: 'eco de ritmos: secuencia sonando', pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE', 'ECO DE RITMOS', 'ESCUCHA', { esperar: 300 }] },
  { nombre: 'eco de ritmos: secuencia oída', pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE', 'ECO DE RITMOS', 'ESCUCHA', { esperar: 2200 }] },
  { nombre: 'números', pasos: ['JUGAR', 'NÚMEROS Y LÓGICA'] },
  { nombre: 'collar de sonidos', pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE', 'COLLAR DE SONIDOS'] },
  { nombre: 'collar: globo del volumen', pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE', 'COLLAR DE SONIDOS', 'PROBAR SONIDO'] },
  { nombre: 'collar: cadena sonando', pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE', 'COLLAR DE SONIDOS', 'ESCUCHA', { esperar: 300 }] },
  { nombre: 'collar: cadena oída', pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE', 'COLLAR DE SONIDOS', 'ESCUCHA', { esperar: 1600 }] },
  { nombre: 'collar con 8 retos (tira de 8)', ajustes: { retos: 8, collar: 'larga' }, pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE', 'COLLAR DE SONIDOS'] },
  { nombre: 'collar: cadena de 12 (muy larga, tira de 8)', montar: 'collar-12', pasos: ['JUGAR'] },
  { nombre: 'collar HASTA FALLAR: sin tira, 1 cuenta', ajustes: { collarCadena: 'hasta-fallar' }, pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE', 'COLLAR DE SONIDOS'] },
  { nombre: 'collar HASTA FALLAR: cadena de 30 (cordón deslizante)', montar: 'collar-hf-30', pasos: ['JUGAR'] },
  { nombre: 'collar HASTA FALLAR: cordón cerrándose tras el fallo', montar: 'collar-hf-cierre', pasos: ['JUGAR', { esperar: 900 }] },
  { nombre: 'collar HASTA FALLAR: final con récord', montar: 'collar-hf-fin-record', pasos: ['JUGAR'] },
  { nombre: 'collar HASTA FALLAR: final con el más largo', montar: 'collar-hf-fin-mas-largo', pasos: ['JUGAR'] },
  { nombre: 'collar HASTA FALLAR: collar completo', montar: 'collar-hf-fin-completo', pasos: ['JUGAR'] },
  { nombre: 'collar: opción entera', ajustes: { collar: 'larga', collarCadena: 'entera' }, pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE', 'COLLAR DE SONIDOS', 'ESCUCHA', { esperar: 800 }] },
  { nombre: 'eco con 8 retos (tira de 8)', ajustes: { retos: 8, eco: 'largas' }, pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE', 'ECO DE RITMOS'] },
  { nombre: 'taller fácil: palabra de 6 letras (8 fichas, 3 filas)', montar: 'taller-6', pasos: ['JUGAR'] },
  { nombre: 'taller difícil: palabra de 6 letras (9 fichas)', montar: 'taller-6-dificil', pasos: ['JUGAR'] },
  { nombre: 'eco: reto de 6 notas con la tira de 8', montar: 'eco-6', pasos: ['JUGAR'] },
  { nombre: 'robot nivel 1', pasos: ['JUGAR', 'NÚMEROS Y LÓGICA', 'ROBOT'] },
  { nombre: 'robot nivel 2', montar: 'robot-2', pasos: ['JUGAR'] },
  { nombre: 'robot nivel 2: ver el camino con un programa que se sale', montar: 'robot-2-camino', pasos: ['JUGAR'] },
  { nombre: 'robot nivel 2: tira llena', montar: 'robot-2-llena', pasos: ['JUGAR'] },
  { nombre: 'robot nivel 2: con la pista', montar: 'robot-2-ayuda', pasos: ['JUGAR'] },
  { nombre: 'robot nivel 2: reto completo', montar: 'robot-2-completo', pasos: ['JUGAR'] },
  { nombre: 'robot difícil: distancia 5 con 8 retos', montar: 'robot-5', pasos: ['JUGAR'] },
  { nombre: 'robot obstáculos: 3 obstáculos y la tira llena', montar: 'robot-obst', pasos: ['JUGAR'] },
  { nombre: 'tren con 8 retos hasta 99', ajustes: { retos: 8, tren: 99 }, pasos: ['JUGAR', 'NÚMEROS Y LÓGICA', 'TREN'] },
  { nombre: 'taller difícil (9 letras) y 8 retos', ajustes: { retos: 8, taller: 'dificil' }, pasos: ['JUGAR', 'LETRAS', 'TALLER DE PALABRAS'] },
  { nombre: 'tren: leer (entrando)', pasos: ['JUGAR', 'NÚMEROS Y LÓGICA', 'TREN'] },
  { nombre: 'tren: leer con la pista', montar: 'tren-leer-ayuda', pasos: ['JUGAR'] },
  { nombre: 'tren: leer completo', montar: 'tren-leer-completo', pasos: ['JUGAR'] },
  { nombre: 'tren: hacer con el tren vacío (sin vagones)', montar: 'tren-hacer-vacio', pasos: ['JUGAR'] },
  { nombre: 'tren: hacer con algo puesto', montar: 'tren-hacer', pasos: ['JUGAR'] },
  { nombre: 'tren: hacer con la pista (vagones)', montar: 'tren-hacer-ayuda', pasos: ['JUGAR'] },
  { nombre: 'tren: hacer con la pista (pasajeros)', montar: 'tren-hacer-ayuda-sueltos', pasos: ['JUGAR'] },
  { nombre: 'tren: hacer con un 59 completo', montar: 'tren-hacer-59', pasos: ['JUGAR'] },
  { nombre: 'tren: hacer completo', montar: 'tren-hacer-completo', pasos: ['JUGAR'] },
  { nombre: 'tren: uno más (29 + 1 = hueco)', montar: 'tren-subido', pasos: ['JUGAR'] },
  { nombre: 'tren: uno más con la pista', montar: 'tren-ayuda', pasos: ['JUGAR'] },
  { nombre: 'tren: uno más completo', montar: 'tren-completo', pasos: ['JUGAR'] },
  { nombre: 'tren: quinto reto, 119 + 1 = hueco y 129', montar: 'tren-119', pasos: ['JUGAR'] },
  { nombre: 'tren de 10 en 10 con 8 retos (entrando)', ajustes: { retos: 8, tren: 'decenas' }, pasos: ['JUGAR', 'NÚMEROS Y LÓGICA', 'TREN'] },
  { nombre: 'tren: diez más (sube un vagón lleno)', montar: 'tren-diez', pasos: ['JUGAR'] },
  { nombre: 'tren: diez más con 52 (cinco vagones llenos)', montar: 'tren-diez-52', pasos: ['JUGAR'] },
  { nombre: 'tren: leer 21 (dos vagones llenos)', montar: 'tren-leer-21', pasos: ['JUGAR'] },
  { nombre: 'tren: diez más con 95 + 10 (pasa de 100)', montar: 'tren-diez-95', pasos: ['JUGAR'] },
  { nombre: 'tren: diez más con la pista', montar: 'tren-diez-ayuda', pasos: ['JUGAR'] },
  { nombre: 'tren: diez más completo', montar: 'tren-diez-completo', pasos: ['JUGAR'] },
  { nombre: 'tren: camino de números (28, 29, hueco, 31)', montar: 'tren-camino', pasos: ['JUGAR'] },
  { nombre: 'tren: camino 98, 99, hueco, 101', montar: 'tren-camino-100', pasos: ['JUGAR'] },
  { nombre: 'tren: camino con la pista', montar: 'tren-camino-ayuda', pasos: ['JUGAR'] },
  { nombre: 'tren: camino completo', montar: 'tren-camino-completo', pasos: ['JUGAR'] },
  { nombre: 'eco: nivel xilófono con 8 retos', ajustes: { retos: 8, eco: 'xilofono' }, pasos: ['JUGAR', 'MÚSICA', 'SÍ, SE OYE', 'ECO DE RITMOS'] },
  { nombre: 'tren: vagón lleno (antes de encogerse)', montar: 'tren-llenando', pasos: ['JUGAR'] },
  { nombre: 'tren: vagón cerrándose con su pegatina', montar: 'tren-cerrando', pasos: ['JUGAR'] },
  { nombre: 'tren: hacer, el vagón se cierra con su cuenta', montar: 'tren-hacer-cierre', pasos: ['JUGAR'] },
  { nombre: 'tren: leer 43 (cuatro vagones llenos en una fila)', montar: 'tren-leer-43', pasos: ['JUGAR'] },
  { nombre: 'tren: cien + 99 (nueve vagones llenos, tres filas a 320)', montar: 'tren-99', pasos: ['JUGAR'] },
  { nombre: 'tren: 100 + 1 (el vagón abierto vacío junto al 100)', montar: 'tren-100', pasos: ['JUGAR'] },
  { nombre: 'tren: 99 + 1 subido (el 100 sin pegatina)', montar: 'tren-99-subido', pasos: ['JUGAR'] },
  { nombre: 'tren: uno más con 89 (nueve vagones llenos)', montar: 'tren-89', pasos: ['JUGAR'] },
  { nombre: 'sube y baja: suma (entrando)', pasos: ['JUGAR', 'NÚMEROS Y LÓGICA', 'SUBE Y BAJA'] },
  { nombre: 'sube y baja con 8 retos hasta 20 (entrando)', ajustes: { retos: 8, sumas: 'hasta-20' }, pasos: ['JUGAR', 'NÚMEROS Y LÓGICA', 'SUBE Y BAJA'] },
  { nombre: 'el intruso con 8 retos en decenas (entrando)', ajustes: { retos: 8, intruso: 'decenas' }, pasos: ['JUGAR', 'NÚMEROS Y LÓGICA', 'EL INTRUSO'] },
  { nombre: 'el intruso: dibujos (grupo de comida, 5 fichas)', montar: 'intruso-grupos', pasos: ['JUGAR'] },
  { nombre: 'el intruso: dibujos con la pista (dos del grupo marcados)', montar: 'intruso-grupos-ayuda', pasos: ['JUGAR'] },
  { nombre: 'el intruso: dibujos, acierto con el por qué', montar: 'intruso-grupos-completo', pasos: ['JUGAR'] },
  { nombre: 'el intruso: dibujos, animales por sitio (mar)', montar: 'intruso-sitios', pasos: ['JUGAR'] },
  { nombre: 'el intruso con 8 retos en dibujos (entrando)', ajustes: { retos: 8, intruso: 'dibujos' }, pasos: ['JUGAR', 'NÚMEROS Y LÓGICA', 'EL INTRUSO'] },
  { nombre: 'el intruso: misma decena (10 11 12 13 16 y el 9)', montar: 'intruso-unadecena', pasos: ['JUGAR'] },
  { nombre: 'el intruso: misma decena con la pista (primera cifra)', montar: 'intruso-unadecena-ayuda', pasos: ['JUGAR'] },
  { nombre: 'el intruso: un reto de dibujos dentro de un nivel de números', montar: 'intruso-grupos-numeros', pasos: ['JUGAR'] },
  { nombre: 'el intruso: parejas (4 8 7 2 6)', montar: 'intruso-parejas', pasos: ['JUGAR'] },
  { nombre: 'el intruso: parejas con la pista', montar: 'intruso-parejas-ayuda', pasos: ['JUGAR'] },
  { nombre: 'el intruso: parejas, acierto con el por qué', montar: 'intruso-parejas-completo', pasos: ['JUGAR'] },
  { nombre: 'el intruso: pares (misma decena)', montar: 'intruso-pares', pasos: ['JUGAR'] },
  { nombre: 'el intruso: pares con la pista (última cifra y pasajeros)', montar: 'intruso-pares-ayuda', pasos: ['JUGAR'] },
  { nombre: 'el intruso: pares con 8 fichas y la pista (mezcla)', montar: 'intruso-pares-mezcla', pasos: ['JUGAR'] },
  { nombre: 'el intruso: decenas, 8 fichas', montar: 'intruso-decenas', pasos: ['JUGAR'] },
  { nombre: 'el intruso: decenas con la pista (primera cifra)', montar: 'intruso-decenas-ayuda', pasos: ['JUGAR'] },
  { nombre: 'el intruso: decenas, acierto con el por qué', montar: 'intruso-decenas-completo', pasos: ['JUGAR'] },
  { nombre: 'el intruso: cien, 99 entre los cien', montar: 'intruso-cien', pasos: ['JUGAR'] },
  { nombre: 'el intruso: cien con la pista (dos primeras cifras)', montar: 'intruso-cien-ayuda', pasos: ['JUGAR'] },
  { nombre: 'el intruso: cien, acierto con el por qué', montar: 'intruso-cien-completo', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor con 8 retos en decenas (entrando)', ajustes: { retos: 8, mayor: 'decenas' }, pasos: ['JUGAR', 'NÚMEROS Y LÓGICA', 'MAYOR O MENOR'] },
  { nombre: 'mayor o menor: con vagones 7 y 4 (signos con puntos)', montar: 'mayor-vagones', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: con vagones 10 y 3 (el vagón más lleno)', montar: 'mayor-vagones-10', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: con vagones, la pista (pasajeros que sobran)', montar: 'mayor-vagones-ayuda', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: con vagones, iguales con la pista (todos marcados)', montar: 'mayor-vagones-iguales-ayuda', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: con vagones, acierto con el por qué', montar: 'mayor-vagones-completo', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: hasta 29, 9 y 15', montar: 'mayor-hasta29', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: hasta 29, la pista (una cifra contra dos)', montar: 'mayor-hasta29-ayuda', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: decenas, 29 y 31', montar: 'mayor-decenas', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: decenas con la pista (primera cifra)', montar: 'mayor-decenas-ayuda', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: decenas, acierto con el por qué', montar: 'mayor-decenas-completo', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: decenas iguales con el por qué (todas las cifras)', montar: 'mayor-decenas-iguales-completo', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: reto difícil en CON VAGONES (sin vagones ni puntos)', montar: 'mayor-dificil-de-vagones', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: reto difícil en CON VAGONES, la pista (cifras)', montar: 'mayor-dificil-de-vagones-ayuda', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: cien, 99 y 101', montar: 'mayor-cien', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: cien con la pista (la cifra que sobra)', montar: 'mayor-cien-ayuda', pasos: ['JUGAR'] },
  { nombre: 'mayor o menor: cien, 110 y 101, acierto con el por qué', montar: 'mayor-cien-completo', pasos: ['JUGAR'] },
  { nombre: 'sube y baja: suma 7 + 4 (esperan 4)', montar: 'sumas-suma', pasos: ['JUGAR'] },
  { nombre: 'sube y baja: suma 7 + 4, ya sube el tercero (el primer vagón se llena)', montar: 'sumas-llena', pasos: ['JUGAR'] },
  { nombre: 'sube y baja: suma 11 + 9 (dos vagones y esperan 9)', montar: 'sumas-suma-20', pasos: ['JUGAR'] },
  { nombre: 'sube y baja: suma 7 + 4, tarjetas', montar: 'sumas-tarjetas', pasos: ['JUGAR'] },
  { nombre: 'sube y baja: suma con la pista', montar: 'sumas-ayuda', pasos: ['JUGAR'] },
  { nombre: 'sube y baja: suma completa', montar: 'sumas-completo', pasos: ['JUGAR'] },
  { nombre: 'sube y baja: resta 9 − 3 (nadie ha bajado)', montar: 'sumas-resta', pasos: ['JUGAR'] },
  { nombre: 'sube y baja: resta 18 − 9 (el tren más lleno, ya bajaron 6)', montar: 'sumas-resta-20', pasos: ['JUGAR'] },
  { nombre: 'sube y baja: resta 9 − 3, tarjetas', montar: 'sumas-resta-tarjetas', pasos: ['JUGAR'] },
  { nombre: 'sube y baja: resta con la pista', montar: 'sumas-resta-ayuda', pasos: ['JUGAR'] },
  { nombre: 'final de tanda', montar: 'finDeTanda', pasos: ['JUGAR'] },
  { nombre: 'nevera', pasos: ['JUGAR', 'LA NEVERA'], permiteScroll: '.nevera-lista' },
  { nombre: 'monstruo de la nevera', pasos: ['JUGAR', 'LA NEVERA', 'ABRIR'] },
  { nombre: 'monstruo de la nevera que no vive en casa (QUE VENGA A CASA)', otroMonstruo: true, pasos: ['JUGAR', 'LA NEVERA', 'ABRIR'] },
  { nombre: 'escena de la nevera', pasos: ['JUGAR', 'LA NEVERA', { segundo: 'ABRIR' }] },
  { nombre: '¿tirar esto?', pasos: ['JUGAR', 'LA NEVERA', { segundo: 'ABRIR' }, 'TIRAR'] },
  { nombre: 'rincón: PIN', pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }] },
  { nombre: 'rincón: olvidado', pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, 'HE OLVIDADO EL PIN'] },
  { nombre: 'rincón: pregunta (primera vez)', sin: true, hayMonstruo: true, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }] },
  { nombre: 'rincón: dentro', pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }] },
  { nombre: 'rincón: dentro con aviso', pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'ENSEÑAR LA MANO'] },
  { nombre: 'rincón: ajustes', permiteScroll: '.rincon-botones.ajustes', pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS'] },
  { nombre: 'rincón: ajuste de retos por tanda', pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 0 }] },
  { nombre: 'rincón: ajuste de taller', ajustes: { taller: 'dificil' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 1 }] },
  { nombre: 'rincón: ajuste de completa la palabra', ajustes: { completa: 'dos-huecos' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 2 }] },
  { nombre: 'rincón: ajuste de eco (la más larga)', ajustes: { eco: 'xilofono' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 3 }] },
  { nombre: 'rincón: ajuste del collar (la más larga)', ajustes: { collar: 'muy-larga' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 4 }] },
  { nombre: 'rincón: ajuste del collar con HASTA FALLAR', ajustes: { collarCadena: 'hasta-fallar' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 4 }] },
  { nombre: 'rincón: ajuste del collar con la cadena entera', ajustes: { collar: 'muy-larga', collarCadena: 'entera' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 4 }] },
  { nombre: 'rincón: ajuste de robot (la más larga)', ajustes: { robot: 'obstaculos' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 5 }] },
  { nombre: 'rincón: ajuste de robot con ver el camino activado', ajustes: { robot: 'obstaculos', robotCamino: 'si' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 5 }] },
  { nombre: 'rincón: ajuste de tren', ajustes: { tren: 'decenas' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 6 }] },
  { nombre: 'rincón: ajuste de sube y baja', ajustes: { sumas: 'pasar-10' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 7 }] },
  { nombre: 'rincón: ajuste de el intruso', ajustes: { intruso: 'mezcla' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 8 }] },
  { nombre: 'rincón: ajuste de el intruso (misma decena)', ajustes: { intruso: 'una-decena' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 8 }] },
  { nombre: 'rincón: ajuste de mayor o menor', ajustes: { mayor: 'cien' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 9 }] },
  { nombre: 'rincón: ajuste de la primera letra', ajustes: { primera: 'dificil' }, pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'AJUSTES DE LOS JUEGOS', { ajuste: 10 }] },
  { nombre: 'rincón: papelera', pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'PAPELERA'], permiteScroll: '.nevera-lista' },
  { nombre: 'rincón: papelera con una escena', permiteScroll: '.nevera-lista', pasos: ['JUGAR', 'LA NEVERA', { segundo: 'ABRIR' }, 'TIRAR', { hold: 'SÍ, TIRAR' }, 'VOLVER', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'PAPELERA'] },
  { nombre: 'rincón: empezar de cero', pasos: ['JUGAR', { hold: 'RINCÓN DE MAYORES' }, { teclear: '1234' }, 'EMPEZAR DE CERO'] },
];

async function cargarPlaywright() {
  try {
    return createRequire(import.meta.url)('playwright');
  } catch {
    console.error('Falta Playwright. Instálalo fuera del proyecto (por ejemplo: npm i -g playwright) y vuelve a lanzar esto.');
    process.exit(2);
  }
}

async function esperarServidor() {
  for (let i = 0; i < 50; i++) {
    if (await fetch(URL_APP).then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('El servidor local no arranca');
}

// Deja guardado un monstruo en casa y un PIN (1234), como si el perfil ya se hubiera usado.
async function sembrar(pagina, { monstruo, otroMonstruo, dibujo, pin, ajustes }) {
  await pagina.evaluate(async ({ monstruo, otroMonstruo, dibujo, pin, ajustes }) => {
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const { guardarMonstruo } = await import('./src/datos/monstruos.js');
    const { guardar } = await import('./src/datos/nevera.js');
    const { guardarPin } = await import('./src/datos/pin.js');
    const { escenaVacia, anadir, COLOR_INICIAL } = await import('./src/juegos/monstruo/logica.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    if (monstruo) { // la escena de la Mesa, más antigua, queda en segundo lugar en la nevera
      const mesa = await import('./src/juegos/mesa/logica.js');
      const { escena: escenaMesa } = mesa.anadir(mesa.escenaVacia(), { forma: 'circulo', color: mesa.COLOR_INICIAL, x: 0.5, y: 0.5 });
      await guardar(almacen, perfil.id, { juego: 'mesa', contenido: escenaMesa, lienzo: { ancho: 300, alto: 300 } }, Date.now() - 1000);
      const { escena } = anadir(escenaVacia(), { pieza: 'cuerpo-cuadrado', color: COLOR_INICIAL, x: 0.5, y: 0.5 });
      await guardarMonstruo(almacen, perfil, { contenido: escena, lienzo: { ancho: 300, alto: 300 } });
    }
    if (otroMonstruo) { // un segundo monstruo, más nuevo: el de casa sigue siendo el primero y este sale primero en la nevera
      const { escena } = anadir(escenaVacia(), { pieza: 'cuerpo-cuadrado', color: COLOR_INICIAL, x: 0.5, y: 0.5 });
      await guardarMonstruo(almacen, perfil, { contenido: escena, lienzo: { ancho: 300, alto: 300 } });
    }
    if (dibujo) { // un dibujo de Brocha gorda (una hoja con una raya), el más nuevo de la nevera
      await guardar(almacen, perfil.id, { juego: 'brocha', contenido: { piezas: [], siguiente: 1, fondo: [{ t: 1, color: 'cobalto', grosor: 0.1, puntos: [[0.2, 0.3], [0.8, 0.6]] }] }, lienzo: { ancho: 300, alto: 300 } });
    }
    if (pin) await guardarPin(almacen, '1234');
    const { guardarAjuste, OPCIONES } = await import('./src/datos/ajustes.js');
    const { estadoSolo, guardarProgreso, progresoPorDefecto } = await import('./src/datos/progreso.js');
    const progreso = progresoPorDefecto();
    for (const [nombre, valor] of Object.entries(ajustes ?? {})) { // `retos`, `robotCamino` y `collarCadena` son ajustes; lo demás, el nivel fijo de un juego
      if (nombre in OPCIONES) await guardarAjuste(almacen, perfil.id, nombre, valor);
      else progreso[nombre] = estadoSolo(valor);
    }
    await guardarProgreso(almacen, perfil.id, progreso);
  }, { monstruo, otroMonstruo, dibujo, pin, ajustes });
}

const boton = (pagina, nombre) => pagina.locator(`button[aria-label="${nombre}"]`).first();

async function ejecutarPaso(pagina, paso) {
  if (typeof paso === 'string') await boton(pagina, paso).click();
  else if (paso.ajuste !== undefined) await pagina.locator('.rincon-botones.ajustes button').nth(paso.ajuste).click();
  else if (paso.esperar) await pagina.waitForTimeout(paso.esperar);
  else if (paso.segundo) await pagina.locator(`button[aria-label="${paso.segundo}"]`).nth(1).click();
  else if (paso.hold) {
    const caja = await boton(pagina, paso.hold).boundingBox();
    await pagina.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2);
    await pagina.mouse.down();
    await pagina.waitForTimeout(3300);
    await pagina.mouse.up();
  } else if (paso.pintar) {
    const papel = await pagina.locator('.escenario').boundingBox();
    const [x, y] = [papel.x + papel.width / 2, papel.y + papel.height / 2];
    await pagina.mouse.move(x - 40, y - 20);
    await pagina.mouse.down();
    await pagina.mouse.move(x + 40, y + 20, { steps: 5 });
    await pagina.mouse.up();
  } else if (paso.arrastrar) {
    const desde = await pagina.locator('.bandeja-casilla').first().boundingBox();
    const hasta = await pagina.locator('.escenario').boundingBox();
    await pagina.mouse.move(desde.x + desde.width / 2, desde.y + desde.height / 2);
    await pagina.mouse.down();
    const [fx, fy] = paso.en ?? [0.5, 0.5];
    await pagina.mouse.move(hasta.x + hasta.width * fx, hasta.y + hasta.height * fy, { steps: 5 });
    await pagina.mouse.up();
  } else for (const cifra of paso.teclear) await boton(pagina, cifra).click();
  await pagina.waitForTimeout(150);
}

// Corre dentro de la página: dibuja una pantalla suelta en lugar de la actual.
async function montar(cual) {
  const app = document.getElementById('app');
  const estilo = getComputedStyle(app);
  const ancho = Math.floor(app.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight));
  if (cual.startsWith('taller-6')) { // palabras de 6 letras: en el nivel fácil con 2 de relleno (8 fichas) y en el difícil con 9
    const { taller } = await import('./src/juegos/taller-palabras/pantalla.js');
    const logica = await import('./src/juegos/taller-palabras/logica.js');
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    const { nivel, palabras } = { 'taller-6': { nivel: 'facil', palabras: ['CONEJO', 'LUNA', 'CASA'] }, 'taller-6-dificil': { nivel: 'dificil', palabras: ['FLECHA', 'FLOR', 'TREN'] } }[cual];
    const tanda = { ...logica.nuevaTanda({ retos: 3, nivel }), palabras, reto: logica.nuevoReto(palabras[0], nivel, Math.random) };
    app.replaceChildren();
    taller(app, { ancho, alto: app.clientHeight, ir() {}, estado: { tanda, vistos: { 'taller-palabras': Promise.resolve(true) } }, almacen, perfil, ajustes: { retos: 3, progreso: { taller: { nivel } }, vistas: { taller: [], completa: [] } } });
  }
  if (cual.startsWith('primera-')) { // La primera letra se monta con una tanda ya en la palabra que interesa (la más larga y una con tilde)
    const { primera } = await import('./src/juegos/taller-palabras/pantalla.js');
    const logica = await import('./src/juegos/taller-palabras/logica.js');
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    const clave = cual.startsWith('primera-arbol') ? 'ARBOL' : cual.startsWith('primera-helicoptero') ? 'HELICOPTERO' : 'DINOSAURIO';
    const nivel = cual === 'primera-facil' ? 'facil' : 'dificil';
    const tipo = clave === 'HELICOPTERO' ? 'ortografia' : nivel;
    const base = logica.nuevaTandaPrimera({ retos: 3, nivel });
    const reto = logica.nuevoRetoPrimera(clave, tipo, Math.random, nivel);
    const conFallos = { ...reto, fallos: 2 };
    let tanda = { ...base, palabras: [clave, ...base.palabras.slice(1)], tipos: [tipo, ...base.tipos.slice(1)], reto: cual.endsWith('-ayuda') ? conFallos : reto };
    if (cual.endsWith('-completo')) tanda = logica.colocar(tanda, reto.bandeja.find((f) => f.letra === clave[0]).id, 0).tanda;
    app.replaceChildren();
    primera(app, { ancho, alto: app.clientHeight, ir() {}, estado: { tanda, vistos: { 'primera-letra': Promise.resolve(true) } }, almacen, perfil, ajustes: { retos: 3, progreso: { primera: { nivel } }, vistas: { primera: [] } } });
  }
  if (cual === 'eco-6') { // el último reto de 8 largos: 6 notas bajo la tira de 8 marcas
    const { eco } = await import('./src/juegos/eco-ritmos/pantalla.js');
    const logica = await import('./src/juegos/eco-ritmos/logica.js');
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    let tanda = logica.nuevaTanda({ retos: 8, nivel: 'largas' });
    for (let i = 0; i < 7; i++) tanda = logica.avanzar(tanda);
    app.replaceChildren();
    eco(app, { ancho, alto: app.clientHeight, ir() {}, estado: { tanda: logica.escuchado(tanda), vistos: { 'eco-ritmos': Promise.resolve(true) } }, almacen, perfil, ajustes: {} });
  }
  if (cual === 'collar-12') { // el último reto de 8 largos de MUY LARGA: una cadena de 12 notas, ya escuchada, en un cordón que se desliza
    const { collar } = await import('./src/juegos/collar/pantalla.js');
    const logica = await import('./src/juegos/collar/logica.js');
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    let tanda = logica.nuevaTanda({ retos: 8, nivel: 'muy-larga' });
    for (let i = 0; i < 7; i++) tanda = logica.avanzar(tanda);
    app.replaceChildren();
    collar(app, { ancho, alto: app.clientHeight, ir() {}, estado: { tanda: logica.escuchado(tanda), vistos: { collar: Promise.resolve(true) } }, almacen, perfil, ajustes: {} });
  }
  if (cual.startsWith('collar-hf')) { // HASTA FALLAR: cadena larga ya escuchada, cordón cerrándose o pantalla final
    const { collar } = await import('./src/juegos/collar/pantalla.js');
    const logica = await import('./src/juegos/collar/logica.js');
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    let tanda = logica.nuevaTanda({ cadena: 'hasta-fallar' });
    for (let i = 0; i < (cual === 'collar-hf-30' ? 29 : 11); i++) tanda = logica.avanzar(tanda);
    tanda = logica.escuchado(tanda);
    const vistos = { collar: Promise.resolve(true) };
    const estado = { tanda, vistos };
    if (cual === 'collar-hf-cierre') { // el primer pad que no toca: se cierra el cordón y sale el final
      const mal = [0, 1, 2, 3].find((p) => p !== tanda.reto.secuencia[0]);
      estado.masLargo = 5;
      app.replaceChildren();
      collar(app, { ancho, alto: app.clientHeight, ir() {}, estado, almacen, perfil, ajustes: {} });
      app.querySelectorAll('.pad')[mal].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      return;
    }
    if (cual.startsWith('collar-hf-fin')) {
      const final = logica.terminarHastaFallar(cual === 'collar-hf-fin-completo' ? { ...tanda, reto: { ...tanda.reto, hechas: 30, secuencia: Array.from({ length: 30 }, (_, i) => i % 2) } } : { ...tanda, fallado: true });
      estado.tanda = final;
      estado.finSonado = true;
      estado.logro = cual === 'collar-hf-fin-record' ? logica.logroHastaFallar(final.cuentas, 5) : logica.logroHastaFallar(final.cuentas, cual === 'collar-hf-fin-completo' ? 5 : 29);
    }
    app.replaceChildren();
    collar(app, { ancho, alto: app.clientHeight, ir() {}, estado, almacen, perfil, ajustes: {} });
  }
  if (cual === 'robot-obst') { // nivel obstáculos con 8 retos: el último, con 3 obstáculos y la tira llena (los primeros bloques de la ayuda)
    const { robot } = await import('./src/juegos/robot/pantalla.js');
    const logica = await import('./src/juegos/robot/logica.js');
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    let tanda = logica.nuevaTanda({ retos: 8, dificultad: 'obstaculos' });
    for (let i = 0; i < 7; i++) tanda = logica.avanzar(tanda);
    for (let i = 0; i < logica.CAPACIDAD; i++) tanda = logica.anadirBloque(tanda, ['derecha', 'abajo', 'izquierda', 'arriba', 'derecha'][i]);
    app.replaceChildren();
    robot(app, { ancho, alto: app.clientHeight, ir() {}, estado: { tanda, vistos: { 'robot-2': Promise.resolve(true) }, leido: true }, almacen, perfil, ajustes: {} });
  }
  if (cual === 'robot-5') { // difícil con 8 retos: el último, de distancia 5, con la tira llena
    const { robot } = await import('./src/juegos/robot/pantalla.js');
    const logica = await import('./src/juegos/robot/logica.js');
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    let tanda = logica.nuevaTanda({ retos: 8, dificultad: 'dificil' });
    for (let i = 0; i < 7; i++) tanda = logica.avanzar(tanda);
    tanda = { ...tanda, reto: { ...tanda.reto, programa: ['derecha', 'abajo', 'derecha', 'abajo', 'derecha'] } };
    app.replaceChildren();
    robot(app, { ancho, alto: app.clientHeight, ir() {}, estado: { tanda, vistos: { 'robot-2': Promise.resolve(true) }, leido: true }, almacen, perfil, ajustes: {} });
  }
  if (cual.startsWith('robot-2')) { // el nivel 2 no se alcanza sin completar dos retos: se monta con una tanda ya en el reto 3 (distancia 4)
    const { robot } = await import('./src/juegos/robot/pantalla.js');
    const logica = await import('./src/juegos/robot/logica.js');
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    const reto = { ...logica.nuevoReto(2, 4, null, () => 0.5), programa: cual === 'robot-2-llena' ? ['derecha', 'abajo', 'derecha', 'abajo', 'izquierda'] : cual === 'robot-2-ayuda' ? ['derecha', 'izquierda'] : cual === 'robot-2-camino' ? ['derecha', 'arriba', 'arriba', 'izquierda', 'izquierda'] : [], fallos: cual === 'robot-2-ayuda' ? 2 : 0 }; // la pista: dos PLAY que no llegan
    const tanda = { plan: logica.REPARTO.normal[5], indice: 2, terminada: false, propuesta: logica.PROPUESTAS[0], reto: cual === 'robot-2-completo' ? { ...reto, comida: true, posicion: reto.galleta } : reto };
    const estado = { tanda, vistos: { 'robot-2': Promise.resolve(true) }, leido: true };
    app.replaceChildren();
    robot(app, { ancho, alto: app.clientHeight, ir() {}, estado, almacen, perfil, ajustes: cual === 'robot-2-camino' ? { robotCamino: 'si' } : {} });
  }
  if (cual.startsWith('tren-')) { // el Tren se monta con una tanda ya en el reto que interesa
    const { trenDecenas } = await import('./src/juegos/tren/pantalla.js');
    const logica = await import('./src/juegos/tren/logica.js');
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    const retoDe = (tipo, valor, extra) => { // el reto de ese tipo con ese número (se busca con distintas semillas)
      for (let i = 0; i < 2000; i++) {
        let a = i;
        const azar = () => { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; };
        const reto = logica.nuevoReto(tipo, [], azar);
        if (logica.resultado(reto) === valor || reto.inicio === valor) return { ...reto, ...extra };
      }
      throw new Error(`no hay reto ${tipo} ${valor}`);
    };
    const tanda = (reto, indice = 0) => ({ indice, terminada: false, propuesta: logica.PROPUESTAS[0], tipos: ['leer', 'hacer', 'decena', 'decena', 'cien'], usados: [], reto });
    const armado = (extra) => retoDe('hacer', 23, extra);
    const retos = {
      'tren-leer-ayuda': retoDe('leer', 34, { fallos: 2 }), 'tren-leer-completo': retoDe('leer', 34, { colocada: true }),
      'tren-hacer-vacio': armado({ vagones: 0, sueltos: 0 }),
      'tren-hacer': armado({ vagones: 1, sueltos: 2 }), 'tren-hacer-ayuda': armado({ vagones: 1, sueltos: 3, fallos: 2 }), 'tren-hacer-ayuda-sueltos': armado({ vagones: 2, sueltos: 5, fallos: 2 }), 'tren-hacer-completo': armado({ vagones: 2, sueltos: 3, completado: true }),
      'tren-hacer-59': retoDe('hacer', 59, { vagones: 5, sueltos: 9 }), // el tren armado más lleno
      'tren-subido': retoDe('decena', 29, { subido: true }), 'tren-ayuda': retoDe('decena', 29, { subido: true, fallos: 2 }),
      'tren-completo': retoDe('decena', 29, { subido: true, colocada: true }),
      'tren-119': retoDe('cien', 119, { subido: true }), // el tren más lleno (1 + 2 vagones + 9) y la suma más ancha
      'tren-llenando': retoDe('decena', 39, { subido: true }), 'tren-cerrando': retoDe('decena', 39, { subido: true }),
      'tren-89': retoDe('decena', 89), 'tren-99': retoDe('cien', 99), 'tren-100': retoDe('cien', 101), // 100 + 1 (retoDe busca por resultado antes que por inicio)
       'tren-99-subido': retoDe('cien', 99, { subido: true }), 'tren-leer-43': retoDe('leer', 43), 'tren-leer-ayuda-43': retoDe('leer', 43, { fallos: 2 }), 'tren-hacer-cierre': armado({ vagones: 3, sueltos: 0 }), // el décimo pasajero acaba de llenar el vagón 3
      'tren-diez': retoDe('diez', 34), 'tren-diez-52': retoDe('diez', 52), 'tren-leer-21': retoDe('leer', 21), 'tren-diez-95': retoDe('diez', 95), 'tren-diez-ayuda': retoDe('diez', 34, { subido: true, fallos: 2 }),
      'tren-diez-completo': retoDe('diez', 34, { subido: true, colocada: true }),
      'tren-camino': retoDe('camino', 30), 'tren-camino-100': retoDe('camino', 100), 'tren-camino-ayuda': retoDe('camino', 30, { fallos: 2 }),
      'tren-camino-completo': retoDe('camino', 100, { colocada: true }),
    };
    const indices = { 'tren-diez': 2, 'tren-diez-52': 2, 'tren-leer-21': 0, 'tren-diez-95': 2, 'tren-diez-ayuda': 2, 'tren-diez-completo': 2, 'tren-camino': 3, 'tren-camino-100': 3, 'tren-camino-ayuda': 3, 'tren-camino-completo': 3, 'tren-leer-ayuda': 0, 'tren-leer-completo': 0, 'tren-119': 4, 'tren-subido': 2, 'tren-ayuda': 2, 'tren-completo': 2, 'tren-llenando': 2, 'tren-cerrando': 2, 'tren-89': 2, 'tren-99': 4, 'tren-100': 4, 'tren-99-subido': 4, 'tren-leer-43': 0, 'tren-leer-ayuda-43': 0 };
    const estado = { tanda: tanda(retos[cual], indices[cual] ?? 1), vistos: { tren: Promise.resolve(true) }, fase: cual === 'tren-llenando' ? 'lleno' : cual === 'tren-cerrando' || cual === 'tren-hacer-cierre' ? 'cerrado' : null };
    app.replaceChildren();
    trenDecenas(app, { ancho, alto: app.clientHeight, ir() {}, estado, almacen, perfil });
  }
  if (cual.startsWith('sumas-')) { // Sube y baja se monta con una tanda ya en el reto que interesa
    const { subeYBaja } = await import('./src/juegos/sumas/pantalla.js');
    const logica = await import('./src/juegos/sumas/logica.js');
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    const reto = (tipo, a, b, extra) => {
      const base = { tipo, a, b };
      return { ...base, hechos: 0, tarjetas: logica.tarjetasDe(base), colocada: false, fallos: 0, ...extra };
    };
    const retos = {
      'sumas-suma': reto('suma', 7, 4), 'sumas-llena': reto('suma', 7, 4, { hechos: 3 }), 'sumas-suma-20': reto('suma', 11, 9),
      'sumas-tarjetas': reto('suma', 7, 4, { hechos: 4 }), 'sumas-ayuda': reto('suma', 7, 4, { hechos: 4, fallos: 2 }), 'sumas-completo': reto('suma', 7, 4, { hechos: 4, colocada: true }),
      'sumas-resta': reto('resta', 9, 3), 'sumas-resta-20': reto('resta', 18, 9, { hechos: 6 }),
      'sumas-resta-tarjetas': reto('resta', 9, 3, { hechos: 3 }), 'sumas-resta-ayuda': reto('resta', 9, 3, { hechos: 3, fallos: 2 }),
    };
    const indice = cual.includes('resta') ? 2 : 1; // la resta es el tercer reto; la suma, el segundo
    const tanda = { indice, terminada: false, conPista: 0, propuesta: logica.PROPUESTAS[0], nivel: 'hasta-20', tipos: logica.REPARTO[8].slice(0, 8), usados: [], reto: retos[cual] };
    app.replaceChildren();
    subeYBaja(app, { ancho, alto: app.clientHeight, ir() {}, estado: { tanda, vistos: { sumas: Promise.resolve(true) } }, almacen, perfil, ajustes: { retos: 8, progreso: { sumas: { nivel: 'hasta-20' } } } });
  }
  if (cual.startsWith('intruso-')) { // El intruso se monta con una tanda ya en el reto que interesa
    const { intruso } = await import('./src/juegos/intruso/pantalla.js');
    const logica = await import('./src/juegos/intruso/logica.js');
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    const reto = (forma, fichas, intruso, extra) => ({ forma, fichas, intruso, colocada: false, fallos: 0, ...extra });
    const casos = {
      unadecena: reto('una-decena', [10, 11, 12, 13, 16, 9], 9),
      parejas: reto('parejas', [4, 8, 7, 2, 6], 7),
      pares: reto('pares', [34, 38, 31, 32, 36, 30], 31),
      paresMezcla: reto('pares', [34, 38, 31, 32, 36, 37, 39, 35], 31),
      decenas: reto('decenas', [34, 31, 39, 43, 36, 30, 38, 33], 43),
      parejasAyuda: reto('parejas', [9, 2, 4, 6, 8], 9),
      cien: reto('cien', [100, 105, 99, 109, 101, 107, 103, 108], 99),
      grupos: reto('grupos', ['FLAN', 'PAN', 'QUESO', 'PERRO', 'TARTA'], 'PERRO', { pista: ['FLAN', 'TARTA'] }),
      sitios: reto('sitios', ['PEZ', 'MEDUSA', 'CEBRA', 'DELFIN', 'PULPO'], 'CEBRA', { pista: ['PEZ', 'PULPO'] }),
    };
    const [forma, variante] = cual.slice('intruso-'.length).split('-');
    const nivelDe = (f) => (variante === 'numeros' ? 'una-decena' : variante === 'mezcla' ? 'mezcla' : { grupos: 'dibujos', sitios: 'dibujos', parejas: 'pasajeros', pares: 'par-impar', unadecena: 'una-decena' }[f] ?? f);
    const extra = variante === 'ayuda' || variante === 'mezcla' ? { fallos: 2 } : variante === 'completo' ? { colocada: true } : variante === 'numeros' ? { deOtroNivel: true } : {};
    const base = casos[forma === 'parejas' && variante === 'ayuda' ? 'parejasAyuda' : forma === 'pares' && variante === 'mezcla' ? 'paresMezcla' : forma];
    const tanda = { indice: 1, terminada: false, conPista: 0, propuesta: logica.PROPUESTAS[0], nivel: nivelDe(forma), formas: logica.REPARTO[nivelDe(forma)][8], usados: [], temas: [], reto: { ...base, ...extra } };
    app.replaceChildren();
    intruso(app, { ancho, alto: app.clientHeight, ir() {}, estado: { tanda, vistos: { intruso: Promise.resolve(true) } }, almacen, perfil, ajustes: { retos: 8, progreso: { intruso: { nivel: nivelDe(forma) } } } });
  }
  if (cual.startsWith('mayor-')) { // Mayor o menor se monta con una tanda ya en el reto que interesa
    const { mayor } = await import('./src/juegos/mayor/pantalla.js');
    const logica = await import('./src/juegos/mayor/logica.js');
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    const casos = { // nombre del caso → nivel y números
      vagones: ['vagones', 7, 4], 'vagones-10': ['vagones', 10, 3], 'vagones-iguales': ['vagones', 5, 5], hasta29: ['hasta-29', 9, 15], decenas: ['decenas', 29, 31],
      'decenas-iguales': ['decenas', 47, 47], cien: ['cien', 99, 101], 'cien-completo': ['cien', 110, 101],
      'dificil-de-vagones': ['hasta-29', 9, 15, 'vagones'], // un reto de HASTA 29 en una tanda de CON VAGONES: sin vagones y sin puntos
    };
    const variante = /-(ayuda|completo)$/.exec(cual)?.[1];
    const clave = cual.slice('mayor-'.length);
    const [nivel, a, b, nivelTanda = nivel] = casos[clave.endsWith('-completo') && clave !== 'cien-completo' ? clave.replace(/-completo$/, '') : clave.replace(/-ayuda$/, '')];
    const reto = { a, b, signo: a > b ? '>' : a < b ? '<' : '=', nivel, deOtroNivel: nivel !== nivelTanda, colocada: variante === 'completo', fallos: variante === 'ayuda' ? 2 : 0 };
    const tanda = { ...logica.nuevaTanda({ retos: 8, nivel: nivelTanda }), indice: 1, reto };
    app.replaceChildren();
    mayor(app, { ancho, alto: app.clientHeight, ir() {}, estado: { tanda, vistos: { mayor: Promise.resolve(true) } }, almacen, perfil, ajustes: { retos: 8, progreso: { mayor: { nivel: nivelTanda } } } });
  }
  if (cual === 'que-pintas') { // el perfil vacío: no hay ningún monstruo y sale HAZ UN MONSTRUO
    const { quePintas } = await import('./src/juegos/brocha/elegir.js');
    const { miniatura } = await import('./src/interfaz/monstruo.js');
    const { abrirAlmacen } = await import('./src/datos/almacen.js');
    const { perfilPrincipal } = await import('./src/datos/perfiles.js');
    const almacen = await abrirAlmacen();
    const perfil = await perfilPrincipal(almacen);
    app.replaceChildren();
    quePintas(app, { ancho, ir() {}, estado: {}, almacen, perfil, miniaturas: { monstruo: miniatura, brocha: miniatura } });
  }
  if (cual === 'finDeTanda') {
    const { finDeTanda } = await import('./src/interfaz/tanda.js');
    const propuesta = 'ESCRIBE UNA\nPALABRA EN UN\nPAPEL Y DIBÚJALA'; // la más ancha de las propuestas
    app.replaceChildren(finDeTanda({ ancho, color: 'tomate', propuesta, alCasa() {}, alOtra() {} }));
  }
}

// Corre dentro de la página. Devuelve la lista de problemas.
function medir({ tactilMin, permiteScroll }) {
  const problemas = [];
  const { innerWidth: w, innerHeight: h } = window;
  const raiz = document.documentElement;
  if (raiz.scrollHeight > h + 1) problemas.push(`scroll vertical: la página mide ${raiz.scrollHeight} y caben ${h}`);
  if (raiz.scrollWidth > w + 1) problemas.push(`scroll horizontal: la página mide ${raiz.scrollWidth} y caben ${w}`);
  const permitido = permiteScroll ? document.querySelector(permiteScroll) : null;
  for (const el of document.querySelectorAll('.pantalla *')) {
    if (el === permitido || (el.closest('svg') !== null && el.tagName !== 'svg')) continue;
    const { overflowY } = getComputedStyle(el);
    if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1) problemas.push(`${nombre(el)} tiene scroll interno`);
  }
  const vigilados = document.querySelectorAll('.pantalla button, .bandeja, .paleta, .escenario, .tarjeta, .cabecera, .cabecera-titulo, .pin-texto, .rincon-texto, .mantener-rotulo, .teclado, .visor');
  for (const el of vigilados) {
    if (permitido?.contains(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    if (r.left < -0.5 || r.top < -0.5 || r.right > w + 0.5 || r.bottom > h + 0.5) {
      problemas.push(`${nombre(el)} se sale de la pantalla (${Math.round(r.left)},${Math.round(r.top)} → ${Math.round(r.right)},${Math.round(r.bottom)})`);
    }
    if (el.tagName !== 'BUTTON' || el.disabled) continue;
    if (r.width < tactilMin - 0.5 || r.height < tactilMin - 0.5) {
      problemas.push(`${nombre(el)} mide ${Math.round(r.width)} × ${Math.round(r.height)}, menos de ${tactilMin}`);
    }
    if (r.left >= 0 && r.top >= 0 && r.right <= w && r.bottom <= h) { // el centro del botón tiene que llegar al botón: si otro lo tapa, un dedo no lo pulsa
      const encima = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!el.contains(encima)) problemas.push(`${nombre(el)} está tapado por ${encima ? nombre(encima.closest('button') ?? encima) : 'nada'}`);
    }
  }
  return problemas;

  function nombre(el) {
    return el.getAttribute('aria-label') ? `botón "${el.getAttribute('aria-label')}"` : `.${String(el.className).split(' ')[0] || el.tagName.toLowerCase()}`;
  }
}

async function main() {
  const { chromium } = await cargarPlaywright();
  const servidor = spawn(process.execPath, ['scripts/servir.js'], { cwd: RAIZ, env: { ...process.env, PUERTO: String(PUERTO) }, stdio: 'ignore' });
  const navegador = await chromium.launch();
  let fallos = 0;
  try {
    await esperarServidor();
    for (const [w, h] of TAMANOS.filter(([w, h]) => !TAMANO || `${w}x${h}` === TAMANO)) {
      for (const pantalla of PANTALLAS.filter((p) => !SOLO || SOLO.test(p.nombre))) {
        const contexto = await navegador.newContext({ viewport: { width: w, height: h }, hasTouch: w < 800, serviceWorkers: 'block' });
        const pagina = await contexto.newPage();
        const errores = [];
        pagina.on('pageerror', (e) => errores.push(`error de la página: ${e.message}`));
        await pagina.goto(URL_APP);
        if (!pantalla.sin || pantalla.hayMonstruo) {
          await sembrar(pagina, { monstruo: !pantalla.sin || pantalla.hayMonstruo, otroMonstruo: pantalla.otroMonstruo, dibujo: pantalla.dibujo, pin: !pantalla.sin, ajustes: pantalla.ajustes });
          await pagina.reload();
        }
        let problemas;
        try {
          await pagina.waitForSelector('.pantalla', { timeout: 5000 });
          for (const paso of pantalla.pasos) await ejecutarPaso(pagina, paso);
          if (pantalla.montar) await pagina.evaluate(montar, pantalla.montar);
          await pagina.waitForTimeout(250);
          if (CAPTURAS) await pagina.screenshot({ path: `${CAPTURAS}/${w}x${h} ${pantalla.nombre.replace(/[^\w ]+/g, '')}.png` });
          problemas = await pagina.evaluate(medir, { tactilMin: TACTIL_MIN, permiteScroll: pantalla.permiteScroll });
        } catch (error) {
          problemas = [`no se pudo llegar a la pantalla: ${error.message.split('\n')[0]}`];
        }
        problemas.push(...errores);
        fallos += problemas.length ? 1 : 0;
        console.log(`${problemas.length ? 'FALLA' : 'ok   '} ${w}x${h} ${pantalla.nombre}`);
        for (const p of problemas) console.log(`        - ${p}`);
        await contexto.close();
      }
    }
  } finally {
    await navegador.close();
    servidor.kill();
  }
  console.log(fallos ? `\n${fallos} pantallas con problemas` : '\nTodas las pantallas caben en todos los tamaños');
  process.exit(fallos ? 1 : 0);
}

main();
