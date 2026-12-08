// LABO — paleta: muestras de color de 72 × 72 (3 por fila, en interfaz.css). La actual lleva el contorno discontinuo de selección.

import { boton, LADO_TACTIL } from './boton.js';

export const NOMBRES_COLOR = {
  carbon: 'CARBÓN', calendula: 'CALÉNDULA', cobalto: 'COBALTO', tomate: 'TOMATE', hoja: 'HOJA',
  chicle: 'CHICLE', ciruela: 'CIRUELA', mandarina: 'MANDARINA', cielo: 'CIELO',
};

// colores: [{ nombre, etiqueta, icono? }]. Una muestra con `icono` (la goma) es una ficha de papel con ese icono, no un color;
// con alguna, la paleta pasa a 4 por fila en pantallas bajas (clase `con-extra`, ver mesa.css).
export function paleta({ colores, actual, alElegir }) {
  const el = document.createElement('div');
  el.className = colores.some((c) => c.icono) ? 'paleta con-extra' : 'paleta';
  el.append(...colores.map(({ nombre, etiqueta, icono }) =>
    boton({ ancho: LADO_TACTIL, alto: LADO_TACTIL, color: icono ? 'papel' : nombre, etiqueta, icono, disposicion: 'solo', fondo: 'papel', seleccionado: nombre === actual, alPulsar: () => alElegir(nombre) })));
  return el;
}
