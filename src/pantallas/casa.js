// LABO — casa: las cuatro puertas de área y la nevera.
// Falta el monstruo del niño (llega con el editor) y que las puertas lleven a las áreas.

import { boton } from '../interfaz/boton.js';
import { logo } from '../interfaz/logo.js';

const PUERTAS = [
  { etiqueta: 'CREAR', color: 'calendula', icono: 'crear' },
  { etiqueta: 'NÚMEROS\nY LÓGICA', color: 'cobalto', icono: 'numeros' },
  { etiqueta: 'LETRAS', color: 'tomate', icono: 'letras' },
  { etiqueta: 'MÚSICA', color: 'hoja', icono: 'musica' },
];
const ALTO_PUERTA = 192;
const ALTO_NEVERA = 96;
const ANCHO_LOGO = 160;

export function casa(contenedor, { ancho }) {
  const calle = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--calle'));
  const anchoPuerta = Math.floor((ancho - calle) / 2);

  const pantalla = document.createElement('div');
  pantalla.className = 'pantalla casa';

  const puertas = document.createElement('div');
  puertas.className = 'puertas';
  puertas.append(...PUERTAS.map((p) => boton({ ...p, ancho: anchoPuerta, alto: ALTO_PUERTA })));

  const nevera = boton({ etiqueta: 'LA NEVERA', color: 'papel', icono: 'nevera', disposicion: 'fila', ancho, alto: ALTO_NEVERA });

  pantalla.append(logo(ANCHO_LOGO), puertas, nevera);
  contenedor.append(pantalla);
}
