// LABO — El intruso (puerta Números y lógica): varias fichas con números, todas de la misma familia menos una; el niño arrastra el intruso al hueco.
// Lógica pura (sin DOM, sin tiempos, sin guardado). `azar` es una función () => número en [0, 1): se inyecta para poder probar.
// Una tanda es { indice, terminada, conPista, propuesta, nivel, formas, usados, reto }. Un reto es { forma, fichas, intruso, colocada, fallos }:
//   `forma`: cómo se dibuja y qué se explica: 'parejas' (1-9 con pasajeros de dos en dos), 'pares' (cifras), 'una-decena' (cinco de la misma decena y uno lejano o de una cifra),
//   'decenas' (10-99 con trampas) o 'cien' (90-120). Los niveles de números empiezan cada tanda con un reto de dibujos ('grupos'), de otro nivel: no cuenta para la dificultad automática.
//   La regla en que se distingue el intruso sale de la forma (REGLA): 'paridad' (par / impar) o 'decena' (la primera cifra, o las dos primeras pasado 100).
// Nivel DIBUJOS: las fichas son palabras (los dibujos del Taller): 'grupos' (cuatro del mismo grupo y un intruso) y 'sitios' (cuatro animales del mismo sitio y uno de otro).
// Su regla de oro: ninguna otra etiqueta (grupo, sitio, otra lectura o color) la comparten justo cuatro de las cinco fichas.
// Regla de oro (con test): con la regla del reto SOLO el intruso está solo en su grupo, con la otra regla NINGUNA ficha está sola y por acabar en 0 el intruso tampoco:
// no hay dos respuestas buenas y no se acierta mirando lo que no toca. Sin números repetidos en un reto ni el mismo reto dos veces en una tanda.

import { RETOS_POR_DEFECTO } from '../../datos/ajustes.js';
import { barajar, elegir, entero } from '../../datos/azar.js';
import { NIVELES } from '../../datos/progreso.js';
import { hayPista, pistasTrasReto } from '../../interfaz/pista.js';
import { ETIQUETAS, GRUPOS, lecturas, PALABRAS_DIBUJOS, SITIOS } from './dibujos.js';

export const PROPUESTAS = [
  'BUSCA EN CASA\nCOSAS QUE VAN\nDE DOS EN DOS',
  'CUENTA LOS ZAPATOS\nDE LA ENTRADA: ¿TIENEN\nTODOS PAREJA?',
  'DI UN NÚMERO\nDE LOS TREINTA',
  'REPARTE 7 PINZAS\nEN DOS MONTONES\nIGUALES: ¿SOBRA UNA?',
];
// Las de DIBUJOS (el final de tanda propone algo que ver o decir lejos de la pantalla).
export const PROPUESTAS_DIBUJOS = [
  'BUSCA EN CASA TRES\nCOSAS DE COMER\nY UNA QUE NO',
  'DI CUATRO ANIMALES\nDE LA GRANJA',
  '¿QUÉ COSAS DEL CIELO\nVES HOY?',
];

// Cuántas fichas lleva cada forma de reto (no cada nivel: en un nivel conviven varias formas). Con 9 no cabían a 72 px táctiles en un móvil girado de 568 de ancho: 8 son 2 × 4 girado y 3 × 3 (con la última fila de 2) en vertical.
export const FICHAS = { grupos: 5, sitios: 5, parejas: 5, pares: 6, 'una-decena': 6, decenas: 8, cien: 8 };

