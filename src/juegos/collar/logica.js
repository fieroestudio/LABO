// LABO — Collar de sonidos: la tanda y sus retos. Lógica pura (sin DOM ni guardado).
// Es una cadena de pads que crece. Dos maneras, elegidas en el rincón (`cadena`):
//   'pasos'  (por defecto): una sola cadena por tanda; cada reto es la del reto anterior con una nota más.
//   'entera': cada reto es una cadena nueva que crece dentro del reto, de 1 nota hasta su largo (una ronda por nota).
// Tercera manera, 'hasta-fallar' (excepción decidida por Adrian el 08/12/2026, para niños mayores; apagada por defecto): sin retos
// contados ni nivel, la cadena empieza en 1 nota y gana una cada vez que se repite entera, hasta el primer fallo (o hasta TOPE).
// Su tanda es la misma de siempre con `indice` + 1 = largo de la cadena y, al fallar, `fallado`; al terminar lleva `cuentas`.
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

// 'pasos': largo de la cadena en cada reto (empieza en el largo del nivel y gana una nota por reto).
const sube = (desde, retos) => Array.from({ length: retos }, (_, i) => desde + i);
export const REPARTO_PASOS = Object.fromEntries(['corta', 'media', 'larga', 'muy-larga'].map((nivel, k) => [nivel, Object.fromEntries([3, 5, 8].map((retos) => [retos, sube(2 + k, retos)]))]));
// 'entera': largo final de cada reto (dentro del reto crece de 1 hasta ahí).
export const REPARTO_ENTERA = {
  corta: { 3: [3, 3, 4], 5: [3, 3, 3, 4, 4], 8: [3, 3, 3, 3, 4, 4, 4, 4] },
  media: { 3: [4, 4, 5], 5: [4, 4, 4, 5, 5], 8: [4, 4, 4, 4, 5, 5, 5, 5] },
  larga: { 3: [5, 5, 6], 5: [5, 5, 6, 6, 6], 8: [5, 5, 5, 6, 6, 6, 6, 6] },
  'muy-larga': { 3: [6, 6, 7], 5: [6, 6, 7, 7, 7], 8: [6, 6, 6, 6, 7, 7, 7, 7] },
};
export const TOPE = 30; // 'hasta-fallar': con 30 cuentas se acaba igual (COLLAR COMPLETO)
const REPARTO = { pasos: REPARTO_PASOS, entera: REPARTO_ENTERA };

const retoNuevo = (secuencia, ronda) => ({ secuencia, ronda, hechas: 0, escuchado: false, fallos: 0 });

const nuevaHastaFallar = (azar) => {
  const secuencia = nuevaSecuencia(1, [], azar);
  return { cadena: 'hasta-fallar', indice: 0, terminada: false, fallado: false, conPista: 0, reto: retoNuevo(secuencia, 1), propuesta: PROPUESTAS[entero(PROPUESTAS.length, azar)] };
};

export function nuevaTanda({ azar = Math.random, retos = RETOS_POR_DEFECTO, nivel = 'corta', cadena = 'pasos' } = {}) {
  if (cadena === 'hasta-fallar') return nuevaHastaFallar(azar);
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
  if (!reto.escuchado || rondaHecha(tanda) || tanda.fallado) return { tanda, acierto: false };
  const acierto = reto.secuencia[reto.hechas] === pad;
  // 'hasta-fallar': el primer fallo acaba la partida (salvo con 1 cuenta, que nunca puede acabar con 0).
  if (!acierto && tanda.cadena === 'hasta-fallar' && reto.secuencia.length > 1) return { tanda: { ...tanda, fallado: true, reto: { ...reto, hechas: 0 } }, acierto };
  return { tanda: { ...tanda, reto: { ...reto, hechas: acierto ? reto.hechas + 1 : 0, fallos: acierto ? reto.fallos : reto.fallos + 1 } }, acierto };
}

// 'entera': con la ronda hecha pero el reto sin acabar, la ronda siguiente tiene una nota más y hay que volver a escucharla.
export function subirRonda(tanda) {
  const { reto } = tanda;
  return { ...tanda, reto: { ...retoNuevo(reto.secuencia, reto.ronda + 1), conPista: fuePista(reto) } };
}

// La pista: tras 2 fallos, rodear ESCUCHA (volver a oír la cadena, nunca el pad). null si no toca (y nunca en 'hasta-fallar').
export const pista = (tanda) => (!rondaHecha(tanda) && tanda.cadena !== 'hasta-fallar' && hayPista(tanda.reto) ? 'escucha' : null);

// El pad que toca ahora (para la mano fantasma), o null si la ronda está hecha.
export const siguientePad = (tanda) => (rondaHecha(tanda) ? null : tanda.reto.secuencia[tanda.reto.hechas]);

// Pasa al reto siguiente; tras el último, la tanda queda terminada. Solo cuando el niño lo pide.
export function avanzar(tanda, azar = Math.random) {
  if (tanda.cadena === 'hasta-fallar') {
    if (tanda.reto.secuencia.length >= TOPE) return terminarHastaFallar(tanda); // nunca pasa de TOPE
    const secuencia = [...tanda.reto.secuencia, siguienteNota(tanda.reto.secuencia, azar)];
    return { ...tanda, indice: tanda.indice + 1, reto: retoNuevo(secuencia, secuencia.length) };
  }
  const indice = tanda.indice + 1;
  const conPista = pistasTrasReto(tanda);
  if (indice >= tanda.largos.length) return { ...tanda, conPista, terminada: true };
  const { secuencia: anterior } = tanda.reto;
  if (tanda.cadena === 'entera') return { ...tanda, conPista, indice, reto: retoNuevo(nuevaSecuencia(tanda.largos[indice], anterior, azar), 1) };
  const secuencia = [...anterior, siguienteNota(anterior, azar)]; // 'pasos': la misma cadena con una nota más
  return { ...tanda, conPista, indice, reto: retoNuevo(secuencia, secuencia.length) };
}

export const totalRetos = (tanda) => tanda.largos.length;

// 'hasta-fallar': la partida acaba al fallar o al repetir bien la cadena de TOPE cuentas. Termina con las cuentas logradas:
// la cadena más larga repetida entera (la actual, si se repitió bien; la anterior, si se falló).
export const partidaAcabada = (tanda) => tanda.fallado || (retoCompleto(tanda) && tanda.reto.secuencia.length >= TOPE);
export const terminarHastaFallar = (tanda) => ({ ...tanda, terminada: true, cuentas: tanda.reto.secuencia.length - (tanda.fallado ? 1 : 0) });

// Las líneas de la pantalla final: lo logrado y, debajo, el collar más largo (`anterior`, 0 si aún no hay).
export function logroHastaFallar(cuentas, anterior) {
  if (cuentas >= TOPE) return { principal: `COLLAR COMPLETO: ${cuentas} CUENTAS` };
  const principal = `TU COLLAR: ${cuentas} CUENTAS`;
  if (anterior <= 0) return { principal }; // la primera vez solo sale lo logrado
  return { principal, secundaria: cuentas > anterior ? '¡EL MÁS LARGO!' : `EL MÁS LARGO: ${anterior}` };
}

// Retos terminados: los que quedan atrás, y el actual si ya está completo.
export const retosHechos = (tanda) => tanda.indice + (retoCompleto(tanda) ? 1 : 0);
