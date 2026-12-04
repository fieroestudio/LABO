// LABO — PIN del rincón de mayores. Vive solo en este dispositivo, en su propia clave, sin cifrar:
// con 4 cifras el cifrado no protegería nada real, y `crypto.subtle` no existe al probar por http.
// La copia de seguridad NO lo incluye (debe saltarse CLAVE_PIN al exportar).

import { ESQUEMA } from './esquema.js';

export const CLAVE_PIN = 'ajustes/pin';
export const CIFRAS_PIN = 4;

const SOLO_CIFRAS = new RegExp(`^\\d{${CIFRAS_PIN}}$`);
const valido = (pin) => typeof pin === 'string' && SOLO_CIFRAS.test(pin);

export async function hayPin(almacen) {
  return valido((await almacen.get(CLAVE_PIN))?.pin);
}

export async function guardarPin(almacen, pin) {
  if (!valido(pin)) throw new Error(`El PIN son ${CIFRAS_PIN} cifras`);
  await almacen.put(CLAVE_PIN, { versionEsquema: ESQUEMA, pin });
}

export async function comprobarPin(almacen, intento) {
  const guardado = (await almacen.get(CLAVE_PIN))?.pin;
  return valido(guardado) && guardado === intento;
}
