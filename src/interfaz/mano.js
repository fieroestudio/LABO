// LABO — mano fantasma: una mano de papel con contorno discontinuo coge una ficha y la lleva a su
// sitio siguiendo una línea de puntos, una vez, y desaparece. Es solo una demostración encima de la
// pantalla: no toca la partida y cualquier toque la quita. Solo se anima con transform.

import { cordon, cut, ficha } from '../recortes/recortes.js';

const DURACION = 2400; // ms
// Mano con el dedo índice levantado. La punta (27, 0) es el punto que "agarra".
const MANO = { ancho: 56, alto: 70, punta: 27, poligono: [[19, 0], [37, 0], [37, 30], [55, 36], [55, 70], [1, 70], [1, 44], [19, 38]] };

// desde y hasta: { x, y } en pantalla (centros de la ficha y del hueco). pieza: { html, ancho, alto }.
// Devuelve la función que la quita antes de tiempo.
export function manoFantasma({ desde, hasta, pieza }) {
  const capa = document.createElement('div');
  capa.className = 'mano-capa';
  const mano = ficha({
    recorte: cut({ poligono: MANO.poligono }, MANO.ancho, MANO.alto, { id: 'mano' }),
    color: 'papel', seleccion: true,
  });
  capa.innerHTML = `<svg class="mano-puntos" aria-hidden="true">${cordon(`M${desde.x} ${desde.y}L${hasta.x} ${hasta.y}`, 'calendula')}</svg>`
    + `<div class="mano-pieza"><div class="mano-ficha" style="margin:${-pieza.alto / 2}px 0 0 ${-pieza.ancho / 2}px">${pieza.html}</div>`
    + `<div class="mano-dedo" style="margin:-6px 0 0 ${-MANO.punta}px">${mano}</div></div>`;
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
