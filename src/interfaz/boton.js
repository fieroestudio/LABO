// LABO — botón-recorte: una ficha de cartón con etiqueta e icono que se hunde al pulsar.
// Zona táctil = la caja entera (cara + canto), nunca el contorno.

import { cut, ficha, cantoDe } from '../recortes/recortes.js';
import { tocar } from '../audio/sonidos.js';
import { icono, anchoIcono, TAMANO_ICONO } from './iconos.js';

// Texto sobre cada color de ficha (sistema visual, sección 1).
const TEXTO_SOBRE = {
  kraft: 'carbon', papel: 'carbon', calendula: 'carbon', tomate: 'carbon', chicle: 'carbon', cielo: 'carbon', mandarina: 'carbon',
  carbon: 'papel', cobalto: 'papel', hoja: 'papel', ciruela: 'papel',
};
const TEXTO = { normal: { px: 24, linea: 32 }, grande: { px: 32, linea: 40 } };
export const LADO_TACTIL = 72; // zona táctil mínima, en px (sistema visual, sección 4)
const SEPARACION = 16;
const MARGEN_FILA = 24;

// Etiqueta en mayúsculas; un "\n" parte la línea. Devuelve el SVG del texto y su altura.
function etiquetaSvg(lineas, tinta, tipo, x, yArriba, ancla) {
  const { px, linea } = TEXTO[tipo];
  const fill = { carbon: '#2A2320', papel: '#FFFBF2' }[tinta];
  const tspans = lineas.map((l, i) => `<tspan x="${x}" y="${yArriba + i * linea + Math.round(linea * 0.75)}">${l}</tspan>`).join('');
  return `<text font-size="${px}" fill="${fill}" text-anchor="${ancla}">${tspans}</text>`;
}

// Eventos de puntero: ratón, dedo y lápiz con el mismo código. Lo usa todo lo que se hunde al pulsar, y suena el toque.
export function hundirAlPulsar(el) {
  const hundir = () => {
    el.classList.add('pulsado');
    tocar('toque');
  };
  const subir = () => el.classList.remove('pulsado');
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    hundir();
  });
  el.addEventListener('pointerup', subir);
  el.addEventListener('pointercancel', subir);
  el.addEventListener('pointerleave', subir);
  el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) hundir(); });
  el.addEventListener('keyup', subir);
}

// opciones: { ancho, alto (caja entera), color, etiqueta, icono, disposicion: 'columna' | 'fila' | 'solo', texto: 'normal' | 'grande',
// fondo (color sobre el que se apoya), seleccionado, inactivo, ayuda (aro de caléndula), alPulsar }
// 'solo': únicamente el icono, o una cara lisa sin icono (un color); `etiqueta` queda como nombre accesible.
// `inactivo`: ficha hundida y sin respuesta (estado inactiva).
export function boton({ ancho, alto, color, etiqueta, icono: nombreIcono, disposicion = 'columna', texto = 'normal', fondo = 'kraft', seleccionado = false, inactivo = false, ayuda = false, alPulsar }) {
  const canto = cantoDe(ancho, alto);
  const cara = alto - canto;
  const recorte = cut('cuadrado', ancho, cara, { id: `boton/${etiqueta}` });
  const tinta = TEXTO_SOBRE[color];
  const lineas = etiqueta.split('\n');
  const altoTexto = lineas.length * TEXTO[texto].linea;

  const anchoDelIcono = nombreIcono ? anchoIcono(nombreIcono) : 0;
  let pegatinas;
  if (disposicion === 'solo') {
    pegatinas = nombreIcono ? icono(nombreIcono, { color: tinta, x: (ancho - anchoDelIcono) / 2, y: (cara - TAMANO_ICONO) / 2 }) : '';
  } else if (!nombreIcono) {
    pegatinas = etiquetaSvg(lineas, tinta, texto, ancho / 2, (cara - altoTexto) / 2, 'middle');
  } else if (disposicion === 'fila') {
    const y = (cara - TAMANO_ICONO) / 2;
    pegatinas = icono(nombreIcono, { color: tinta, x: MARGEN_FILA, y })
      + etiquetaSvg(lineas, tinta, texto, MARGEN_FILA + anchoDelIcono + SEPARACION, (cara - altoTexto) / 2, 'start');
  } else {
    const bloque = TAMANO_ICONO + SEPARACION + altoTexto;
    const arriba = (cara - bloque) / 2;
    pegatinas = icono(nombreIcono, { color: tinta, x: (ancho - anchoDelIcono) / 2, y: arriba })
      + etiquetaSvg(lineas, tinta, texto, ancho / 2, arriba + TAMANO_ICONO + SEPARACION, 'middle');
  }

  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'boton';
  el.setAttribute('aria-label', lineas.join(' '));
  if (nombreIcono) pegatinas = `<g class="icono">${pegatinas}</g>`;
  el.innerHTML = ficha({ recorte, color, fondo, pegatinas, seleccion: seleccionado, ayuda, ...(inactivo ? { estado: 'inactiva' } : { tactil: true }) });
  if (inactivo) {
    el.disabled = true;
    return el;
  }

  hundirAlPulsar(el);
  if (alPulsar) el.addEventListener('click', alPulsar);
  return el;
}
