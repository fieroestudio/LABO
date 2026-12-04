// LABO — guardado en memoria, con la misma interfaz que almacen.js. Lo usan los tests.
// Copia los valores al guardar y al leer, como hace IndexedDB: quien los recibe no toca lo guardado.

export function crearMemoria() {
  const datos = new Map();
  return {
    get: async (clave) => (datos.has(clave) ? structuredClone(datos.get(clave)) : undefined),
    put: async (clave, valor) => { datos.set(clave, structuredClone(valor)); },
    delete: async (clave) => { datos.delete(clave); },
    list: async (prefijo = '') => [...datos.keys()].filter((c) => c.startsWith(prefijo)).sort()
      .map((clave) => ({ clave, valor: structuredClone(datos.get(clave)) })),
  };
}
