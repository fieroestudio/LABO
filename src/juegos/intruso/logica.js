// LABO — El intruso (puerta Números y lógica): varias fichas con números, todas de la misma familia menos una; el niño arrastra el intruso al hueco.
// Lógica pura (sin DOM, sin tiempos, sin guardado). `azar` es una función () => número en [0, 1): se inyecta para poder probar.
// Una tanda es { indice, terminada, conPista, propuesta, nivel, formas, usados, reto }. Un reto es { forma, fichas, intruso, colocada, fallos }:
//   `forma`: cómo se dibuja y qué se explica: 'parejas' (2-10 con pasajeros de dos en dos), 'pares' (cifras), 'decenas' (10-99) o 'cien' (90-120).
//   La regla en que se distingue el intruso sale de la forma (REGLA): 'paridad' (par / impar) o 'decena' (la primera cifra, o las dos primeras pasado 100).
// Regla de oro (con test): con la regla del reto SOLO el intruso está solo en su grupo, y con la otra regla NINGUNA ficha está sola:
// no hay dos respuestas buenas y no se acierta mirando lo que no toca. Sin números repetidos en un reto ni el mismo reto dos veces en una tanda.

import { RETOS_POR_DEFECTO } from '../../datos/ajustes.js';
import { barajar, elegir, entero } from '../../datos/azar.js';
import { NIVELES } from '../../datos/progreso.js';
import { hayPista, pistasTrasReto } from '../../interfaz/pista.js';

export const PROPUESTAS = [
  'BUSCA EN CASA\nCOSAS QUE VAN\nDE DOS EN DOS',
  'CUENTA LOS ZAPATOS\nDE LA ENTRADA: ¿TIENEN\nTODOS PAREJA?',
  'DI UN NÚMERO\nDE LOS TREINTA',
  'REPARTE 7 PINZAS\nEN DOS MONTONES\nIGUALES: ¿SOBRA UNA?',
];

// Cuántas fichas lleva cada nivel (la forma 'pares' dentro de MEZCLA lleva las del nivel: 8). Con 9 no cabían a 72 px táctiles en un móvil girado de 568 de ancho: 8 son 2 × 4 girado y 3 × 3 (con la última fila de 2) en vertical.
export const FICHAS = { parejas: 6, pares: 6, decenas: 8, cien: 8, mezcla: 8 };

// Las formas de los retos de cada tanda según sus retos. En MEZCLA alternan las reglas sin que salgan tres seguidas de la misma.
export const REPARTO = {
  parejas: { 3: ['parejas', 'parejas', 'parejas'], 5: Array(5).fill('parejas'), 8: Array(8).fill('parejas') },
  pares: { 3: Array(3).fill('pares'), 5: Array(5).fill('pares'), 8: Array(8).fill('pares') },
  decenas: { 3: Array(3).fill('decenas'), 5: Array(5).fill('decenas'), 8: Array(8).fill('decenas') },
  cien: { 3: Array(3).fill('cien'), 5: Array(5).fill('cien'), 8: Array(8).fill('cien') },
  mezcla: {
    3: ['pares', 'decenas', 'cien'],
    5: ['pares', 'decenas', 'pares', 'cien', 'decenas'],
    8: ['pares', 'decenas', 'pares', 'cien', 'decenas', 'pares', 'cien', 'pares'],
  },
};

export const REGLA = { parejas: 'paridad', pares: 'paridad', decenas: 'decena', cien: 'decena' };

// ---------- grupos y solitarios (lo que comprueba la regla de oro) ----------

export const decenaDe = (n) => Math.floor(n / 10);
export const esPar = (n) => n % 2 === 0;
const porParidad = (numeros) => ({ pares: numeros.filter(esPar), impares: numeros.filter((n) => !esPar(n)) });
const GRUPO = { paridad: esPar, decena: decenaDe };

// Las fichas que están solas en su grupo según una regla.
export function solitarios(fichas, regla) {
  const grupo = GRUPO[regla];
  return fichas.filter((n) => fichas.filter((m) => grupo(m) === grupo(n)).length === 1);
}

const rango = (desde, hasta) => Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);
// `n` números distintos de la lista: primero los `obligados` (que están dentro de ella) y luego al azar.
const tomar = (lista, n, azar, obligados = []) => [...obligados, ...barajar(lista.filter((x) => !obligados.includes(x)), azar)].slice(0, n);

