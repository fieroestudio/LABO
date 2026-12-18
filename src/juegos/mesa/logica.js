// LABO — Mesa de recortes: las operaciones de la escena (interfaz/escena.js) y lo propio de la Mesa.
// Cada pieza es { id, forma, color, giro, tam, x, y }. Lógica pura (sin DOM ni guardado).

import { COLORES, LADOS, anadirPieza } from '../../interfaz/escena.js';

export {
  COLORES, COLOR_INICIAL, GIRO_PASO, LADOS, escenaVacia, alFrente, alFondo, puedeIrAlFondo, mover,
  puedeCambiarTam, girar, cambiarTam, pintar, quitar, escalaPapel,
} from '../../interfaz/escena.js';

export const CONSIGNA = 'HAZ UN DIBUJO CON RECORTES';
export const FORMAS = ['cuadrado', 'circulo', 'triangulo', 'semicirculo'];
export const TAM_INICIAL = 2;

// Medidas en px de la pieza (sin girar); el semicírculo es el doble de ancho que de alto.
export function dimensiones({ forma, tam }) {
  const lado = LADOS[tam];
  return { ancho: lado, alto: forma === 'semicirculo' ? lado / 2 : lado };
}

// La pieza nueva queda encima de todas. Devuelve { escena, id }.
export function anadir(escena, { forma, color, x, y }) {
  if (!FORMAS.includes(forma)) throw new Error(`Forma desconocida: ${forma}`);
  if (!COLORES.includes(color)) throw new Error(`Color desconocido: ${color}`);
  return anadirPieza(escena, { forma, color, tam: TAM_INICIAL, x, y });
}
