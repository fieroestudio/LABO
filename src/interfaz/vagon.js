// LABO — las piezas que comparten los juegos de tren (Tren de decenas y Sube y baja), dibujadas con el generador de recortes: el pasajero,
// el vagón abierto (10 asientos en 2 filas de 5), el vagón con sus ruedas y su vía, la locomotora y las tarjetas de número.
// Todo se dibuja a su tamaño natural; cada pantalla escala el tren entero para que quepa.

import { cut, ficha, PALETA, pegatina } from '../recortes/recortes.js';
import { div } from './dom.js';
import { iconoSvg } from './iconos.js';
import { ASIENTOS, POR_FILA } from './medidas-vagon.js';

export { ASIENTOS, POR_FILA };

const TINTA = PALETA.carbon[0];

export const LADO_PASAJERO = 56; // el pasajero del andén y de la mano; sentado mide ASIENTO
const ASIENTO = 40;
const HUECO_ASIENTO = 6;
const RELLENO_VAGON = 10;
export const ANCHO_VAGON = 2 * RELLENO_VAGON + POR_FILA * ASIENTO + (POR_FILA - 1) * HUECO_ASIENTO;
const ALTO_VAGON = 2 * RELLENO_VAGON + 2 * ASIENTO + HUECO_ASIENTO;
const LOCOMOTORA = 48;
export const HUECO_VAGONES = 5;
export const PANTALLA_ANCHA_Y_ALTA = '(min-width: 768px) and (min-height: 561px)'; // tablet o PC: los dos juegos de tren juntan tren y andén en vez de estirar el tren
export const CAJA_LOCO = LOCOMOTORA + HUECO_VAGONES; // la locomotora y su vía hasta el primer vagón
export const VIA = 6;      // grosor de la vía
export const ALTO_TARJETA = 72; // cara de la tarjeta; con su canto de 8 es la casilla de la bandeja (80)


const texto = (valor, x, y, tamano) => `<text x="${x}" y="${y}" font-size="${tamano}" fill="${TINTA}" text-anchor="middle">${valor}</text>`;
// Una pegatina de color con su número en carbón encima, en (x, y).
export function pegatinaNumero({ id, valor, ancho, alto, x, y, tamano, color }) {
  return pegatina({ recorte: cut('cuadrado', ancho, alto, { id }), color, x, y })
    + texto(valor, x + ancho / 2, y + alto / 2 + tamano * 0.35, tamano);
}

// ---------- pasajeros y vagón abierto ----------

// El pasajero: un círculo chicle con dos ojos carbón (pegatinas: se hunden con la cara). `estado`: reposo (en el andén), arrastrada o encajada (sentado, sobre el vagón cobalto).
const pasajeros = new Map(); // el dibujo depende solo de (lado, estado, fondo): se hace una vez
export function pasajero({ lado, estado = 'reposo', fondo = 'kraft' }) {
  const clave = `${lado}|${estado}|${fondo}`;
  if (!pasajeros.has(clave)) pasajeros.set(clave, dibujarPasajero({ lado, estado, fondo }));
  return pasajeros.get(clave);
}

function dibujarPasajero({ lado, estado, fondo }) {
  const d = Math.max(2, 0.16 * lado);
  const ojo = cut('circulo', d, d, { id: 'tren/ojo' });
  const ojos = [0.21, 0.59].map((x) => pegatina({ recorte: ojo, color: 'carbon', x: x * lado - d / 2, y: 0.42 * lado - d / 2 })).join(''); // un poco hacia la locomotora (a la izquierda)
  return ficha({ recorte: cut('circulo', lado, lado, { id: 'tren/pasajero' }), color: 'chicle', estado, fondo, pegatinas: ojos });
}

const asientoHueco = () => ficha({ recorte: cut('cuadrado', ASIENTO, ASIENTO, { id: 'tren/asiento' }), color: 'cobalto', estado: 'hueco', fondo: 'cobalto' });

// El vagón abierto con `ocupados` pasajeros sentados (de 0 a 10), los asientos de arriba primero. `estado`: el de su cuerpo (para la pieza del andén).
const cuerpos = new Map(); // el dibujo depende solo de (ocupados, estado): se hace una vez y se copia
export function vagonAbierto(ocupados, estado = 'reposo') {
  const clave = `${ocupados}|${estado}`;
  if (!cuerpos.has(clave)) cuerpos.set(clave, dibujarVagon(ocupados, estado));
  return cuerpos.get(clave).cloneNode(true);
}

