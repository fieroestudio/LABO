// LABO — azar compartido por la lógica de los juegos. `azar` es una función () => número en [0, 1)
// (como Math.random): se inyecta para poder probar con secuencias fijas.

// Un entero de 0 a n - 1.
export const entero = (n, azar) => Math.floor(azar() * n);

// Un elemento cualquiera de la lista.
export const elegir = (lista, azar) => lista[entero(lista.length, azar)];

// Copia de la lista en otro orden (Fisher-Yates); la original no se toca.
export function barajar(lista, azar) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = entero(i + 1, azar);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}
