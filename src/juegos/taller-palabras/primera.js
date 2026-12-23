// LABO — La primera letra (modo del Taller): las palabras y las letras que pueden salir de trampa. Datos y funciones puras, sin DOM.
// Dos mazos: PRIMERA (palabras que se distinguen de oído) y ORTOGRAFIA (la primera letra no se oye: H, B/V, C/Z, G/J; solo en DIFÍCIL).
// Cada palabra: `clave` (sin tildes: es la del dibujo y la que se compara con las letras), `texto` (con tildes: lo que se lee y se dice)
// y `nunca`: letras que no pueden salir de trampa porque el dibujo tiene otro nombre (ISLA también es PALMERA: nunca la P).
// Regla de oro de PRIMERA (con test): una trampa nunca suena igual que la buena en esa posición. Eso sería ortografía (¿G o J?, ¿B o V?), que no se
// deduce de oído, y el niño fallaría sin poder pensar. Solo se pone de trampa lo que se distingue al oír (E/I, P/B) o a la vista (B/D).
// Solo los retos de ORTOGRAFIA (DIFÍCIL) llevan a propósito una única letra que suena igual: su gemela.

import { barajar, elegir } from '../../datos/azar.js';
import { PALABRAS } from './palabras.js';

// Las 11 palabras del Taller cuya primera letra no se oye (H muda, B/V, C/Z/S, G/J, LL) o es ortografía pura.
const SIN_PRIMERA = 'HUEVO HELADO HOJA CEBRA CERDO VELA VASO VACA QUESO LLAVE JIRAFA'.split(' ');

// Otro nombre posible del dibujo: las letras por las que empieza no pueden salir de trampa.
const NUNCA = {
  PINO: 'A', TARTA: 'P', COCHE: 'A', CUBO: 'B', PELOTA: 'B', GLOBO: 'B', SOBRE: 'C', POLLO: 'G', GRIFO: 'F', GAFAS: 'L',
  SAPO: 'R', RANA: 'S', COHETE: 'N', HUCHA: 'C', VOLCAN: 'M',
};

const NUEVAS = [
  ['IGLU', 'IGLÚ', 'C'], ['ISLA', 'ISLA', 'P'], ['IMAN', 'IMÁN', ''], ['ESTRELLA', 'ESTRELLA', ''], ['ERIZO', 'ERIZO', ''],
  ['ELEFANTE', 'ELEFANTE', ''], ['UNICORNIO', 'UNICORNIO', 'C'], ['AVION', 'AVIÓN', ''], ['ARANA', 'ARAÑA', ''], ['ARBOL', 'ÁRBOL', 'P'],
  ['DIENTE', 'DIENTE', 'M'], ['DELFIN', 'DELFÍN', ''], ['DINOSAURIO', 'DINOSAURIO', ''], ['NIDO', 'NIDO', ''], ['NARANJA', 'NARANJA', ''],
  ['RATON', 'RATÓN', ''], ['RUEDA', 'RUEDA', ''], ['LEON', 'LEÓN', ''], ['LIMON', 'LIMÓN', ''],
];

// Las 79 palabras de oído: 60 del Taller y 19 con dibujo nuevo.
export const PRIMERA = [
  ...PALABRAS.filter((p) => !SIN_PRIMERA.includes(p.texto)).map(({ texto }) => ({ clave: texto, texto, nunca: NUNCA[texto] ?? '' })),
  ...NUEVAS.map(([clave, texto, nunca]) => ({ clave, texto, nunca })),
];

