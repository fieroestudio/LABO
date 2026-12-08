// LABO — Tren de decenas (puerta Números y lógica): cinco tipos de reto con vagones de 10 y pasajeros sueltos.
// Lógica pura (sin DOM, sin tiempos, sin guardado). Una tanda de 3, 5 u 8 (ajuste del rincón) con los tipos en orden aleatorio (`tiposDeTanda`): leer, hacer y 1 o 2
// "uno más" con cambio de decena (uno por encima de 99, salvo con tope 99). El nivel 'decenas' (el último) añade un "diez más" y el camino de números.
// Una tanda es { indice, terminada, propuesta, tipos, usados, reto }; `usados` son los números ya vistos (no se repite ninguno).
// El reto en curso depende de su `tipo`:
//   'leer'            { tipo, numero, tarjetas, colocada, fallos }: el tren llega con `numero`; se coloca la tarjeta que lo dice.
//   'decena' | 'cien' { tipo, inicio, subido, tarjetas, colocada, fallos }: se sube un pasajero y se coloca la tarjeta de inicio + 1.
//   'diez'            { tipo, inicio, subido, tarjetas, colocada, fallos }: se sube un vagón lleno y se coloca la tarjeta de inicio + 10 (`subido` = el vagón ya subió).
//   'camino'          { tipo, fila, respuesta, tarjetas, colocada, fallos }: sin tren; `fila` son 4 números con un hueco (null) y se coloca el que falta.
//   'hacer'           { tipo, objetivo, vagones, sueltos, completado, fallos }: se monta `objetivo` con vagones llenos y pasajeros y se pulsa LISTO.
// `fallos` cuenta las tarjetas equivocadas colocadas, o los LISTO con el tren mal (a 2 se enciende la pista).
// `tarjetas` son 3 números en el orden en que se enseñan (se guarda para que girar no lo cambie).
// Todas las operaciones devuelven una tanda nueva; la que reciben no se toca.
// `azar` es una función () => número en [0, 1): se inyecta para poder probar.

import { RETOS_POR_DEFECTO } from '../../datos/ajustes.js';
import { NIVELES } from '../../datos/progreso.js';
import { barajar, elegir, entero } from '../../datos/azar.js';
import { hayPista, pistasTrasReto } from '../../interfaz/pista.js';
import { ASIENTOS } from '../../interfaz/medidas-vagon.js'; // asientos de cada vagón (2 filas de 5)

export { ASIENTOS };
export const VAGONES = 10;  // vagones llenos que forman un tren completo (100)
// El orden de la tanda es al azar (`tiposDeTanda`): 1 o 2 "uno más" con cambio de decena, nunca seguidos ni el 'cien' el primero.
export const TAMANOS = [3, 5, 8]; // retos por tanda (ajuste del rincón)
const MAX_VAGONES = VAGONES - 1; // nueve: el décimo sería un tren completo
export const PROPUESTAS = [
  'HAZ MONTONES\nDE 10\nCON PINZAS\nO GARBANZOS',
  'BUSCA LA\nPÁGINA 100\nDE UN LIBRO\nY PASA UNA',
  'CONTAD DE\n10 EN 10\nDANDO\nPALMADAS',
  'MIRA LOS\nNÚMEROS\nDE LOS PORTALES\nDE TU CALLE',
];

const PASOS_100 = [99, 100, 109, 119]; // los "uno más" por encima de 99 (los que más cuestan)

// ---------- el orden de la tanda ----------

const RELLENO = ['hacer', 'leer'];                       // lo que ocupa los huecos que no son "uno más" (hasta 120)
const RELLENO_DECENAS = ['camino', 'leer', 'camino', 'hacer']; // y en el nivel 'decenas' (además de un único 'diez')

