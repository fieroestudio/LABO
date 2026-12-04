// LABO — temporizadores de una pantalla: todos se cancelan juntos al girar el móvil o salir,
// para que nada ocurra sobre una pantalla que ya no está.

export function crearPlazos() {
  const vivos = new Set();
  return {
    // Promesa que se cumple pasados `ms`. Si se cancela antes, nunca se cumple.
    esperar: (ms) => new Promise((resolver) => {
      const id = setTimeout(() => { vivos.delete(id); resolver(); }, ms);
      vivos.add(id);
    }),
    cancelar() {
      vivos.forEach(clearTimeout);
      vivos.clear();
    },
  };
}
