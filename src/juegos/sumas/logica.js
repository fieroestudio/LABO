// LABO — Sube y baja (puerta Números y lógica): sumas y alguna resta moviendo pasajeros de un tren de dos vagones.
// Lógica pura (sin DOM, sin tiempos, sin guardado). Una tanda de 3, 5 u 8 retos (ajuste del rincón) con un orden fijo (REPARTO) en el que
// la resta sale «alguna vez»: nunca la primera ni dos seguidas. Una tanda es { indice, terminada, conPista, propuesta, tipos, usados, reto }.
// Un reto es { tipo, a, b, hechos, tarjetas, colocada, fallos }:
//   'suma'  { a, b }: el tren llega con `a` sentados y suben `b` pasajeros del andén, uno a uno (`hechos` ya subidos).
//   'resta' { a, b }: llega con `a` y bajan `b` (`hechos` ya bajados). Siempre baja el último sentado, para que no queden huecos en medio.
// Cuando han subido o bajado los `b`, se coloca la tarjeta del total (tres a elegir, en el orden guardado en `tarjetas` para que girar no lo cambie).
// `fallos` cuenta las tarjetas equivocadas; a 2 se enciende la pista. Todas las operaciones devuelven una tanda nueva.
// `azar` es una función () => número en [0, 1): se inyecta para poder probar.

import { RETOS_POR_DEFECTO } from '../../datos/ajustes.js';
import { barajar, elegir } from '../../datos/azar.js';
import { NIVELES } from '../../datos/progreso.js';
import { hayPista, pistasTrasReto } from '../../interfaz/pista.js';
import { ASIENTOS } from '../../interfaz/medidas-vagon.js';

// Los tipos de reto de la tanda según los retos que lleva. La resta, alguna vez: nunca la primera ni seguidas.
export const REPARTO = {
  3: ['suma', 'suma', 'resta'],
  5: ['suma', 'suma', 'resta', 'suma', 'suma'],
  8: ['suma', 'suma', 'resta', 'suma', 'suma', 'suma', 'resta', 'suma'],
};
export const PROPUESTAS = [
  'SUMA CON\nGARBANZOS:\n5 EN UNA MANO\nY 3 EN LA OTRA',
  'JUGAD A SUBIR\nY BAJAR PELUCHES\nDE UNA CAJA',
  'CUENTA LOS\nESCALONES DE\nTU ESCALERA',
  'REPARTE 10\nPINZAS EN\nDOS MONTONES',
];

// ---------- los retos de cada nivel ----------

const rango = (desde, hasta) => Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);
const pares = (as, bs, vale) => as.flatMap((a) => bs.map((b) => ({ a, b }))).filter(({ a, b }) => vale(a, b));

// Nunca `a` = 0 ni resultado 0; `b` ≥ 1 siempre.
const SUMAS = {
  'hasta-10-poco': pares(rango(1, 9), rango(1, 3), (a, b) => a + b <= 10),
  'hasta-10': pares(rango(1, 9), rango(1, 5), (a, b) => a + b <= 10),
  'pasar-10': pares(rango(6, 9), rango(2, 5), (a, b) => a + b >= 11 && a + b <= 14),
  'hasta-20': pares(rango(2, 18), rango(2, 9), (a, b) => a + b >= 11 && a + b <= 20),
};
const RESTAS = {
  'hasta-10-poco': pares(rango(2, 10), rango(1, 2), (a, b) => a > b),
  'hasta-10': pares(rango(2, 10), rango(1, 3), (a, b) => a > b),
  'pasar-10': pares(rango(11, 15), rango(1, 5), (a, b) => a - b >= ASIENTOS), // sin bajar de 10 (14 − 3)
  'hasta-20': pares(rango(11, 18), rango(2, 9), (a, b) => a > b && a - b < ASIENTOS), // cruzan el 10 (12 − 4)
};
const CANDIDATOS = { suma: SUMAS, resta: RESTAS };

// El total de un reto: lo que hay cuando han subido o bajado todos.
export const resultado = ({ tipo, a, b }) => (tipo === 'suma' ? a + b : a - b);

// Las tres tarjetas: la buena y dos errores reales. Suma: uno menos (contar otra vez el de partida) y uno más. Resta: uno más y la suma (sumó en vez de restar).
// Siempre distintas y positivas (a ≥ 1, b ≥ 1, a > b en la resta).
export const tarjetasDe = (reto) => {
  const total = resultado(reto);
  return reto.tipo === 'suma' ? [total, total - 1, total + 1] : [total, total + 1, reto.a + reto.b];
};

// Un reto del tipo pedido con (a, b) que no estén en `usados` (claves "a,b"); si ya salieron todos los de ese nivel, vale cualquiera.
export function nuevoReto(tipo, nivel, usados = [], azar = Math.random) {
  const todos = CANDIDATOS[tipo][nivel];
  const libres = todos.filter(({ a, b }) => !usados.includes(`${a},${b}`));
  const { a, b } = elegir(libres.length ? libres : todos, azar);
  const reto = { tipo, a, b };
  return { ...reto, hechos: 0, tarjetas: barajar(tarjetasDe(reto), azar), colocada: false, fallos: 0 };
}

