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
