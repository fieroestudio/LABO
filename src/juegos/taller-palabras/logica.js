// LABO — Taller de palabras: la tanda y sus retos. Lógica pura (sin DOM ni guardado).
// Una tanda es { nivel, palabras, indice, reto, propuesta, terminada }. El reto en curso es
// { huecos, bandeja }: huecos[i] es la letra encajada (o null) y la bandeja son las fichas
// que quedan, { id, letra }. Todas las operaciones devuelven una tanda nueva; la que reciben no se toca.
// `azar` es una función () => número en [0, 1): se inyecta para poder probar.

import { PALABRAS } from './palabras.js';

export const RETOS_POR_TANDA = 5; // el ajuste de 3/5/8 llega con el rincón de mayores
// Fichas en la bandeja según el nivel de relleno: 2 filas o 3 filas de 3 columnas.
export const FICHAS_POR_NIVEL = { facil: 6, relleno: 9 };
// Letras de relleno posibles. El relleno de ortografía (B/V, H…) llega más adelante.
const RELLENO = 'ABCDEFGILMNOPRSTUZ';
// Propuestas para hacer sin pantalla al acabar la tanda (sección 3: "puente a la vida real").
export const PROPUESTAS = [
  'BUSCA 3 COSAS\nQUE EMPIECEN\nPOR LA LETRA S',
  'ESCRIBE UNA\nPALABRA EN UN\nPAPEL Y DIBÚJALA',
  'ENSEÑA UNA\nPALABRA A ALGUIEN\nDE TU CASA',
  'BUSCA 3 COSAS\nQUE EMPIECEN\nPOR LA LETRA C',
];

const elegir = (lista, azar) => lista[Math.floor(azar() * lista.length)];

function barajar(lista, azar) {
  const salida = [...lista];
  for (let i = salida.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [salida[i], salida[j]] = [salida[j], salida[i]];
  }
  return salida;
}

// Las letras de la palabra más relleno distinto de ellas, hasta FICHAS_POR_NIVEL[nivel], barajadas.
export function nuevoReto(texto, nivel, azar) {
  if (!Object.hasOwn(FICHAS_POR_NIVEL, nivel)) throw new Error(`Nivel desconocido: ${nivel}`);
  const letras = [...texto];
  const relleno = barajar([...RELLENO].filter((l) => !letras.includes(l)), azar)
    .slice(0, FICHAS_POR_NIVEL[nivel] - letras.length);
  return {
    huecos: letras.map(() => null),
    bandeja: barajar([...letras, ...relleno], azar).map((letra, id) => ({ id, letra })),
  };
}

// Palabras distintas de la tanda, al azar. `excluir`: las de la tanda anterior, para no repetirlas si hay otras.
export function nuevaTanda({ nivel = 'facil', azar = Math.random, retos = RETOS_POR_TANDA, excluir = [] } = {}) {
  const textos = PALABRAS.map((p) => p.texto);
  const nuevas = textos.filter((t) => !excluir.includes(t));
  const base = nuevas.length >= retos ? nuevas : textos;
  const palabras = barajar(base, azar).slice(0, retos);
  return {
    nivel, palabras, indice: 0, terminada: false,
    reto: nuevoReto(palabras[0], nivel, azar),
    propuesta: elegir(PROPUESTAS, azar),
  };
}

export const palabraActual = (tanda) => tanda.palabras[tanda.indice];

// ¿Va esa letra en ese hueco?
export const comprobar = (texto, hueco, letra) => texto[hueco] === letra;

// Intenta encajar la ficha `idFicha` en `hueco`. Si no va, la tanda queda igual y no hay penalización.
export function colocar(tanda, idFicha, hueco) {
  const ficha = tanda.reto.bandeja.find((f) => f.id === idFicha);
  if (!ficha || tanda.reto.huecos[hueco] !== null || !comprobar(palabraActual(tanda), hueco, ficha.letra)) {
    return { tanda, acierto: false };
  }
  const reto = {
    huecos: tanda.reto.huecos.map((l, i) => (i === hueco ? ficha.letra : l)),
    bandeja: tanda.reto.bandeja.filter((f) => f.id !== idFicha),
  };
  return { tanda: { ...tanda, reto }, acierto: true };
}

export const retoCompleto = (tanda) => tanda.reto.huecos.every((l) => l !== null);

// La jugada que enseñan la ayuda y la mano fantasma: el primer hueco vacío y una ficha que le vale.
export function siguienteJugada(tanda) {
  const hueco = tanda.reto.huecos.indexOf(null);
  if (hueco < 0) return null;
  const ficha = tanda.reto.bandeja.find((f) => comprobar(palabraActual(tanda), hueco, f.letra));
  return { hueco, ficha: ficha.id };
}

// Pasa al reto siguiente; tras el último, la tanda queda terminada. Solo cuando el niño lo pide.
export function avanzar(tanda, azar = Math.random) {
  if (tanda.indice + 1 >= tanda.palabras.length) return { ...tanda, terminada: true };
  const indice = tanda.indice + 1;
  return { ...tanda, indice, reto: nuevoReto(tanda.palabras[indice], tanda.nivel, azar) };
}

// Retos terminados: los que quedan atrás, y el actual si ya está completo.
export const retosHechos = (tanda) => tanda.indice + (retoCompleto(tanda) ? 1 : 0);
