// LABO — bandeja: hoja de papel con piezas que se arrastran al escenario. Las piezas no se gastan:
// arrastrar una crea una nueva y la de la bandeja se queda donde está.

import { arrastrable } from './arrastre.js';

export const RELLENO_BANDEJA = 8; // el de .bandeja en interfaz.css
// En apaisado la bandeja va en una columna de 2 (mesa.css).
export const ANCHO_BANDEJA_APAISADO = 168;
const ALTO_CASILLA = 80; // la ficha más alta (64 de cara + 8 de canto) con aire

// piezas: [{ etiqueta, html (la ficha en reposo), ancho (de casilla), crearFantasma, alSoltar }]
export function bandeja({ piezas }) {
  const el = document.createElement('div');
  el.className = 'bandeja';
  for (const { etiqueta, html, ancho, crearFantasma, alSoltar } of piezas) {
    const casilla = document.createElement('div');
    casilla.className = 'bandeja-casilla';
    casilla.setAttribute('role', 'img');
    casilla.setAttribute('aria-label', etiqueta);
    casilla.style.width = `${ancho}px`;
    casilla.style.height = `${ALTO_CASILLA}px`;
    casilla.innerHTML = html;
    arrastrable(casilla, { crearFantasma: () => crearFantasma(casilla), alSoltar });
    el.append(casilla);
  }
  return el;
}
