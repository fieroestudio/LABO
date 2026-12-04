// LABO — perfiles. Todo lo guardado cuelga de un perfil; la elección de perfil ("¿QUIÉN JUEGA?")
// llega más adelante. Mientras tanto existe uno solo, creado la primera vez, sin nombre ni datos personales.

import { ESQUEMA } from './esquema.js';

const PRINCIPAL = 'principal';

export async function perfilPrincipal(almacen) {
  const clave = `perfil/${PRINCIPAL}`;
  const guardado = await almacen.get(clave);
  if (guardado) return guardado;
  const perfil = { versionEsquema: ESQUEMA, id: PRINCIPAL };
  await almacen.put(clave, perfil);
  return perfil;
}

// El perfil es un único objeto compartido por toda la app: tras cambiar lo guardado se actualiza ese mismo objeto.
export async function recargarPerfil(almacen, perfil) {
  Object.assign(perfil, await almacen.get(`perfil/${perfil.id}`));
}

// Tras empezar de cero: el perfil queda como recién creado.
export async function restablecerPerfil(almacen, perfil) {
  for (const campo of Object.keys(perfil)) delete perfil[campo];
  Object.assign(perfil, await perfilPrincipal(almacen));
}
