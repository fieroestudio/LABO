// LABO — la pegatina caléndula detrás de unas cifras (la pista y el «por qué» de El intruso y de Mayor o menor).
// Se mide el texto ya puesto en la página (con la letra cargada), así que se llama cuando el SVG está en el documento.

import { cut, pegatina } from '../recortes/recortes.js';

const ALTO_CIFRA = 0.72; // lo que sube una cifra de Bricolage sobre la línea de base, en cuerpos
export const AIRE_MARCA = 2; // lo que sobresale la pegatina caléndula alrededor de lo que marca

// Pega la pegatina caléndula detrás de las cifras que `cifras(valor, n)` pide (índices dentro del número; null o vacío: ninguna) en cada
// <text> de `contenedor` que case con `selector`. `id` da su sitio en el generador de recortes: cada texto lleva su propia forma (`${id}/${n}`).
export function marcarCifras(contenedor, { selector, id, cifras }) {
  contenedor.querySelectorAll(selector).forEach((texto, n) => {
    const indices = cifras(Number(texto.textContent), n);
    if (!indices?.length) return;
    const cajas = indices.map((i) => texto.getExtentOfChar(i));
    if (cajas.some((c) => !c.width)) return; // aún sin medir (pantalla oculta): sin marca antes que mal puesta
    const [tamano, base] = [Number(texto.getAttribute('font-size')), Number(texto.getAttribute('y'))];
    const izquierda = Math.min(...cajas.map((c) => c.x)) - AIRE_MARCA;
    const arriba = base - ALTO_CIFRA * tamano - AIRE_MARCA;
    const ancho = Math.round(Math.max(...cajas.map((c) => c.x + c.width)) - izquierda + AIRE_MARCA);
    const alto = Math.round((ALTO_CIFRA + 0.05) * tamano + 2 * AIRE_MARCA);
    texto.insertAdjacentHTML('beforebegin', pegatina({ recorte: cut('cuadrado', ancho, alto, { id: `${id}/${n}` }), color: 'calendula', x: izquierda, y: arriba }));
  });
}
