// LABO — ajustes de los juegos (los cambia un adulto en el rincón): retos por tanda, y el nivel de cada juego (su estado va en `progreso`).
// Se guardan por perfil en `ajustes/juegos/<perfil>`, fuera de la copia de seguridad (la copia no lleva nada de `ajustes/`).
// `leerAjustes` siempre devuelve todos los valores: el de por defecto donde no hay nada guardado o lo guardado no vale.
// Los juegos no tocan el almacén: la app lee los ajustes al arrancar en un objeto vivo que reciben las pantallas
// (como `perfil`) y el rincón lo actualiza al guardar.

import { ESQUEMA } from './esquema.js';
import { leerVistas, vistasPorDefecto } from './palabras-vistas.js';
import { leerProgreso, progresoPorDefecto } from './progreso.js';

// Valores posibles de cada ajuste fijo, en el orden en que los recorre el rincón, y el de por defecto.
// El nivel de cada juego no está aquí: lo mueve la dificultad automática (`progreso.js`).
export const OPCIONES = {
  retos: { valores: [3, 5, 8], porDefecto: 5 },        // retos por tanda, en todos los juegos con retos
  collarCadena: { valores: ['pasos', 'entera', 'hasta-fallar'], porDefecto: 'pasos' }, // Collar: cada reto añade una nota a la misma cadena, cada reto crece de 1 hasta su largo, o la cadena crece sin retos hasta el primer fallo
  robotCamino: { valores: ['no', 'si'], porDefecto: 'no' }, // Robot nivel 2: dibujar por dónde irá el monstruo mientras se ponen las flechas
};
export const RETOS_POR_DEFECTO = OPCIONES.retos.porDefecto;

const clave = (perfilId) => `ajustes/juegos/${perfilId}`;
const valoresGuardados = async (almacen, perfilId) => (await almacen.get(clave(perfilId)))?.valores ?? {};

// `progreso`: el estado de nivel de cada juego (`{ modo, minimo, nivel, limpias }`); los juegos leen `ajustes.progreso.<juego>.nivel`.
// `vistas`: las palabras ya vistas del Taller, de Completa y de La primera letra (`palabras-vistas.js`).
export const ajustesPorDefecto = () => ({
  ...Object.fromEntries(Object.entries(OPCIONES).map(([nombre, { porDefecto }]) => [nombre, porDefecto])),
  progreso: progresoPorDefecto(),
  vistas: vistasPorDefecto(),
});

const esValido = (nombre, valor) => Object.hasOwn(OPCIONES, nombre) && OPCIONES[nombre].valores.includes(valor);

export async function leerAjustes(almacen, perfilId) {
  const guardado = await valoresGuardados(almacen, perfilId);
  const ajustes = ajustesPorDefecto();
  for (const nombre of Object.keys(OPCIONES)) if (esValido(nombre, guardado[nombre])) ajustes[nombre] = guardado[nombre];
  [ajustes.progreso, ajustes.vistas] = await Promise.all([leerProgreso(almacen, perfilId, guardado), leerVistas(almacen, perfilId)]);
  return ajustes;
}

// Guarda un ajuste (los demás se conservan, también los niveles antiguos que aún no pasaron a `progreso`).
// Un nombre o valor que no existe no toca nada.
export async function guardarAjuste(almacen, perfilId, nombre, valor) {
  if (!esValido(nombre, valor)) throw new Error(`Ajuste no válido: ${nombre} = ${valor}`);
  await almacen.put(clave(perfilId), { versionEsquema: ESQUEMA, valores: { ...(await valoresGuardados(almacen, perfilId)), [nombre]: valor } });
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
