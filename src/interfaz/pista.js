// LABO — pista tras fallar: nada se enciende por tiempo. A los FALLOS_PARA_PISTA fallos en el mismo reto,
// la pantalla rodea dónde mirar (nunca la respuesta). El conteo vive en el reto (`reto.fallos`) de cada lógica.
// Sin DOM: lo usan las lógicas puras.

const FALLOS_PARA_PISTA = 2;

export const hayPista = (reto) => reto.fallos >= FALLOS_PARA_PISTA;
