// LABO — qué juegos ha visto ya el perfil: la mano fantasma solo aparece sola la primera vez que se entra.
// Un registro por perfil y juego, cuyo valor es `true`.

const clave = (perfil, juego) => `visto/${perfil}/${juego}`;

export const yaVisto = async (almacen, perfil, juego) => (await almacen.get(clave(perfil, juego))) === true;
export const marcarVisto = (almacen, perfil, juego) => almacen.put(clave(perfil, juego), true);
