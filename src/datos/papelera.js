// LABO — la papelera: tirar una creación es marcarla (`tirada: fecha`), no moverla ni borrarla.
// Una sola escritura, porque el almacén no tiene transacciones: mover de clave podría perder o duplicar.
// `modificada` sube al tirar y al recuperar: así, cargar una copia vieja nunca revive lo tirado ni tira lo recuperado.
// Lo tirado hace más de 30 días se borra de verdad al abrir la app (`purgar`).

import { legible } from './nevera.js';

export const DIAS_PAPELERA = 30;
const DIA = 24 * 60 * 60 * 1000;

const marcar = (registro, ahora, tirada) => {
  const { tirada: _anterior, ...resto } = registro;
  return { ...resto, ...(tirada === undefined ? {} : { tirada }), modificada: Math.max(ahora, registro.modificada) };
};

async function leer(almacen, perfil, id) {
  const registro = await almacen.get(`creacion/${perfil}/${id}`);
  if (!legible(registro)) throw new Error(`No existe la creación ${id}`);
  return registro;
}

// El monstruo que vive en casa no se puede tirar (ni por error ni desde una pantalla desfasada).
export async function tirar(almacen, perfil, id, ahora = Date.now()) {
  if (perfil.casa === id) throw new Error('El monstruo que vive en casa no se puede tirar');
  const registro = await leer(almacen, perfil.id, id);
  if (registro.tirada !== undefined) return;
  await almacen.put(`creacion/${perfil.id}/${id}`, marcar(registro, ahora, ahora));
}

export async function recuperar(almacen, perfil, id, ahora = Date.now()) {
  const registro = await leer(almacen, perfil.id, id);
  if (registro.tirada === undefined) return;
  await almacen.put(`creacion/${perfil.id}/${id}`, marcar(registro, ahora));
}

// Lo tirado de un perfil, de lo último a lo primero.
export async function listarTiradas(almacen, perfil) {
  const todas = await almacen.list(`creacion/${perfil}/`);
  return todas.map(({ valor }) => valor).filter((r) => legible(r) && r.tirada !== undefined)
    .sort((a, b) => b.tirada - a.tirada);
}

// Borra de verdad lo tirado hace más de 30 días, de todos los perfiles. Devuelve cuántas.
export async function purgar(almacen, ahora = Date.now()) {
  let borradas = 0;
  for (const { clave, valor } of await almacen.list('creacion/')) {
    if (!Number.isFinite(valor?.tirada) || ahora - valor.tirada <= DIAS_PAPELERA * DIA) continue;
    await almacen.delete(clave);
    borradas++;
  }
  return borradas;
}
