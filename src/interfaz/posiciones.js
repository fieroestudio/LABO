// LABO — dónde van los retos «de otro nivel» de una tanda: nunca el primero y nunca dos pegados. Sin DOM; lo usan las lógicas puras.

import { elegir } from '../datos/azar.js';

// `cuantos` posiciones de [1, longitud) separadas entre sí por más de 1; `vale(i)` deja fuera las que no sirven. Menos si no caben.
export function posicionesSeparadas(longitud, cuantos, azar, vale = () => true) {
  const posiciones = [];
  for (let n = cuantos; n > 0; n--) {
    const libres = Array.from({ length: longitud - 1 }, (_, i) => i + 1).filter((i) => vale(i) && posiciones.every((p) => Math.abs(p - i) > 1));
    if (!libres.length) break;
    posiciones.push(elegir(libres, azar));
  }
  return posiciones;
}
