// LABO — miniatura de una escena de la Mesa para la nevera.

import { fichaForma } from '../../interfaz/forma.js';
import { dimensiones } from './logica.js';

const LADO_MINIMO = 8;   // la pieza más pequeña de una miniatura

// La escena a escala dentro de la cara de la tarjeta (ancho × alto), centrada y sin deformarse.
// `suelta`: ocupa su sitio en la página, sobre una hoja de papel, en vez de ir encima de una tarjeta.
export function miniatura({ contenido, lienzo }, ancho, alto, { suelta = false } = {}) {
  const escala = Math.min(ancho / lienzo.ancho, alto / lienzo.alto);
  const w = lienzo.ancho * escala;
  const h = lienzo.alto * escala;
  const el = document.createElement('div');
  el.className = suelta ? 'miniatura suelta hoja' : 'miniatura';
  el.style.cssText = `width:${ancho}px;height:${alto}px`;
  el.innerHTML = contenido.piezas.map((pieza) => {
    const { ancho: pw, alto: ph } = dimensiones(pieza);
    const a = Math.max(LADO_MINIMO, pw * escala);
    const b = Math.max(LADO_MINIMO / 2, ph * escala);
    const x = (ancho - w) / 2 + pieza.x * w - a / 2;
    const y = (alto - h) / 2 + pieza.y * h - b / 2;
    return `<div class="pieza" style="left:${x}px;top:${y}px">${fichaForma({ forma: pieza.forma, ancho: a, alto: b, giro: pieza.giro, color: pieza.color })}</div>`;
  }).join('');
  return el;
}
