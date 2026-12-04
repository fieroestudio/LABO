// LABO — mano fantasma: una mano de papel con contorno discontinuo coge una ficha y la lleva a su
// sitio siguiendo una línea de puntos, una vez, y desaparece. Es solo una demostración encima de la
// pantalla: no toca la partida y cualquier toque la quita. Solo se anima con transform.

import { cordon, cut, ficha } from '../recortes/recortes.js';

const DURACION = 2400; // ms
const PULSAR_SALIDA = 72; // px por debajo del botón de donde sale la mano cuando solo pulsa
const PULSAR_HUNDE = 8;   // px que baja la mano al pulsar
// Mano con el dedo índice levantado. La punta (27, 0) es el punto que "agarra".
const MANO = { ancho: 56, alto: 70, punta: 27, poligono: [[19, 0], [37, 0], [37, 30], [55, 36], [55, 70], [1, 70], [1, 44], [19, 38]] };

// desde y hasta: { x, y } en pantalla (centros de la ficha y del hueco). pieza: { html, ancho, alto }.
// Sin pieza no hay nada que arrastrar: la mano llega a `hasta` (`desde` es opcional) y pulsa, hundiéndose una vez.
// Devuelve la función que la quita antes de tiempo.
export function manoFantasma({ hasta, desde = { x: hasta.x, y: hasta.y + PULSAR_SALIDA }, pieza }) {
  const capa = document.createElement('div');
  capa.className = 'mano-capa';
  const mano = ficha({
    recorte: cut({ poligono: MANO.poligono }, MANO.ancho, MANO.alto, { id: 'mano' }),
    color: 'papel', seleccion: true,
  });
  capa.innerHTML = `<svg class="mano-puntos" aria-hidden="true">${cordon(`M${desde.x} ${desde.y}L${hasta.x} ${hasta.y}`, 'calendula')}</svg>`
    + `<div class="mano-pieza">${pieza ? `<div class="mano-ficha" style="margin:${-pieza.alto / 2}px 0 0 ${-pieza.ancho / 2}px">${pieza.html}</div>` : ''}`
    + `<div class="mano-dedo" style="margin:-6px 0 0 ${-MANO.punta}px">${mano}</div></div>`;
  document.body.append(capa);

  const en = ({ x, y }) => `translate(${x}px, ${y}px)`;
  const hundida = { x: hasta.x, y: hasta.y + PULSAR_HUNDE };
  const fotogramas = pieza
    ? [[desde, 0], [desde, 0.2], [hasta, 0.8], [hasta, 1]]
    : [[desde, 0], [desde, 0.2], [hasta, 0.6], [hundida, 0.7], [hasta, 0.8], [hasta, 1]];
  const animacion = capa.querySelector('.mano-pieza').animate(fotogramas.map(([punto, offset]) => ({ transform: en(punto), offset })), { duration: DURACION, easing: 'ease-in-out', fill: 'forwards' });

  const quitar = () => {
    animacion.cancel();
    document.removeEventListener('pointerdown', quitar, true);
    capa.remove();
  };
  animacion.onfinish = quitar;
  document.addEventListener('pointerdown', quitar, true);
  return quitar;
}