// Las formas de los retos de cada tanda. Cada nivel = lo de los anteriores + un tipo nuevo, que sale pocas veces (1 de 3, 2 de 5, 3 de 8) para que el niño coja confianza.
// El primer reto de números (y el quinto con 8 retos) es de dibujos ('grupos'). Cuando el tipo nuevo tiene puente, justo antes sale la versión fácil de su regla:
// una-decena antes de decenas, parejas (con pasajeros) antes de pares (solo cifras), decenas antes de cien.
export const REPARTO = {
  dibujos: { // lo fácil (grupos muy distintos) primero y los animales por sitio al final
    3: ['grupos', 'grupos', 'sitios'],
    5: ['grupos', 'grupos', 'grupos', 'sitios', 'sitios'],
    8: ['grupos', 'grupos', 'grupos', 'grupos', 'grupos', 'sitios', 'sitios', 'sitios'],
  },
  'una-decena': { // sin tipo anterior de números; con 8 retos el segundo de dibujos es de sitios, por variar
    3: ['grupos', 'una-decena', 'una-decena'],
    5: ['grupos', 'una-decena', 'una-decena', 'una-decena', 'una-decena'],
    8: ['grupos', 'una-decena', 'una-decena', 'una-decena', 'sitios', 'una-decena', 'una-decena', 'una-decena'],
  },
  decenas: {
    3: ['grupos', 'una-decena', 'decenas'],
    5: ['grupos', 'una-decena', 'decenas', 'una-decena', 'decenas'],
    8: ['grupos', 'una-decena', 'decenas', 'una-decena', 'grupos', 'decenas', 'una-decena', 'decenas'],
  },
  pasajeros: {
    3: ['grupos', 'una-decena', 'parejas'],
    5: ['grupos', 'decenas', 'parejas', 'una-decena', 'parejas'],
    8: ['grupos', 'una-decena', 'parejas', 'decenas', 'grupos', 'parejas', 'una-decena', 'parejas'],
  },
  'par-impar': {
    3: ['grupos', 'parejas', 'pares'],
    5: ['grupos', 'parejas', 'pares', 'decenas', 'pares'],
    8: ['grupos', 'parejas', 'pares', 'decenas', 'grupos', 'pares', 'una-decena', 'pares'],
  },
  cien: {
    3: ['grupos', 'decenas', 'cien'],
    5: ['grupos', 'decenas', 'cien', 'pares', 'cien'],
    8: ['grupos', 'decenas', 'cien', 'pares', 'grupos', 'cien', 'parejas', 'cien'],
  },
};

// Las formas de dibujos: en un nivel de números son retos de otro nivel.
const FORMAS_DIBUJOS = ['grupos', 'sitios'];
const deOtroNivel = (forma, nivel) => nivel !== 'dibujos' && FORMAS_DIBUJOS.includes(forma);

export const REGLA = { parejas: 'paridad', pares: 'paridad', 'una-decena': 'decena', decenas: 'decena', cien: 'decena' };

// ---------- grupos y solitarios (lo que comprueba la regla de oro) ----------

export const decenaDe = (n) => Math.floor(n / 10);
export const esPar = (n) => n % 2 === 0;
const porParidad = (numeros) => ({ pares: numeros.filter(esPar), impares: numeros.filter((n) => !esPar(n)) });
const GRUPO = { paridad: esPar, decena: decenaDe, cero: (n) => n % 10 === 0 }; // `cero` solo se comprueba: no es la regla de ningún reto

// Las fichas que están solas en su grupo según una regla.
export function solitarios(fichas, regla) {
  const grupo = GRUPO[regla];
  return fichas.filter((n) => fichas.filter((m) => grupo(m) === grupo(n)).length === 1);
}

const rango = (desde, hasta) => Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);
// `n` números distintos de la lista: primero los `obligados` (que están dentro de ella) y luego al azar.
const tomar = (lista, n, azar, obligados = []) => [...obligados, ...barajar(lista.filter((x) => !obligados.includes(x)), azar)].slice(0, n);

const CONTRA = { paridad: 'decena', decena: 'paridad' };
// ¿Cumple la regla de oro? `regla` es la del reto. Un intruso redondo (30, 120) sin otro redondo en el grupo se delataría por acabar en 0.
function esValido(fichas, intruso, regla) {
  const solos = solitarios(fichas, regla);
  return new Set(fichas).size === fichas.length && solos.length === 1 && solos[0] === intruso && solitarios(fichas, CONTRA[regla]).length === 0 && !solitarios(fichas, 'cero').includes(intruso);
}

// ---------- generar cada forma ----------

