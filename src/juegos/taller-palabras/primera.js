// LABO — La primera letra (modo del Taller): las palabras y las letras que pueden salir de trampa. Datos y funciones puras, sin DOM.
// Cada palabra: `clave` (sin tildes: es la del dibujo y la que se compara con las letras), `texto` (con tildes: lo que se lee y se dice)
// y `nunca`: letras que no pueden salir de trampa porque el dibujo tiene otro nombre (ISLA también es PALMERA: nunca la P).
// Regla de oro (con test): una trampa nunca suena igual que la buena en esa posición. Eso sería ortografía (¿G o J?, ¿B o V?), que no se
// deduce de oído, y el niño fallaría sin poder pensar. Solo se pone de trampa lo que se distingue al oír (E/I, P/B) o a la vista (B/D).

import { barajar, elegir } from '../../datos/azar.js';
import { PALABRAS } from './palabras.js';

// Las 11 palabras del Taller cuya primera letra no se oye (H muda, B/V, C/Z/S, G/J, LL) o es ortografía pura.
const SIN_PRIMERA = 'HUEVO HELADO HOJA CEBRA CERDO VELA VASO VACA QUESO LLAVE JIRAFA'.split(' ');

// Otro nombre posible del dibujo: las letras por las que empieza no pueden salir de trampa.
const NUNCA = {
  PINO: 'A', TARTA: 'P', COCHE: 'A', CUBO: 'B', PELOTA: 'B', GLOBO: 'B', SOBRE: 'C', POLLO: 'G', GRIFO: 'F', GAFAS: 'L',
  SAPO: 'R', RANA: 'S', COHETE: 'N',
};

const NUEVAS = [
  ['IGLU', 'IGLÚ', 'C'], ['ISLA', 'ISLA', 'P'], ['IMAN', 'IMÁN', ''], ['ESTRELLA', 'ESTRELLA', ''], ['ERIZO', 'ERIZO', ''],
  ['ELEFANTE', 'ELEFANTE', ''], ['UNICORNIO', 'UNICORNIO', 'C'], ['AVION', 'AVIÓN', ''], ['ARANA', 'ARAÑA', ''], ['ARBOL', 'ÁRBOL', 'P'],
  ['DIENTE', 'DIENTE', 'M'], ['DELFIN', 'DELFÍN', ''], ['DINOSAURIO', 'DINOSAURIO', ''], ['NIDO', 'NIDO', ''], ['NARANJA', 'NARANJA', ''],
];

// Las 75 palabras: 60 del Taller y 15 con dibujo nuevo.
export const PRIMERA = [
  ...PALABRAS.filter((p) => !SIN_PRIMERA.includes(p.texto)).map(({ texto }) => ({ clave: texto, texto, nunca: NUNCA[texto] ?? '' })),
  ...NUEVAS.map(([clave, texto, nunca]) => ({ clave, texto, nunca })),
];

// El texto con tildes de una palabra de PRIMERA a partir de su clave.
const TEXTO_DE = new Map(PRIMERA.map((p) => [p.clave, p.texto]));
export const textoDe = (clave) => TEXTO_DE.get(clave);

// Las letras de relleno posibles (las del Taller). Q, V y W solo salen de trampa de forma (P–Q, A–V, M–W).
export const LETRAS = [...'ABCDEFGILMNOPRSTUZ'];

// Pares que se parecen al oído y que se distinguen (nunca dos que suenan igual al principio de la palabra).
const SUENAN_PARECIDO = ['AE', 'AO', 'EI', 'OU', 'PB', 'PT', 'TD', 'BD', 'CG', 'MN', 'LR', 'FS'];
// Pares que se parecen de forma. S–G en lugar de S–Z: Z y S suenan igual donde se sesea.
const SE_PARECEN = ['BD', 'PQ', 'MN', 'NU', 'EF', 'IL', 'IT', 'CO', 'CG', 'RP', 'SG', 'AV', 'FT', 'MW'];

const tablaDe = (pares) => {
  const tabla = {};
  for (const [a, b] of pares) {
    (tabla[a] ??= []).push(b);
    (tabla[b] ??= []).push(a);
  }
  return tabla;
};
export const SONIDO = tablaDe(SUENAN_PARECIDO);
export const FORMA = tablaDe(SE_PARECEN);

// ¿Suena `trampa` igual que `inicial` al principio de una palabra cuya segunda letra es `siguiente`?
// B, V y W; I e Y; S y Z (y C si la sigue E o I); K y Q (y C si no la sigue E ni I); G y J si las sigue E o I. La H no suena a nada: nunca es trampa.
export function suenaIgual(inicial, trampa, siguiente) {
  const delante = 'EI'.includes(siguiente);
  const iguales = (letras) => letras.includes(trampa);
  if (inicial === trampa || trampa === 'H') return true;
  if ('BVW'.includes(inicial)) return iguales('BVW');
  if ('IY'.includes(inicial)) return iguales('IY');
  if ('SZ'.includes(inicial) || (inicial === 'C' && delante)) return iguales('CSZ');
  if ('CKQ'.includes(inicial)) return iguales('CKQ');
  if ('GJ'.includes(inicial) && delante) return iguales('GJ');
  return false;
}

// ¿No puede acompañar a la buena en esta palabra? Si suena igual (la H también) o es de las de `nunca`.
const prohibida = ({ clave, nunca }, letra) => nunca.includes(letra) || suenaIgual(clave[0], letra, clave[1]);

// Las dos trampas de un reto: en FÁCIL una que suena parecido y otra lejana (ni suena ni se parece); en DIFÍCIL una que suena parecido y otra de forma parecida.
// `azar` es una función () => número en [0, 1). Devuelve las letras, sin la buena y sin barajar.
export function trampasDe(palabra, nivel, azar) {
  const inicial = palabra.clave[0];
  const vale = (letra) => !prohibida(palabra, letra);
  const sonido = (SONIDO[inicial] ?? []).filter(vale);
  const forma = (FORMA[inicial] ?? []).filter(vale);
  if (nivel === 'dificil') {
    const pares = sonido.flatMap((s) => forma.filter((f) => f !== s).map((f) => [s, f]));
    if (pares.length === 0) throw new Error(`${palabra.clave}: sin trampas de sonido y forma`);
    return elegir(pares, azar);
  }
  const parecidas = new Set([...(SONIDO[inicial] ?? []), ...(FORMA[inicial] ?? [])]);
  const lejanas = LETRAS.filter((l) => vale(l) && !parecidas.has(l));
  if (sonido.length === 0 || lejanas.length === 0) throw new Error(`${palabra.clave}: sin trampas de sonido y lejana`);
  return [elegir(sonido, azar), elegir(barajar(lejanas, azar), azar)];
}
