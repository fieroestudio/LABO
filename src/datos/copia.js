// LABO — copia de seguridad: crear, validar y juntar. Lógica pura sobre la interfaz del almacén.
// Un archivo JSON { app: 'LABO', formato, versionEsquema, fecha, datos: [{ clave, valor }] } con lo del niño
// (perfil/, creacion/, visto/). Nunca lleva el PIN ni nada de `ajustes/`.
// Cargar se valida entero antes de escribir y se JUNTA: no se pisa nada salvo una creación más antigua que la de la copia.

import { ESQUEMA } from './esquema.js';
import { esAvisoVolumen } from './vistos.js';

export const FORMATO = 1;
const CLAVE_ULTIMA = 'ajustes/ultima-copia';
export const MAX_BYTES = 20 * 1024 * 1024;
const MAX_ENTRADAS = 20000;
const DIA = 24 * 60 * 60 * 1000;
const TRAMO = '[A-Za-z0-9_-][A-Za-z0-9._-]{0,63}'; // sin punto al principio: nada de ".."
const CLAVES = {
  perfil: new RegExp(`^perfil/${TRAMO}$`),
  creacion: new RegExp(`^creacion/${TRAMO}/${TRAMO}$`),
  visto: new RegExp(`^visto/${TRAMO}/${TRAMO}$`),
};

export class ErrorCopia extends Error {}

const esObjeto = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const esquemaLegible = (v) => Number.isInteger(v) && v >= 1;

// Sin el aviso de volumen: es del dispositivo, no del niño (ni se guarda aquí ni se carga de una copia antigua que lo lleve).
export async function crearCopia(almacen, ahora = Date.now()) {
  const todo = await almacen.list('');
  const datos = todo.filter(({ clave }) => !esAvisoVolumen(clave) && Object.keys(CLAVES).some((tipo) => CLAVES[tipo].test(clave)));
  return { app: 'LABO', formato: FORMATO, versionEsquema: ESQUEMA, fecha: ahora, datos };
}

// Texto del archivo → copia validada. Si algo no cuadra lanza ErrorCopia con la explicación para el adulto.
export function leerCopia(texto) {
  if (texto.length > MAX_BYTES) throw new ErrorCopia('El archivo es demasiado grande para ser una copia de LABO.');
  let copia;
  try {
    copia = JSON.parse(texto);
  } catch {
    throw new ErrorCopia('Este archivo no es una copia de LABO, o está dañado.');
  }
  if (!esObjeto(copia) || copia.app !== 'LABO') throw new ErrorCopia('Este archivo no es una copia de LABO.');
  const nueva = 'Esta copia es de una versión más nueva de LABO: cierra y abre la app para actualizarla.';
  if (copia.formato > FORMATO || copia.versionEsquema > ESQUEMA) throw new ErrorCopia(nueva);
  const danada = new ErrorCopia('Esta copia está dañada. No se ha cambiado nada.');
  if (copia.formato !== FORMATO || !esquemaLegible(copia.versionEsquema) || !Number.isFinite(copia.fecha)
    || !Array.isArray(copia.datos) || copia.datos.length > MAX_ENTRADAS) throw danada;
  const vistas = new Set();
  for (const entrada of copia.datos) {
    if (!esObjeto(entrada) || typeof entrada.clave !== 'string' || vistas.has(entrada.clave)) throw danada;
    vistas.add(entrada.clave);
    const tipo = Object.keys(CLAVES).find((t) => CLAVES[t].test(entrada.clave));
    if (!tipo || !VALIDAR[tipo](entrada.clave, entrada.valor)) throw danada;
    if (entrada.valor?.versionEsquema > ESQUEMA) throw new ErrorCopia(nueva);
  }
  return copia;
}

const registroLegible = (v) => esObjeto(v) && typeof v.id === 'string' && esquemaLegible(v.versionEsquema);
const VALIDAR = {
  perfil: (clave, v) => registroLegible(v) && clave === `perfil/${v.id}` && (v.casa === undefined || typeof v.casa === 'string'),
  creacion: (clave, v) => registroLegible(v) && clave.split('/')[2] === v.id && typeof v.juego === 'string'
    && Number.isFinite(v.creada) && Number.isFinite(v.modificada) && esObjeto(v.contenido)
    && (v.tirada === undefined || Number.isFinite(v.tirada)),
  visto: (_clave, v) => v === true,
};

// Mezcla una copia ya validada con lo guardado. Devuelve cuántas cosas se han añadido o actualizado.
// Perfil: el del dispositivo manda; solo se le añade `casa` si no tenía. Creación: gana la modificada más reciente.
// Volver a cargar la misma copia no cambia nada.
export async function juntarCopia(almacen, copia) {
  let cambios = 0;
  for (const { clave, valor } of copia.datos) {
    if (esAvisoVolumen(clave)) continue;
    const propio = await almacen.get(clave);
    let nuevo;
    if (propio === undefined) nuevo = valor;
    else if (clave.startsWith('creacion/') && valor.modificada > (propio.modificada ?? 0)) nuevo = valor;
    else if (clave.startsWith('perfil/') && propio.casa === undefined && valor.casa !== undefined) nuevo = { ...propio, casa: valor.casa };
    if (nuevo === undefined) continue;
    await almacen.put(clave, nuevo);
    cambios++;
  }
  return cambios;
}

export const anotarCopia = (almacen, ahora = Date.now()) => almacen.put(CLAVE_ULTIMA, { versionEsquema: ESQUEMA, fecha: ahora });

export async function textoUltimaCopia(almacen, ahora = Date.now()) {
  const { fecha } = (await almacen.get(CLAVE_ULTIMA)) ?? {};
  if (!Number.isFinite(fecha)) return 'Última copia: todavía ninguna';
  const dias = Math.max(0, Math.floor((ahora - fecha) / DIA));
  return `Última copia: ${dias === 0 ? 'hoy' : dias === 1 ? 'ayer' : `hace ${dias} días`}`;
}