// Paridad: `n` fichas, n − 1 de una paridad y una de la otra, sacadas de las decenas dadas (de cada una tiene que salir al menos 2, para que la decena no delate a nadie).
function retoParidad(forma, n, decenas, azar) {
  const { pares, impares } = porParidad(decenas.flatMap((d) => rango(d * 10, d * 10 + 9)));
  for (let intento = 0; intento < 200; intento++) {
    const [mayoria, resto] = azar() < 0.5 ? [pares, impares] : [impares, pares];
    const grupo = tomar(mayoria, n - 1, azar);
    const intruso = elegir(resto, azar);
    const fichas = [...grupo, intruso];
    if (esValido(fichas, intruso, 'paridad')) return { forma, fichas: barajar(fichas, azar), intruso };
  }
  throw new Error('No se pudo armar un reto de paridad');
}

// PAREJAS: del 1 al 9, todas de una cifra (nada se ve distinto salvo la que no tiene pareja). Cuatro pares (2, 4, 6, 8) y un impar, o cuatro impares y un par.
// Aquí la decena no cuenta como regla: son todas de la misma.
function retoParejas(n, azar) {
  const { pares, impares } = porParidad(rango(1, 9));
  const [mayoria, resto] = azar() < 0.5 ? [pares, impares] : [impares, pares];
  const intruso = elegir(resto, azar);
  return { forma: 'parejas', fichas: barajar([...tomar(mayoria, n - 1, azar), intruso], azar), intruso };
}

// PARES: cifras, todas de una decena (cada decena tiene 5 pares y 5 impares).
const retoPares = (n, azar) => retoParidad('pares', n, [elegir(rango(1, 9), azar)], azar);

// Decena: `n − 1` fichas de la decena `d` (con las `obligadas`) y un intruso de otra; entre las fichas del grupo hay al menos 2 pares y 2 impares.
function retoDecena(forma, n, d, intruso, obligadas, azar) {
  const familia = rango(d * 10, d * 10 + 9);
  for (let intento = 0; intento < 200; intento++) {
    const grupo = tomar(familia, n - 1, azar, obligadas);
    const fichas = [...grupo, intruso];
    if (esValido(fichas, intruso, 'decena')) return { forma, fichas: barajar(fichas, azar), intruso };
  }
  throw new Error('No se pudo armar un reto de decena');
}

// MISMA DECENA: `n − 1` fichas de una decena (de la del 10 a la del 90) y un intruso fácil de ver: de una cifra (1-9) o de una decena a 2 o más de distancia. Nunca redondo.
// Entre las fichas hay al menos 2 pares y 2 impares: ni la paridad ni "todas pares" distraen de mirar la primera cifra.
function retoUnaDecena(n, azar) {
  for (let intento = 0; intento < 200; intento++) {
    const d = elegir(rango(1, 9), azar);
    const lejanos = rango(10, 99).filter((x) => Math.abs(decenaDe(x) - d) >= 2 && x % 10 !== 0);
    const intruso = elegir(azar() < 0.5 ? rango(1, 9) : lejanos, azar);
    const reto = retoDecena('una-decena', n, d, intruso, [], azar);
    const { pares, impares } = porParidad(reto.fichas);
    if (pares.length >= 2 && impares.length >= 2) return reto;
  }
  throw new Error('No se pudo armar un reto de una decena');
}

// DECENAS (10-99): el intruso es casi siempre una trampa real: la frontera (el 29 o el 40 entre los treinta), las cifras al revés (el 43 si está el 34) o la misma unidad en la decena de al lado.
function retoDecenas(n, azar) {
  const d = elegir(rango(2, 8), azar);
  const trampa = elegir(['frontera', 'reves', 'unidad'], azar);
  if (trampa === 'frontera') {
    const intruso = elegir([(d - 1) * 10 + 9, (d + 1) * 10], azar);
    return retoDecena('decenas', n, d, intruso, [d * 10, d * 10 + 9], azar);
  }
  if (trampa === 'reves') { // la ficha con las cifras al revés está en el grupo: 34 en los treinta, 43 de intruso
    const otras = rango(1, 9).filter((u) => u !== d);
    const u = elegir(otras, azar);
    return retoDecena('decenas', n, d, u * 10 + d, [d * 10 + u], azar);
  }
  const u = entero(10, azar); // la misma unidad en la decena de al lado
  const vecina = d + (azar() < 0.5 ? -1 : 1);
  return retoDecena('decenas', n, d, vecina * 10 + u, [d * 10 + u], azar);
}

