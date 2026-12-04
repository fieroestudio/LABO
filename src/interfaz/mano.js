// LABO — mano fantasma: una mano de papel con contorno discontinuo coge una ficha y la lleva a su
// sitio siguiendo una línea de puntos, una vez, y desaparece. Es solo una demostración encima de la
// pantalla: no toca la partida y cualquier toque la quita. Solo se anima con transform.

import { cordon, ficha } from '../recortes/recortes.js';
import { MANO, recorteMano } from './iconos.js';

const DURACION = 2400; // ms
// La mano es la misma silueta que el icono VER CÓMO SE JUEGA; su punta es el punto que "agarra".

// desde y hasta: { x, y } en pantalla (centros de la ficha y del hueco). pieza: { html, ancho, alto }.
// Devuelve la función que la quita antes de tiempo.
export function manoFantasma({ desde, hasta, pieza }) {
  const capa = document.createElement('div');
  capa.className = 'mano-capa';
  const mano = ficha({
    recorte: recorteMano(),
    color: 'papel', seleccion: true,
  });
  capa.innerHTML = `<svg class="mano-puntos" aria-hidden="true">${cordon(`M${desde.x} ${desde.y}L${hasta.x} ${hasta.y}`, 'calendula')}</svg>`
    + `<div class="mano-pieza"><div class="mano-ficha" style="margin:${-pieza.alto / 2}px 0 0 ${-pieza.ancho / 2}px">${pieza.html}</div>`
    + `<div class="mano-dedo" style="margin:${-6 - MANO.punta.y}px 0 0 ${-MANO.punta.x}px">${mano}</div></div>`;
  document.body.append(capa);

  const en = ({ x, y }) => `translate(${x}px, ${y}px)`;
  const animacion = capa.querySelector('.mano-pieza').animate([
    { transform: en(desde), offset: 0 },
    { transform: en(desde), offset: 0.2 },
    { transform: en(hasta), offset: 0.8 },
    { transform: en(hasta), offset: 1 },
  ], { duration: DURACION, easing: 'ease-in-out', fill: 'forwards' });

  const quitar = () => {
    animacion.cancel();
    document.removeEventListener('pointerdown', quitar, true);
    capa.remove();
  };
  animacion.onfinish = quitar;
  document.addEventListener('pointerdown', quitar, true);
  return quitar;
}
