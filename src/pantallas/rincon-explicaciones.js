// LABO — textos del rincón de mayores que explican cada ajuste. Solo datos y funciones puras (sin DOM), con test.
// Lector: un adulto que no sabe cómo está hecha la app. Las etiquetas de los niveles salen de NIVEL, para no escribirlas dos veces.

import { NIVELES, SUBE_TRAS } from '../datos/progreso.js';

// Cómo se dice cada nivel (≤ 12 letras) y el nombre de cada juego.
export const NIVEL = {
  taller: { facil: 'FÁCIL', medio: 'MEDIO', dificil: 'DIFÍCIL' },
  completa: { 'un-hueco': '1 HUECO', 'dos-huecos': '2 HUECOS' },
  eco: { cortas: 'CORTAS', medias: 'MEDIAS', largas: 'LARGAS', xilofono: 'XILÓFONO' },
  collar: { corta: 'CORTA', media: 'MEDIA', larga: 'LARGA', 'muy-larga': 'MUY LARGA' },
  robot: { facil: 'FÁCIL', normal: 'NORMAL', dificil: 'DIFÍCIL', obstaculos: 'OBSTÁCULOS' },
  tren: { 99: 'HASTA 99', 120: 'HASTA 120', decenas: '10 EN 10' },
  sumas: { 'hasta-10-poco': '10 FÁCIL', 'hasta-10': 'HASTA 10', 'pasar-10': 'PASAR 10', 'hasta-20': 'HASTA 20' },
  intruso: { dibujos: 'DIBUJOS', 'una-decena': 'MISMA DECENA', decenas: 'DECENAS', pasajeros: 'PAREJAS', 'par-impar': 'PARES', cien: 'PASAR 100' },
  mayor: { vagones: 'CON VAGONES', 'hasta-29': 'HASTA 29', decenas: 'DECENAS', cien: 'PASAR 100' },
  primera: { facil: 'FÁCIL', dificil: 'DIFÍCIL' },
};
export const NOMBRE = { taller: 'TALLER', completa: 'COMPLETA', eco: 'ECO', collar: 'COLLAR', robot: 'ROBOT', tren: 'TREN', sumas: 'SUBE Y BAJA', intruso: 'INTRUSO', mayor: 'MAYOR O MENOR', primera: 'PRIMERA LETRA' };

export const TITULO = {
  retos: 'Retos por tanda',
  taller: 'Taller de palabras',
  completa: 'Completa la palabra',
  eco: 'Eco de ritmos',
  collar: 'Collar de sonidos',
  robot: 'Robot',
  tren: 'Tren de decenas',
  sumas: 'Sube y baja',
  intruso: 'El intruso',
  mayor: 'Mayor o menor',
  primera: 'La primera letra',
};

export const RETOS = [
  'Cuántos retos tiene cada tanda en Taller, Completa, La primera letra, Eco, Collar, Robot, Tren, Sube y baja, El intruso y Mayor o menor. Al acabar, el juego propone algo para hacer lejos de la pantalla.',
  '3: corta. 5: normal. 8: larga.',
  'Mesa de recortes y Monstruos no tienen retos: son libres.',
  `AUTO en cada juego: el nivel cambia al acabar una tanda. Sube tras ${SUBE_TRAS} tandas sin atascarse y baja si se atasca en la mitad de los retos. Atascarse es fallar 2 veces el mismo reto.`,
];

const ETIQUETA_CADENA = { pasos: 'UNA POR RETO', entera: 'ENTERA', 'hasta-fallar': 'HASTA FALLAR' };

// El segundo ajuste de la pantalla de un juego: su botón (ajuste de `OPCIONES`) y la línea que lo explica.
export const EXTRA = {
  robot: { // nivel 2: dibujar por dónde irá el monstruo mientras se ponen las flechas
    ajuste: 'robotCamino',
    etiqueta: (valor) => `VER EL CAMINO:\n${valor === 'si' ? 'SÍ' : 'NO'}`,
    texto: 'VER EL CAMINO: se dibuja por dónde irá.',
  },
  collar: {
    ajuste: 'collarCadena',
    etiqueta: (valor) => `CADENA:\n${ETIQUETA_CADENA[valor]}`,
    texto: 'CADENA: UNA POR RETO, un sonido más por reto. ENTERA, cada reto crece de 1 al final (mejor con 3). HASTA FALLAR, hasta el primer fallo: para mayores.',
  },
};

