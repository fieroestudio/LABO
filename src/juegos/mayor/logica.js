// LABO — Mayor o menor (puerta Números y lógica): dos números y un hueco entre ellos; el niño arrastra al hueco el signo >, < o =.
// Lógica pura (sin DOM, sin tiempos, sin guardado). `azar` es una función () => número en [0, 1): se inyecta para poder probar.
// Una tanda es { indice, terminada, conPista, propuesta, nivel, signos, usados, reto }. `signos` es el signo de cada reto, decidido al empezar la tanda
// (así se reparten los =, y nunca salen tres seguidos iguales). Un reto es { a, b, signo, colocada, fallos }: `a` a la izquierda, `b` a la derecha.

import { RETOS_POR_DEFECTO } from '../../datos/ajustes.js';
import { barajar, elegir, entero } from '../../datos/azar.js';
import { NIVELES } from '../../datos/progreso.js';
import { hayPista, pistasTrasReto } from '../../interfaz/pista.js';

export const PROPUESTAS = [
  '¿QUIÉN ES MÁS ALTO\nEN CASA?',
  '¿HAY MÁS SILLAS O\nMÁS PLATOS EN LA MESA?',
  'BUSCA DOS COSAS QUE\nTENGAN LAS MISMAS PATAS',
];

export const SIGNOS = ['>', '<', '='];

// Entre qué números salen los retos de cada nivel (desde, hasta, ambos incluidos).
export const RANGO = { vagones: [0, 10], 'hasta-29': [0, 29], decenas: [10, 99], cien: [90, 120] };

// Cuántos = lleva una tanda según sus retos ([mínimo, máximo]; el primer reto nunca es =). El resto, mitad > y mitad < (con uno de diferencia como mucho).
export const REPARTO = { 3: [0, 1], 5: [1, 1], 8: [2, 2] };

const MAXIMO_SEGUIDOS = 2; // nunca tres retos seguidos con el mismo signo

// Cuántos retos de cada tanda son del nivel siguiente (solo cuando le va bien: `conDificiles`). Nunca el primero, nunca con = y, en 8, nunca seguidos.
export const DIFICILES = { 3: 1, 5: 1, 8: 2 };

const entre = (desde, hasta, azar) => desde + entero(hasta - desde + 1, azar);
const rango = (desde, hasta) => Array.from({ length: Math.max(0, hasta - desde) }, (_, i) => desde + i); // [desde, hasta)

// ---------- el signo de cada reto ----------

const hayTresSeguidos = (signos) => signos.some((s, i) => i >= MAXIMO_SEGUIDOS && signos.slice(i - MAXIMO_SEGUIDOS, i + 1).every((x) => x === s));

function signosDeTanda(retos, azar) {
  const [minimo, maximo] = REPARTO[retos];
  const iguales = entre(minimo, maximo, azar);
  const resto = retos - iguales;
  for (let intento = 0; intento < 200; intento++) {
    const mayores = Math.floor(resto / 2) + (resto % 2 && azar() < 0.5 ? 1 : 0);
    const distintos = barajar([...Array(mayores).fill('>'), ...Array(resto - mayores).fill('<')], azar);
    const posiciones = new Set(barajar(rango(1, retos), azar).slice(0, iguales)); // el primero nunca es =
    const signos = Array.from({ length: retos }, (_, i) => (posiciones.has(i) ? '=' : distintos.pop()));
    if (!hayTresSeguidos(signos)) return signos;
  }
  throw new Error(`No se pudo repartir los signos de ${retos} retos`);
}

// ---------- los números de cada reto ----------

// ¿Es de las que engañan? El menor tiene las unidades más altas que el mayor (29 y 31, 34 y 43): quien mira solo las unidades se equivoca.
export const esTrampa = (a, b) => {
  const [menor, mayor] = a < b ? [a, b] : [b, a];
  return Math.floor(menor / 10) !== Math.floor(mayor / 10) && menor % 10 > mayor % 10;
};

// Un par [menor, mayor] con el menor en la decena `dm` y el mayor en la `dM` (`dM` ≥ `dm`), sin salirse de [desde, hasta].
function parEnDecenas(dm, dM, [desde, hasta], azar) {
  for (let intento = 0; intento < 50; intento++) {
    const menor = entre(Math.max(desde, dm * 10), Math.min(hasta, dm * 10 + 9), azar);
    const mayor = entre(Math.max(desde, dM * 10), Math.min(hasta, dM * 10 + 9), azar);
    if (menor < mayor) return [menor, mayor];
  }
  return [dm * 10, dM * 10 + 9];
}

// Un par [menor, mayor] con trampa: decenas distintas y el menor con más unidades (el 29 y el 31).
function parTrampa(dm, dM, limites, azar) {
  for (let intento = 0; intento < 50; intento++) {
    const par = parEnDecenas(dm, dM, limites, azar);
    if (esTrampa(...par)) return par;
  }
  return parEnDecenas(dm, dM, limites, azar);
}

