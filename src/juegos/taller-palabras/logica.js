// LABO — Taller de palabras: la tanda y sus retos. Lógica pura (sin DOM ni guardado).
// Una tanda es { nivel, palabras, indice, reto, propuesta, terminada } (y, en COMPLETA LA PALABRA, `abiertos`: por palabra, los
// huecos que se dejan; el resto de letras ya está puesto; en LA PRIMERA LETRA, `palabras` son las claves sin tildes y el único hueco es la primera letra). El reto en curso es
// { huecos, bandeja, fallos }: huecos[i] es la letra encajada (o null), la bandeja son las fichas
// que quedan, { id, letra }, y `fallos` las letras soltadas en un hueco donde no valían (a 2 se enciende la pista). Todas las operaciones devuelven una tanda nueva; la que reciben no se toca.
// `azar` es una función () => número en [0, 1): se inyecta para poder probar.

import { OPCIONES, RETOS_POR_DEFECTO } from '../../datos/ajustes.js';
import { barajar, elegir } from '../../datos/azar.js';
import { fuePista, hayPista, pistasTrasReto } from '../../interfaz/pista.js';
import { COMPLETA } from './completa.js';
import { delGrupo, GRUPOS } from './palabras.js';
import { PRIMERA, trampasDe } from './primera.js';

export const CONSIGNA = 'ESCRIBE LO QUE VES';
export const CONSIGNA_COMPLETA = 'COMPLETA LA PALABRA';
export const CONSIGNA_PRIMERA = '¿CON QUÉ LETRA EMPIEZA?';
// Fichas en la bandeja según el nivel: 2 filas o 3 filas de 3 columnas. Una palabra de 6 letras en el nivel fácil lleva 2 de relleno (8 fichas), para que no sea solo ordenar.
export const FICHAS_POR_NIVEL = { facil: 6, medio: 9, dificil: 9 };
const RETOS_MAXIMOS = Math.max(...OPCIONES.retos.valores); // la tanda más larga: las últimas vistas que no se repiten al empezar otra vuelta
const LETRAS_LARGA = 6; // las palabras más largas del Taller: llenan la bandeja fácil y llevan siempre 2 de relleno
const RELLENO_MINIMO_LARGA = 2;
// Cuántas palabras de cada grupo lleva una tanda, por nivel y retos (3, 5 u 8). Salen de más fácil a más difícil.
export const REPARTO = {
  facil: { 3: { directas: 3 }, 5: { directas: 5 }, 8: { directas: 8 } },
  medio: { 3: { directas: 1, dificiles: 2 }, 5: { directas: 2, dificiles: 3 }, 8: { directas: 3, dificiles: 5 } },
  dificil: { 3: { dificiles: 1, trabadas: 2 }, 5: { dificiles: 2, trabadas: 3 }, 8: { dificiles: 3, trabadas: 5 } },
};
export const FICHAS_COMPLETA = 6;
export const HUECOS_POR_NIVEL = { 'un-hueco': 1, 'dos-huecos': 2 };
// Letras de relleno posibles. El relleno de ortografía (B/V, H…) llega más adelante.
const RELLENO = 'ABCDEFGILMNOPRSTUZ';
// Propuestas para hacer sin pantalla al acabar la tanda (sección 3: "puente a la vida real").
export const PROPUESTAS = [
  'BUSCA 3 COSAS\nQUE EMPIECEN\nPOR LA LETRA S',
  'ESCRIBE UNA\nPALABRA EN UN\nPAPEL Y DIBÚJALA',
  'ENSEÑA UNA\nPALABRA A ALGUIEN\nDE TU CASA',
  'BUSCA 3 COSAS\nQUE EMPIECEN\nPOR LA LETRA C',
];

export const PROPUESTAS_COMPLETA = [
  'ESCRIBE UNA\nPALABRA CON UN HUECO\nPARA ALGUIEN DE CASA',
  'BUSCA UN CARTEL\nY LEE SUS LETRAS\nEN VOZ ALTA',
  'ESCRIBE TU NOMBRE\nEN UN PAPEL\nSIN UNA LETRA',
  'ENSEÑA UNA\nPALABRA A ALGUIEN\nDE TU CASA',
];

export const PROPUESTAS_PRIMERA = [
  'BUSCA 3 COSAS\nQUE EMPIECEN\nPOR LA LETRA E',
  'DI 3 PALABRAS\nQUE EMPIECEN\nCOMO TU NOMBRE',
  'JUGAD A VEO VEO\nCON LETRAS',
];

