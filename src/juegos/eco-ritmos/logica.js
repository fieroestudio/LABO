// LABO — Eco de ritmos: la tanda y sus retos. Lógica pura (sin DOM ni guardado).
// Una tanda es { nivel, largos, indice, reto, propuesta, terminada }. El reto en curso es
// { secuencia, hechas, escuchado, fallos }: `secuencia` son pads (0 a 3), `hechas` cuántos lleva bien seguidos,
// `fallos` los pads equivocados desde que la oyó por última vez (a 2 se enciende la pista: volver a escuchar).
// Todas las operaciones devuelven una tanda nueva; la que reciben no se toca.
// `azar` es una función () => número en [0, 1): se inyecta para poder probar.

import { RETOS_POR_DEFECTO } from '../../datos/ajustes.js';
import { entero } from '../../datos/azar.js';
import { fuePista, hayPista, pistasTrasReto } from '../../interfaz/pista.js';

export const PADS = 4;
export const CONSIGNA = 'ESCUCHA Y REPITE';
// Largo de la secuencia de cada reto, según el nivel (ajuste del rincón) y los retos de la tanda: de fácil a difícil.
export const REPARTO = {
  cortas: { 3: [2, 2, 3], 5: [2, 2, 3, 3, 3], 8: [2, 2, 2, 3, 3, 3, 3, 3] },
  medias: { 3: [2, 3, 4], 5: [2, 3, 3, 4, 4], 8: [2, 3, 3, 3, 4, 4, 4, 4] },
  largas: { 3: [4, 5, 6], 5: [3, 4, 5, 5, 6], 8: [3, 4, 4, 5, 5, 5, 6, 6] },
};
REPARTO.xilofono = REPARTO.largas; // los mismos largos, pero los 4 pads suenan como xilófono
// En el nivel 'xilofono' cada pad es una nota del xilófono (de grave a agudo, nombres de `NOTAS` en audio/sonidos.js): solo cambia la altura.
export const NOTAS_XILOFONO = ['do', 'mi', 'sol', 'do2'];
export const soloXilofono = (tanda) => tanda.nivel === 'xilofono';
export const PROPUESTAS = [
  'DA 3 PALMADAS\nY QUE ALGUIEN\nTE LAS COPIE',
  'TOCA UN RITMO\nEN LA MESA\nCON LAS MANOS',
  'BUSCA ALGO\nEN CASA QUE\nSUENE COMO\nUN TAMBOR',
  'CANTA UNA\nCANCIÓN CON\nALGUIEN DE\nTU CASA',
];

// Pads al azar, sin repetir uno tres veces seguidas y distinta de `anterior` (la secuencia del reto previo).
export function nuevaSecuencia(largo, anterior = [], azar = Math.random) {
  for (;;) {
    const secuencia = [];
    while (secuencia.length < largo) {
      const n = secuencia.length;
      const prohibido = n >= 2 && secuencia[n - 1] === secuencia[n - 2] ? secuencia[n - 1] : -1;
      let pad = entero(PADS - (prohibido < 0 ? 0 : 1), azar);
      if (prohibido >= 0 && pad >= prohibido) pad++;
      secuencia.push(pad);
    }
    if (secuencia.join() !== anterior.join()) return secuencia;
  }
}

const nuevoReto = (largo, anterior, azar) => ({ secuencia: nuevaSecuencia(largo, anterior, azar), hechas: 0, escuchado: false, fallos: 0 });

export function nuevaTanda({ azar = Math.random, retos = RETOS_POR_DEFECTO, nivel = 'medias' } = {}) {
  const largos = REPARTO[nivel]?.[retos];
  if (!largos) throw new Error(`Tanda desconocida: ${nivel} con ${retos} retos`);
  return {
    nivel, largos, indice: 0, terminada: false, conPista: 0,
    reto: nuevoReto(largos[0], [], azar),
    propuesta: PROPUESTAS[entero(PROPUESTAS.length, azar)],
  };
}

// La secuencia ya sonó entera: desde ahora el niño puede responder, empezando por la primera nota. Se apaga la pista.
export const escuchado = (tanda) => ({ ...tanda, reto: { ...tanda.reto, escuchado: true, hechas: 0, fallos: 0, conPista: fuePista(tanda.reto) } });

// El niño toca un pad. Acierto: avanza una nota. Fallo: vuelve a la primera y suma un fallo.
// Antes de escuchar no cuenta: ni acierta ni falla.
export function tocarPad(tanda, pad) {
  const { reto } = tanda;
  if (!reto.escuchado || retoCompleto(tanda)) return { tanda, acierto: false };
  const acierto = reto.secuencia[reto.hechas] === pad;
  return { tanda: { ...tanda, reto: { ...reto, hechas: acierto ? reto.hechas + 1 : 0, fallos: acierto ? reto.fallos : reto.fallos + 1 } }, acierto };
}

export const retoCompleto = (tanda) => tanda.reto.hechas === tanda.reto.secuencia.length;

// La pista: tras 2 fallos, rodear ESCUCHA (volver a oír la secuencia, nunca el pad). null si no toca.
export const pista = (tanda) => (!retoCompleto(tanda) && hayPista(tanda.reto) ? 'escucha' : null);

// El pad que toca ahora (para la mano fantasma), o null si el reto está completo.
export const siguientePad = (tanda) => (retoCompleto(tanda) ? null : tanda.reto.secuencia[tanda.reto.hechas]);

// Pasa al reto siguiente; tras el último, la tanda queda terminada. Solo cuando el niño lo pide.
export function avanzar(tanda, azar = Math.random) {
  const indice = tanda.indice + 1;
  const conPista = pistasTrasReto(tanda);
  if (indice >= tanda.largos.length) return { ...tanda, conPista, terminada: true };
  return { ...tanda, conPista, indice, reto: nuevoReto(tanda.largos[indice], tanda.reto.secuencia, azar) };
}

// Retos de la tanda.
export const totalRetos = (tanda) => tanda.largos.length;

// Retos terminados: los que quedan atrás, y el actual si ya está completo.
export const retosHechos = (tanda) => tanda.indice + (retoCompleto(tanda) ? 1 : 0);
