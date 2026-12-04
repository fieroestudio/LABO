// LABO — ficha de una forma base (cuadrado, círculo, triángulo, semicírculo) a cualquier medida y giro.
// Con la misma semilla por forma, la ficha es la misma en la bandeja, en el arrastre y en el escenario.

import { cut, ficha } from '../recortes/recortes.js';

export function fichaForma({ forma, ancho, alto, giro = 0, color, estado = 'reposo', fondo = 'papel', seleccion = false }) {
  return ficha({ recorte: cut(forma, ancho, alto, { id: `mesa/${forma}`, giro }), color, estado, fondo, seleccion });
}