const CONTRA = { paridad: 'decena', decena: 'paridad' };
// ¿Cumple la regla de oro? `regla` es la del reto.
function esValido(fichas, intruso, regla) {
  const solos = solitarios(fichas, regla);
  return new Set(fichas).size === fichas.length && solos.length === 1 && solos[0] === intruso && solitarios(fichas, CONTRA[regla]).length === 0;
}

// ---------- generar cada forma ----------

// Paridad: `n` fichas, n − 1 de una paridad y una de la otra, sacadas de las decenas dadas (de cada una tiene que salir al menos 2, para que la decena no delate a nadie).
function retoParidad(forma, n, decenas, azar) {
  const { pares, impares } = porParidad(decenas.flatMap((d) => rango(d * 10, d * 10 + 9)));
  for (let intento = 0; intento < 200; intento++) {
    const [mayoria, resto] = azar() < 0.5 ? [pares, impares] : [impares, pares];
    const grupo = tomar(mayoria, n - 1, azar);
    const intruso = elegir(resto, azar);
    const fichas = [...grupo, intruso];
    if (esValido(fichas, intruso, 'paridad')) return { forma, fichas: barajar(fichas, azar), intruso };
  }
  throw new Error('No se pudo armar un reto de paridad');
}

// PAREJAS: del 1 al 10 (el 1 hace falta para tener cinco impares; del 2 al 10 solo hay cuatro). Cinco pares y un impar, o cinco impares y un par.
// Aquí la decena no cuenta como regla: el 10 es la única ficha de dos cifras y nadie la usa para acertar, porque no separa pares de impares.
function retoParejas(azar) {
  const { pares, impares } = porParidad(rango(1, 10));
  const [mayoria, resto] = azar() < 0.5 ? [pares, impares] : [impares, pares];
  const intruso = elegir(resto, azar);
  return { forma: 'parejas', fichas: barajar([...mayoria, intruso], azar), intruso };
}

// PARES: cifras, todas de una decena (cada decena tiene 5 pares y 5 impares).
const retoPares = (n, azar) => retoParidad('pares', n, n > FICHAS.pares ? tomar(rango(1, 9), 2, azar) : [elegir(rango(1, 9), azar)], azar);

// Decena: `n − 1` fichas de la decena `d` (con las `obligadas`) y un intruso de otra; entre las fichas del grupo hay al menos 2 pares y 2 impares.
function retoDecena(forma, n, d, intruso, obligadas, azar) {
  const familia = rango(d * 10, d * 10 + 9);
  for (let intento = 0; intento < 200; intento++) {
    const grupo = tomar(familia, n - 1, azar, obligadas);
    const fichas = [...grupo, intruso];
    if (esValido(fichas, intruso, 'decena')) return { forma, fichas: barajar(fichas, azar), intruso };
  }
  throw new Error('No se pudo armar un reto de decena');
}

// DECENAS (10-99): el intruso es casi siempre una trampa real: la frontera (el 29 o el 40 entre los treinta), las cifras al revés (el 43 si está el 34) o la misma unidad en la decena de al lado.
function retoDecenas(n, azar) {
  const d = elegir(rango(2, 8), azar);
  const trampa = elegir(['frontera', 'reves', 'unidad'], azar);
  if (trampa === 'frontera') {
    const intruso = elegir([(d - 1) * 10 + 9, (d + 1) * 10], azar);
    return retoDecena('decenas', n, d, intruso, [d * 10, d * 10 + 9], azar);
  }
  if (trampa === 'reves') { // la ficha con las cifras al revés está en el grupo: 34 en los treinta, 43 de intruso
    const otras = rango(1, 9).filter((u) => u !== d);
    const u = elegir(otras, azar);
    return retoDecena('decenas', n, d, u * 10 + d, [d * 10 + u], azar);
  }
  const u = entero(10, azar); // la misma unidad en la decena de al lado
  const vecina = d + (azar() < 0.5 ? -1 : 1);
  return retoDecena('decenas', n, d, vecina * 10 + u, [d * 10 + u], azar);
}

