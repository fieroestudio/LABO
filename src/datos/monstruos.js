// LABO — los monstruos del perfil y el que vive en casa (`perfil.casa` guarda el id de su creación).
// El primer monstruo que se guarda pasa a vivir en casa; después se cambia desde la nevera.

import { guardar, obtener } from './nevera.js';

// El monstruo que vive en casa, o undefined si el perfil aún no tiene (o ya no existe).
export async function monstruoDeCasa(almacen, perfil) {
  return perfil.casa ? obtener(almacen, perfil.id, perfil.casa) : undefined;
}

export async function fijarMonstruoCasa(almacen, perfil, id) {
  await almacen.put(`perfil/${perfil.id}`, { ...perfil, casa: id });
  perfil.casa = id; // el perfil es el mismo objeto en toda la app
}

// Igual que `guardar` de la nevera; si el perfil no tenía monstruo en casa, este pasa a vivir allí.
export async function guardarMonstruo(almacen, perfil, datos) {
  const registro = await guardar(almacen, perfil.id, { ...datos, juego: 'monstruo' });
  // Un fallo al leer no cuenta como "no hay": no se le quita la casa a un monstruo que quizá sigue ahí.
  const hay = await monstruoDeCasa(almacen, perfil).catch(() => true);
  if (!hay) await fijarMonstruoCasa(almacen, perfil, registro.id);
  return registro;
}