// Por juego: una frase de qué es y una línea por nivel (el orden lo da NIVELES).
export const JUEGO = {
  taller: {
    intro: 'Ve un dibujo, puede oír la palabra y la escribe arrastrando letras.',
    niveles: {
      facil: 'palabras fáciles de leer (MESA, LUNA, GATO); abajo hay 6 letras (8 si la palabra es larga).',
      medio: 'mezcla de esas con palabras de letras difíciles (POLLO, PERRO, QUESO); hay 9 letras.',
      dificil: 'letras difíciles y sílabas trabadas (FLOR, TREN, PLATO); hay 9 letras.',
    },
  },
  completa: {
    intro: 'Lee una palabra a la que le faltan letras, sin dibujo ni sonido, y arrastra la que falta.',
    niveles: { 'un-hueco': 'falta una letra.', 'dos-huecos': 'faltan dos, en palabras de 5 o 6 letras.' },
  },
  eco: {
    intro: 'Escucha unos sonidos y los repite tocando los 4 botones; cada uno suena a un instrumento.',
    niveles: {
      cortas: '2 o 3 sonidos.',
      medias: 'de 2 a 4 sonidos.',
      largas: 'de 3 a 6 sonidos.',
      xilofono: 'como LARGAS, pero los 4 botones suenan a xilófono, con las notas do, mi, sol y do agudo: tiene que distinguir notas.',
    },
  },
  collar: {
    intro: 'Repite los sonidos que oye; cada reto añade uno.',
    niveles: { corta: 'de 2 a 4, 6 o 9 sonidos.', media: 'de 3 a 5, 7 o 10.', larga: 'de 4 a 6, 8 u 11.', 'muy-larga': 'de 5 a 7, 9 o 12.' },
  },
  robot: {
    intro: 'Lleva al monstruo a la galleta con flechas.',
    niveles: {
      facil: 'cada flecha lo mueve al momento.',
      normal: 'a veces pone todas las flechas y luego PLAY.',
      dificil: 'siempre todas y luego PLAY, de 3 a 5 pasos.',
      obstaculos: 'como DIFÍCIL, esquivando rocas y vallas.',
    },
  },
  tren: {
    intro: 'Lee el número del tren, lo forma con vagones de 10 y pasajeros sueltos, y suma uno.',
    niveles: {
      99: 'suma uno cambiando de decena (29 → 30).',
      120: 'también pasa de 100 (99 → 100).',
      decenas: 'suma un vagón de 10 de golpe y busca el número que falta en una fila (98, 99, __, 101).',
    },
  },
  sumas: {
    intro: 'Suben o bajan pasajeros de un tren de dos vagones, uno a uno, y elige cuántos hay. Sumas y alguna resta.',
    niveles: {
      'hasta-10-poco': 'suben de 1 a 3 y bajan 1 o 2, sin pasar de 10 en el tren.',
      'hasta-10': 'suben de 1 a 5 y bajan de 1 a 3, sin pasar de 10.',
      'pasar-10': 'suma pasando de 10 (8 + 4) y resta sin bajar de 10 (14 − 3).',
      'hasta-20': 'hasta 20: suma pasando de 10 y resta cruzando el 10 (12 − 4).',
    },
  },
  intruso: {
    intro: 'Una ficha sobra. Cada nivel trae lo anterior y algo nuevo. Con números, los de dibujos no cuentan.',
    niveles: {
      dibujos: 'cuatro del mismo grupo y uno que no.',
      'una-decena': 'cinco de una decena y uno lejano.',
      decenas: 'más: decenas con trampa (29 entre los 30).',
      pasajeros: 'más: par e impar con pasajeros.',
      'par-impar': 'más: par e impar sin dibujo.',
      cien: 'más: de 90 a 120.',
    },
  },
  mayor: {
    intro: 'Dos números: se arrastra al hueco el signo mayor, menor o igual. Si le va bien, a veces sale un reto del nivel siguiente: no cuenta para subir ni bajar.',
    niveles: {
      vagones: 'del 0 al 10, con un vagón de pasajeros sobre cada número y puntos que guían el signo.',
      'hasta-29': 'del 0 al 29, solo cifras.',
      decenas: 'del 10 al 99; trampas como 29 y 31, donde las unidades engañan.',
      cien: 'de 90 a 120: 99 y 101, 110 y 101.',
    },
  },
  primera: {
    intro: 'Ve un dibujo, puede oír la palabra y arrastra la letra por la que empieza. A veces sale un reto más difícil: no cuenta para subir ni bajar.',
    niveles: {
      facil: '6 letras: una se le parece al oído (E e I) y cuatro no se parecen en nada. Si le va bien, a veces sale un reto de DIFÍCIL.',
      dificil: '8 letras: algunas se le parecen al oído y otras de forma (B y D). A veces la primera letra no se oye (B o V, H): sale una sola que suena igual.',
    },
  },
};

// La línea del modo de un juego: automático, automático desde un mínimo, o fijo.
export function lineaModo(juego, { modo, minimo, nivel }) {
  const nombre = (n) => NIVEL[juego][n];
  if (modo === 'solo') return `SOLO ${nombre(nivel)}: siempre este nivel; no cambia solo.`;
  if (minimo === NIVELES[juego].lista[0]) return `AUTO: sube o baja solo según cómo le va. Ahora: ${nombre(nivel)}.`;
  return `AUTO DESDE ${nombre(minimo)}: sube o baja solo, nunca por debajo de ${nombre(minimo)}. Ahora: ${nombre(nivel)}.`;
}

// Los párrafos de un juego: [{ texto, actual? }], con el nivel en que está ahora marcado. `sinModo` quita la línea del modo.
export function parrafosJuego(juego, estado, { sinModo = false } = {}) {
  const { intro, niveles } = JUEGO[juego];
  return [
    { texto: intro },
    ...NIVELES[juego].lista.map((nivel) => ({ texto: `${NIVEL[juego][nivel]}: ${niveles[nivel]}`, actual: nivel === estado.nivel })),
    ...(sinModo ? [] : [{ texto: lineaModo(juego, estado) }]),
  ];
}
