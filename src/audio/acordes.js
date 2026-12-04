// LABO — melodías cortas con los instrumentos de sonidos.js. No es un instrumento: va aparte para que sonidos.js no crezca.

import { NOTAS, tocar } from './sonidos.js';

const PASO = 0.35; // s entre notas de la prueba de sonido
const PASO_FINAL = 0.12; // s entre notas del final de tanda

// do-mi-sol en la campanita: la prueba de "¿se oye?".
export function acorde() {
  [NOTAS.do, NOTAS.mi, NOTAS.sol].forEach((nota, i) => tocar('campanita', nota, i * PASO));
}

// do-mi-sol en el xilófono, rápido: un reto completo (llega tras la última nota del niño).
export function retoLogrado() {
  [NOTAS.do, NOTAS.mi, NOTAS.sol].forEach((nota, i) => tocar('xilofono', nota, 0.35 + i * PASO_FINAL));
}

// do-mi-sol-do en el xilófono: final de tanda.
export function finalDeTanda() {
  [NOTAS.do, NOTAS.mi, NOTAS.sol, NOTAS.do2].forEach((nota, i) => tocar('xilofono', nota, 0.3 + i * PASO_FINAL));
}
