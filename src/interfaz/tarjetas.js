// LABO — medidas de las tarjetas de la nevera y de la papelera: dos columnas separadas por una calle.

export const CANTO = 8;
const PROPORCION = 0.75; // alto de la cara respecto al ancho de la tarjeta

// `ancho` es el útil de la pantalla; `alto` es el de la cara (sin canto).
export function medidasTarjeta(ancho) {
  const calle = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--calle'));
  const anchoTarjeta = Math.floor((ancho - calle) / 2);
  return { anchoTarjeta, alto: Math.round(anchoTarjeta * PROPORCION) };
}
