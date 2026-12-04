// LABO — las piezas del Tren de decenas, dibujadas con el generador de recortes: el pasajero, el vagón abierto (10 asientos
// en 2 filas de 5), el vagón lleno (se cuenta de 10 en 10 por su pegatina), el tren completo (10 vagones = 100) y las tarjetas
// de número. Todo se dibuja a su tamaño natural; la pantalla escala el tren entero para que quepa.

import { cut, ficha, PALETA, pegatina } from '../../recortes/recortes.js';
import { div } from '../../interfaz/dom.js';
import { ASIENTOS, VAGONES } from './logica.js';

const POR_FILA = ASIENTOS / 2; // asientos (y vagones del tren completo) por fila
const TINTA = PALETA.carbon[0];

export const LADO_PASAJERO = 56; // el pasajero del andén y de la mano; sentado mide ASIENTO
const ASIENTO = 40;
const HUECO_ASIENTO = 6;
const RELLENO_VAGON = 10;
const ANCHO_VAGON = 2 * RELLENO_VAGON + POR_FILA * ASIENTO + (POR_FILA - 1) * HUECO_ASIENTO;
const ALTO_VAGON = 2 * RELLENO_VAGON + 2 * ASIENTO + HUECO_ASIENTO;
export const LLENO = { ancho: 52, alto: 48 }; // el vagón lleno (cara); también es la pieza del andén que lo pone
const PUNTO = 6;
const TREN = { ancho: 138, alto: 71 };
export const ALTO_TARJETA = 72; // cara de la tarjeta; con su canto de 8 es la casilla de la bandeja (80)

const texto = (valor, x, y, tamano) => `<text x="${x}" y="${y}" font-size="${tamano}" fill="${TINTA}" text-anchor="middle">${valor}</text>`;
// Una pegatina de color con su número en carbón encima, en (x, y).
function pegatinaNumero({ id, valor, ancho, alto, x, y, tamano, color }) {
  return pegatina({ recorte: cut('cuadrado', ancho, alto, { id }), color, x, y })
    + texto(valor, x + ancho / 2, y + alto / 2 + tamano * 0.35, tamano);
}

// ---------- pasajeros y vagón abierto ----------

// El pasajero: un círculo chicle. `estado`: reposo (en el andén), arrastrada o encajada (sentado, sobre el vagón cobalto).
export function pasajero({ lado, estado = 'reposo', fondo = 'kraft', ayuda = false }) {
  return ficha({ recorte: cut('circulo', lado, lado, { id: 'tren/pasajero' }), color: 'chicle', estado, fondo, ayuda });
}

const asientoHueco = () => ficha({ recorte: cut('cuadrado', ASIENTO, ASIENTO, { id: 'tren/asiento' }), color: 'cobalto', estado: 'hueco', fondo: 'cobalto' });

// El vagón abierto con `ocupados` pasajeros sentados (de 0 a 10), los asientos de arriba primero.
function vagonAbierto(ocupados) {
  const recorte = cut('cuadrado', ANCHO_VAGON, ALTO_VAGON, { id: 'tren/vagon' });
  const el = div('tren-vagon');
  el.style.cssText = `width:${ANCHO_VAGON}px;height:${ALTO_VAGON + recorte.canto}px`;
  el.innerHTML = ficha({ recorte, color: 'cobalto' });
  const [sentado, vacio] = [pasajero({ lado: ASIENTO, estado: 'encajada', fondo: 'cobalto' }), asientoHueco()]; // iguales los 10: se dibujan una vez
  for (let i = 0; i < ASIENTOS; i++) {
    const asiento = div('tren-asiento');
    const [fila, columna] = [Math.floor(i / POR_FILA), i % POR_FILA];
    asiento.style.cssText = `left:${RELLENO_VAGON + columna * (ASIENTO + HUECO_ASIENTO)}px;top:${RELLENO_VAGON + fila * (ASIENTO + HUECO_ASIENTO)}px`;
    asiento.innerHTML = i < ocupados ? sentado : vacio;
    el.append(asiento);
  }
  return el;
}

// ---------- vagón lleno y tren completo ----------

