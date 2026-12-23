// LABO — los dibujos planos del Taller (71, uno por palabra) y los 25 más de PRIMERA LETRA (15 y 10), fuera del generador de recortes: excepción aprobada por Adrian
// el 07/12/2026 (ver decisiones). Cada dibujo es una función que devuelve el SVG interior de una caja de 200 × 150.

import { DIBUJOS as ESTILO } from './estilo.js';
import { LOTE1 } from './lote1.js';
import { LOTE2 } from './lote2.js';
import { LOTE3 } from './lote3.js';
import { LOTE4 } from './lote4.js';
import { LOTE5 } from './lote5.js';
import { LOTE6 } from './lote6.js';
import { LOTE7 } from './lote7.js';
import { LOTE8 } from './lote8.js';

export const CAJA_DIBUJO = { ancho: 200, alto: 150 };

// GATO es el gris de la hoja de dibujos (lote 5); en el estilo solo se usan DADO, VACA y JIRAFA, y HUEVO va en el lote 4.
const DIBUJOS = { ...LOTE1, ...LOTE2, ...LOTE3, ...LOTE4, ...LOTE5, ...LOTE6, ...LOTE7, ...LOTE8, DADO: ESTILO.DADO, VACA: ESTILO.VACA, JIRAFA: ESTILO.JIRAFA };

export const palabrasConDibujo = () => Object.keys(DIBUJOS);

// Los `id` de los clipPath se llevan el nombre de la palabra por delante: dos dibujos en la misma página no se pisan.
export const aislarIds = (svg, palabra) => {
  const prefijo = palabra.toLowerCase();
  return svg.replace(/\bid="([^"]+)"/g, (_, id) => `id="${prefijo}-${id}"`).replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefijo}-${id})`);
};

// El `<svg>` de una palabra, listo para meter en la tarjeta (la pantalla se redibuja a cada letra: se construye una vez por palabra).
const hechos = new Map();
export const dibujoSvg = (palabra) => {
  if (!Object.hasOwn(DIBUJOS, palabra)) throw new Error(`Sin dibujo: ${palabra}`);
  if (!hechos.has(palabra)) hechos.set(palabra, svgDe(palabra));
  return hechos.get(palabra);
};

const svgDe = (palabra) =>
  `<svg viewBox="0 0 ${CAJA_DIBUJO.ancho} ${CAJA_DIBUJO.alto}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">${aislarIds(DIBUJOS[palabra](), palabra)}</svg>`;