// Los tipos de la tanda en orden aleatorio. Siempre 1 o 2 "uno más" (si hay 'cien', uno de ellos; con tope 99 todos son 'decena'), sin dos seguidos
// y sin 'cien' en el primer puesto (el más difícil). En el nivel 'decenas', un 'diez' como mucho, y 'camino' en cada tanda. Con 3 retos, ese nivel lleva un solo "uno más".
export function tiposDeTanda(retos, hasta, azar = Math.random) {
  const decenas = hasta === 'decenas';
  const n = decenas && retos === 3 ? 1 : elegir([1, 2], azar);
  const unoMas = (hasta === 99 ? ['decena', 'decena'] : ['cien', 'decena']).slice(0, n);
  const huecos = retos - n;
  const inicio = entero(RELLENO.length, azar);
  const otros = barajar(decenas
    ? ['diez', ...Array.from({ length: huecos - 1 }, (_, i) => RELLENO_DECENAS[i % RELLENO_DECENAS.length])]
    : Array.from({ length: huecos }, (_, i) => RELLENO[(i + inicio) % RELLENO.length]), azar);
  const sitios = []; // dónde puede ir el "uno más": un puesto, o dos con al menos un hueco entre ellos
  for (let i = 0; i < retos; i++) {
    if (n === 1 && !(unoMas[0] === 'cien' && i === 0)) sitios.push([i]);
    for (let j = i + 2; n === 2 && j < retos; j++) sitios.push([i, j]);
  }
  const sitio = elegir(sitios, azar);
  const suyos = n === 2 && sitio[0] === 0 ? [...unoMas].reverse() : barajar(unoMas, azar); // el 'cien' nunca de primero
  return Array.from({ length: retos }, (_, i) => (sitio.includes(i) ? suyos[sitio.indexOf(i)] : otros.shift()));
}

// ---------- el número, en palabras y en vagones ----------

