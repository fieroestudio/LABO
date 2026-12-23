// LABO — Brocha gorda (pintar tu monstruo): lo propio del juego. Lógica pura (sin DOM ni guardado).
// El trazo, deshacer y el reparto por cuerpos viven en interfaz/pintura.js, para que otros juegos pinten igual.

import { COLORES, GOMA, LADOS, escalaPapel, escenaVacia } from '../../interfaz/escena.js';
import { piezaDe } from '../../interfaz/monstruo.js';
import { TOPE_ESCALA } from '../../interfaz/pintura.js';

export { COLORES, GOMA };
export { GROSOR, anadirTrazo, deshacerTrazo, geometria, hayPintura } from '../../interfaz/pintura.js';

// La goma es la décima muestra de COLOR: frota y devuelve al cuerpo su color. Nunca es el color inicial.
export const COLORES_BROCHA = [...COLORES, GOMA];

// Qué se pinta: un monstruo (de casa o no), un dibujo ya guardado (`juego: 'brocha'`) o una hoja en blanco (sin registro).
// La Mesa no se ofrece: sus piezas no son cuerpos de monstruo.
const PINTABLES = ['monstruo', 'brocha'];
const esMonstruo = (registro) => registro?.juego === 'monstruo';

export const consignaDe = (registro) => (esMonstruo(registro) ? 'PINTA TU MONSTRUO' : 'PINTA LO QUE QUIERAS');
export const escenaDe = (registro) => registro?.contenido ?? escenaVacia();
// LISTO sustituye al monstruo o al dibujo abierto y, con la hoja nueva, crea un dibujo.
export const guardaComo = (registro) => (esMonstruo(registro) ? 'monstruo' : 'brocha');

// Las tarjetas de "¿QUÉ PINTAS?", `creaciones` de la más reciente a la más antigua (como la nevera): la hoja en blanco,
// el monstruo de casa y el resto. Sin ningún monstruo, HAZ UN MONSTRUO ocupa el sitio de los monstruos.
export function tarjetasParaPintar(creaciones, casa) {
  const hay = creaciones.filter((r) => PINTABLES.includes(r.juego));
  const deCasa = hay.filter((r) => r.id === casa);
  const resto = hay.filter((r) => r.id !== casa);
  return [
    { tipo: 'hoja' },
    ...(hay.some(esMonstruo) ? [] : [{ tipo: 'haz' }]),
    ...[...deCasa, ...resto].map((registro) => ({ tipo: 'registro', registro })),
  ];
}

// El lienzo de una hoja nueva: el papel a la escala con que se verá (como el del editor de monstruos), para que la hoja lo llene.
export function lienzoDeHoja(ancho, alto) {
  const k = Math.min(escalaPapel(ancho, alto), TOPE_ESCALA);
  return { ancho: Math.round(ancho / k), alto: Math.round(alto / k) };
}

export const GROSOR_INICIAL = 'gorda';

// El primer color de la paleta que no sea el del cuerpo más grande, para que el primer trazo se vea.
export function colorInicial(escena) {
  const cuerpos = escena.piezas.filter((p) => piezaDe(p.pieza)?.cajon === 'cuerpos' && p.color);
  const mayor = cuerpos.reduce((m, p) => (!m || LADOS[p.tam] > LADOS[m.tam] ? p : m), null);
  return COLORES.find((c) => c !== mayor?.color);
}
