// LABO — dónde cae algo que se arrastra en una pantalla de escenario con zona de abajo (Mesa, monstruos).

import { QUITADA } from './arrastre.js';

export const MARGEN_SOLTAR = 16; // px que se agranda la zona de soltar de los juegos de bandeja, para no exigir puntería

// ¿Cae (x, y) dentro del rectángulo, agrandado `margen` px por cada lado para no exigir puntería?
export const dentroDe = ({ left, top, right, bottom }, x, y, margen = 0) => x >= left - margen && x <= right + margen && y >= top - margen && y <= bottom + margen;

// Índice del elemento sobre el que cae (x, y) —el de centro más cercano si caen sobre varios— o -1.
export function masCercano(elementos, x, y, margen) {
  let mejor = -1;
  let distancia = Infinity;
  elementos.forEach((el, i) => {
    const r = el.getBoundingClientRect();
    if (!dentroDe(r, x, y, margen)) return;
    const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
    if (d < distancia) { distancia = d; mejor = i; }
  });
  return mejor;
}

// Dentro del escenario se coloca (su centro manda); sobre la zona de abajo se quita; en cualquier otro
// sitio vuelve deslizándose. `alQuitar` falta en lo que viene de la bandeja: soltarlo abajo vuelve a la bandeja.
export function crearSoltar(escenario, inferior) {
  return ({ alColocar, alQuitar }) => ({ x, y, centroX, centroY }) => {
    const e = escenario.getBoundingClientRect();
    if (dentroDe(e, centroX, centroY)) {
      alColocar((centroX - e.left) / e.width, (centroY - e.top) / e.height);
      return true;
    }
    // Zona de abajo: herramientas y bandeja (o paleta), sea cual sea la disposición.
    if (![...inferior.children].some((hijo) => dentroDe(hijo.getBoundingClientRect(), x, y))) return false;
    if (!alQuitar) return false;
    alQuitar();
    return QUITADA;
  };
}