const UNIDADES = ['CERO', 'UNO', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE'];
const ESPECIALES = { 10: 'DIEZ', 11: 'ONCE', 12: 'DOCE', 13: 'TRECE', 14: 'CATORCE', 15: 'QUINCE' };
const DIECI = { 6: 'DIECISÉIS', 7: 'DIECISIETE', 8: 'DIECIOCHO', 9: 'DIECINUEVE' };
const VEINTI = { 1: 'VEINTIUNO', 2: 'VEINTIDÓS', 3: 'VEINTITRÉS', 4: 'VEINTICUATRO', 5: 'VEINTICINCO', 6: 'VEINTISÉIS', 7: 'VEINTISIETE', 8: 'VEINTIOCHO', 9: 'VEINTINUEVE' };
const DECENAS = { 3: 'TREINTA', 4: 'CUARENTA', 5: 'CINCUENTA', 6: 'SESENTA', 7: 'SETENTA', 8: 'OCHENTA', 9: 'NOVENTA' };

// El número en letras, en mayúsculas, de 0 a 199.
export function nombre(n) {
  if (!Number.isInteger(n) || n < 0 || n > 199) throw new Error(`Número fuera de 0–199: ${n}`);
  if (n >= 100) return n === 100 ? 'CIEN' : `CIENTO ${nombre(n - 100)}`;
  const [d, u] = [Math.floor(n / 10), n % 10];
  if (d === 0) return UNIDADES[u];
  if (d === 1) return ESPECIALES[n] ?? DIECI[u];
  if (d === 2) return u === 0 ? 'VEINTE' : VEINTI[u];
  return u === 0 ? DECENAS[d] : `${DECENAS[d]} Y ${UNIDADES[u]}`;
}

// Lo que dibuja la pantalla: trenes completos (de 100), vagones llenos (de 10) y pasajeros en el vagón abierto.
export const partes = (n) => ({
  trenes: Math.floor(n / (ASIENTOS * VAGONES)),
  vagonesLlenos: Math.floor(n / ASIENTOS) % VAGONES,
  sueltos: n % ASIENTOS,
});

// ---------- retos ----------

// Las dos tarjetas equivocadas de "inicio + 1": errores reales de escritura (veintidiez, olvidar la decena, ciento uno como 1001…).
function equivocadas(inicio) {
  const tabla = { 100: [1001, 110], 109: [10010, 100], 119: [10020, 110] };
  if (tabla[inicio]) return tabla[inicio];
  const decena = Math.floor(inicio / 10); // cambio de decena por debajo de 100: X9 → (X+1)0 se escribe mal como X10 o como X0
  return [Number(`${decena}10`), decena * 10];
}

// El número que hay que acabar viendo (o armando): la respuesta del reto.
// Los retos de sumar al tren (uno o diez): 'decena', 'cien' y 'diez'; en la pantalla se ve "29 + 1 = [hueco]".
export const esUnoMas = ({ tipo }) => tipo === 'decena' || tipo === 'cien' || tipo === 'diez';
export const resultado = (reto) => ({ leer: reto.numero, hacer: reto.objetivo, camino: reto.respuesta, diez: reto.inicio + 10 }[reto.tipo] ?? reto.inicio + 1);
// Los números que enseña un reto, para no repetirlos en la tanda.
function numerosDe(reto) {
  if (esUnoMas(reto)) return [reto.inicio, resultado(reto)];
  return reto.tipo === 'camino' ? reto.fila.map((n) => n ?? reto.respuesta) : [resultado(reto)];
}

const CIFRAS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const DECENAS_LEER = [2, 3, 4, 5, 6, 7, 8];

// Un reto del tipo pedido ('leer', 'hacer', 'decena' o 'cien') con números que no estén en `usados`.
export function nuevoReto(tipo, usados = [], azar = Math.random) {
  const libres = (candidatos, numeros) => candidatos.filter((c) => !numeros(c).some((n) => usados.includes(n)));
  if (tipo === 'hacer') {
    const objetivo = elegir(libres(Array.from({ length: 49 }, (_, i) => i + 11).filter((n) => n % 10 !== 0), (n) => [n]), azar);
    return { tipo, objetivo, vagones: 0, sueltos: 0, completado: false, fallos: 0 };
  }
  if (tipo === 'leer') { // las unidades distintas de la decena, para que la cifra invertida sea otro número
    const posibles = DECENAS_LEER.flatMap((d) => CIFRAS.filter((u) => u !== d).map((u) => d * 10 + u));
    const numero = elegir(libres(posibles, (n) => [n]), azar);
    const [d, u] = [Math.floor(numero / 10), numero % 10];
    return { tipo, numero, tarjetas: barajar([numero, u * 10 + d, d * 100 + u], azar), colocada: false, fallos: 0 }; // 34 → 43 (invertida) y 304 (la decena escrita como suena)
  }
  if (tipo === 'diez') { // 11–89 sin decenas exactas; de 91 a 99 (la suma pasa de 100) solo uno por tanda
    const pasaDe100 = usados.some((n) => n > 90 && n < 100 && usados.includes(n + 10)); // ya salió un 'diez' de 91 a 99
    const posibles = Array.from({ length: pasaDe100 ? 79 : 89 }, (_, i) => i + 11).filter((n) => n % 10 !== 0);
    const inicio = elegir(libres(posibles, (n) => [n, n + 10]), azar);
    return { tipo, inicio, subido: false, tarjetas: barajar([inicio + 10, inicio + 1, inicio + 11], azar), colocada: false, fallos: 0 }; // 34 + 10: 44, y 35 (sumó uno) o 45 (sumó once)
  }
  if (tipo === 'camino') { // X8, X9, hueco, (X+1)1: falta el cambio de decena
    const decena = elegir(libres(CIFRAS, (d) => [d * 10 + 8, d * 10 + 9, d * 10 + 10, d * 10 + 11]), azar);
    const antes = decena * 10 + 9;
    return { tipo, fila: [antes - 1, antes, null, antes + 2], respuesta: antes + 1, tarjetas: barajar([antes + 1, ...equivocadas(antes)], azar), colocada: false, fallos: 0 };
  }
  const inicio = elegir(libres(tipo === 'cien' ? PASOS_100 : [19, 29, 39, 49, 59, 69, 79, 89], (n) => [n, n + 1]), azar);
  return { tipo, inicio, subido: false, tarjetas: barajar([inicio + 1, ...equivocadas(inicio)], azar), colocada: false, fallos: 0 };
}

// `hasta`: el nivel (99, 120 o 'decenas'; el de `NIVELES.tren`).
export function nuevaTanda({ azar = Math.random, retos = RETOS_POR_DEFECTO, hasta = NIVELES.tren.porDefecto } = {}) {
  if (!TAMANOS.includes(retos) || !NIVELES.tren.lista.includes(hasta)) throw new Error(`Tanda desconocida: ${retos} retos, nivel ${hasta}`);
  const tipos = tiposDeTanda(retos, hasta, azar);
  const reto = nuevoReto(tipos[0], [], azar);
  return { indice: 0, terminada: false, conPista: 0, propuesta: elegir(PROPUESTAS, azar), tipos, usados: numerosDe(reto), reto };
}

const conReto = (tanda, cambios) => ({ ...tanda, reto: { ...tanda.reto, ...cambios } });
const enTren = ({ vagones, sueltos }) => vagones * ASIENTOS + sueltos; // lo que lleva el tren que se está armando

export const retoCompleto = ({ reto }) => Boolean(reto.colocada || reto.completado);

// La frase fija de debajo de la tira: lo que hay que hacer ahora.
export function consigna({ reto }) {
  if (reto.tipo === 'leer') return '¿CUÁNTOS PASAJEROS HAY?';
  if (reto.tipo === 'hacer') return `SUBE ${reto.objetivo} PASAJEROS`;
  if (reto.tipo === 'camino') return '¿QUÉ NÚMERO FALTA?';
  if (reto.subido) return '¿Y AHORA CUÁNTOS HAY?';
  return reto.tipo === 'diez' ? 'SUBE UN VAGÓN LLENO' : 'SUBE UN PASAJERO';
}

// ---------- lo que se ve del tren ----------

// El número que lleva el tren en pantalla en los retos con tren que no son "hacer": el que se lee, o el de antes / el de después de subir.
export const numeroEnTren = (reto) => (reto.tipo === 'leer' ? reto.numero : reto.subido ? resultado(reto) : reto.inicio);

// ¿Se ve el vagón abierto? Fuera de "hacer" se oculta (conserva su sitio) si está vacío y no se está llenando: tras 29 + 1 ya es un lleno más.
// Pero mientras falta subir el pasajero ('decena' y 'cien') tiene que verse siempre: es donde se sube (100 + 1 lo tiene vacío).
export const seVeElAbierto = (reto, llenando = false) => reto.tipo === 'hacer' || llenando || ((reto.tipo === 'decena' || reto.tipo === 'cien') && !reto.subido) || partes(numeroEnTren(reto)).sueltos > 0;

// ¿Se quita la pegatina «100» del tren? Con "99 + 1" el tren de diez vagones es la respuesta: hasta que se responde, no lleva el rótulo.
export const sinRotulo100 = (reto) => esUnoMas(reto) && !retoCompleto({ reto }) && resultado(reto) === 100;

// ---------- uno más ('decena' y 'cien') ----------


// Sube un pasajero (o, en 'diez', un vagón lleno). Solo se puede subir uno: la segunda vez (o en otro tipo de reto) no hace nada.
export const subir = (tanda) => (!esUnoMas(tanda.reto) || tanda.reto.subido ? tanda : conReto(tanda, { subido: true }));

// ¿El pasajero que sube llena el vagón abierto? (Entonces el vagón se encoge y se va con los llenos.)
export const llenaElVagon = (tanda) => partes(tanda.reto.inicio).sueltos === ASIENTOS - 1;

// ---------- tarjetas ('leer' y 'uno más') ----------

// Coloca una tarjeta en el hueco: { tanda, acierto }. Una equivocada solo suma un fallo; antes de subir no pasa nada.
export function colocar(tanda, valor) {
  const { reto } = tanda;
  const puede = reto.tipo === 'leer' || reto.tipo === 'camino' || reto.subido;
  if (!puede || reto.colocada) return { tanda, acierto: false };
  if (valor !== resultado(reto)) return { tanda: conReto(tanda, { fallos: reto.fallos + 1 }), acierto: false };
  return { tanda: conReto(tanda, { colocada: true }), acierto: true };
}

// ---------- hacer ----------

// Pone una pieza en el tren: 'vagon' (de 10) o 'pasajero'. El pasajero número 10 llena el vagón abierto: pasa a ser un vagón.
export function poner(tanda, pieza) {
  const { reto } = tanda;
  if (reto.tipo !== 'hacer' || reto.completado) return tanda;
  if (pieza === 'vagon') return reto.vagones < MAX_VAGONES ? conReto(tanda, { vagones: reto.vagones + 1 }) : tanda;
  if (reto.sueltos < ASIENTOS - 1) return conReto(tanda, { sueltos: reto.sueltos + 1 });
  return reto.vagones < MAX_VAGONES ? conReto(tanda, { vagones: reto.vagones + 1, sueltos: 0 }) : tanda;
}

// Baja una pieza del tren (vuelve al andén): 'vagon' (el último) o 'pasajero' (sentado).
export function quitar(tanda, pieza) {
  const { reto } = tanda;
  if (reto.tipo !== 'hacer' || reto.completado) return tanda;
  if (pieza === 'vagon') return reto.vagones > 0 ? conReto(tanda, { vagones: reto.vagones - 1 }) : tanda;
  return reto.sueltos > 0 ? conReto(tanda, { sueltos: reto.sueltos - 1 }) : tanda;
}

// LISTO: { tanda, acierto }. Si el tren no lleva el objetivo solo suma un fallo.
export function listo(tanda) {
  const { reto } = tanda;
  if (reto.tipo !== 'hacer' || reto.completado) return { tanda, acierto: false };
  if (enTren(reto) !== reto.objetivo) return { tanda: conReto(tanda, { fallos: reto.fallos + 1 }), acierto: false };
  return { tanda: conReto(tanda, { completado: true }), acierto: true };
}

// ---------- pista y mano fantasma ----------

// La pista, tras 2 fallos: dónde mirar, nunca la respuesta ni si hay que poner o quitar. null si no toca.
//   'vagones': los vagones llenos del tren (cuenta las decenas). 'sueltos': los pasajeros del vagón abierto. 'fila': la fila del camino.
// En "camino" no hay tren: se rodea la fila de números. En "hacer", los vagones si las decenas están mal y, si no, los pasajeros; con las tarjetas, siempre los vagones.
export function pista(tanda) {
  const { reto } = tanda;
  if (retoCompleto(tanda) || !hayPista(reto)) return null;
  if (reto.tipo === 'hacer') return reto.vagones === Math.floor(reto.objetivo / ASIENTOS) ? 'sueltos' : 'vagones';
  return reto.tipo === 'camino' ? 'fila' : 'vagones';
}

// La jugada que enseña la mano fantasma, o null con el reto completo:
//   { tipo: 'pasajero' } | { tipo: 'tarjeta', valor } | { tipo: 'vagon' } | { tipo: 'quitar', pieza } | { tipo: 'listo' }
export function siguienteJugada(tanda) {
  const { reto } = tanda;
  if (retoCompleto(tanda)) return null;
  if (reto.tipo === 'hacer') {
    const [vagones, sueltos] = [Math.floor(reto.objetivo / ASIENTOS), reto.objetivo % ASIENTOS];
    if (reto.vagones !== vagones) return reto.vagones < vagones ? { tipo: 'vagon' } : { tipo: 'quitar', pieza: 'vagon' };
    if (reto.sueltos !== sueltos) return reto.sueltos < sueltos ? { tipo: 'pasajero' } : { tipo: 'quitar', pieza: 'pasajero' };
    return { tipo: 'listo' };
  }
  if (reto.tipo === 'leer' || reto.tipo === 'camino' || reto.subido) return { tipo: 'tarjeta', valor: resultado(reto) };
  return { tipo: reto.tipo === 'diez' ? 'vagon' : 'pasajero' };
}

// ---------- tanda ----------

// Pasa al reto siguiente; tras el último, la tanda queda terminada. Solo cuando el niño lo pide.
export function avanzar(tanda, azar = Math.random) {
  const indice = tanda.indice + 1;
  const conPista = pistasTrasReto(tanda);
  if (indice >= tanda.tipos.length) return { ...tanda, conPista, terminada: true };
  const reto = nuevoReto(tanda.tipos[indice], tanda.usados, azar);
  return { ...tanda, conPista, indice, reto, usados: [...tanda.usados, ...numerosDe(reto)] };
}

// Retos de la tanda.
export const totalRetos = (tanda) => tanda.tipos.length;

// Retos terminados: los que quedan atrás, y el actual si ya está completo.
export const retosHechos = (tanda) => tanda.indice + (retoCompleto(tanda) ? 1 : 0);
