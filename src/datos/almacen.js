// LABO — guardado en el dispositivo (IndexedDB). El resto de la app solo conoce esta interfaz:
//   get(clave), put(clave, valor), delete(clave), list(prefijo) → [{ clave, valor }] ordenado por clave.
// Todo cuelga de claves de texto ("perfil/principal", "creacion/<perfil>/<id>") y los valores son
// JSON, así que `list('')` basta para una copia de seguridad. `memoria.js` tiene la misma interfaz.

const BASE = 'labo';
const TABLA = 'datos';

const pedir = (peticion) => new Promise((resolver, rechazar) => {
  peticion.onsuccess = () => resolver(peticion.result);
  peticion.onerror = () => rechazar(peticion.error);
});

export async function abrirAlmacen(fabrica = indexedDB) {
  const apertura = fabrica.open(BASE, 1);
  apertura.onupgradeneeded = () => apertura.result.createObjectStore(TABLA);
  const bd = await pedir(apertura);
  const tabla = (modo) => bd.transaction(TABLA, modo).objectStore(TABLA);
  return {
    get: async (clave) => pedir(tabla('readonly').get(clave)),
    put: async (clave, valor) => { await pedir(tabla('readwrite').put(valor, clave)); },
    delete: async (clave) => { await pedir(tabla('readwrite').delete(clave)); },
    list: async (prefijo = '') => {
      const rango = IDBKeyRange.bound(prefijo, `${prefijo}￿`);
      const lectura = tabla('readonly'); // una sola transacción: claves y valores no se desalinean
      const [claves, valores] = await Promise.all([pedir(lectura.getAllKeys(rango)), pedir(lectura.getAll(rango))]);
      return claves.map((clave, i) => ({ clave, valor: valores[i] }));
    },
  };
}
