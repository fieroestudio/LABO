// LABO — Robot (niveles 1 y 2): el monstruo se mueve por un tablero hasta la galleta. Lógica pura (sin DOM, sin tiempos, sin guardado).
// Nivel 1: el niño toca una flecha y el monstruo da un paso. Nivel 2: arrastra hasta 5 flechas a la tira y pulsa PLAY.
// Una tanda es { plan, indice, reto, propuesta, terminada }. El reto en curso es
// { nivel, columnas, filas, salida, galleta, posicion, programa, comida, fallos }; las casillas son { x, y }.
// `fallos` cuenta los PLAY cuyo programa no llega (a 2 se enciende la pista, solo en el nivel 2).
// Todas las operaciones devuelven una tanda nueva; la que reciben no se toca.
// `azar` es una función () => número en [0, 1): se inyecta para poder probar.

import { RETOS_POR_DEFECTO } from '../../datos/ajustes.js';
import { entero } from '../../datos/azar.js';
import { hayPista, pistasTrasReto } from '../../interfaz/pista.js';

export const DIRECCIONES = { izquierda: [-1, 0], arriba: [0, -1], abajo: [0, 1], derecha: [1, 0] };
export const ORDEN = Object.keys(DIRECCIONES); // el de la bandeja y los botones: como las flechas de un teclado, de izquierda a derecha
export const COLUMNAS = 4;
export const FILAS = 4;
export const CAPACIDAD = 5; // bloques que caben en la tira del programa
// Cada reto de la tanda según la dificultad (ajuste del rincón) y los retos de la tanda: UNO es el nivel 1 ("muevo yo", distancia
// al azar de 2 a 4); un número es un reto de nivel 2 ("planifico y le doy a play") a esa distancia.
const UNO = 'uno';
const todoUno = (retos) => Array(retos).fill(UNO);
export const REPARTO = {
  facil: { 3: todoUno(3), 5: todoUno(5), 8: todoUno(8) },
  normal: { 3: [UNO, 3, 4], 5: [UNO, UNO, 2, 3, 4], 8: [UNO, UNO, UNO, 2, 3, 3, 4, 4] },
  dificil: { 3: [3, 4, 5], 5: [3, 3, 4, 4, 5], 8: [3, 3, 4, 4, 4, 5, 5, 5] },
};
export const consigna = (nivel) => (nivel === 1 ? 'LLEVA AL MONSTRUO A LA GALLETA' : 'PON LAS FLECHAS Y DALE A PLAY');
export const PROPUESTAS = [
  'HAZ UN TABLERO\nEN EL SUELO\nY QUE ALGUIEN\nSEA EL ROBOT',
  'ESCONDE ALGO\nY GUÍA A\nALGUIEN CON\nFLECHAS',
  'DIBUJA FLECHAS\nEN PAPELES\nPARA IR A\nLA COCINA',
  'JUEGA A\nSER EL ROBOT:\nTE DICEN PASOS\nY LOS HACES',
];

const DISTANCIAS = [2, 3, 4]; // las del nivel 1, al azar

const igual = (a, b) => a.x === b.x && a.y === b.y;
const distancia = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const dentro = ({ x, y }, { columnas, filas }) => x >= 0 && y >= 0 && x < columnas && y < filas;
const sumar = ({ x, y }, direccion) => ({ x: x + DIRECCIONES[direccion][0], y: y + DIRECCIONES[direccion][1] });

// Un reto con salida y galleta a esa distancia de Manhattan (si es `null`, una de 2 a 4 al azar, pensado para el nivel 1). En el nivel 2, a 3 y 4 de
// distancia la galleta no está en la misma fila ni columna que la salida: hace falta girar. Nunca igual a `anterior`.
export function nuevoReto(nivel, distanciaPedida, anterior, azar = Math.random) {
  const metros = distanciaPedida ?? DISTANCIAS[entero(DISTANCIAS.length, azar)];
  const hayQueGirar = nivel === 2 && metros >= 3;
  const casillas = Array.from({ length: COLUMNAS * FILAS }, (_, i) => ({ x: i % COLUMNAS, y: Math.floor(i / COLUMNAS) }));
  const pares = casillas.flatMap((salida) => casillas
    .filter((galleta) => distancia(salida, galleta) === metros && !(hayQueGirar && (salida.x === galleta.x || salida.y === galleta.y)))
    .filter((galleta) => !(anterior && igual(anterior.salida, salida) && igual(anterior.galleta, galleta)))
    .map((galleta) => ({ salida, galleta })));
  const { salida, galleta } = pares[entero(pares.length, azar)];
  return { nivel, columnas: COLUMNAS, filas: FILAS, salida, galleta, posicion: salida, programa: [], comida: false, fallos: 0 };
}

const retoNumero = (plan, indice, anterior, azar) => (plan[indice] === UNO ? nuevoReto(1, null, anterior, azar) : nuevoReto(2, plan[indice], anterior, azar));

export function nuevaTanda({ azar = Math.random, retos = RETOS_POR_DEFECTO, dificultad = 'normal' } = {}) {
  const plan = REPARTO[dificultad]?.[retos];
  if (!plan) throw new Error(`Tanda desconocida: ${dificultad} con ${retos} retos`);
  return { plan, indice: 0, terminada: false, conPista: 0, reto: retoNumero(plan, 0, null, azar), propuesta: PROPUESTAS[entero(PROPUESTAS.length, azar)] };
}

const conReto = (tanda, cambios) => ({ ...tanda, reto: { ...tanda.reto, ...cambios } });

export const retoCompleto = (tanda) => tanda.reto.comida;

// ---------- nivel 1 ----------

