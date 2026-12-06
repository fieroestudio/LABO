// LABO — cabecera de pantalla: VOLVER arriba a la izquierda (72 × 72), el título y, si hay, una acción a la derecha.

import { boton, LADO_TACTIL } from './boton.js';

export const ANCHO_ACCION = 88;

// accion: las opciones de un botón (etiqueta, color, inactivo, alPulsar), o varias en una lista: van a la derecha, en ese orden
export function cabecera({ titulo, alVolver, accion }) {
  const el = document.createElement('header');
  el.className = 'cabecera';
  const texto = document.createElement('h1');
  texto.className = 'cabecera-titulo';
  texto.innerHTML = titulo.split('\n').join('<br>');
  el.append(boton({ ancho: LADO_TACTIL, alto: LADO_TACTIL, color: 'papel', etiqueta: 'VOLVER', icono: 'volver', disposicion: 'solo', alPulsar: alVolver }), texto);
  if (accion) {
    el.classList.add('con-accion');
    for (const opciones of [accion].flat()) el.append(boton({ ancho: ANCHO_ACCION, alto: LADO_TACTIL, ...opciones }));
  }
  return el;
}