// Las fichas de un reto: ids para distinguir las repetidas, y barajadas.
const bandejaDe = (letras, azar) => barajar(letras, azar).map((letra, id) => ({ id, letra }));

// El mazo: `cuantas` palabras de `candidatas`, sin repetir ninguna hasta haber salido todas.
// `vistas`: los textos ya vistos del juego, del más antiguo al más nuevo (de cualquier grupo); devuelve las palabras y las vistas de después de esta tanda.
// Si quedan menos sin ver que las pedidas, salen todas las que quedan y el resto de una vuelta nueva, entre las vistas hace más tiempo
// (nunca las de la tanda anterior si hay otras); la vuelta nueva empieza contando como vistas las de esta tanda.
export function elegirPalabras(candidatas, vistas, cuantas, azar) {
  if (!Number.isInteger(cuantas) || cuantas < 0 || cuantas > candidatas.length) throw new Error(`No hay ${cuantas} palabras entre ${candidatas.length}`);
  const vistasSet = new Set(vistas);
  const sinVer = barajar(candidatas.filter((c) => !vistasSet.has(c.texto)), azar);
  if (sinVer.length >= cuantas) {
    const palabras = sinVer.slice(0, cuantas);
    return { palabras, vistas: [...vistas, ...palabras.map((p) => p.texto)] };
  }
  const deEste = new Set(candidatas.map((c) => c.texto));
  const recientes = new Set(vistas.filter((v) => deEste.has(v)).slice(-RETOS_MAXIMOS));
  const otras = candidatas.filter((c) => !sinVer.includes(c));
  const antiguas = barajar(otras.filter((c) => !recientes.has(c.texto)), azar);
  const palabras = [...sinVer, ...antiguas, ...barajar(otras.filter((c) => recientes.has(c.texto)), azar)].slice(0, cuantas);
  return { palabras, vistas: [...vistas.filter((v) => !deEste.has(v)), ...palabras.map((p) => p.texto)] };
}

// Las letras de la palabra más relleno distinto de ellas, hasta FICHAS_POR_NIVEL[nivel] (y 2 de relleno si la palabra es de las largas), barajadas.
export function nuevoReto(texto, nivel, azar) {
  if (!Object.hasOwn(FICHAS_POR_NIVEL, nivel)) throw new Error(`Nivel desconocido: ${nivel}`);
  const letras = [...texto];
  const relleno = barajar([...RELLENO].filter((l) => !letras.includes(l)), azar)
    .slice(0, Math.max(FICHAS_POR_NIVEL[nivel] - letras.length, letras.length >= LETRAS_LARGA ? RELLENO_MINIMO_LARGA : 0));
  return {
    huecos: letras.map(() => null),
    fallos: 0,
    bandeja: bandejaDe([...letras, ...relleno], azar),
  };
}

// Los huecos que se pueden dejar en una palabra de COMPLETA según el nivel: cada uno es una lista de posiciones y las
// letras que la bandeja no puede llevar. Solo los que dejan relleno de sobra para llenar la bandeja.
export function huecosPosibles({ texto, evitar, parejas }, nivel) {
  if (!Object.hasOwn(HUECOS_POR_NIVEL, nivel)) throw new Error(`Nivel desconocido: ${nivel}`);
  const opciones = HUECOS_POR_NIVEL[nivel] === 1
    ? Object.entries(evitar).map(([i, prohibidas]) => [[Number(i)], prohibidas])
    : texto.length < 5 ? [] : Object.entries(parejas).map(([par, prohibidas]) => [par.split(',').map(Number), prohibidas]);
  return opciones
    .map(([posiciones, prohibidas]) => ({ posiciones, relleno: [...RELLENO].filter((l) => !prohibidas.includes(l) && !texto.includes(l)) }))
    .filter(({ posiciones, relleno }) => relleno.length >= FICHAS_COMPLETA - posiciones.length);
}

// Un reto de COMPLETA: la palabra con `abiertos` vacíos y, en la bandeja, solo sus letras más relleno que no forme otra palabra.
export function nuevoRetoCompleta(texto, { posiciones, relleno }, azar) {
  const huecos = [...texto].map((l, i) => (posiciones.includes(i) ? null : l));
  const letras = [...posiciones.map((i) => texto[i]), ...barajar(relleno, azar).slice(0, FICHAS_COMPLETA - posiciones.length)];
  return { huecos, fallos: 0, bandeja: bandejaDe(letras, azar) };
}

