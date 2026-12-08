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

// Rectángulo de la zona de abajo: el que envuelve a todos sus hijos (herramientas y bandeja o paleta), sea cual sea la
// disposición. Los huecos entre ellos cuentan: así el panel de quitar es una sola pieza. null si no hay hijos.
export function rectQuitar(inferior) {
  const rects = [...inferior.children].map((hijo) => hijo.getBoundingClientRect());
  if (rects.length === 0) return null;
  const left = Math.min(...rects.map((r) => r.left));
  const top = Math.min(...rects.map((r) => r.top));
  const right = Math.max(...rects.map((r) => r.right));
  const bottom = Math.max(...rects.map((r) => r.bottom));
  return { left, top, right, bottom, width: right - left, height: bottom - top };
}

// Qué pasaría si se soltara ahora: dentro del escenario (manda el centro del fantasma) se coloca, aunque el dedo ya
// esté abajo; si no, sobre la zona de abajo (manda el puntero) se quita; en cualquier otro sitio vuelve.
// La usan tanto el soltar como el encendido del panel de quitar: una sola regla.
// `colocable` false: lo que se arrastra no se recoloca en el escenario (Robot, Tren, Sube y baja), así que el centro del fantasma
// —que con dedo va 40 px por encima— no cuenta y manda el puntero: soltar en la parte alta del panel también quita.
export function destinoSoltar({ x, y, centroX, centroY }, escenario, quitar, colocable = true) {
  if (colocable && dentroDe(escenario, centroX, centroY)) return 'colocar';
  return quitar && dentroDe(quitar, x, y) ? 'quitar' : 'volver';
}

// `alQuitar` falta en lo que viene de la bandeja: soltarlo abajo vuelve a la bandeja.
// `alColocar` falta en lo que ya está puesto y no se recoloca (Robot, Tren): soltarlo en su escenario lo devuelve a su sitio.
export function crearSoltar(escenario, inferior) {
  return ({ alColocar, alQuitar }) => (punto) => {
    const e = escenario.getBoundingClientRect();
    const destino = destinoSoltar(punto, e, rectQuitar(inferior), Boolean(alColocar));
    if (destino === 'colocar' && alColocar) {
      alColocar((punto.centroX - e.left) / e.width, (punto.centroY - e.top) / e.height);
      return true;
    }
    if (destino !== 'quitar' || !alQuitar) return false;
    alQuitar();
    return QUITADA;
  };
}
