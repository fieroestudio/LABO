// LABO — las piezas propias del Tren de decenas: el vagón lleno (se cuenta de 10 en 10 por su pegatina), el 100 (diez vagones llenos)
// y el tren entero. El pasajero, el vagón abierto, la locomotora y las tarjetas son de todos los juegos de tren: interfaz/vagon.js.

import { cut, PALETA, pegatina } from '../../recortes/recortes.js';
import { div } from '../../interfaz/dom.js';
import {
  ANCHO_VAGON, ASIENTOS, CAJA_LOCO, HUECO_VAGONES, locomotora, pegatinaDe, pegatinaNumero, POR_FILA, VIA, vagonAbierto, vagonEnVia,
} from '../../interfaz/vagon.js';

const ANCHO_LLENO = 84;    // el vagón lleno del tren: el mismo dibujo del abierto, más pequeño
const ANCHO_ABIERTO = 210; // el vagón abierto del tren
export const LLENO = { ancho: 52, alto: 48 }; // la pieza del andén que pone un vagón lleno
const ANCHO_COMPLETO = 2 * ANCHO_LLENO + HUECO_VAGONES; // el 100 ocupa dos sitios de la fila

// Un vagón lleno del tren, con su pegatina encima.
const vagonLleno = (resaltada) => vagonEnVia({
  ocupados: ASIENTOS, ancho: ANCHO_LLENO, clase: 'tren-lleno', via: HUECO_VAGONES / 2, etiqueta: pegatinaDe(resaltada, { ancho: 35, alto: 20 }),
});

// La pieza del andén que pone un vagón lleno: el mismo vagón en pequeño, sin ruedas ni pegatina. `estado`: reposo o arrastrada.
export function piezaVagon({ estado = 'reposo' } = {}) {
  const caja = div('tren-pieza-vagon');
  const cuerpo = vagonAbierto(ASIENTOS, estado);
  const escala = LLENO.ancho / ANCHO_VAGON;
  cuerpo.style.cssText += `;transform:scale(${escala});transform-origin:0 0`;
  caja.style.cssText = `position:relative;width:${LLENO.ancho}px;height:${LLENO.alto}px`;
  caja.append(cuerpo);
  const cartel = { ancho: 32, alto: 20 }; // el cartel «10» pegado en medio: lo que sube de golpe son diez pasajeros
  caja.insertAdjacentHTML('beforeend', `<svg width="${LLENO.ancho}" height="${LLENO.alto}" style="position:absolute;left:0;top:0;pointer-events:none" overflow="visible">${
    pegatinaNumero({ id: 'tren/pegatina/10', valor: 10, color: 'papel', ...cartel, x: (LLENO.ancho - cartel.ancho) / 2, y: (LLENO.alto - cartel.alto) / 2, tamano: cartel.alto * 0.85 })}</svg>`);
  return caja;
}

// El 100: diez vagones llenos en 2 filas de 5, cada fila con sus ruedas y su vía, y la pegatina "100" encima. Ocupa los dos sitios de una fila.
function trenCompleto(con100) {
  const ancho = ANCHO_COMPLETO;
  const [hueco, via, etiqueta] = [3, 3, { ancho: 52, alto: 26 }];
  const anchoV = (ancho - (POR_FILA - 1) * hueco) / POR_FILA;
  const escala = anchoV / ANCHO_VAGON;
  const radio = Math.max(2, anchoV * 0.09);
  const rueda = cut('circulo', 2 * radio, 2 * radio, { id: 'tren/rueda' });
  const base = vagonAbierto(ASIENTOS);
  const altoV = parseFloat(base.style.height) * escala;
  const altoFila = altoV + radio * 1.4 + via;
  const arriba = etiqueta.alto + 4;
  const alto = arriba + 2 * altoFila + 4;
  const el = div('tren-completo');
  el.style.cssText = `position:relative;width:${ancho}px;height:${alto}px`;
  let dibujo = '';
  for (let fila = 0; fila < 2; fila++) {
    const y = arriba + fila * (altoFila + 4);
    dibujo += `<rect x="-2" y="${y + altoV + radio * 1.4}" width="${ancho + 4}" height="${via}" fill="${PALETA.carbon[1]}"/>`;
    for (let i = 0; i < POR_FILA; i++) {
      const x = i * (anchoV + hueco);
      const cuerpo = base.cloneNode(true);
      cuerpo.style.cssText += `;position:absolute;left:${x}px;top:${y}px;transform:scale(${escala});transform-origin:0 0`;
      el.append(cuerpo);
      dibujo += [0.22, 0.78].map((f) => pegatina({ recorte: rueda, color: 'carbon', x: x + anchoV * f - radio, y: y + altoV - radio * 0.4 })).join('');
    }
  }
  if (con100) dibujo += pegatinaNumero({ id: 'tren/pegatina/100', valor: 100, ...etiqueta, x: (ancho - etiqueta.ancho) / 2, y: 0, tamano: 22, color: 'papel' });
  el.insertAdjacentHTML('beforeend', `<svg class="tren-ruedas" width="${ancho}" height="${alto}" overflow="visible">${dibujo}</svg>`);
  return el;
}

