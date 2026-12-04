// LABO — pregunta de dos salidas, sin rojo ni prisa: la opción por defecto (seguir) es la grande
// y la otra, pequeña; VOLVER arriba equivale a seguir. Es una pantalla entera, así que vive en el estado de la visita y girar no la cierra.

import { boton } from './boton.js';
import { cabecera } from './cabecera.js';
import { anchoBotonesFinal } from './dom.js';

// seguir / salir: { etiqueta, color, alPulsar }
export function pregunta({ ancho, texto, seguir, salir }) {
  const anchoBotones = anchoBotonesFinal(ancho);
  const el = document.createElement('div');
  el.className = 'pantalla pregunta';
  el.append(
    cabecera({ titulo: texto, alVolver: seguir.alPulsar }), // VOLVER también sigue creando
    boton({ ancho: anchoBotones, alto: 128, texto: 'grande', ...seguir }),
    boton({ ancho: Math.floor(anchoBotones * 0.6), alto: 72, color: 'papel', ...salir }),
  );
  return el;
}
