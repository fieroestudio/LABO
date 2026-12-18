// LABO — editor de monstruos (versión mínima): lo propio del monstruo. Lógica pura (sin DOM ni guardado).
// Las operaciones de la escena vienen de interfaz/escena.js y las piezas, de interfaz/monstruo.js.
// Cada pieza es { id, pieza (id del catálogo), color, giro, tam, x, y }. En ojos y bocas el color
// lo fija la pieza (papel y carbón) y no se guarda: solo los cuerpos se pintan.

import { COLORES, anadirPieza, pintar as pintarPieza } from '../../interfaz/escena.js';
import { piezaDe } from '../../interfaz/monstruo.js';

export { COLORES, COLOR_INICIAL, escenaVacia, girar, cambiarTam, puedeCambiarTam, mover, quitar, escalaPapel } from '../../interfaz/escena.js';
export { CAJONES, PIEZAS, piezaDe, piezasDe, dimensiones, capas } from '../../interfaz/monstruo.js';

export const CONSIGNA = 'HAZ TU MONSTRUO';

// Si la pieza se puede pintar: los cuerpos, sí; los ojos y las bocas mantienen papel y carbón.
export const puedePintar = ({ pieza }) => piezaDe(pieza)?.color === null;

// La pieza nueva queda encima de todas. Devuelve { escena, id }.
export function anadir(escena, { pieza, color, x, y }) {
  const def = piezaDe(pieza);
  if (!def) throw new Error(`Pieza desconocida: ${pieza}`);
  if (def.color === null && !COLORES.includes(color)) throw new Error(`Color desconocido: ${color}`);
  return anadirPieza(escena, { pieza, ...(def.color === null && { color }), tam: def.tam, x, y });
}

export function pintar(escena, id, color) {
  const pieza = escena.piezas.find((p) => p.id === id);
  return pieza && puedePintar(pieza) ? pintarPieza(escena, id, color) : escena;
}
