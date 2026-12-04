// LABO — consigna escrita de un juego: una línea fija bajo la cabecera (bajo la tira de la tanda) que dice qué hay que hacer.
// Siempre a la vista: no es un aviso ni una tarjeta que cerrar. El texto vive en la lógica de cada juego (en mayúsculas).

export function consigna(texto) {
  const el = document.createElement('p');
  el.className = 'consigna';
  el.textContent = texto;
  return el;
}
