// LABO — Brocha gorda (pintar tu monstruo): lo propio del juego. Lógica pura (sin DOM ni guardado).
// El trazo, deshacer y el reparto por cuerpos viven en interfaz/pintura.js, para que otros juegos pinten igual.

import { COLORES, GOMA, LADOS } from '../../interfaz/escena.js';
import { piezaDe } from '../../interfaz/monstruo.js';

export { COLORES, GOMA };
export { GROSOR, anadirTrazo, deshacerTrazo, geometria, hayPintura } from '../../interfaz/pintura.js';

// La goma es la décima muestra de COLOR: frota y devuelve al cuerpo su color. Nunca es el color inicial.
export const COLORES_BROCHA = [...COLORES, GOMA];

export const CONSIGNA = 'PINTA TU MONSTRUO';
export const GROSOR_INICIAL = 'gorda';

// El primer color de la paleta que no sea el del cuerpo más grande, para que el primer trazo se vea.
export function colorInicial(escena) {
  const cuerpos = escena.piezas.filter((p) => piezaDe(p.pieza)?.cajon === 'cuerpos' && p.color);
  const mayor = cuerpos.reduce((m, p) => (!m || LADOS[p.tam] > LADOS[m.tam] ? p : m), null);
  return COLORES.find((c) => c !== mayor?.color);
}
