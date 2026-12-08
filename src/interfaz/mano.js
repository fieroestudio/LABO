// LABO — mano fantasma: una mano de papel con contorno discontinuo coge una ficha y la lleva a su
// sitio siguiendo una línea de puntos, una vez, y desaparece. Es solo una demostración encima de la
// pantalla: no toca la partida y cualquier toque la quita. Solo se anima con transform.

import { cordon, ficha } from '../recortes/recortes.js';
import { MANO, recorteMano } from './iconos.js';

const DURACION = 2400; // ms
const PULSAR_SALIDA = 72; // px por debajo del botón de donde sale la mano cuando solo pulsa
const PULSAR_HUNDE = 8;   // px que baja la mano al pulsar
// La mano es la misma silueta que el icono VER CÓMO SE JUEGA; su punta es el punto que "agarra".

// desde y hasta: { x, y } en pantalla (centros de la ficha y del hueco). pieza: { html, ancho, alto }.
// `camino` (opcional, sin pieza): una lista de puntos que la mano recorre en lugar de ir de `desde` a `hasta` (un zigzag al pintar).
// Sin pieza no hay nada que arrastrar: la mano llega a `hasta` (`desde` es opcional) y pulsa, hundiéndose una vez.
// Devuelve la función que la quita antes de tiempo.
export function manoFantasma({ pieza, camino, ...extremos }) {
  const hasta = camino?.at(-1) ?? extremos.hasta;
  const desde = camino?.[0] ?? extremos.desde ?? { x: hasta.x, y: hasta.y + PULSAR_SALIDA };
  const ruta = camino ?? [desde, hasta];
  const capa = document.createElement('div');
  capa.className = 'mano-capa';
  const mano = ficha({
    recorte: recorteMano(),
    color: 'papel', seleccion: true,
  });
  capa.innerHTML = `<svg class="mano-puntos" aria-hidden="true">${cordon(`M${ruta.map((p) => `${p.x} ${p.y}`).join('L')}`, 'calendula')}</svg>`
    + `<div class="mano-pieza">${pieza ? `<div class="mano-ficha" style="margin:${-pieza.alto / 2}px 0 0 ${-pieza.ancho / 2}px">${pieza.html}</div>` : ''}`
    + `<div class="mano-dedo" style="margin:${-6 - MANO.punta.y}px 0 0 ${-MANO.punta.x}px">${mano}</div></div>`;
  document.body.append(capa);

  const en = ({ x, y }) => `translate(${x}px, ${y}px)`;
  const hundida = { x: hasta.x, y: hasta.y + PULSAR_HUNDE };
  const tramo = ruta.slice(1).map((punto, i, resto) => [punto, 0.2 + (0.6 * (i + 1)) / resto.length]); // del 20 % al 80 % de la duración
  let fotogramas = [[desde, 0], [desde, 0.2], ...tramo, [hasta, 1]]; // arrastrar, o pintar si hay `camino`
  if (!pieza && !camino) fotogramas = [[desde, 0], [desde, 0.2], [hasta, 0.6], [hundida, 0.7], [hasta, 0.8], [hasta, 1]]; // solo pulsar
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

// Una pantalla enseña una sola mano a la vez: `mostrar` quita la anterior antes de lanzar la nueva; `quitar` la quita sin más.
export function manoUnica() {
  let quitarActual = () => {};
  return {
    mostrar(opciones) { quitarActual(); quitarActual = manoFantasma(opciones); },
    quitar: () => quitarActual(),
  };
}
