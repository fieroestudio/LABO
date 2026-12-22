// LABO — lo pintado fuera de los cuerpos (`escena.fondo`, ver pintura.js) como SVG. Va debajo de todas las piezas.
// Los puntos son fracciones de la hoja: aquí se pasan a px con el tamaño con que se dibuja. La goma no pinta color papel:
// borra de verdad lo pintado antes (una máscara), así sobre el kraft de la casa no queda ninguna mancha clara.

import { PALETA } from '../recortes/recortes.js';
import { GOMA } from './escena.js';

export const dec = (v) => Math.round(v * 10) / 10;
let contador = 0; // el id de cada máscara es único en la página

// `x`, `y`, `ancho` y `alto`: dónde está la hoja dentro de su contenedor (px). Sin fondo devuelve ''.
export function fondoHtml({ fondo, ancho, alto, x = 0, y = 0 }) {
  fondo = fondo?.filter((t) => (PALETA[t.color] || t.color === GOMA) && t.puntos?.length); // un trazo dañado (copia a mano) se salta
  if (!fondo?.length) return '';
  const trazo = ({ grosor, puntos }, tinta) => {
    const pts = puntos.length > 1 ? puntos : [puntos[0], [puntos[0][0] + 0.0005, puntos[0][1]]]; // un toque suelto: un punto redondo
    return `<path d="M${pts.map(([u, v]) => `${dec(u * ancho)} ${dec(v * alto)}`).join('L')}" fill="none" stroke="${tinta}" stroke-width="${dec(grosor * ancho)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  let capa = '';
  let borra = '';
  const cerrar = () => { // lo borrado hasta aquí se aplica a todo lo pintado antes
    if (!borra) return;
    const id = `fondo-goma-${++contador}`;
    capa = `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${dec(ancho)}" height="${dec(alto)}"><rect width="${dec(ancho)}" height="${dec(alto)}" fill="#fff"/>${borra}</mask><g mask="url(#${id})">${capa}</g>`;
    borra = '';
  };
  for (const t of [...fondo].sort((a, b) => a.t - b.t)) {
    if (t.color === GOMA) borra += trazo(t, '#000');
    else { cerrar(); capa += trazo(t, PALETA[t.color][0]); }
  }
  cerrar();
  return `<div class="fondo-pintura" style="left:${x}px;top:${y}px;width:${ancho}px;height:${alto}px"><svg width="${dec(ancho)}" height="${dec(alto)}" viewBox="0 0 ${dec(ancho)} ${dec(alto)}">${capa}</svg></div>`;
}
