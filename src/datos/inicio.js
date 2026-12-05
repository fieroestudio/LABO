// LABO — abre el guardado y el perfil de arranque. Si IndexedDB falla al abrir o al leer/escribir el perfil
// (modo privado, cuota llena, almacén borrado), la app arranca igual con un guardado en memoria, sin guardar de verdad.

import { abrirAlmacen } from './almacen.js';
import { ajustesPorDefecto, leerAjustes } from './ajustes.js';
import { crearMemoria } from './memoria.js';
import { perfilPrincipal } from './perfiles.js';

export async function iniciarDatos(abrir = abrirAlmacen, respaldo = crearMemoria) {
  try {
    const almacen = await abrir();
    return await arrancar(almacen);
  } catch (error) {
    console.error('IndexedDB no disponible: se guarda solo en memoria', error);
    const almacen = respaldo();
    return arrancar(almacen);
  }
}

async function arrancar(almacen) {
  const perfil = await perfilPrincipal(almacen);
  // Los ajustes no son críticos: si no se leen, valen los de por defecto (no se tira el guardado entero).
  const ajustes = await leerAjustes(almacen, perfil.id).catch((error) => {
    console.error('No se pudieron leer los ajustes de los juegos', error);
    return ajustesPorDefecto();
  });
  return { almacen, perfil, ajustes };
}
