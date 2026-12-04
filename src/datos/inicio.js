// LABO — abre el guardado y el perfil de arranque. Si IndexedDB falla al abrir o al leer/escribir el perfil
// (modo privado, cuota llena, almacén borrado), la app arranca igual con un guardado en memoria, sin guardar de verdad.

import { abrirAlmacen } from './almacen.js';
import { crearMemoria } from './memoria.js';
import { perfilPrincipal } from './perfiles.js';

export async function iniciarDatos(abrir = abrirAlmacen, respaldo = crearMemoria) {
  try {
    const almacen = await abrir();
    return { almacen, perfil: await perfilPrincipal(almacen) };
  } catch (error) {
    console.error('IndexedDB no disponible: se guarda solo en memoria', error);
    const almacen = respaldo();
    return { almacen, perfil: await perfilPrincipal(almacen) };
  }
}
