// LABO — cabecera de pantalla: VOLVER arriba a la izquierda (72 × 72) y el título.

import { boton, LADO_TACTIL } from './boton.js';

export function cabecera({ titulo, alVolver }) {
  const el = document.createElement('header');
  el.className = 'cabecera';
  const texto = document.createElement('h1');
  texto.className = 'cabecera-titulo';
  texto.innerHTML = titulo.split('\n').join('<br>');
  el.append(boton({ ancho: LADO_TACTIL, alto: LADO_TACTIL, color: 'papel', etiqueta: 'VOLVER', icono: 'volver', disposicion: 'solo', alPulsar: alVolver }), texto);
  return el;
}