// CIEN (90-120): los cien (100-109) y los ciento diez (110-119); el intruso es la frontera o el vecino que más se parece.
const INTRUSOS_CIEN = { 10: [99, 98, 110, 111, 120], 11: [109, 108, 100, 101, 120] };
function retoCien(n, azar) {
  const d = elegir([10, 11], azar);
  const intruso = elegir(INTRUSOS_CIEN[d], azar);
  const redondo = intruso % 10 === 0; // su D0 va en el grupo (si no, se delataría por acabar en 0)
  const obligadas = azar() < 0.5 ? [d * 10, d * 10 + 9] : redondo ? [d * 10] : [];
  return retoDecena('cien', n, d, intruso, obligadas, azar);
}

// ---------- DIBUJOS ----------

// ¿Cumple la regla de oro? `clave` es el grupo o sitio del reto: los cuatro miembros lo tienen, el intruso no (ni como otra lectura),
// y ninguna otra lectura ni color la comparten justo cuatro de las cinco fichas.
function esValidoDibujos(fichas, intruso, clave) {
  const etiquetas = (p) => [...lecturas(p), `color:${ETIQUETAS[p].color}`];
  if (new Set(fichas).size !== fichas.length) return false;
  if (!fichas.every((p) => p === intruso || lecturas(p).includes(clave)) || lecturas(intruso).includes(clave)) return false;
  const todas = new Set(fichas.flatMap(etiquetas));
  return [...todas].every((e) => e === clave || fichas.filter((p) => etiquetas(p).includes(e)).length !== fichas.length - 1);
}

// El tema (grupo o sitio) del reto: uno que no haya salido ya en la tanda; si no queda, al menos distinto del último.
function elegirTema(temas, evitar, azar) {
  const nuevos = temas.filter((t) => !evitar.includes(t));
  const distintos = temas.filter((t) => t !== evitar.at(-1));
  return elegir([nuevos, distintos, temas].find((lista) => lista.length), azar);
}

function retoDibujos(forma, azar, evitar) {
  const sitios = forma === 'sitios';
  const clave = elegirTema(sitios ? SITIOS : GRUPOS, evitar, azar);
  const miembros = PALABRAS_DIBUJOS.filter((p) => (sitios ? ETIQUETAS[p].sitio : ETIQUETAS[p].grupo) === clave);
  const candidatos = PALABRAS_DIBUJOS.filter((p) => !lecturas(p).includes(clave) && (!sitios || (ETIQUETAS[p].grupo === 'animal' && SITIOS.includes(ETIQUETAS[p].sitio))));
  for (let intento = 0; intento < 500; intento++) {
    const grupo = barajar(miembros, azar).slice(0, 4);
    const intruso = elegir(candidatos, azar);
    const fichas = [...grupo, intruso];
    if (esValidoDibujos(fichas, intruso, clave)) return { forma, tema: clave, fichas: barajar(fichas, azar), intruso, pista: grupo.slice(0, 2) };
  }
  throw new Error(`No se pudo armar un reto de dibujos: ${clave}`);
}

const GENERADORES = {
  grupos: (_n, azar, evitar) => retoDibujos('grupos', azar, evitar),
  sitios: (_n, azar, evitar) => retoDibujos('sitios', azar, evitar),
  parejas: retoParejas,
  pares: retoPares,
  'una-decena': retoUnaDecena,
  decenas: retoDecenas,
  cien: retoCien,
};

const clave = (fichas) => fichas.map(String).sort().join(',');

// Un reto de la forma pedida cuyo conjunto no esté en `usados` (claves del conjunto ordenado); si no hay manera, vale cualquiera.
// `temas`: los grupos o sitios que ya salieron en la tanda (solo DIBUJOS).
export function nuevoReto(forma, nivel, usados = [], azar = Math.random, temas = []) {
  let reto;
  for (let intento = 0; intento < 30; intento++) {
    reto = GENERADORES[forma](FICHAS[forma], azar, temas);
    if (!usados.includes(clave(reto.fichas))) break;
  }
  return { ...reto, colocada: false, fallos: 0, deOtroNivel: deOtroNivel(forma, nivel) };
}