function dibujarVagon(ocupados, estado) {
  const recorte = cut('cuadrado', ANCHO_VAGON, ALTO_VAGON, { id: 'tren/vagon' });
  const el = div('tren-vagon');
  el.style.cssText = `width:${ANCHO_VAGON}px;height:${ALTO_VAGON + recorte.canto}px`;
  el.innerHTML = ficha({ recorte, color: 'cobalto', estado });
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

// ---------- el vagón en el tren: el mismo dibujo, lleno o abierto, con ruedas y vía ----------

// El vagón (con `ocupados` sentados) a `ancho` px, con sus dos ruedas y su vía debajo; `etiqueta` { valor, color, ancho, alto } es una
// pegatina con número encima del techo (o, con `sobre`, pegada en medio del vagón, sin ocupar sitio); con `oculta` reserva su sitio sin dibujarla. Es una caja de tamaño fijo: dentro, el vagón natural encogido con `transform`.
export function vagonEnVia({ ocupados, ancho, clase, etiqueta, via }) {
  const escala = ancho / ANCHO_VAGON;
  const cuerpo = vagonAbierto(ocupados);
  const alto = parseFloat(cuerpo.style.height) * escala;
  const radio = Math.max(4, ancho * 0.07);
  const [altoEtiqueta, altoRuedas] = [etiqueta && !etiqueta.sobre ? etiqueta.alto + 6 : 0, radio * 1.6];
  const caja = div(`tren-caja ${clase}`);
  caja.style.cssText = `width:${ancho}px;height:${altoEtiqueta + alto + altoRuedas + VIA}px`;
  cuerpo.style.cssText += `;position:absolute;left:0;top:${altoEtiqueta}px;transform:scale(${escala});transform-origin:0 0`;
  const rueda = cut('circulo', 2 * radio, 2 * radio, { id: 'tren/rueda' });
  const ruedas = [0.2, 0.8].map((f) => pegatina({ recorte: rueda, color: 'carbon', x: ancho * f - radio, y: altoEtiqueta + alto - radio * 0.4 })).join('');
  const rail = `<rect x="${-via}" y="${altoEtiqueta + alto + altoRuedas}" width="${ancho + 2 * via}" height="${VIA}" fill="${PALETA.carbon[1]}"/>`;
  const pegatinaEncima = etiqueta && !etiqueta.oculta ? pegatinaNumero({ id: 'tren/pegatina/10', ...etiqueta, x: (ancho - etiqueta.ancho) / 2, y: etiqueta.sobre ? (alto - etiqueta.alto) / 2 : 0, tamano: etiqueta.alto * 0.85 }) : '';
  const dibujo = `<svg class="tren-ruedas" width="${ancho}" height="${altoEtiqueta + alto + altoRuedas + VIA}" overflow="visible">${rail}${ruedas}${pegatinaEncima}</svg>`;
  caja.append(cuerpo);
  caja.insertAdjacentHTML('beforeend', dibujo);
  return caja;
}

// La pegatina del techo de un vagón lleno: siempre "10"; papel, o caléndula en "hacer" (el niño cuenta cuántas decenas lleva).
export const pegatinaDe = (resaltada, tamano) => ({ valor: 10, color: resaltada ? 'calendula' : 'papel', ...tamano });


export const locomotora = () => {
  const el = div('tren-loco');
  el.style.cssText = `width:${CAJA_LOCO}px;--cara:${PALETA.kraft[0]}`;
  el.innerHTML = iconoSvg('tren', { color: 'cobalto', lado: LOCOMOTORA });
  return el;
};


// ---------- tarjetas de número ----------

// Tamaño de letra para que `valor` quepa en la tarjeta (las cifras de Bricolage miden ~0,62 de su cuerpo).
export const letra = (valor, ancho, alto) => Math.floor(Math.min(alto * 0.6, (ancho - 12) / (0.62 * String(valor).length)));

// Una tarjeta de papel con su número en carbón. `estado`: reposo, arrastrada o encajada (en el hueco del número).
export function tarjeta({ valor, ancho, alto = ALTO_TARJETA, estado = 'reposo' }) {
  const tamano = letra(valor, ancho, alto);
  const pegatinas = texto(valor, ancho / 2, alto / 2 + tamano * 0.35, tamano);
  return ficha({ recorte: cut('cuadrado', ancho, alto, { id: 'tren/tarjeta' }), color: 'papel', estado, pegatinas });
}

// El hueco donde va la tarjeta.
export const huecoNumero = (ancho, alto) => ficha({ recorte: cut('cuadrado', ancho, alto, { id: 'tren/hueco' }), color: 'papel', estado: 'hueco' });
