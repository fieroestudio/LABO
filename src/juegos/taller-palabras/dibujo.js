// LABO — el dibujo de una palabra: su SVG plano sobre la tarjeta de papel.
// Se pinta en una caja de 200 × 150 que la pantalla escala entera a la tarjeta.

import { CAJA_DIBUJO, dibujoSvg } from '../../interfaz/dibujos/index.js';

export function dibujo(palabra) {
  const el = document.createElement('div');
  el.className = 'dibujo';
  el.style.cssText = `width:${CAJA_DIBUJO.ancho}px;height:${CAJA_DIBUJO.alto}px`;
  el.innerHTML = dibujoSvg(palabra);
  return el;
}
