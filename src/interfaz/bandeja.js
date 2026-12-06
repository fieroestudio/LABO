// LABO — bandeja: hoja de papel con piezas que se arrastran al escenario. Las piezas no se gastan:
// arrastrar una crea una nueva y la de la bandeja se queda donde está.

import { arrastrable } from './arrastre.js';
import { medidasFila } from './herramientas.js';
import { LADO_TACTIL } from './boton.js';

export const RELLENO_BANDEJA = 8; // el de .bandeja en interfaz.css
// En apaisado la bandeja va en una columna de 2 (mesa.css).
export const ANCHO_BANDEJA_APAISADO = 168;
const ALTO_CASILLA = 80; // la ficha más alta (64 de cara + 8 de canto) con aire

// Medidas para que `n` casillas quepan en una sola fila de `ancho` sin bajar de 72: si falta sitio, primero se
// quita el relleno de los lados y luego el hueco entre casillas (la ficha es más estrecha que su casilla, así que se ve el aire igualmente).
export function medidasBandeja(ancho, n) {
  const relleno = Math.max(0, Math.min(RELLENO_BANDEJA, Math.floor((ancho - n * LADO_TACTIL) / 2)));
  return { relleno, ...medidasFila(ancho - 2 * relleno, n) };
}

// piezas: [{ etiqueta, html (la ficha en reposo), ancho (de casilla), crearFantasma, alSoltar, alToque(casilla) (opcional: se toca sin arrastrar) }]
// medidas: lo que devuelve `medidasBandeja` (sin ella, valen las de interfaz.css).
export function bandeja({ piezas, medidas }) {
  const el = document.createElement('div');
  el.className = 'bandeja';
  if (medidas) {
    el.style.paddingInline = `${medidas.relleno}px`;
    el.style.columnGap = `${medidas.hueco}px`;
  }
  for (const { etiqueta, html, ancho, crearFantasma, alSoltar, alToque } of piezas) {
    const casilla = document.createElement('div');
    casilla.className = 'bandeja-casilla';
    casilla.setAttribute('role', 'img');
    casilla.setAttribute('aria-label', etiqueta);
    casilla.style.width = `${ancho}px`;
    casilla.style.height = `var(--alto-casilla, ${ALTO_CASILLA}px)`; // una pantalla apretada (Robot girado) puede bajarlo a 72
    casilla.innerHTML = html;
    arrastrable(casilla, { crearFantasma: () => crearFantasma(casilla), alSoltar, alToque: alToque && (() => alToque(casilla)) });
    el.append(casilla);
  }
  return el;
}
