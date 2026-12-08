// LABO — secuencias de pads al azar, compartidas por Eco de ritmos y el Collar de sonidos. Lógica pura (sin DOM).
// Un pad es un número de 0 a 3. `azar` es una función () => número en [0, 1): se inyecta para poder probar.

import { entero } from '../datos/azar.js';

export const NUM_PADS = 4;

// Un pad más para el final de `secuencia`: al azar, pero nunca el mismo tres veces seguidas.
export function siguienteNota(secuencia, azar = Math.random) {
  const n = secuencia.length;
  const prohibido = n >= 2 && secuencia[n - 1] === secuencia[n - 2] ? secuencia[n - 1] : -1;
  const pad = entero(NUM_PADS - (prohibido < 0 ? 0 : 1), azar);
  return prohibido >= 0 && pad >= prohibido ? pad + 1 : pad;
}

// Pads al azar, sin repetir uno tres veces seguidas y distinta de `anterior` (la secuencia del reto previo).
export function nuevaSecuencia(largo, anterior = [], azar = Math.random) {
  for (;;) {
    const secuencia = [];
    while (secuencia.length < largo) secuencia.push(siguienteNota(secuencia, azar));
    if (secuencia.join() !== anterior.join()) return secuencia;
  }
}