// CIEN (90-120): los cien (100-109) y los ciento diez (110-119); el intruso es la frontera o el vecino que más se parece.
const INTRUSOS_CIEN = { 10: [99, 98, 110, 111, 120], 11: [109, 108, 100, 101, 120] };
function retoCien(n, azar) {
  const d = elegir([10, 11], azar);
  const intruso = elegir(INTRUSOS_CIEN[d], azar);
  return retoDecena('cien', n, d, intruso, azar() < 0.5 ? [d * 10, d * 10 + 9] : [], azar);
}

const GENERADORES = {
  parejas: (_n, azar) => retoParejas(azar),
  pares: retoPares,
  decenas: retoDecenas,
  cien: retoCien,
};

const clave = (fichas) => [...fichas].sort((a, b) => a - b).join(',');

// Un reto de la forma pedida cuyo conjunto no esté en `usados` (claves del conjunto ordenado); si no hay manera, vale cualquiera.
export function nuevoReto(forma, nivel, usados = [], azar = Math.random) {
  let reto;
  for (let intento = 0; intento < 30; intento++) {
    reto = GENERADORES[forma](FICHAS[nivel], azar);
    if (!usados.includes(clave(reto.fichas))) break;
  }
  return { ...reto, colocada: false, fallos: 0 };
}

export function nuevaTanda({ azar = Math.random, retos = RETOS_POR_DEFECTO, nivel = NIVELES.intruso.porDefecto } = {}) {
  if (!REPARTO[nivel]?.[retos]) throw new Error(`Tanda desconocida: ${retos} retos, nivel ${nivel}`);
  const formas = REPARTO[nivel][retos];
  const reto = nuevoReto(formas[0], nivel, [], azar);
  return { indice: 0, terminada: false, conPista: 0, propuesta: elegir(PROPUESTAS, azar), nivel, formas, usados: [clave(reto.fichas)], reto };
}

// ---------- jugar ----------

export const retoCompleto = ({ reto }) => reto.colocada;

// La frase fija de debajo de la tira.
export const consigna = () => 'BUSCA EL INTRUSO';

// Suelta una ficha en el hueco: { tanda, acierto }. Una equivocada solo suma un fallo; con el reto hecho no pasa nada.
export function soltar(tanda, numero) {
  const { reto } = tanda;
  if (reto.colocada || !reto.fichas.includes(numero)) return { tanda, acierto: false };
  if (numero !== reto.intruso) return { tanda: { ...tanda, reto: { ...reto, fallos: reto.fallos + 1 } }, acierto: false };
  return { tanda: { ...tanda, reto: { ...reto, colocada: true } }, acierto: true };
}

// ---------- pista y por qué (lo que se marca en todas las fichas) ----------

// Qué se marca para enseñar la familia: la pantalla lo pinta en todas las fichas (también en el intruso, que no encaja).
//   'parejas': cada pareja de pasajeros; 'ultima': la última cifra; 'decena': la primera cifra (las dos primeras pasado 100).
export const MARCA = { parejas: 'parejas', pares: 'ultima', decenas: 'decena', cien: 'decena' };

// Tras 2 fallos, o con el reto hecho (el "por qué"), se marca la regla. Nunca se señala el intruso.
export const marca = ({ reto }) => (reto.colocada || hayPista(reto) ? MARCA[reto.forma] : null);

// La jugada que enseña la mano fantasma: arrastrar el intruso al hueco. null con el reto hecho.
export const siguienteJugada = ({ reto }) => (reto.colocada ? null : { tipo: 'intruso', valor: reto.intruso });

// ---------- tanda ----------

// Pasa al reto siguiente; tras el último, la tanda queda terminada. Solo cuando el niño lo pide.
export function avanzar(tanda, azar = Math.random) {
  const indice = tanda.indice + 1;
  const conPista = pistasTrasReto(tanda);
  if (indice >= tanda.formas.length) return { ...tanda, conPista, terminada: true };
  const reto = nuevoReto(tanda.formas[indice], tanda.nivel, tanda.usados, azar);
  return { ...tanda, conPista, indice, reto, usados: [...tanda.usados, clave(reto.fichas)] };
}

export const totalRetos = (tanda) => tanda.formas.length;
// Retos terminados: los que quedan atrás, y el actual si ya está completo.
export const retosHechos = (tanda) => tanda.indice + (retoCompleto(tanda) ? 1 : 0);
