// LABO — Robot (niveles 1 y 2): el monstruo se mueve por un tablero hasta la galleta. Lógica pura (sin DOM, sin tiempos, sin guardado).
// Nivel 1: el niño toca una flecha y el monstruo da un paso. Nivel 2: arrastra hasta 5 flechas a la tira y pulsa PLAY.
// Una tanda es { plan, indice, reto, propuesta, terminada }. El reto en curso es
// { nivel, columnas, filas, salida, galleta, obstaculos, posicion, programa, comida, fallos }; las casillas son { x, y }.
// `obstaculos` (nivel 2 de la dificultad 'obstaculos'): casillas { x, y, tipo: 'roca' | 'valla' } por las que no se pasa; chocar es como salirse.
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
const O2 = 'o2'; // reto de nivel 2 con 2 obstáculos
const O3 = 'o3'; // y con 3
const todoUno = (retos) => Array(retos).fill(UNO);
export const REPARTO = {
  facil: { 3: todoUno(3), 5: todoUno(5), 8: todoUno(8) },
  normal: { 3: [UNO, 3, 4], 5: [UNO, UNO, 2, 3, 4], 8: [UNO, UNO, UNO, 2, 3, 3, 4, 4] },
  dificil: { 3: [3, 4, 5], 5: [3, 3, 4, 4, 5], 8: [3, 3, 4, 4, 4, 5, 5, 5] },
  obstaculos: { 3: [O2, O3, O3], 5: [3, O2, O2, O3, O3], 8: [3, 4, O2, O2, O2, O3, O3, O3] },
};
export const consigna = (reto) => {
  if (reto.nivel === 1) return 'LLEVA AL MONSTRUO A LA GALLETA';
  return reto.obstaculos?.length ? 'ESQUIVA Y DALE A PLAY' : 'PON LAS FLECHAS Y DALE A PLAY';
};
export const PROPUESTAS = [
  'HAZ UN TABLERO\nEN EL SUELO\nY QUE ALGUIEN\nSEA EL ROBOT',
  'ESCONDE ALGO\nY GUÍA A\nALGUIEN CON\nFLECHAS',
  'DIBUJA FLECHAS\nEN PAPELES\nPARA IR A\nLA COCINA',
  'JUEGA A\nSER EL ROBOT:\nTE DICEN PASOS\nY LOS HACES',
];

const DISTANCIAS = [2, 3, 4]; // las del nivel 1, al azar
const CASILLAS = Array.from({ length: COLUMNAS * FILAS }, (_, i) => ({ x: i % COLUMNAS, y: Math.floor(i / COLUMNAS) }));

const igual = (a, b) => a.x === b.x && a.y === b.y;
const distancia = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const dentro = ({ x, y }, { columnas, filas }) => x >= 0 && y >= 0 && x < columnas && y < filas;
// Casilla por la que no se pasa: fuera del tablero o con un obstáculo.
const cerrada = (casilla, reto) => !dentro(casilla, reto) || Boolean(reto.obstaculos?.some((o) => igual(o, casilla)));
const sumar = ({ x, y }, direccion) => ({ x: x + DIRECCIONES[direccion][0], y: y + DIRECCIONES[direccion][1] });

// Un reto con salida y galleta a esa distancia de Manhattan (si es `null`, una de 2 a 4 al azar, pensado para el nivel 1). En el nivel 2, a 3 y 4 de
// distancia la galleta no está en la misma fila ni columna que la salida: hace falta girar. Nunca igual a `anterior`.
export function nuevoReto(nivel, distanciaPedida, anterior, azar = Math.random) {
  const metros = distanciaPedida ?? DISTANCIAS[entero(DISTANCIAS.length, azar)];
  const hayQueGirar = nivel === 2 && metros >= 3;
  const pares = CASILLAS.flatMap((salida) => CASILLAS
    .filter((galleta) => distancia(salida, galleta) === metros && !(hayQueGirar && (salida.x === galleta.x || salida.y === galleta.y)))
    .filter((galleta) => !(anterior && igual(anterior.salida, salida) && igual(anterior.galleta, galleta)))
    .map((galleta) => ({ salida, galleta })));
  const { salida, galleta } = pares[entero(pares.length, azar)];
  return { nivel, columnas: COLUMNAS, filas: FILAS, salida, galleta, obstaculos: [], posicion: salida, programa: [], comida: false, fallos: 0 };
}

// ---------- obstáculos ----------

