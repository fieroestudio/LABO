// LABO — el collar más largo del modo HASTA FALLAR del Collar: un solo número por perfil, `ajustes/collar/<perfil>`
// (fuera de la copia de seguridad; `empezar de cero` lo borra con el resto). Va aparte del progreso porque el rincón
// reescribe el estado de nivel de cada juego y se llevaría el récord por delante.

import { ESQUEMA } from './esquema.js';

const clave = (perfilId) => `ajustes/collar/${perfilId}`;

// 0 si no hay nada guardado o lo guardado no vale.
export async function leerMasLargo(almacen, perfilId) {
  const guardado = (await almacen.get(clave(perfilId)))?.masLargo;
  return Number.isInteger(guardado) && guardado > 0 ? guardado : 0;
}

export const guardarMasLargo = (almacen, perfilId, masLargo) => almacen.put(clave(perfilId), { versionEsquema: ESQUEMA, masLargo });
