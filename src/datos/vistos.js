// LABO — qué juegos ha visto ya el perfil: la mano fantasma solo aparece sola la primera vez que se entra.
// Un registro por perfil y juego, cuyo valor es `true`.

const clave = (perfil, juego) => `visto/${perfil}/${juego}`;

export const yaVisto = async (almacen, perfil, juego) => (await almacen.get(clave(perfil, juego))) === true;
export const marcarVisto = (almacen, perfil, juego) => almacen.put(clave(perfil, juego), true);

// El aviso de volumen es del dispositivo, no de lo que el niño haya aprendido: no es una demostración.
export const AVISO_VOLUMEN = 'aviso-volumen';
export const esAvisoVolumen = (c) => c.startsWith('visto/') && c.endsWith(`/${AVISO_VOLUMEN}`);

// Borra las demostraciones vistas del perfil (de todos los juegos); no toca el aviso de volumen ni nada más.
export async function olvidarDemos(almacen, perfil) {
  for (const { clave: c } of await almacen.list(`visto/${perfil}/`)) if (!esAvisoVolumen(c)) await almacen.delete(c);
}
