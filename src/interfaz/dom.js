// LABO — ayudas mínimas para construir pantallas.

export const div = (clase) => {
  const el = document.createElement('div');
  el.className = clase;
  return el;
};

// Móvil girado: el mismo criterio que la media query de mesa.css, que reparte la pantalla en columnas.
export const APAISADO = '(orientation: landscape) and (max-height: 560px)';
