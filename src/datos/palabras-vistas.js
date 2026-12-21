// LABO — palabras ya vistas por juego (Taller, Completa y La primera letra): el mazo de `elegirPalabras` no repite hasta haberlas visto todas.
// Se guardan por perfil en `ajustes/vistas/<perfil>` como `{ taller: [...], completa: [...], primera: [...] }` (los textos de las palabras):
// fuera de la copia de seguridad (no lleva nada de `ajustes/`) y `empezar de cero` las borra con el resto.
// Como el progreso, la app las lee al arrancar en `ajustes.vistas`, el objeto vivo que reciben las pantallas.

import { ESQUEMA } from './esquema.js';

const JUEGOS = ['taller', 'completa', 'primera'];
const clave = (perfilId) => `ajustes/vistas/${perfilId}`;

export const vistasPorDefecto = () => Object.fromEntries(JUEGOS.map((juego) => [juego, []]));

// Lo guardado solo vale juego a juego, y solo si es una lista de textos.
export async function leerVistas(almacen, perfilId) {
  const guardado = (await almacen.get(clave(perfilId)))?.juegos;
  return Object.fromEntries(JUEGOS.map((juego) => {
    const lista = guardado?.[juego];
    return [juego, Array.isArray(lista) && lista.every((texto) => typeof texto === 'string') ? [...new Set(lista)] : []];
  }));
}

export const guardarVistas = (almacen, perfilId, vistas) => almacen.put(clave(perfilId), { versionEsquema: ESQUEMA, juegos: vistas });