const GENERADORES = {
  vagones(azar) {
    const [x, y] = barajar(Array.from({ length: 11 }, (_, i) => i), azar);
    return x < y ? [x, y] : [y, x];
  },
  // Una cifra contra dos (9 y 15), la misma decena (24 y 28) o decenas distintas (18 y 21).
  'hasta-29': (azar) => {
    const limites = RANGO['hasta-29'];
    const tipo = elegir(['cifras', 'misma', 'distintas'], azar);
    if (tipo === 'cifras') return [entre(0, 9, azar), entre(10, 29, azar)];
    if (tipo === 'misma') { const d = entre(0, 2, azar); return parEnDecenas(d, d, limites, azar); }
    const dm = entre(0, 1, azar);
    return parEnDecenas(dm, dm + 1, limites, azar);
  },
  // Casi siempre con trampa: la decena menor con unidades mayores (29 y 31, 48 y 52), las cifras al revés (34 y 43), o la misma decena.
  decenas: (azar) => {
    const limites = RANGO.decenas;
    const tipo = elegir(['trampa', 'trampa', 'trampa', 'reves', 'reves', 'misma', 'distintas'], azar);
    if (tipo === 'trampa') { const dm = entre(1, 8, azar); return parTrampa(dm, dm + 1, limites, azar); } // la decena de al lado: 29 y 31, 48 y 52
    if (tipo === 'reves') { const [x, y] = barajar(Array.from({ length: 9 }, (_, i) => i + 1), azar); return x < y ? [x * 10 + y, y * 10 + x] : [y * 10 + x, x * 10 + y]; }
    if (tipo === 'misma') { const d = entre(1, 9, azar); return parEnDecenas(d, d, limites, azar); }
    const dm = entre(1, 8, azar);
    return parEnDecenas(dm, entre(dm + 1, 9, azar), limites, azar);
  },
  // Pasar 100: 99 y 101, 110 y 101, 100 y 99, 109 y 111, y el 120.
  cien: (azar) => {
    const limites = RANGO.cien;
    const tipo = elegir(['cruza100', 'cruza100', 'cruza110', 'cruza110', 'misma', 'ciento-veinte'], azar);
    if (tipo === 'cruza100') return parTrampa(9, 10, limites, azar);
    if (tipo === 'cruza110') return parTrampa(10, 11, limites, azar);
    if (tipo === 'ciento-veinte') return [entre(110, 119, azar), 120];
    const d = elegir([9, 10, 11], azar);
    return parEnDecenas(d, d, limites, azar);
  },
};

// Dos números iguales (para el =).
const igual = (nivel, azar) => {
  const [desde, hasta] = RANGO[nivel];
  const n = entre(nivel === 'vagones' ? 1 : desde, hasta, azar); // un vagón vacío contra otro vacío no enseña nada
  return [n, n];
};

// El nivel de arriba (null en el último: PASAR 100 no tiene). El de CON VAGONES pasa a HASTA 29: sin vagones y sin puntos en los signos.
const nivelSiguiente = (nivel) => NIVELES.mayor.lista[NIVELES.mayor.lista.indexOf(nivel) + 1] ?? null;

// Los retos difíciles de la tanda: sus posiciones entre las de signo > o <, sin el primero y sin dos pegados.
function posicionesDificiles(signos, azar) {
  const posiciones = [];
  for (let n = DIFICILES[signos.length]; n > 0; n--) {
    const libres = rango(1, signos.length).filter((i) => signos[i] !== '=' && posiciones.every((p) => Math.abs(p - i) > 1));
    if (!libres.length) break;
    posiciones.push(elegir(libres, azar));
  }
  return posiciones;
}

// El nivel de cada reto de la tanda: el suyo, salvo los difíciles (si hay `conDificiles` y existe nivel siguiente).
function nivelesDeTanda(nivel, signos, conDificiles, azar) {
  const arriba = nivelSiguiente(nivel);
  const dificiles = conDificiles && arriba ? posicionesDificiles(signos, azar) : [];
  return signos.map((_, i) => (dificiles.includes(i) ? arriba : nivel));
}

const claveDe = (a, b) => [Math.min(a, b), Math.max(a, b)].join(',');

// Un reto con ese signo cuyo par no esté en `usados` (claves del par sin orden); si no hay manera, vale cualquiera.
export function nuevoReto(signo, nivel, usados = [], azar = Math.random) {
  let a;
  let b;
  for (let intento = 0; intento < 30; intento++) {
    if (signo === '=') [a, b] = igual(nivel, azar);
    else {
      const [menor, mayor] = GENERADORES[nivel](azar);
      [a, b] = signo === '>' ? [mayor, menor] : [menor, mayor];
    }
    if (!usados.includes(claveDe(a, b))) break;
  }
  return { a, b, signo, nivel, colocada: false, fallos: 0 };
}

