// LABO — pantalla de una creación con su vitrina y botones debajo (acciones de la nevera y confirmación de tirar).
// En vertical, todo en una columna: la vitrina se achica si no caben cabecera, vitrina y botones.
// Girado, los botones van a la derecha y la vitrina ocupa el resto, bajo la cabecera (estilos en pantallas.css).

import { cabecera } from './cabecera.js';
import { div, espacioDe, esApaisado } from './dom.js';

const ALTO_BOTON = { vertical: 96, apaisado: 72 };
const ALTO_BOTON_MIN = 72; // en vertical, si con tres botones no cabe la vitrina mínima, los botones bajan hasta aquí
const ANCHO_BOTON_APAISADO = 288;
const ALTO_VITRINA = { min: 96, max: 240 };
const ALTO_BARRA = 12; // lo que añade `mantener` bajo un botón (barra de --s1 + --s-half)

// `miniatura(ancho, alto)` dibuja la creación; `botones(ancho, alto)` devuelve los botones (`conBarra` cuenta: `conBarras`).
export function pantallaVitrina(contenedor, { ancho, alto, titulo, alVolver, miniatura, cuantos, conBarras = 0, botones }) {
  const pantalla = div('pantalla acciones');
  contenedor.append(pantalla);
  const cab = cabecera({ titulo, alVolver });
  pantalla.append(cab);
  const { libre, hueco } = espacioDe(pantalla, alto);
  const altoCabecera = cab.getBoundingClientRect().height; // con su canto: más que LADO_TACTIL
  const apaisado = esApaisado();
  const altoBoton = apaisado ? ALTO_BOTON.apaisado
    : Math.max(ALTO_BOTON_MIN, Math.min(ALTO_BOTON.vertical,
      Math.floor((libre - altoCabecera - ALTO_VITRINA.min - (cuantos + 1) * hueco - conBarras * ALTO_BARRA) / cuantos)));
  const anchoBotones = apaisado ? ANCHO_BOTON_APAISADO : ancho;
  const anchoVitrina = apaisado ? ancho - ANCHO_BOTON_APAISADO - hueco : ancho;
  const ocupadoAbajo = (cuantos + 1) * hueco + cuantos * altoBoton + conBarras * ALTO_BARRA;
  const altoVitrina = Math.max(ALTO_VITRINA.min, Math.min(ALTO_VITRINA.max, Math.round(anchoVitrina * 0.75),
    apaisado ? libre - altoCabecera - hueco : libre - altoCabecera - ocupadoAbajo));
  const vitrina = div('monstruo-casa');
  vitrina.append(miniatura(anchoVitrina, altoVitrina));
  const caja = div('acciones-botones');
  caja.append(...botones(anchoBotones, altoBoton));
  pantalla.append(vitrina, caja);
}

