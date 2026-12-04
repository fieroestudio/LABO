// LABO — la nevera: lo que crea el niño, guardado por perfil. Un registro es
// { versionEsquema, id, juego, versionGenerador, creada, modificada, lienzo, contenido, tirada? }:
// `contenido` son ids y parámetros del juego (nunca el dibujo) y `lienzo` el tamaño en px del
// escenario al guardar, para pintar la miniatura a escala. `tirada` (fecha) la pone la papelera: lo tirado
// no se lista ni se obtiene aquí (ver papelera.js).

import { VERSION as VERSION_GENERADOR } from '../recortes/recortes.js';
import { ESQUEMA } from './esquema.js';

export const legible = (r) => r?.versionEsquema <= ESQUEMA; // aquí crecerá la migración al leer
const viva = (r) => legible(r) && r.tirada === undefined;
const prefijo = (perfil) => `creacion/${perfil}/`;

// Sin `id` crea una creación nueva; con `id` sustituye esa, conservando cuándo se creó.
export async function guardar(almacen, perfil, { id = crypto.randomUUID(), juego, contenido, lienzo }, ahora = Date.now()) {
  const previo = await almacen.get(prefijo(perfil) + id);
  const registro = {
    versionEsquema: ESQUEMA, id, juego, versionGenerador: VERSION_GENERADOR,
    creada: previo?.creada ?? ahora, modificada: ahora, lienzo, contenido,
    ...(previo?.tirada === undefined ? {} : { tirada: previo.tirada }), // guardar no saca nada de la papelera
  };
  await almacen.put(prefijo(perfil) + id, registro);
  return registro;
}

export async function obtener(almacen, perfil, id) {
  const registro = await almacen.get(prefijo(perfil) + id);
  return viva(registro) ? registro : undefined;
}

// De la más reciente a la más antigua.
export async function listar(almacen, perfil) {
  const todas = await almacen.list(prefijo(perfil));
  return todas.map(({ valor }) => valor).filter(viva)
    .sort((a, b) => b.modificada - a.modificada);
}