const VECINAS = ['izquierda', 'derecha', 'arriba', 'abajo']; // horizontal primero: así se elige entre varias flechas buenas

// Pasos que faltan hasta la galleta desde cada casilla, rodeando los obstáculos (búsqueda en anchura desde la galleta):
// un Map "x,y" → pasos. Las casillas cerradas o sin camino no están.
function pasosHastaGalleta(reto) {
  const faltan = new Map([[`${reto.galleta.x},${reto.galleta.y}`, 0]]);
  const cola = [reto.galleta];
  for (const aqui of cola) {
    for (const direccion of VECINAS) {
      const vecina = sumar(aqui, direccion);
      const clave = `${vecina.x},${vecina.y}`;
      if (cerrada(vecina, reto) || faltan.has(clave)) continue;
      faltan.set(clave, faltan.get(`${aqui.x},${aqui.y}`) + 1);
      cola.push(vecina);
    }
  }
  return faltan;
}
const pasosDesde = (faltan, { x, y }) => faltan.get(`${x},${y}`) ?? Infinity;

// Los dos caminos en L entre dos casillas (primero horizontal y luego vertical, y al revés), sin la salida ni la galleta.
export function caminosEnL(salida, galleta) {
  const recta = (de, a, fijo, horizontal) => {
    const celdas = [];
    for (let i = de; i !== a; i += Math.sign(a - de)) celdas.push(horizontal ? { x: i, y: fijo } : { x: fijo, y: i });
    return celdas;
  };
  const porH = [...recta(salida.x, galleta.x, salida.y, true), ...recta(salida.y, galleta.y, galleta.x, false)];
  const porV = [...recta(salida.y, galleta.y, salida.x, false), ...recta(salida.x, galleta.x, galleta.y, true)];
  const sinExtremos = (camino) => camino.filter((c) => !igual(c, salida) && !igual(c, galleta));
  return [sinExtremos(porH), sinExtremos(porV)];
}

// Un reto de nivel 2 con `cuantos` obstáculos: los dos caminos en L cortados (así no vale el recorrido de siempre) y el camino más
// corto que los rodea, de 3 a 5 pasos (cabe en la tira). Nunca en la salida ni en la galleta; nunca igual a `anterior`.
const PASOS_OBSTACULOS = [3, 5];
const INTENTOS = 500; // de sobra; si el tablero o la tira cambian y no hay reto posible, sale uno sin obstáculos en vez de colgarse
const huella = (reto) => `${reto.salida.x},${reto.salida.y}|${reto.galleta.x},${reto.galleta.y}|${reto.obstaculos.map((o) => `${o.x},${o.y}`).sort()}`;

function nuevoRetoConObstaculos(cuantos, anterior, azar) {
  for (let intento = 0; intento < INTENTOS; intento++) {
    const base = nuevoReto(2, DISTANCIAS[entero(DISTANCIAS.length, azar)], null, azar);
    const libres = CASILLAS.filter((c) => !igual(c, base.salida) && !igual(c, base.galleta));
    const puestas = [];
    const poner = (c) => { puestas.push(c); libres.splice(libres.findIndex((l) => igual(l, c)), 1); };
    for (const camino of caminosEnL(base.salida, base.galleta)) {
      if (!camino.some((c) => puestas.some((p) => igual(p, c)))) poner(camino[entero(camino.length, azar)]);
    }
    while (puestas.length < cuantos) poner(libres[entero(libres.length, azar)]);
    const primero = entero(2, azar); // roca o valla primero; después se alternan
    const reto = { ...base, obstaculos: puestas.map((c, i) => ({ ...c, tipo: (i + primero) % 2 ? 'valla' : 'roca' })) };
    const pasos = pasosDesde(pasosHastaGalleta(reto), reto.salida);
    if (pasos >= PASOS_OBSTACULOS[0] && pasos <= PASOS_OBSTACULOS[1] && !(anterior && huella(anterior) === huella(reto))) return reto;
  }
  return nuevoReto(2, 3, anterior, azar);
}

function retoNumero(plan, indice, anterior, azar) {
  const paso = plan[indice];
  if (paso === UNO) return nuevoReto(1, null, anterior, azar);
  if (typeof paso === 'string') return nuevoRetoConObstaculos(Number(paso[1]), anterior, azar);
  return nuevoReto(2, paso, anterior, azar);
}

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

