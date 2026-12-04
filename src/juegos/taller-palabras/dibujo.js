// LABO — el dibujo de una palabra: sus piezas de formas base sobre la tarjeta de papel.
// Se pinta en una caja de 200 × 150 que la pantalla escala entera (canto incluido) a la tarjeta.

import { fichaForma } from '../../interfaz/forma.js';
import { CAJA_DIBUJO } from './palabras.js';

export function dibujo(piezas) {
  const el = document.createElement('div');
  el.className = 'dibujo';
  el.style.cssText = `width:${CAJA_DIBUJO.ancho}px;height:${CAJA_DIBUJO.alto}px`;
  el.innerHTML = piezas.map(({ forma, color, giro = 0, x, y, w, h }) =>
    `<div class="dibujo-pieza" style="left:${x}px;top:${y}px">${fichaForma({ forma, ancho: w, alto: h, giro, color })}</div>`).join('');
  return el;
}
