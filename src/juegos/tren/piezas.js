// LABO — las piezas del Tren de decenas, dibujadas con el generador de recortes: el pasajero, el vagón abierto (10 asientos
// en 2 filas de 5), el vagón lleno (se cuenta de 10 en 10 por su pegatina), el 100 (diez vagones llenos) y las tarjetas
// de número. Todo se dibuja a su tamaño natural; la pantalla escala el tren entero para que quepa.

import { cut, ficha, PALETA, pegatina } from '../../recortes/recortes.js';
import { div } from '../../interfaz/dom.js';
import { iconoSvg } from '../../interfaz/iconos.js';
import { ASIENTOS } from './logica.js';

const POR_FILA = ASIENTOS / 2; // asientos (y vagones del tren completo) por fila
const TINTA = PALETA.carbon[0];

export const LADO_PASAJERO = 56; // el pasajero del andén y de la mano; sentado mide ASIENTO
const ASIENTO = 40;
const HUECO_ASIENTO = 6;
const RELLENO_VAGON = 10;
const ANCHO_VAGON = 2 * RELLENO_VAGON + POR_FILA * ASIENTO + (POR_FILA - 1) * HUECO_ASIENTO;
const ALTO_VAGON = 2 * RELLENO_VAGON + 2 * ASIENTO + HUECO_ASIENTO;
const ANCHO_LLENO = 84;    // el vagón lleno del tren: el mismo dibujo del abierto, más pequeño
const ANCHO_ABIERTO = 210; // el vagón abierto del tren
export const LLENO = { ancho: 52, alto: 48 }; // la pieza del andén que pone un vagón lleno
const LOCOMOTORA = 48;
const HUECO_VAGONES = 5;
const ANCHO_COMPLETO = 2 * ANCHO_LLENO + HUECO_VAGONES; // el 100 ocupa dos sitios de la fila
const VIA = 6;             // grosor de la vía
export const ALTO_TARJETA = 72; // cara de la tarjeta; con su canto de 8 es la casilla de la bandeja (80)

const texto = (valor, x, y, tamano) => `<text x="${x}" y="${y}" font-size="${tamano}" fill="${TINTA}" text-anchor="middle">${valor}</text>`;
// Una pegatina de color con su número en carbón encima, en (x, y).
function pegatinaNumero({ id, valor, ancho, alto, x, y, tamano, color }) {
  return pegatina({ recorte: cut('cuadrado', ancho, alto, { id }), color, x, y })
    + texto(valor, x + ancho / 2, y + alto / 2 + tamano * 0.35, tamano);
}

// ---------- pasajeros y vagón abierto ----------

// El pasajero: un círculo chicle con dos ojos carbón (pegatinas: se hunden con la cara). `estado`: reposo (en el andén), arrastrada o encajada (sentado, sobre el vagón cobalto).
export function pasajero({ lado, estado = 'reposo', fondo = 'kraft' }) {
  const d = Math.max(2, 0.16 * lado);
  const ojo = cut('circulo', d, d, { id: 'tren/ojo' });
  const ojos = [0.21, 0.59].map((x) => pegatina({ recorte: ojo, color: 'carbon', x: x * lado - d / 2, y: 0.42 * lado - d / 2 })).join(''); // un poco hacia la locomotora (a la izquierda)
  return ficha({ recorte: cut('circulo', lado, lado, { id: 'tren/pasajero' }), color: 'chicle', estado, fondo, pegatinas: ojos });
}

const asientoHueco = () => ficha({ recorte: cut('cuadrado', ASIENTO, ASIENTO, { id: 'tren/asiento' }), color: 'cobalto', estado: 'hueco', fondo: 'cobalto' });

// El vagón abierto con `ocupados` pasajeros sentados (de 0 a 10), los asientos de arriba primero. `estado`: el de su cuerpo (para la pieza del andén).
const cuerpos = new Map(); // el dibujo depende solo de (ocupados, estado): se hace una vez y se copia
function vagonAbierto(ocupados, estado = 'reposo') {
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
// pegatina con número encima del techo (o, con `sobre`, pegada en medio del vagón, sin ocupar sitio). Es una caja de tamaño fijo: dentro, el vagón natural encogido con `transform`.
function vagonEnVia({ ocupados, ancho, clase, etiqueta, via }) {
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
  const pegatinaEncima = etiqueta ? pegatinaNumero({ id: 'tren/pegatina/10', ...etiqueta, x: (ancho - etiqueta.ancho) / 2, y: etiqueta.sobre ? (alto - etiqueta.alto) / 2 : 0, tamano: etiqueta.alto * 0.85 }) : '';
  const dibujo = `<svg class="tren-ruedas" width="${ancho}" height="${altoEtiqueta + alto + altoRuedas + VIA}" overflow="visible">${rail}${ruedas}${pegatinaEncima}</svg>`;
  caja.append(cuerpo);
  caja.insertAdjacentHTML('beforeend', dibujo);
  return caja;
}

// La pegatina del techo de un vagón lleno: siempre "10"; papel, o caléndula en "hacer" (el niño cuenta cuántas decenas lleva).
const pegatinaDe = (resaltada, tamano) => ({ valor: 10, color: resaltada ? 'calendula' : 'papel', ...tamano });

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
const CAJA_LOCO = LOCOMOTORA + HUECO_VAGONES; // la locomotora y su vía hasta el primer vagón
const anchoDeTren = (porFila) => CAJA_LOCO + porFila * ANCHO_LLENO + (porFila - 1) * HUECO_VAGONES;
// Cuántos vagones caben en una fila sin bajar de LLENO_MINIMO en una pantalla con `anchoUtil` px de ancho (mínimo 3).
export const vagonesPorFila = (anchoUtil) => Math.max(3, Math.floor((anchoUtil / (LLENO_MINIMO / ANCHO_LLENO) - CAJA_LOCO + HUECO_VAGONES) / (ANCHO_LLENO + HUECO_VAGONES)));
const locomotora = () => {
  const el = div('tren-loco');
  el.style.cssText = `width:${CAJA_LOCO}px;--cara:${PALETA.kraft[0]}`;
  el.innerHTML = iconoSvg('tren', { color: 'cobalto', lado: LOCOMOTORA });
  return el;
};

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

// ---------- tarjetas de número ----------

// Tamaño de letra para que `valor` quepa en la tarjeta (las cifras de Bricolage miden ~0,62 de su cuerpo).
const letra = (valor, ancho, alto) => Math.floor(Math.min(alto * 0.6, (ancho - 12) / (0.62 * String(valor).length)));

// Una tarjeta de papel con su número en carbón. `estado`: reposo, arrastrada o encajada (en el hueco del número).
export function tarjeta({ valor, ancho, alto = ALTO_TARJETA, estado = 'reposo' }) {
  const tamano = letra(valor, ancho, alto);
  const pegatinas = texto(valor, ancho / 2, alto / 2 + tamano * 0.35, tamano);
  return ficha({ recorte: cut('cuadrado', ancho, alto, { id: 'tren/tarjeta' }), color: 'papel', estado, pegatinas });
}

// El hueco donde va la tarjeta.
export const huecoNumero = (ancho, alto) => ficha({ recorte: cut('cuadrado', ancho, alto, { id: 'tren/hueco' }), color: 'papel', estado: 'hueco' });