const clave = ({ a, b }) => `${a},${b}`;

export function nuevaTanda({ azar = Math.random, retos = RETOS_POR_DEFECTO, nivel = NIVELES.sumas.porDefecto } = {}) {
  if (!REPARTO[retos] || !NIVELES.sumas.lista.includes(nivel)) throw new Error(`Tanda desconocida: ${retos} retos, nivel ${nivel}`);
  const tipos = REPARTO[retos];
  const reto = nuevoReto(tipos[0], nivel, [], azar);
  return { indice: 0, terminada: false, conPista: 0, propuesta: elegir(PROPUESTAS, azar), nivel, tipos, usados: [clave(reto)], reto };
}

const conReto = (tanda, cambios) => ({ ...tanda, reto: { ...tanda.reto, ...cambios } });

// ---------- lo que se ve del tren ----------

// Los sentados ahora: los de partida más los que subieron, o menos los que bajaron.
export const sentados = ({ tipo, a, hechos }) => (tipo === 'suma' ? a + hechos : a - hechos);
// ¿Hace falta el segundo vagón? Sí si en algún momento hay más de 10 sentados.
export const vagonesDe = ({ tipo, a, b }) => (Math.max(a, tipo === 'suma' ? a + b : a) > ASIENTOS ? 2 : 1);
// Cuántos faltan por subir o bajar.
export const faltan = ({ b, hechos }) => b - hechos;
export const retoCompleto = ({ reto }) => reto.colocada;
// ¿Toca elegir la tarjeta? (Ya han subido o bajado todos.)
export const paraTarjeta = ({ reto }) => faltan(reto) === 0;

// La frase fija de debajo de la tira: lo que hay y lo que sube o baja; luego, la pregunta.
export function consigna({ reto }) {
  if (paraTarjeta({ reto })) return '¿CUÁNTOS HAY?';
  const verbo = reto.tipo === 'suma' ? 'SUBE' : 'BAJA';
  return `HAY ${reto.a} · ${verbo}${reto.b > 1 ? 'N' : ''} ${reto.b}`;
}

// La cuenta escrita, siempre a la vista: "7 + 4 =" o "9 − 3 =" (signo menos de verdad).
export const cuenta = ({ tipo, a, b }) => `${a} ${tipo === 'suma' ? '+' : '−'} ${b} =`;

// ---------- subir, bajar y tarjetas ----------

// Sube (o baja) un pasajero. Si ya han subido o bajado todos, o el reto está hecho, no hace nada.
export const mover = (tanda) => (paraTarjeta(tanda) || tanda.reto.colocada ? tanda : conReto(tanda, { hechos: tanda.reto.hechos + 1 }));

// Coloca una tarjeta en el hueco: { tanda, acierto }. Una equivocada solo suma un fallo; antes de terminar de subir o bajar no pasa nada.
export function colocar(tanda, valor) {
  const { reto } = tanda;
  if (!paraTarjeta(tanda) || reto.colocada) return { tanda, acierto: false };
  if (valor !== resultado(reto)) return { tanda: conReto(tanda, { fallos: reto.fallos + 1 }), acierto: false };
  return { tanda: conReto(tanda, { colocada: true }), acierto: true };
}

// ---------- pista y mano fantasma ----------

// La pista, tras 2 fallos: los asientos que se movieron, [desde, hasta) contando de 0 desde el primero del primer vagón
// (los que subieron, o por donde bajaron). Nunca la tarjeta. null si no toca.
export function asientosPista({ reto }) {
  if (!reto.colocada && hayPista(reto)) return reto.tipo === 'suma' ? [reto.a, reto.a + reto.b] : [reto.a - reto.b, reto.a];
  return null;
}

// La jugada que enseña la mano fantasma, o null con el reto completo: { tipo: 'subir' | 'bajar' } o { tipo: 'tarjeta', valor }.
export function siguienteJugada(tanda) {
  const { reto } = tanda;
  if (reto.colocada) return null;
  if (paraTarjeta(tanda)) return { tipo: 'tarjeta', valor: resultado(reto) };
  return { tipo: reto.tipo === 'suma' ? 'subir' : 'bajar' };
}

// ---------- tanda ----------

// Pasa al reto siguiente; tras el último, la tanda queda terminada. Solo cuando el niño lo pide.
export function avanzar(tanda, azar = Math.random) {
  const indice = tanda.indice + 1;
  const conPista = pistasTrasReto(tanda);
  if (indice >= tanda.tipos.length) return { ...tanda, conPista, terminada: true };
  const reto = nuevoReto(tanda.tipos[indice], tanda.nivel, tanda.usados, azar);
  return { ...tanda, conPista, indice, reto, usados: [...tanda.usados, clave(reto)] };
}

export const totalRetos = (tanda) => tanda.tipos.length;
// Retos terminados: los que quedan atrás, y el actual si ya está completo.
export const retosHechos = (tanda) => tanda.indice + (retoCompleto(tanda) ? 1 : 0);
