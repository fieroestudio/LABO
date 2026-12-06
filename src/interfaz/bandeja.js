// LABO — bandeja: hoja de papel con piezas que se arrastran al escenario. Las piezas no se gastan:
// arrastrar una crea una nueva y la de la bandeja se queda donde está.

import { arrastrable } from './arrastre.js';
import { medidasFila, HUECO } from './herramientas.js';
import { boton, LADO_TACTIL } from './boton.js';

export const RELLENO_BANDEJA = 8; // el de .bandeja en interfaz.css
// En apaisado la bandeja va en una columna de 2 (mesa.css).
export const ANCHO_BANDEJA_APAISADO = 168;
const ALTO_CASILLA = 80; // la ficha más alta (64 de cara + 8 de canto) con aire

// Medidas para que `n` casillas quepan en una sola fila de `ancho` sin bajar de 72: si falta sitio, primero se
// quita el relleno de los lados y luego el hueco entre casillas (la ficha es más estrecha que su casilla, así que se ve el aire igualmente).
export function medidasBandeja(ancho, n) {
  const relleno = Math.max(0, Math.min(RELLENO_BANDEJA, Math.floor((ancho - n * LADO_TACTIL) / 2)));
  return { relleno, ...medidasFila(ancho - 2 * relleno, n) };
}

// Reparto de `total` piezas en una bandeja de `columnas` columnas y `alto` px de alto (la bandeja gira en columnas, así que
// aquí alto es el de la columna). Primero casillas de 80; si no caben, de 72; si aun así no, páginas: la última casilla de cada
// página es la flecha de siguiente, así que caben `filas × columnas − 1` piezas.
const filasQueCaben = (alto, casilla) => Math.max(1, Math.floor((alto - 2 * RELLENO_BANDEJA + HUECO) / (casilla + HUECO)));
export function repartoBandeja({ total, columnas, alto }) {
  for (const casilla of [ALTO_CASILLA, LADO_TACTIL]) {
    if (filasQueCaben(alto, casilla) * columnas >= total) return { casilla, porPagina: total, paginas: 1 };
  }
  const porPagina = Math.max(1, filasQueCaben(alto, LADO_TACTIL) * columnas - 1);
  return { casilla: LADO_TACTIL, porPagina, paginas: Math.ceil(total / porPagina) };
}
// Las piezas de una página; una página que no existe (de antes de girar el móvil o de otro cajón) vale la primera.
export const paginaDe = (piezas, { porPagina, paginas }, pagina) => {
  const p = pagina >= 0 && pagina < paginas ? pagina : 0;
  return piezas.slice(p * porPagina, (p + 1) * porPagina);
};

// piezas: [{ etiqueta, html (la ficha en reposo), ancho (de casilla), crearFantasma, alSoltar, alToque(casilla) (opcional: se toca sin arrastrar) }]
// medidas: lo que devuelve `medidasBandeja` (sin ella, valen las de interfaz.css).
// casilla: alto de las casillas en px (sin él, 80). alSiguiente: si va, la última casilla es la flecha que pasa de página.
export function bandeja({ piezas, medidas, casilla: altoCasilla, alSiguiente }) {
  const el = document.createElement('div');
  el.className = 'bandeja';
  if (medidas) {
    el.style.paddingInline = `${medidas.relleno}px`;
    el.style.columnGap = `${medidas.hueco}px`;
  }
  if (altoCasilla) el.style.setProperty('--alto-casilla', `${altoCasilla}px`);
  for (const { etiqueta, html, ancho, crearFantasma, alSoltar, alToque } of piezas) {
    const casilla = document.createElement('div');
    casilla.className = 'bandeja-casilla';
    casilla.setAttribute('role', 'img');
    casilla.setAttribute('aria-label', etiqueta);
    casilla.style.width = `${ancho}px`;
    casilla.style.height = `var(--alto-casilla, ${ALTO_CASILLA}px)`; // una pantalla apretada (Robot girado) puede bajarlo a 72
    casilla.innerHTML = html;
    arrastrable(casilla, { crearFantasma: () => crearFantasma(casilla), alSoltar, alToque: alToque && (() => alToque(casilla)) });
    el.append(casilla);
  }
  if (alSiguiente) {
    const celda = document.createElement('div');
    celda.className = 'bandeja-casilla';
    celda.style.width = `${medidas?.lado ?? LADO_TACTIL}px`;
    celda.style.height = `var(--alto-casilla, ${ALTO_CASILLA}px)`;
    celda.append(boton({ ancho: medidas?.lado ?? LADO_TACTIL, alto: LADO_TACTIL, color: 'papel', etiqueta: 'MÁS', icono: 'siguiente', disposicion: 'solo', alPulsar: alSiguiente }));
    el.append(celda);
  }
  return el;
}