const CANDIDATAS_PRIMERA = PRIMERA.map(({ clave }) => ({ texto: clave })); // `elegirPalabras` pide objetos con `texto`: aquí es la clave

// Un reto de LA PRIMERA LETRA: un hueco y tres letras, la buena y dos trampas (ver `trampasDe`), barajadas.
export function nuevoRetoPrimera(clave, nivel, azar) {
  const palabra = PRIMERA.find((p) => p.clave === clave);
  return { huecos: [null], fallos: 0, bandeja: bandejaDe([clave[0], ...trampasDe(palabra, nivel, azar)], azar) };
}

// Una tanda de LA PRIMERA LETRA: palabras distintas (sus claves) sacadas del mazo de vistas. Las dos dificultades usan las mismas palabras.
export function nuevaTandaPrimera({ nivel = 'facil', azar = Math.random, retos = RETOS_POR_DEFECTO, vistas = [] } = {}) {
  const elegidas = elegirPalabras(CANDIDATAS_PRIMERA, vistas, retos, azar);
  const claves = elegidas.palabras.map((p) => p.texto);
  return {
    nivel, modo: 'primera', palabras: claves, indice: 0, terminada: false, conPista: 0, vistas: elegidas.vistas,
    reto: nuevoRetoPrimera(claves[0], nivel, azar),
    propuesta: elegir(PROPUESTAS_PRIMERA, azar),
  };
}

// Una tanda de COMPLETA: palabras distintas con huecos elegidos al azar (las que no admiten el nivel, no salen).
// `vistas`: las palabras ya vistas de COMPLETA; la tanda guarda en `vistas` las de después de empezarla.
export function nuevaTandaCompleta({ nivel = 'un-hueco', azar = Math.random, retos = RETOS_POR_DEFECTO, vistas = [] } = {}) {
  const validas = COMPLETA.map((p) => ({ texto: p.texto, huecos: huecosPosibles(p, nivel) })).filter((p) => p.huecos.length > 0);
  const elegidas = elegirPalabras(validas, vistas, retos, azar);
  const abiertos = elegidas.palabras.map((p) => elegir(p.huecos, azar));
  const textos = elegidas.palabras.map((p) => p.texto);
  return {
    nivel, modo: 'completa', palabras: textos, abiertos, indice: 0, terminada: false, conPista: 0, vistas: elegidas.vistas,
    reto: nuevoRetoCompleta(textos[0], abiertos[0], azar),
    propuesta: elegir(PROPUESTAS_COMPLETA, azar),
  };
}

// Una tanda del Taller: las palabras que reparte REPARTO para el nivel y los retos, de más fácil a más difícil.
// `vistas`: las palabras ya vistas del Taller; la tanda guarda en `vistas` las de después de empezarla.
export function nuevaTanda({ nivel = 'facil', azar = Math.random, retos = RETOS_POR_DEFECTO, vistas = [] } = {}) {
  const reparto = REPARTO[nivel]?.[retos];
  if (!reparto) throw new Error(`Sin reparto para el nivel ${nivel} y ${retos} retos`);
  let palabras = [];
  for (const grupo of GRUPOS.filter((g) => reparto[g])) {
    const elegidas = elegirPalabras(delGrupo(grupo), vistas, reparto[grupo], azar);
    palabras = [...palabras, ...elegidas.palabras.map((p) => p.texto)];
    vistas = elegidas.vistas;
  }
  return {
    nivel, palabras, indice: 0, terminada: false, conPista: 0, vistas,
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
    conPista: fuePista(tanda.reto),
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
  const conPista = pistasTrasReto(tanda);
  if (tanda.indice + 1 >= tanda.palabras.length) return { ...tanda, conPista, terminada: true };
  const indice = tanda.indice + 1;
  const palabra = tanda.palabras[indice];
  let reto;
  if (tanda.modo === 'completa') reto = nuevoRetoCompleta(palabra, tanda.abiertos[indice], azar);
  else if (tanda.modo === 'primera') reto = nuevoRetoPrimera(palabra, tanda.nivel, azar);
  else reto = nuevoReto(palabra, tanda.nivel, azar);
  return { ...tanda, conPista, indice, reto };
}

// Retos terminados: los que quedan atrás, y el actual si ya está completo.
export const retosHechos = (tanda) => tanda.indice + (retoCompleto(tanda) ? 1 : 0);