// Cada reto lleva su `nivel` y `deOtroNivel` (el difícil: no cuenta para la dificultad automática). `tanda.nivel` es el del niño.
const retoDeTanda = (tanda, indice, usados, azar) => ({ ...nuevoReto(tanda.signos[indice], tanda.niveles[indice], usados, azar), deOtroNivel: tanda.niveles[indice] !== tanda.nivel });

export function nuevaTanda({ azar = Math.random, retos = RETOS_POR_DEFECTO, nivel = NIVELES.mayor.porDefecto, conDificiles = false } = {}) {
  if (!REPARTO[retos] || !RANGO[nivel]) throw new Error(`Tanda desconocida: ${retos} retos, nivel ${nivel}`);
  const signos = signosDeTanda(retos, azar);
  const niveles = nivelesDeTanda(nivel, signos, conDificiles, azar);
  const tanda = { indice: 0, terminada: false, conPista: 0, propuesta: elegir(PROPUESTAS, azar), nivel, signos, niveles };
  const reto = retoDeTanda(tanda, 0, [], azar);
  return { ...tanda, usados: [claveDe(reto.a, reto.b)], reto };
}

// ---------- jugar ----------

export const retoCompleto = ({ reto }) => reto.colocada;

// La frase fija de debajo de la tira.
export const consigna = () => 'PON EL SIGNO';

// Suelta un signo en el hueco: { tanda, acierto }. Uno equivocado solo suma un fallo; con el reto hecho no pasa nada.
export function soltar(tanda, signo) {
  const { reto } = tanda;
  if (reto.colocada || !SIGNOS.includes(signo)) return { tanda, acierto: false };
  if (signo !== reto.signo) return { tanda: { ...tanda, reto: { ...reto, fallos: reto.fallos + 1 } }, acierto: false };
  return { tanda: { ...tanda, reto: { ...reto, colocada: true } }, acierto: true };
}

// ---------- pista y por qué (dónde mirar, nunca el signo) ----------

// Las cifras que se marcan en cada número: la primera, de izquierda a derecha y alineando a la derecha, que es distinta (las decenas del 29 y el 31,
// las unidades del 24 y el 28). Si uno tiene más cifras (9 y 15, 101 y 99), las que le sobran por la izquierda. Si son iguales, todas las de los dos.
export function cifrasPista(a, b) {
  const [sa, sb] = [String(a), String(b)];
  const todas = (s) => rango(0, s.length);
  if (sa === sb) return { a: todas(sa), b: todas(sb) };
  if (sa.length !== sb.length) {
    const sobran = Math.abs(sa.length - sb.length);
    return sa.length > sb.length ? { a: rango(0, sobran), b: [] } : { a: [], b: rango(0, sobran) };
  }
  const primera = [...sa].findIndex((c, i) => c !== sb[i]);
  return { a: [primera], b: [primera] };
}

// Los asientos que se marcan en los vagones: los pasajeros que sobran en el más lleno (del número menor al mayor); si son iguales, todos los de los dos.
export function asientosPista(a, b) {
  if (a === b) return { a: rango(0, a), b: rango(0, b) };
  return a > b ? { a: rango(b, a), b: [] } : { a: [], b: rango(a, b) };
}

// Tras 2 fallos, o con el reto hecho (el «por qué»), qué marcar: { tipo: 'asientos' | 'cifras', a, b } (índices de asiento o de cifra de cada número). Nunca el signo.
export function marca({ reto }) {
  if (!reto.colocada && !hayPista(reto)) return null;
  return reto.nivel === 'vagones' ? { tipo: 'asientos', ...asientosPista(reto.a, reto.b) } : { tipo: 'cifras', ...cifrasPista(reto.a, reto.b) };
}

// La jugada que enseña la mano fantasma: arrastrar el signo bueno al hueco. null con el reto hecho.
export const siguienteJugada = ({ reto }) => (reto.colocada ? null : { tipo: 'signo', valor: reto.signo });

// ---------- tanda ----------

// Pasa al reto siguiente; tras el último, la tanda queda terminada. Solo cuando el niño lo pide.
export function avanzar(tanda, azar = Math.random) {
  const indice = tanda.indice + 1;
  const conPista = pistasTrasReto(tanda);
  if (indice >= tanda.signos.length) return { ...tanda, conPista, terminada: true };
  const reto = retoDeTanda(tanda, indice, tanda.usados, azar);
  return { ...tanda, conPista, indice, reto, usados: [...tanda.usados, claveDe(reto.a, reto.b)] };
}

export const totalRetos = (tanda) => tanda.signos.length;
// Retos terminados: los que quedan atrás, y el actual si ya está completo.
export const retosHechos = (tanda) => tanda.indice + (retoCompleto(tanda) ? 1 : 0);
// Los retos que cuentan para la dificultad automática: todos menos los del nivel siguiente.
export const retosPropios = (tanda) => tanda.niveles.filter((nivel) => nivel === tanda.nivel).length;