// El mismo vagón en pequeño: 2 × 5 puntos chicle y la pegatina "10". `estado`: reposo (en el tren o el andén) o arrastrada.
export function vagonLleno({ estado = 'reposo', ayuda = false } = {}) {
  const separacion = 3;
  const x0 = (LLENO.ancho - (POR_FILA * PUNTO + (POR_FILA - 1) * separacion)) / 2;
  const puntos = Array.from({ length: ASIENTOS }, (_, i) => pegatina({
    recorte: cut('circulo', PUNTO, PUNTO, { id: `tren/punto/${i}`, detalle: 2 }), color: 'chicle',
    x: x0 + (i % POR_FILA) * (PUNTO + separacion), y: 4 + Math.floor(i / POR_FILA) * (PUNTO + separacion),
  })).join('');
  const pegatinas = puntos + pegatinaNumero({ id: 'tren/pegatina/10', valor: 10, ancho: 40, alto: 21, x: 6, y: 23, tamano: 17, color: 'papel' });
  const el = div('tren-lleno');
  el.innerHTML = ficha({ recorte: cut('cuadrado', LLENO.ancho, LLENO.alto, { id: 'tren/lleno' }), color: 'cobalto', estado, ayuda, pegatinas });
  return el;
}

// Diez vagones en una caja de 2 × 5, con la pegatina "100": la misma estructura a otra escala.
function trenCompleto() {
  const [ancho, alto, separacion, margen] = [22, 26, 3, 8];
  const minis = Array.from({ length: VAGONES }, (_, i) => pegatina({
    recorte: cut('cuadrado', ancho, alto, { id: `tren/mini/${i}` }), color: 'papel',
    x: margen + (i % POR_FILA) * (ancho + separacion), y: margen + Math.floor(i / POR_FILA) * (alto + separacion),
  })).join('');
  const pegatinas = minis + pegatinaNumero({ id: 'tren/pegatina/100', valor: 100, ancho: 72, alto: 28, x: (TREN.ancho - 72) / 2, y: (TREN.alto - 28) / 2, tamano: 22, color: 'chicle' });
  const el = div('tren-completo');
  el.innerHTML = ficha({ recorte: cut('cuadrado', TREN.ancho, TREN.alto, { id: 'tren/completo' }), color: 'cobalto', pegatinas });
  return el;
}

// El tren entero a su tamaño natural: arriba los trenes completos y los vagones llenos (de 5 en 5), debajo el vagón abierto.
// `sueltos` puede ser 10: el vagón recién llenado, justo antes de encogerse. Devuelve { elemento, abierto, llenos }.
export const ANCHO_TREN = POR_FILA * LLENO.ancho + (POR_FILA - 1) * 3;
export function trenDe({ trenes, vagonesLlenos, sueltos }) {
  const elemento = div('tren');
  elemento.style.width = `${ANCHO_TREN}px`;
  const llenos = div('tren-llenos');
  const [completo, lleno] = [trenes && trenCompleto(), vagonesLlenos && vagonLleno()]; // se dibuja uno y se copia
  for (let i = 0; i < trenes; i++) llenos.append(completo.cloneNode(true));
  for (let i = 0; i < vagonesLlenos; i++) llenos.append(lleno.cloneNode(true));
  const abierto = vagonAbierto(sueltos);
  elemento.append(llenos, abierto);
  return { elemento, abierto, llenos };
}

// ---------- tarjetas de número ----------

// Tamaño de letra para que `valor` quepa en la tarjeta (las cifras de Bricolage miden ~0,62 de su cuerpo).
const letra = (valor, ancho, alto) => Math.floor(Math.min(alto * 0.6, (ancho - 12) / (0.62 * String(valor).length)));

// Una tarjeta de papel con su número en carbón. `estado`: reposo, arrastrada o encajada (en el hueco del número).
export function tarjeta({ valor, ancho, alto = ALTO_TARJETA, estado = 'reposo', ayuda = false }) {
  const tamano = letra(valor, ancho, alto);
  const pegatinas = texto(valor, ancho / 2, alto / 2 + tamano * 0.35, tamano);
  return ficha({ recorte: cut('cuadrado', ancho, alto, { id: 'tren/tarjeta' }), color: 'papel', estado, ayuda, pegatinas });
}

// El hueco donde va la tarjeta.
export const huecoNumero = (ancho, alto) => ficha({ recorte: cut('cuadrado', ancho, alto, { id: 'tren/hueco' }), color: 'papel', estado: 'hueco' });