// Un paso en esa dirección: { tanda, paso: { desde, hasta, choca, come } }. Contra el borde no se mueve (hasta === desde).
// Fuera del nivel 1, o con el reto ya completo, no hace nada (paso es null).
export function mover(tanda, direccion) {
  const { reto } = tanda;
  if (reto.nivel !== 1 || reto.comida) return { tanda, paso: null };
  const desde = reto.posicion;
  const destino = sumar(desde, direccion);
  const choca = !dentro(destino, reto);
  const hasta = choca ? desde : destino;
  const come = !choca && igual(hasta, reto.galleta);
  return { tanda: conReto(tanda, { posicion: hasta, comida: come }), paso: { desde, hasta, choca, come } };
}

// ---------- nivel 2 ----------

// Añade un bloque al final de la tira; con la tira llena (o fuera del nivel 2) no hace nada.
export function anadirBloque(tanda, direccion) {
  const { reto } = tanda;
  if (reto.nivel !== 2 || reto.comida || reto.programa.length >= CAPACIDAD) return tanda;
  return conReto(tanda, { programa: [...reto.programa, direccion] });
}

export function quitarUltimo(tanda) {
  const { reto } = tanda;
  return reto.comida || !reto.programa.length ? tanda : conReto(tanda, { programa: reto.programa.slice(0, -1) });
}

// Lo que hace el programa desde la salida, para que la pantalla lo anime: { pasos: [{ x, y, bloque }], choque, llega }.
// Se para en la galleta (los bloques que sobran no cuentan: `llega`) o en el primer paso que se sale del tablero
// (`choque` es el índice de ese bloque; ese paso no está en `pasos`). Si acaba en otra casilla, ni llega ni choca.
export function ejecutar(reto) {
  const pasos = [];
  let aqui = reto.salida;
  for (const [bloque, direccion] of reto.programa.entries()) {
    aqui = sumar(aqui, direccion);
    if (!dentro(aqui, reto)) return { pasos, choque: bloque, llega: false };
    pasos.push({ ...aqui, bloque });
    if (igual(aqui, reto.galleta)) return { pasos, choque: null, llega: true };
  }
  return { pasos, choque: null, llega: false };
}

// Tras animar un programa que llega: la galleta se come y el monstruo se queda donde estaba.
export const marcarComida = (tanda) => conReto(tanda, { posicion: tanda.reto.galleta, comida: true });

// Un PLAY cuyo programa no llega a la galleta: suma un fallo.
export const anotarFallo = (tanda) => conReto(tanda, { fallos: tanda.reto.fallos + 1 });

// ---------- pista y mano fantasma ----------

// Primera flecha (la horizontal primero) que acerca `desde` a la galleta.
function flechaHacia(desde, galleta) {
  if (desde.x !== galleta.x) return galleta.x > desde.x ? 'derecha' : 'izquierda';
  return galleta.y > desde.y ? 'abajo' : 'arriba';
}

// La pista (nivel 2, tras 2 fallos): el hueco de la tira donde mirar, nunca la flecha que va. Es el primer bloque que se sale
// del tablero o no acerca a la galleta; si todos acercan pero el programa se queda corto, el primer hueco libre.
// null: sin pista, o el programa ya llega (solo falta PLAY).
export function pista(tanda) {
  const { reto } = tanda;
  if (reto.nivel !== 2 || reto.comida || !hayPista(reto)) return null;
  const { pasos, choque, llega } = ejecutar(reto);
  if (llega) return null;
  const recorrido = [reto.salida, ...pasos];
  const mal = pasos.findIndex((c, i) => distancia(c, reto.galleta) >= distancia(recorrido[i], reto.galleta));
  if (mal >= 0) return mal;
  return choque ?? reto.programa.length;
}

// La jugada que se enseña ahora (mano fantasma): { tipo: 'flecha', direccion } | { tipo: 'play' } | { tipo: 'borrar' },
// o null con el reto completo. Nivel 2: si el programa ya llega, PLAY; si todos sus pasos acercan y queda hueco, la
// siguiente flecha que acerca; si no, BORRAR.
export function siguienteJugada(tanda) {
  const { reto } = tanda;
  if (reto.comida) return null;
  if (reto.nivel === 1) return { tipo: 'flecha', direccion: flechaHacia(reto.posicion, reto.galleta) };
  const { pasos, llega } = ejecutar(reto);
  if (llega) return { tipo: 'play' };
  const recorrido = [reto.salida, ...pasos];
  const acercan = pasos.length === reto.programa.length && recorrido.every((c, i) => i === 0 || distancia(c, reto.galleta) < distancia(recorrido[i - 1], reto.galleta));
  if (acercan && reto.programa.length < CAPACIDAD) return { tipo: 'flecha', direccion: flechaHacia(recorrido.at(-1), reto.galleta) };
  return { tipo: 'borrar' };
}

// ---------- tanda ----------

// Pasa al reto siguiente; tras el último, la tanda queda terminada. Solo cuando el niño lo pide.
export function avanzar(tanda, azar = Math.random) {
  const indice = tanda.indice + 1;
  const conPista = pistasTrasReto(tanda);
  if (indice >= tanda.plan.length) return { ...tanda, conPista, terminada: true };
  return { ...tanda, conPista, indice, reto: retoNumero(tanda.plan, indice, tanda.reto, azar) };
}

// Retos de la tanda.
export const totalRetos = (tanda) => tanda.plan.length;

// Retos terminados: los que quedan atrás, y el actual si ya está completo.
export const retosHechos = (tanda) => tanda.indice + (retoCompleto(tanda) ? 1 : 0);