// El tren entero a su tamaño natural: la locomotora delante de los trenes completos y los vagones llenos (de 3 en 3, cada fila
// con su vía) y debajo el vagón abierto, más grande. Devuelve { elemento, abierto, llenos, ancho } (el ancho natural: depende de cuántos van por fila).
//   `cuentas`: las pegatinas van resaltadas en caléndula (en "hacer"). `sueltos` puede ser 10: el vagón recién llenado, justo antes de cerrarse.
//   `porFila`: los vagones de cada fila (de `vagonesPorFila`). `cerrando`: el abierto lleva ya su pegatina encima (la del vagón que va a ser). `abiertoVisible`: false lo oculta sin quitarle el sitio.
const ABIERTO_DEL_TREN = 0.55; // con filas largas el abierto crece hasta esta parte del ancho del tren: sus pasajeros son lo que mira el niño
const LLENO_MINIMO = 54; // lo menos que mide un vagón lleno en pantalla para que se vean sus pasajeros y su "10"
const anchoDeTren = (porFila) => CAJA_LOCO + porFila * ANCHO_LLENO + (porFila - 1) * HUECO_VAGONES;
// Cuántos vagones caben en una fila sin bajar de LLENO_MINIMO en una pantalla con `anchoUtil` px de ancho (mínimo 3, y como mucho `tope`:
// en un ordenador la fila no crece sin fin, o el vagón abierto se ve enorme y el tren diminuto).
export const vagonesPorFila = (anchoUtil, tope = Infinity) => Math.min(tope, Math.max(3, Math.floor((anchoUtil / (LLENO_MINIMO / ANCHO_LLENO) - CAJA_LOCO + HUECO_VAGONES) / (ANCHO_LLENO + HUECO_VAGONES))));
// `sin100`: el tren completo sin su pegatina «100» (si no, delataría la respuesta de «99 + 1»).
export function trenDe({ trenes, vagonesLlenos, sueltos }, { cuentas = false, cerrando = false, abiertoVisible = true, porFila = 4, sin100 = false } = {}) {
  const elemento = div('tren');
  const sinLlenos = !trenes && !vagonesLlenos;
  const ancho = sinLlenos ? Math.max(anchoDeTren(porFila), 2 * CAJA_LOCO + ANCHO_ABIERTO) : anchoDeTren(porFila); // sin llenos, el abierto centrado no pisa a la locomotora (que va pegada a la izquierda)
  elemento.style.cssText = `width:${ancho}px;--hueco:${HUECO_VAGONES}px;--via:${VIA}px;--caja-loco:${CAJA_LOCO}px;--ancho-completo:${ANCHO_COMPLETO}px`; // el CSS usa estas medidas
  const llenos = div('tren-llenos');
  const completo = trenes && trenCompleto(!sin100); // se dibuja uno y se copia
  const piezas = [
    ...Array.from({ length: trenes }, () => ({ el: completo.cloneNode(true), huecos: 2 })), // el 100 ocupa dos sitios
    ...Array.from({ length: vagonesLlenos }, () => ({ el: vagonLleno(cuentas), huecos: 1 })),
  ];
  let fila = null;
  let libres = 0;
  for (const { el, huecos } of piezas) {
    if (libres < huecos) {
      fila = div('tren-fila-llenos');
      if (!llenos.childElementCount) fila.append(locomotora());
      llenos.append(fila);
      libres = porFila;
    }
    fila.append(el);
    libres -= huecos;
  }
  const abierto = vagonEnVia({
    ocupados: sueltos, ancho: Math.max(ANCHO_ABIERTO, Math.round(ancho * ABIERTO_DEL_TREN)), clase: 'tren-abierto', via: 17,
    etiqueta: cerrando ? pegatinaDe(cuentas, { ancho: 84, alto: 44, sobre: true }) : null,
  });
  if (!abiertoVisible) abierto.style.visibility = 'hidden';
  const filaAbierto = div('tren-fila-abierto');
  if (!piezas.length) filaAbierto.append(locomotora()); // sin vagones llenos, la locomotora tira del abierto
  filaAbierto.append(abierto);
  elemento.append(llenos, filaAbierto);
  return { elemento, abierto, llenos, ancho };
}
