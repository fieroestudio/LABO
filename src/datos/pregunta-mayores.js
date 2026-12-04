// LABO — pregunta de mayores: un número de 3 cifras escrito en letras que hay que teclear en cifras.
// Un niño de 6 años no lee "cuatrocientos setenta y dos"; un adulto la contesta sin pensar.
// Protege dos momentos: elegir el PIN la primera vez y recuperarlo si se olvida.

import { entero } from './azar.js';

const HASTA_VEINTINUEVE = [
  'cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
  'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
  'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis',
  'veintisiete', 'veintiocho', 'veintinueve',
];
const DECENAS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const CENTENAS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

// Número entero de 0 a 999 en palabras, en minúscula y con tildes.
export function enPalabras(n) {
  if (!Number.isInteger(n) || n < 0 || n > 999) throw new RangeError(`Solo de 0 a 999: ${n}`);
  if (n === 100) return 'cien';
  const centena = Math.floor(n / 100);
  const resto = n % 100;
  const partes = centena ? [CENTENAS[centena]] : [];
  if (resto === 0 && centena) return partes[0];
  if (resto < 30) partes.push(HASTA_VEINTINUEVE[resto]);
  else partes.push(resto % 10 ? `${DECENAS[Math.floor(resto / 10)]} y ${HASTA_VEINTINUEVE[resto % 10]}` : DECENAS[resto / 10]);
  return partes.join(' ');
}

// `azar` devuelve un número en [0, 1), como Math.random; se inyecta para poder probarlo.
export function crearPregunta(azar = Math.random) {
  const numero = 100 + entero(900, azar);
  return { texto: `escribe en cifras: ${enPalabras(numero)}`, respuesta: String(numero) };
}

export const esRespuesta = (pregunta, intento) => pregunta.respuesta === intento;
