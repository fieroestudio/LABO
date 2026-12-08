// LABO — Collar de sonidos: la tanda y sus retos. Lógica pura (sin DOM ni guardado).
// Es una cadena de pads que crece. Dos maneras, elegidas en el rincón (`cadena`):
//   'pasos'  (por defecto): cada reto es la cadena del reto anterior con una nota más; donde el largo baja empieza una cadena nueva.
//   'entera': cada reto es una cadena nueva que crece dentro del reto, de 1 nota hasta su largo (una ronda por nota).
// Una tanda es { cadena, nivel, largos, indice, reto, propuesta, terminada, conPista }. El reto en curso es
// { secuencia, ronda, hechas, escuchado, fallos }: `secuencia` es la cadena entera del reto (pads, 0 a 3); `ronda` cuántas notas
// suenan ahora (en 'pasos' son todas desde el principio); `hechas` cuántas lleva bien seguidas de esa ronda; `fallos` los pads
// equivocados desde que la oyó por última vez (a 2 se enciende la pista: volver a escuchar). Nunca hay récord ni tiempo.
// Todas las operaciones devuelven una tanda nueva; la que reciben no se toca. `azar` se inyecta para poder probar.

import { RETOS_POR_DEFECTO } from '../../datos/ajustes.js';
import { entero } from '../../datos/azar.js';
import { fuePista, hayPista, pistasTrasReto } from '../../interfaz/pista.js';
import { nuevaSecuencia, siguienteNota } from '../../interfaz/secuencia.js';

export const CONSIGNA = 'ESCUCHA Y REPITE TODO';
export const PROPUESTAS = [
  'TÚ DAS UNA\nPALMADA, OTRO\nDA DOS, Y ASÍ',
  'CANTA UNA\nCANCIÓN QUE\nVA CRECIENDO',
  'INVENTA UN\nRITMO CON\nLAS MANOS',
];

// 'pasos': largo de la cadena en cada reto. Con 8 retos son dos cadenas de 4 pasos (una de 8 notas es demasiado para un niño de 6 años).
export const REPARTO_PASOS = {
  corta: { 3: [2, 3, 4], 5: [1, 2, 3, 4, 5], 8: [1, 2, 3, 4, 1, 2, 3, 4] },
  media: { 3: [3, 4, 5], 5: [2, 3, 4, 5, 6], 8: [2, 3, 4, 5, 2, 3, 4, 5] },
  larga: { 3: [5, 6, 7], 5: [3, 4, 5, 6, 7], 8: [3, 4, 5, 6, 3, 4, 5, 6] },
};
// 'entera': largo final de cada reto (dentro del reto crece de 1 hasta ahí).
export const REPARTO_ENTERA = {
  corta: { 3: [3, 3, 4], 5: [3, 3, 3, 4, 4], 8: [3, 3, 3, 3, 4, 4, 4, 4] },
  media: { 3: [4, 4, 5], 5: [4, 4, 4, 5, 5], 8: [4, 4, 4, 4, 5, 5, 5, 5] },
  larga: { 3: [5, 5, 6], 5: [5, 5, 6, 6, 6], 8: [5, 5, 5, 6, 6, 6, 6, 6] },
};
const REPARTO = { pasos: REPARTO_PASOS, entera: REPARTO_ENTERA };

const retoNuevo = (secuencia, ronda) => ({ secuencia, ronda, hechas: 0, escuchado: false, fallos: 0 });

export function nuevaTanda({ azar = Math.random, retos = RETOS_POR_DEFECTO, nivel = 'corta', cadena = 'pasos' } = {}) {
  const largos = REPARTO[cadena]?.[nivel]?.[retos];
  if (!largos) throw new Error(`Tanda desconocida: ${cadena}, ${nivel} con ${retos} retos`);
  const secuencia = nuevaSecuencia(largos[0], [], azar);
  return {
    cadena, nivel, largos, indice: 0, terminada: false, conPista: 0,
    reto: retoNuevo(secuencia, cadena === 'pasos' ? secuencia.length : 1),
    propuesta: PROPUESTAS[entero(PROPUESTAS.length, azar)],
  };
}

// Las notas que suenan ahora (y que el niño tiene que repetir).
export const notasEnJuego = (tanda) => tanda.reto.secuencia.slice(0, tanda.reto.ronda);

// La ronda ya se repitió entera; el reto está completo si además era la última.
export const rondaHecha = (tanda) => tanda.reto.hechas === tanda.reto.ronda;
export const retoCompleto = (tanda) => rondaHecha(tanda) && tanda.reto.ronda === tanda.reto.secuencia.length;

// Las notas de la ronda ya sonaron: desde ahora el niño puede responder, empezando por la primera nota. Se apaga la pista.
export const escuchado = (tanda) => ({ ...tanda, reto: { ...tanda.reto, escuchado: true, hechas: 0, fallos: 0, conPista: fuePista(tanda.reto) } });

// El niño toca un pad. Acierto: avanza una nota. Fallo: vuelve a la primera nota de la misma cadena y suma un fallo.
// Antes de escuchar, o con la ronda ya hecha, no cuenta: ni acierta ni falla.
export function tocarPad(tanda, pad) {
  const { reto } = tanda;
  if (!reto.escuchado || rondaHecha(tanda)) return { tanda, acierto: false };
  const acierto = reto.secuencia[reto.hechas] === pad;
  return { tanda: { ...tanda, reto: { ...reto, hechas: acierto ? reto.hechas + 1 : 0, fallos: acierto ? reto.fallos : reto.fallos + 1 } }, acierto };
}

// 'entera': con la ronda hecha pero el reto sin acabar, la ronda siguiente tiene una nota más y hay que volver a escucharla.
export function subirRonda(tanda) {
  const { reto } = tanda;
  return { ...tanda, reto: { ...retoNuevo(reto.secuencia, reto.ronda + 1), conPista: fuePista(reto) } };
}

// La pista: tras 2 fallos, rodear ESCUCHA (volver a oír la cadena, nunca el pad). null si no toca.
export const pista = (tanda) => (!rondaHecha(tanda) && hayPista(tanda.reto) ? 'escucha' : null);

// El pad que toca ahora (para la mano fantasma), o null si la ronda está hecha.
export const siguientePad = (tanda) => (rondaHecha(tanda) ? null : tanda.reto.secuencia[tanda.reto.hechas]);

// Pasa al reto siguiente; tras el último, la tanda queda terminada. Solo cuando el niño lo pide.
export function avanzar(tanda, azar = Math.random) {
  const indice = tanda.indice + 1;
  const conPista = pistasTrasReto(tanda);
  if (indice >= tanda.largos.length) return { ...tanda, conPista, terminada: true };
  const { secuencia: anterior } = tanda.reto;
  const largo = tanda.largos[indice];
  if (tanda.cadena === 'entera') return { ...tanda, conPista, indice, reto: retoNuevo(nuevaSecuencia(largo, anterior, azar), 1) };
  // 'pasos': la misma cadena con una nota más; si el largo baja, empieza una cadena nueva.
  const secuencia = largo > tanda.largos[tanda.indice] ? [...anterior, siguienteNota(anterior, azar)] : nuevaSecuencia(largo, anterior, azar);
  return { ...tanda, conPista, indice, reto: retoNuevo(secuencia, secuencia.length) };
}

export const totalRetos = (tanda) => tanda.largos.length;

// Retos terminados: los que quedan atrás, y el actual si ya está completo.
export const retosHechos = (tanda) => tanda.indice + (retoCompleto(tanda) ? 1 : 0);
