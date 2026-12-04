// LABO — un pad (Eco de ritmos): ficha grande y cuadrada. Apagado se ve velado (el color mezclado con kraft);
// al sonar, la pantalla le pone la clase `encendido` y pasa a color pleno, hundido y con un círculo de papel en el centro.
// Los dos estados van ya dibujados en el SVG; el cambio es de clase, sin filtros ni trazados animados.

import { cantoDe, cut, ficha, pegatina } from '../recortes/recortes.js';

const LUZ = 0.5; // el círculo de papel, como fracción del lado

export function pad({ lado, color, nombre, ayuda }) {
  const canto = cantoDe(lado, lado);
  const cara = lado - canto;
  const recorte = cut('cuadrado', lado, cara, { id: `pad/${nombre}` });
  const d = Math.round(cara * LUZ);
  const luz = pegatina({ recorte: cut('circulo', d, d, { id: `pad/${nombre}/luz` }), color: 'papel', x: (lado - d) / 2, y: (cara - d) / 2 });
  const pegatinas = `<g class="velo">${pegatina({ recorte, color: 'kraft' })}</g><g class="luz">${luz}</g>`;

  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'boton pad';
  el.setAttribute('aria-label', nombre);
  el.innerHTML = ficha({ recorte, color, pegatinas, ayuda, tactil: true });
  return el;
}
