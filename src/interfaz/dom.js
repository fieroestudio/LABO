// LABO — ayudas mínimas para construir pantallas.

export const div = (clase) => {
  const el = document.createElement('div');
  el.className = clase;
  return el;
};

// Móvil girado: el mismo criterio que la media query de mesa.css, que reparte la pantalla en columnas.
export const APAISADO = '(orientation: landscape) and (max-height: 560px)';
export const esApaisado = () => matchMedia(APAISADO).matches;

// Móvil bajo (p. ej. 320 × 568 o 360 × 640): el mismo criterio que las media queries de max-height: 700px.
const BAJO = '(max-height: 700px)';
export const esBajo = () => matchMedia(BAJO).matches;

// Final de tanda y pregunta de salir: girado, sus dos botones van a la derecha del texto, en una columna de este ancho.
const ANCHO_BOTONES_APAISADO = 240;
export const anchoBotonesFinal = (ancho) => (esApaisado() ? ANCHO_BOTONES_APAISADO : ancho);

// Alto que queda para el contenido de una pantalla ya añadida a la página: el de la app menos su relleno.
// `hueco` es la separación entre sus piezas (cuenta una por cada par de vecinas).
export function espacioDe(pantalla, alto) {
  const estilo = getComputedStyle(pantalla);
  return { libre: alto - parseFloat(estilo.paddingTop) - parseFloat(estilo.paddingBottom), hueco: parseFloat(estilo.rowGap) || 0 };
}

// Centro de un elemento en pantalla (para la mano fantasma y el arrastre).
export function centro(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

// Rebote de un fallo: reinicia la animación de `clase` (los fotogramas están en tanda.css) aunque ya estuviera puesta.
export function rebotar(el, clase = 'rebota') {
  el.classList.remove(clase);
  void el.offsetWidth; // fuerza el reflujo para que la animación empiece de nuevo
  el.classList.add(clase);
}