export function nuevaTanda({ azar = Math.random, retos = RETOS_POR_DEFECTO, nivel = NIVELES.intruso.porDefecto } = {}) {
  if (!REPARTO[nivel]?.[retos]) throw new Error(`Tanda desconocida: ${retos} retos, nivel ${nivel}`);
  const formas = REPARTO[nivel][retos];
  const reto = nuevoReto(formas[0], nivel, [], azar);
  return { indice: 0, terminada: false, conPista: 0, propuesta: elegir(nivel === 'dibujos' ? PROPUESTAS_DIBUJOS : PROPUESTAS, azar), nivel, formas, usados: [clave(reto.fichas)], temas: [reto.tema].filter(Boolean), reto };
}

// ---------- jugar ----------

export const retoCompleto = ({ reto }) => reto.colocada;

// La frase fija de debajo de la tira.
export const consigna = () => 'BUSCA EL INTRUSO';

// Suelta una ficha en el hueco: { tanda, acierto }. Una equivocada solo suma un fallo; con el reto hecho no pasa nada.
export function soltar(tanda, numero) {
  const { reto } = tanda;
  if (reto.colocada || !reto.fichas.includes(numero)) return { tanda, acierto: false };
  if (numero !== reto.intruso) return { tanda: { ...tanda, reto: { ...reto, fallos: reto.fallos + 1 } }, acierto: false };
  return { tanda: { ...tanda, reto: { ...reto, colocada: true } }, acierto: true };
}

// ---------- pista y por qué (lo que se marca en todas las fichas) ----------

// Qué se marca para enseñar la familia: la pantalla lo pinta en todas las fichas (también en el intruso, que no encaja).
//   'parejas': cada pareja de pasajeros; 'ultima': la última cifra; 'decena': la primera cifra (las dos primeras pasado 100).
export const MARCA = { parejas: 'parejas', pares: 'ultima', 'una-decena': 'decena', decenas: 'decena', cien: 'decena' };

// Tras 2 fallos, o con el reto hecho (el "por qué"), se marca la regla. Nunca se señala el intruso.
export const marca = ({ reto }) => (reto.colocada || hayPista(reto) ? MARCA[reto.forma] : null);

// DIBUJOS: qué dibujos lleva la pegatina. La pista, dos miembros del grupo (siempre los mismos en el reto); el «por qué», los cuatro; nunca el intruso.
// ¿Es un reto del nivel DIBUJOS (fichas con palabras en vez de números)?
export const conDibujos = (reto) => reto.tema !== undefined;

export const marcados = ({ reto }) => (reto.colocada ? reto.fichas.filter((p) => p !== reto.intruso) : hayPista(reto) ? reto.pista : []);

// La jugada que enseña la mano fantasma: arrastrar el intruso al hueco. null con el reto hecho.
export const siguienteJugada = ({ reto }) => (reto.colocada ? null : { tipo: 'intruso', valor: reto.intruso });

// ---------- tanda ----------

// Pasa al reto siguiente; tras el último, la tanda queda terminada. Solo cuando el niño lo pide.
export function avanzar(tanda, azar = Math.random) {
  const indice = tanda.indice + 1;
  const conPista = pistasTrasReto(tanda);
  if (indice >= tanda.formas.length) return { ...tanda, conPista, terminada: true };
  const reto = nuevoReto(tanda.formas[indice], tanda.nivel, tanda.usados, azar, tanda.temas);
  return { ...tanda, conPista, indice, reto, usados: [...tanda.usados, clave(reto.fichas)], temas: [...tanda.temas, reto.tema].filter(Boolean) };
}

export const totalRetos = (tanda) => tanda.formas.length;
// Retos terminados: los que quedan atrás, y el actual si ya está completo.
export const retosHechos = (tanda) => tanda.indice + (retoCompleto(tanda) ? 1 : 0);
