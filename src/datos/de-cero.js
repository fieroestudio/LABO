// LABO — empezar de cero: borra solo lo de LABO (todas las claves de su almacén, el PIN incluido).
// Nunca toca el almacenamiento del sitio: otras apps de fieroestudio.github.io lo comparten.
// No usa deleteDatabase (se bloquea con la base abierta) ni la caché del service worker (es la app, no datos).

export async function empezarDeCero(almacen) {
  for (const { clave } of await almacen.list('')) await almacen.delete(clave);
}
