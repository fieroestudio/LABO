// LABO — herramientas: botones de solo icono, de 72 × 72 como mínimo, en una fila o en varias.

import { boton, LADO_TACTIL } from './boton.js';

const LADO_MIN = LADO_TACTIL;
const LADO_MAX = 96;
export const HUECO = 8;
// En apaisado las herramientas van en columnas de 2 (mesa.css): 2 × 72 + hueco.
export const ANCHO_HERRAMIENTAS_APAISADO = 152;

// Lado de cada botón y hueco entre ellos para que quepan `n` por fila en `ancho` sin bajar de 72.
export function medidasFila(ancho, n) {
  const hueco = n > 1 ? Math.max(0, Math.min(HUECO, Math.floor((ancho - n * LADO_MIN) / (n - 1)))) : 0;
  const lado = Math.max(LADO_MIN, Math.min(LADO_MAX, Math.floor((ancho - (n - 1) * hueco) / n)));
  return { lado, hueco };
}

// herramientas: [{ etiqueta, icono, color = 'papel', inactiva, seleccionada, alPulsar }]; `porFila`: cuántas caben por fila (las demás pasan a la siguiente).
export function herramientas({ ancho, porFila, herramientas: lista }) {
  const { lado, hueco } = medidasFila(ancho, porFila);
  const fila = document.createElement('div');
  fila.className = 'herramientas';
  fila.style.gap = `${hueco}px`;
  fila.style.maxWidth = `${porFila * lado + (porFila - 1) * hueco}px`;
  fila.append(...lista.map(({ etiqueta, icono, color = 'papel', inactiva, seleccionada, alPulsar }) =>
    boton({ ancho: lado, alto: LADO_MIN, color, etiqueta, icono, disposicion: 'solo', seleccionado: seleccionada, inactivo: inactiva, alPulsar })));
  return fila;
}
