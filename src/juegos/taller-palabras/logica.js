// LABO — Taller de palabras: la tanda y sus retos. Lógica pura (sin DOM ni guardado).
// Una tanda es { nivel, palabras, indice, reto, propuesta, terminada }. El reto en curso es
// { huecos, bandeja, fallos }: huecos[i] es la letra encajada (o null), la bandeja son las fichas
// que quedan, { id, letra }, y `fallos` las letras soltadas en un hueco donde no valían (a 2 se enciende la pista). Todas las operaciones devuelven una tanda nueva; la que reciben no se toca.
// `azar` es una función () => número en [0, 1): se inyecta para poder probar.

import { RETOS_POR_DEFECTO } from '../../datos/ajustes.js';
import { barajar, elegir } from '../../datos/azar.js';
import { hayPista } from '../../interfaz/pista.js';
import { PALABRAS } from './palabras.js';

export const CONSIGNA = 'ESCRIBE LO QUE VES';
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

// Las letras de la palabra más relleno distinto de ellas, hasta FICHAS_POR_NIVEL[nivel], barajadas.
export function nuevoReto(texto, nivel, azar) {
  if (!Object.hasOwn(FICHAS_POR_NIVEL, nivel)) throw new Error(`Nivel desconocido: ${nivel}`);
  const letras = [...texto];
  const relleno = barajar([...RELLENO].filter((l) => !letras.includes(l)), azar)
    .slice(0, Math.max(0, FICHAS_POR_NIVEL[nivel] - letras.length));
  return {
    huecos: letras.map(() => null),
    fallos: 0,
    bandeja: barajar([...letras, ...relleno], azar).map((letra, id) => ({ id, letra })),
  };
}

// Palabras distintas de la tanda, al azar. `excluir`: las de la tanda anterior, para no repetirlas si hay otras.
export function nuevaTanda({ nivel = 'facil', azar = Math.random, retos = RETOS_POR_DEFECTO, excluir = [] } = {}) {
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

// Retos de la tanda (los que eligió el ajuste al crearla).
export const totalRetos = (tanda) => tanda.palabras.length;

export const palabraActual = (tanda) => tanda.palabras[tanda.indice];

// ¿Va esa letra en ese hueco?
export const comprobar = (texto, hueco, letra) => texto[hueco] === letra;

// Intenta encajar la ficha `idFicha` en `hueco`. Si no va, solo suma un fallo (ficha o hueco inexistentes u ocupados no cuentan).
export function colocar(tanda, idFicha, hueco) {
  const ficha = tanda.reto.bandeja.find((f) => f.id === idFicha);
  if (!ficha || tanda.reto.huecos[hueco] !== null) return { tanda, acierto: false };
  if (!comprobar(palabraActual(tanda), hueco, ficha.letra)) {
    return { tanda: { ...tanda, reto: { ...tanda.reto, fallos: tanda.reto.fallos + 1 } }, acierto: false };
  }
  const reto = {
    fallos: 0,
    huecos: tanda.reto.huecos.map((l, i) => (i === hueco ? ficha.letra : l)),
    bandeja: tanda.reto.bandeja.filter((f) => f.id !== idFicha),
  };
  return { tanda: { ...tanda, reto }, acierto: true };
}

export const retoCompleto = (tanda) => tanda.reto.huecos.every((l) => l !== null);

// La pista: tras 2 fallos, el hueco que toca (el primero vacío; nunca la letra). null si no toca.
export const pista = (tanda) => {
  const hueco = tanda.reto.huecos.indexOf(null);
  return hayPista(tanda.reto) && hueco >= 0 ? hueco : null;
};

// La jugada que enseña la mano fantasma: el primer hueco vacío y una ficha que le vale.
export function siguienteJugada(tanda) {
  const hueco = tanda.reto.huecos.indexOf(null);
  if (hueco < 0) return null;
  const ficha = tanda.reto.bandeja.find((f) => comprobar(palabraActual(tanda), hueco, f.letra));
  return ficha ? { hueco, ficha: ficha.id } : null;
}

// Pasa al reto siguiente; tras el último, la tanda queda terminada. Solo cuando el niño lo pide.
export function avanzar(tanda, azar = Math.random) {
  if (tanda.indice + 1 >= tanda.palabras.length) return { ...tanda, terminada: true };
  const indice = tanda.indice + 1;
  return { ...tanda, indice, reto: nuevoReto(tanda.palabras[indice], tanda.nivel, azar) };
}

// Retos terminados: los que quedan atrás, y el actual si ya está completo.
export const retosHechos = (tanda) => tanda.indice + (retoCompleto(tanda) ? 1 : 0);
