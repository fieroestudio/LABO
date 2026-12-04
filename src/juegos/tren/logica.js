// LABO — Tren de decenas (puerta Números y lógica): sube un pasajero y coloca la tarjeta con el número nuevo.
// Lógica pura (sin DOM, sin tiempos, sin guardado). Solo "uno más": cambio de decena, sin cambio, y pasar de 100.
// Una tanda es { indice, terminada, propuesta, tipos, usados, reto }; el reto en curso es
// { inicio, subido, tarjetas, colocada }: `tarjetas` son 3 números en el orden en que se enseñan (se guarda para que girar no lo cambie).
// Todas las operaciones devuelven una tanda nueva; la que reciben no se toca.
// `azar` es una función () => número en [0, 1): se inyecta para poder probar.

export const ASIENTOS = 10; // asientos de cada vagón (2 filas de 5)
export const VAGONES = 10;  // vagones llenos que forman un tren completo (100)
const TIPOS = ['decena', 'decena', 'decena', 'sin', 'cien']; // lo que hay en una tanda; el "sin cambio" cambia de sitio entre los cuatro primeros
export const RETOS_POR_TANDA = TIPOS.length;
export const PROPUESTAS = [
  'HAZ MONTONES\nDE 10\nCON PINZAS\nO GARBANZOS',
  'BUSCA LA\nPÁGINA 100\nDE UN LIBRO\nY PASA UNA',
  'CONTAD DE\n10 EN 10\nDANDO\nPALMADAS',
  'MIRA LOS\nNÚMEROS\nDE LOS PORTALES\nDE TU CALLE',
];

const PASOS_100 = [99, 100, 109, 119]; // los "uno más" por encima de 99 (los que más cuestan)
const entero = (n, azar) => Math.floor(azar() * n);
const elegir = (lista, azar) => lista[entero(lista.length, azar)];

function barajar(lista, azar) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = entero(i + 1, azar);
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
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
  if (inicio % 10 === 9) { // cambio de decena por debajo de 100: X9 → (X+1)0 se escribe mal como X10 o como X0
    const decena = Math.floor(inicio / 10);
    return [Number(`${decena}10`), decena * 10];
  }
  return [inicio, inicio + 11]; // sin cambio: el mismo número, o subir también la decena
}

// Un reto del tipo pedido ('decena', 'sin' o 'cien') con un inicio que no esté en `usados`.
export function nuevoReto(tipo, usados = [], azar = Math.random) {
  const cifras = [1, 2, 3, 4, 5, 6, 7, 8];
  const posibles = {
    decena: cifras.map((d) => d * 10 + 9),
    sin: cifras.flatMap((d) => cifras.map((u) => d * 10 + u)),
    cien: PASOS_100,
  }[tipo].filter((n) => !usados.includes(n));
  const inicio = elegir(posibles, azar);
  return { inicio, subido: false, tarjetas: barajar([inicio + 1, ...equivocadas(inicio)], azar), colocada: false };
}

export function nuevaTanda({ azar = Math.random } = {}) {
  const tipos = [...TIPOS];
  const sin = tipos.indexOf('sin');
  const destino = entero(RETOS_POR_TANDA - 1, azar);
  [tipos[sin], tipos[destino]] = [tipos[destino], tipos[sin]];
  const reto = nuevoReto(tipos[0], [], azar);
  return { indice: 0, terminada: false, propuesta: elegir(PROPUESTAS, azar), tipos, usados: [reto.inicio], reto };
}

const conReto = (tanda, cambios) => ({ ...tanda, reto: { ...tanda.reto, ...cambios } });

export const retoCompleto = (tanda) => tanda.reto.colocada;

// Sube un pasajero. Solo se puede subir uno: la segunda vez no hace nada.
export const subir = (tanda) => (tanda.reto.subido ? tanda : conReto(tanda, { subido: true }));

// ¿El pasajero que sube llena el vagón abierto? (Entonces el vagón se encoge y se va con los llenos.)
export const llenaElVagon = (tanda) => partes(tanda.reto.inicio).sueltos === ASIENTOS - 1;

// Coloca una tarjeta en el hueco: { tanda, acierto }. Una equivocada (o antes de subir) no cambia nada.
export function colocar(tanda, valor) {
  const { reto } = tanda;
  if (!reto.subido || reto.colocada || valor !== reto.inicio + 1) return { tanda, acierto: false };
  return { tanda: conReto(tanda, { colocada: true }), acierto: true };
}

// La jugada que se enseña ahora (ayuda y mano fantasma): { tipo: 'pasajero' } | { tipo: 'tarjeta', valor }, o null con el reto completo.
export function siguienteJugada(tanda) {
  const { reto } = tanda;
  if (reto.colocada) return null;
  return reto.subido ? { tipo: 'tarjeta', valor: reto.inicio + 1 } : { tipo: 'pasajero' };
}

// ---------- tanda ----------

// Pasa al reto siguiente; tras el último, la tanda queda terminada. Solo cuando el niño lo pide.
export function avanzar(tanda, azar = Math.random) {
  const indice = tanda.indice + 1;
  if (indice >= RETOS_POR_TANDA) return { ...tanda, terminada: true };
  const reto = nuevoReto(tanda.tipos[indice], tanda.usados, azar);
  return { ...tanda, indice, reto, usados: [...tanda.usados, reto.inicio] };
}

// Retos terminados: los que quedan atrás, y el actual si ya está completo.
export const retosHechos = (tanda) => tanda.indice + (retoCompleto(tanda) ? 1 : 0);