// Las 18 palabras de ortografía: [clave, texto, gemela]. La gemela es la única otra letra de la bandeja que suena igual al principio
// (VACA: la B; HUCHA: la U, que es lo que se oye). Un reto de ortografía lleva la buena, su gemela y cuatro que no suenan a nada de eso.
// Sin LLAVE: su primera letra es LL y el hueco es de una sola letra. Sin QUESO: su gemela sería la K, que no se trabaja.
const ORTO = [
  ['VACA', 'VACA', 'B'], ['VASO', 'VASO', 'B'], ['VELA', 'VELA', 'B'], ['VOLCAN', 'VOLCÁN', 'B'], ['VENTANA', 'VENTANA', 'B'],
  ['BOTA', 'BOTA', 'V'], ['BARCO', 'BARCO', 'V'], ['BRUJA', 'BRUJA', 'V'],
  ['HUEVO', 'HUEVO', 'U'], ['HUCHA', 'HUCHA', 'U'], ['HUESO', 'HUESO', 'U'], ['HOJA', 'HOJA', 'O'], ['HORMIGA', 'HORMIGA', 'O'],
  ['HELADO', 'HELADO', 'E'], ['HELICOPTERO', 'HELICÓPTERO', 'E'],
  ['JIRAFA', 'JIRAFA', 'G'], ['CEBRA', 'CEBRA', 'Z'], ['CERDO', 'CERDO', 'Z'],
];
export const ORTOGRAFIA = ORTO.map(([clave, texto, gemela]) => ({ clave, texto, gemela, nunca: NUNCA[clave] ?? '' }));

// El texto con tildes de una palabra a partir de su clave.
const TEXTO_DE = new Map([...PRIMERA, ...ORTOGRAFIA].map((p) => [p.clave, p.texto]));
export const textoDe = (clave) => TEXTO_DE.get(clave);

// La palabra de un reto: BOTA, BARCO y BRUJA están en los dos mazos, con distinta trampa.
export const palabraDe = (clave, tipo) => (tipo === 'ortografia' ? ORTOGRAFIA : PRIMERA).find((p) => p.clave === clave);

// Cuántas trampas lleva un reto (la bandeja es la buena y estas): 6 letras en FÁCIL, 8 en DIFÍCIL y en ortografía.
export const TRAMPAS = { facil: 5, dificil: 7, ortografia: 7 };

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

const lejanasDe = (palabra) => {
  const inicial = palabra.clave[0];
  const parecidas = new Set([...(SONIDO[inicial] ?? []), ...(FORMA[inicial] ?? [])]);
  return LETRAS.filter((l) => !prohibida(palabra, l) && !parecidas.has(l));
};

// Las trampas de un reto de oído, sin la buena y sin barajar. `azar` es una función () => número en [0, 1).
//   FÁCIL (bandeja de 6): una que suena parecido y cuatro lejanas (ni suena ni se parece).
//   DIFÍCIL (bandeja de 8): hasta dos que suenan parecido y hasta dos de forma parecida (al menos una de cada); las que falten, lejanas.
export function trampasDe(palabra, nivel, azar) {
  const inicial = palabra.clave[0];
  const sonido = barajar((SONIDO[inicial] ?? []).filter((l) => !prohibida(palabra, l)), azar);
  const lejanas = barajar(lejanasDe(palabra), azar);
  if (nivel === 'dificil') {
    const forma = barajar((FORMA[inicial] ?? []).filter((l) => !prohibida(palabra, l)), azar);
    const pares = sonido.flatMap((s) => forma.filter((f) => f !== s).map((f) => [s, f]));
    if (pares.length === 0) throw new Error(`${palabra.clave}: sin trampas de sonido y forma`);
    const [s, f] = elegir(pares, azar);
    const otraS = sonido.find((l) => l !== s && l !== f);
    const otraF = forma.find((l) => l !== s && l !== f && l !== otraS);
    const parecidas = [s, f, otraS, otraF].filter(Boolean);
    return [...parecidas, ...lejanas.slice(0, TRAMPAS.dificil - parecidas.length)];
  }
  if (sonido.length === 0) throw new Error(`${palabra.clave}: sin trampa de sonido`);
  return [sonido[0], ...lejanas.slice(0, TRAMPAS.facil - 1)];
}

// Las trampas de un reto de ortografía: su gemela y seis letras que no suenan igual que la buena ni que la gemela, ni son de `nunca`.
export function trampasDeOrtografia(palabra, azar) {
  const { clave, gemela } = palabra;
  const lejanas = LETRAS.filter((l) => l !== gemela && !prohibida(palabra, l) && !suenaIgual(gemela, l, clave[1]));
  return [gemela, ...barajar(lejanas, azar).slice(0, TRAMPAS.ortografia - 1)];
}
