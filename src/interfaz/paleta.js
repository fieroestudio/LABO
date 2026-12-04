// LABO — paleta: muestras de color de 72 × 72 (3 por fila, en interfaz.css). La actual lleva el contorno discontinuo de selección.

import { boton, LADO_TACTIL } from './boton.js';

export const NOMBRES_COLOR = {
  carbon: 'CARBÓN', calendula: 'CALÉNDULA', cobalto: 'COBALTO', tomate: 'TOMATE', hoja: 'HOJA',
  chicle: 'CHICLE', ciruela: 'CIRUELA', mandarina: 'MANDARINA', cielo: 'CIELO',
};

// colores: [{ nombre, etiqueta }]
export function paleta({ colores, actual, alElegir }) {
  const el = document.createElement('div');
  el.className = 'paleta';
  el.append(...colores.map(({ nombre, etiqueta }) =>
    boton({ ancho: LADO_TACTIL, alto: LADO_TACTIL, color: nombre, etiqueta, disposicion: 'solo', fondo: 'papel', seleccionado: nombre === actual, alPulsar: () => alElegir(nombre) })));
  return el;
}
