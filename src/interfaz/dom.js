// LABO — ayudas mínimas para construir pantallas.

export const div = (clase) => {
  const el = document.createElement('div');
  el.className = clase;
  return el;
};

// Móvil girado: el mismo criterio que la media query de mesa.css, que reparte la pantalla en columnas.
export const APAISADO = '(orientation: landscape) and (max-height: 560px)';
export const esApaisado = () => matchMedia(APAISADO).matches;

// Final de tanda y pregunta de salir: girado, sus dos botones van a la derecha del texto, en una columna de este ancho.
const ANCHO_BOTONES_APAISADO = 240;
export const anchoBotonesFinal = (ancho) => (esApaisado() ? ANCHO_BOTONES_APAISADO : ancho);

// Alto que queda para el contenido de una pantalla ya añadida a la página: el de la app menos su relleno.
// `hueco` es la separación entre sus piezas (cuenta una por cada par de vecinas).
export function espacioDe(pantalla, alto) {
  const estilo = getComputedStyle(pantalla);
  return { libre: alto - parseFloat(estilo.paddingTop) - parseFloat(estilo.paddingBottom), hueco: parseFloat(estilo.rowGap) || 0 };
}
