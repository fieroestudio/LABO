// LABO — consigna escrita de un juego: un cartel carbón con la letra en papel, bajo la cabecera (bajo la tira de la tanda), que dice qué hay que hacer.
// Siempre a la vista: no es un aviso ni una tarjeta que cerrar, y no se pulsa. El texto vive en la lógica de cada juego (en mayúsculas).
// Plano y sin canto, para que no parezca un botón; el recorte se genera a la medida real del texto (redondeada a la retícula de 8).

import { cut, pegatina } from '../recortes/recortes.js';

const RETICULA = 8;

// Medida del cartel: la del texto con su relleno, bajada a la retícula (así nunca sobresale de su caja).
export const medidaCartel = (ancho, alto) => ({
  ancho: Math.floor(ancho / RETICULA) * RETICULA,
  alto: Math.floor(alto / RETICULA) * RETICULA,
});

function dibujar(el, fondo) {
  const { ancho, alto } = medidaCartel(el.offsetWidth, el.offsetHeight);
  if (!ancho || fondo.dataset.medida === `${ancho}x${alto}`) return;
  fondo.dataset.medida = `${ancho}x${alto}`;
  fondo.setAttribute('width', ancho);
  fondo.setAttribute('height', alto);
  fondo.setAttribute('viewBox', `0 0 ${ancho} ${alto}`);
  fondo.innerHTML = pegatina({ recorte: cut('cuadrado', ancho, alto, { id: 'consigna' }), color: 'carbon' });
}

export function consigna(texto) {
  const el = document.createElement('p');
  el.className = 'consigna';
  const fondo = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  fondo.setAttribute('class', 'consigna-fondo');
  fondo.setAttribute('aria-hidden', 'true');
  const letra = document.createElement('span');
  letra.textContent = texto;
  el.append(fondo, letra);
  // Al girar el móvil el texto cambia de líneas: el cartel se vuelve a cortar a la medida nueva.
  new ResizeObserver(() => dibujar(el, fondo)).observe(el);
  return el;
}
