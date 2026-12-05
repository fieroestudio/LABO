// LABO — ajustes de los juegos (los cambia un adulto en el rincón): retos por tanda y nivel de cada juego.
// Se guardan por perfil en `ajustes/juegos/<perfil>`, fuera de la copia de seguridad (la copia no lleva nada de `ajustes/`).
// `leerAjustes` siempre devuelve todos los valores: el de por defecto donde no hay nada guardado o lo guardado no vale.
// Los juegos no tocan el almacén: la app lee los ajustes al arrancar en un objeto vivo que reciben las pantallas
// (como `perfil`) y el rincón lo actualiza al guardar.

import { ESQUEMA } from './esquema.js';

// Valores posibles de cada ajuste, en el orden en que los recorre el rincón, y el de por defecto.
export const OPCIONES = {
  retos: { valores: [3, 5, 8], porDefecto: 5 },        // retos por tanda, en todos los juegos con retos
  taller: { valores: ['facil', 'relleno'], porDefecto: 'facil' }, // 6 o 9 letras en la bandeja
  completa: { valores: ['un-hueco', 'dos-huecos'], porDefecto: 'un-hueco' }, // huecos que deja COMPLETA LA PALABRA
  eco: { valores: ['cortas', 'medias', 'largas'], porDefecto: 'medias' },
  robot: { valores: ['facil', 'normal', 'dificil'], porDefecto: 'normal' },
  tren: { valores: [99, 120], porDefecto: 120 },       // hasta qué número llegan los retos
};
export const RETOS_POR_DEFECTO = OPCIONES.retos.porDefecto;

const clave = (perfilId) => `ajustes/juegos/${perfilId}`;

export const ajustesPorDefecto = () => Object.fromEntries(Object.entries(OPCIONES).map(([nombre, { porDefecto }]) => [nombre, porDefecto]));

const esValido = (nombre, valor) => Object.hasOwn(OPCIONES, nombre) && OPCIONES[nombre].valores.includes(valor);

export async function leerAjustes(almacen, perfilId) {
  const guardado = (await almacen.get(clave(perfilId)))?.valores ?? {};
  const ajustes = ajustesPorDefecto();
  for (const nombre of Object.keys(OPCIONES)) if (esValido(nombre, guardado[nombre])) ajustes[nombre] = guardado[nombre];
  return ajustes;
}

// Guarda un ajuste (los demás se conservan) y devuelve todos. Un nombre o valor que no existe no toca nada.
export async function guardarAjuste(almacen, perfilId, nombre, valor) {
  if (!esValido(nombre, valor)) throw new Error(`Ajuste no válido: ${nombre} = ${valor}`);
  const ajustes = { ...(await leerAjustes(almacen, perfilId)), [nombre]: valor };
  await almacen.put(clave(perfilId), { versionEsquema: ESQUEMA, valores: ajustes });
  return ajustes;
}

// El valor que sigue al actual (tras el último, el primero).
export function siguienteValor(nombre, actual) {
  const { valores } = OPCIONES[nombre];
  return valores[(valores.indexOf(actual) + 1) % valores.length];
}

// Pone en `vivo` (el objeto que ven las pantallas) lo guardado.
export async function recargarAjustes(almacen, perfilId, vivo) {
  Object.assign(vivo, await leerAjustes(almacen, perfilId));
}
