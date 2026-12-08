// LABO — lo que comparten todos los juegos con retos: la tira de la tanda (arriba) y el final de tanda.
// El final propone algo sin pantalla y tiene dos botones: "a casa" (grande) y "otra tanda" (pequeño).
// Nada arranca solo: el siguiente reto o la siguiente tanda los pide el niño.

import { cut, ficha } from '../recortes/recortes.js';
import { boton } from './boton.js';
import { cabecera } from './cabecera.js';
import { anchoBotonesFinal } from './dom.js';

export const MARCA = 24; // lado de cada marca de la tira

// Una marca por reto, hundida y vacía hasta que se hace; entonces se llena con el color del área
// (`color` puede ser una función de la posición de la marca, para que cada una tenga el suyo).
export function tira({ total, hechas, color }) {
  const el = document.createElement('div');
  el.className = 'tira';
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', `${hechas} DE ${total}`);
  el.innerHTML = Array.from({ length: total }, (_, i) => ficha({
    recorte: cut('cuadrado', MARCA, MARCA, { id: `tira/${i}` }),
    color: typeof color === 'function' ? color(i) : color, fondo: 'kraft', estado: i < hechas ? 'encajada' : 'hueco',
  })).join('');
  return el;
}

// color: el del área. propuesta: texto en mayúsculas; un "\n" parte la línea.
export function finDeTanda({ ancho, color, propuesta, alCasa, alOtra }) {
  const anchoBotones = anchoBotonesFinal(ancho);
  const el = document.createElement('div');
  el.className = 'pantalla fin-tanda';
  const tarjeta = document.createElement('div');
  tarjeta.className = 'fin-tanda-tarjeta';
  const lema = document.createElement('p');
  lema.className = 'fin-tanda-lema';
  lema.textContent = 'AHORA, SIN PANTALLA:';
  const texto = document.createElement('p');
  texto.className = 'fin-tanda-propuesta';
  texto.innerHTML = propuesta.split('\n').join('<br>');
  tarjeta.append(lema, texto);
  el.append(
    cabecera({ titulo: 'TANDA\nTERMINADA', alVolver: alCasa }),
    tarjeta,
    boton({ ancho: anchoBotones, alto: 128, texto: 'grande', color, etiqueta: 'A CASA', alPulsar: alCasa }),
    boton({ ancho: Math.floor(anchoBotones * 0.6), alto: 72, color: 'papel', etiqueta: 'OTRA TANDA', alPulsar: alOtra }),
  );
  return el;
}