// Quita el bloque `i` de la tira (arrastrarlo a la papelera); los de detrás se corren a la izquierda. Fuera de la tira o con el reto comido: la misma tanda.
export function quitarEn(tanda, i) {
  const { reto } = tanda;
  return reto.comida || !Number.isInteger(i) || i < 0 || i >= reto.programa.length ? tanda : conReto(tanda, { programa: reto.programa.filter((_, j) => j !== i) });
}

// BORRAR: quita el último bloque.
export const quitarUltimo = (tanda) => quitarEn(tanda, tanda.reto.programa.length - 1);

// Lo que hace el programa desde la salida, para que la pantalla lo anime: { pasos: [{ x, y, bloque }], choque, llega }.
// Se para en la galleta (los bloques que sobran no cuentan: `llega`) o en el primer paso que se sale del tablero o choca con un
// obstáculo (`choque` es el índice de ese bloque; ese paso no está en `pasos`). Si acaba en otra casilla, ni llega ni choca.
export function ejecutar(reto) {
  const pasos = [];
  let aqui = reto.salida;
  for (const [bloque, direccion] of reto.programa.entries()) {
    const siguiente = sumar(aqui, direccion);
    if (cerrada(siguiente, reto)) return { pasos, choque: bloque, llega: false };
    aqui = siguiente;
    pasos.push({ ...aqui, bloque });
    if (igual(aqui, reto.galleta)) return { pasos, choque: null, llega: true };
  }
  return { pasos, choque: null, llega: false };
}

// Por dónde irá el programa puesto (ayuda "ver el camino"): la salida y las casillas buenas que recorre. Si se sale del tablero o
// choca, acaba en la última casilla buena, sin marca de error.
export const caminoPrevisto = (reto) => [reto.salida, ...ejecutar(reto).pasos];

// Tras animar un programa que llega: la galleta se come y el monstruo se queda donde estaba.
export const marcarComida = (tanda) => conReto(tanda, { posicion: tanda.reto.galleta, comida: true });

// Un PLAY cuyo programa no llega a la galleta: suma un fallo.
export const anotarFallo = (tanda) => conReto(tanda, { fallos: tanda.reto.fallos + 1 });

// ---------- pista y mano fantasma ----------

// Primera flecha (la horizontal primero) que acerca `desde` a la galleta por el camino más corto, rodeando los obstáculos.
const flechaHacia = (desde, faltan) => VECINAS.find((direccion) => pasosDesde(faltan, sumar(desde, direccion)) < pasosDesde(faltan, desde));

// La pista (nivel 2, tras 2 fallos): el hueco de la tira donde mirar, nunca la flecha que va. Es el primer bloque que se sale
// del tablero, choca o no acerca a la galleta; si todos acercan pero el programa se queda corto, el primer hueco libre.
// null: sin pista, o el programa ya llega (solo falta PLAY).
export function pista(tanda) {
  const { reto } = tanda;
  if (reto.nivel !== 2 || reto.comida || !hayPista(reto)) return null;
  const { pasos, choque, llega } = ejecutar(reto);
  if (llega) return null;
  const faltan = pasosHastaGalleta(reto);
  const recorrido = [reto.salida, ...pasos];
  const mal = pasos.findIndex((c, i) => pasosDesde(faltan, c) >= pasosDesde(faltan, recorrido[i]));
  if (mal >= 0) return mal;
  return choque ?? reto.programa.length;
}

// La jugada que se enseña ahora (mano fantasma): { tipo: 'flecha', direccion } | { tipo: 'play' } | { tipo: 'borrar' },
// o null con el reto completo. Nivel 2: si el programa ya llega, PLAY; si todos sus pasos acercan y queda hueco, la
// siguiente flecha que acerca; si no, BORRAR.
export function siguienteJugada(tanda) {
  const { reto } = tanda;
  if (reto.comida) return null;
  const faltan = pasosHastaGalleta(reto);
  if (reto.nivel === 1) return { tipo: 'flecha', direccion: flechaHacia(reto.posicion, faltan) };
  const { pasos, llega } = ejecutar(reto);
  if (llega) return { tipo: 'play' };
  const recorrido = [reto.salida, ...pasos];
  const acercan = pasos.length === reto.programa.length && recorrido.every((c, i) => i === 0 || pasosDesde(faltan, c) < pasosDesde(faltan, recorrido[i - 1]));
  if (acercan && reto.programa.length < CAPACIDAD) return { tipo: 'flecha', direccion: flechaHacia(recorrido.at(-1), faltan) };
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
