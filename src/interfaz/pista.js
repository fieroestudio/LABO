// LABO — pista tras fallar: nada se enciende por tiempo. A los FALLOS_PARA_PISTA fallos en el mismo reto,
// la pantalla rodea dónde mirar (nunca la respuesta). El conteo vive en el reto (`reto.fallos`) de cada lógica.
// Sin DOM: lo usan las lógicas puras. `tanda.conPista` cuenta los retos con pista ya dejados atrás (la dificultad automática la lee).

const FALLOS_PARA_PISTA = 2;

export const hayPista = (reto) => reto.fallos >= FALLOS_PARA_PISTA;

// Un reto "con pista" es uno en el que llegó a encenderse, aunque luego se apague y los fallos vuelvan a 0.
// `reto.conPista` guarda ese recuerdo; hay que pasarlo al reto nuevo cuando se reinician los fallos.
export const fuePista = (reto) => Boolean(reto.conPista) || hayPista(reto);

// Para la dificultad automática: `retos` es la tanda ENTERA (también los de otro nivel) y `conPista`, cuántos retos propios llegaron a tener pista (un reto con 3 fallos cuenta una vez).
// Así la tanda solo baja de nivel con pistas en la mitad de todos sus retos: los difíciles de regalo no cuentan, ni sus pistas, y tampoco abaratan la bajada.
// Solo vale con la tanda terminada (`avanzar` suma el último reto al cerrarla).
export const resumenTanda = (tanda, retos) => ({ retos, conPista: tanda.conPista });

// Los retos con pista de la tanda contando el que se deja (se llama al pasar al reto siguiente).
// Un reto «de otro nivel» (`reto.deOtroNivel`: uno más difícil que el nivel del niño, o de ortografía) no cuenta: la dificultad mide el nivel en el que está.
export const pistasTrasReto = (tanda) => tanda.conPista + Number(!tanda.reto.deOtroNivel && fuePista(tanda.reto));
