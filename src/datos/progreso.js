// LABO — dificultad automática: cada juego con niveles sube o baja de nivel solo, según las pistas de las tandas terminadas.
// Es lo único que decide; los juegos solo cuentan sus retos con pista y leen el nivel que toca.
//   Sube un nivel tras SUBE_TRAS tandas seguidas sin ninguna pista; baja uno tras una tanda con pista en la mitad de los retos o más.
//   Nunca baja del mínimo ni sube del último nivel; solo cambia al empezar la tanda siguiente; el niño no ve nada.
// Por juego se guarda `{ modo, minimo, nivel, limpias }` en `ajustes/progreso/<perfil>` (fuera de la copia; empezar de cero lo borra):
//   modo 'auto' (el nivel se mueve, nunca por debajo de `minimo`) o 'solo' (nivel fijo). `limpias`: tandas seguidas sin pista.

import { ESQUEMA } from './esquema.js';

// Niveles de cada juego, de fácil a difícil, y con el que empieza.
export const NIVELES = {
  taller: { lista: ['facil', 'medio', 'dificil'], porDefecto: 'facil' }, // qué palabras salen (sílabas directas, letras difíciles, trabadas) y 6 o 9 letras en la bandeja
  completa: { lista: ['un-hueco', 'dos-huecos'], porDefecto: 'un-hueco' },
  eco: { lista: ['cortas', 'medias', 'largas', 'xilofono'], porDefecto: 'medias' }, // 'xilofono': largas, con el mismo instrumento en los 4 pads
  collar: { lista: ['corta', 'media', 'larga', 'muy-larga'], porDefecto: 'corta' }, // cuántas notas tiene la cadena: desde 2, 3, 4 o 5 y una más por reto (o 6-7 con la cadena entera)
  robot: { lista: ['facil', 'normal', 'dificil', 'obstaculos'], porDefecto: 'normal' }, // 'obstaculos': nivel 2 con rocas y vallas
  tren: { lista: [99, 120, 'decenas'], porDefecto: 120 },                // hasta qué número llegan los retos; 'decenas': sube de 10 en 10 y camino de números
  sumas: { lista: ['hasta-10-poco', 'hasta-10', 'pasar-10', 'hasta-20'], porDefecto: 'hasta-10-poco' }, // Sube y baja: hasta qué total y si hay que pasar de 10
  intruso: { lista: ['dibujos', 'una-decena', 'decenas', 'pasajeros', 'par-impar', 'cien'], porDefecto: 'dibujos' }, // El intruso (cada nivel suma un tipo de reto a los anteriores): dibujos, misma decena, decenas con trampa, parejas del 1 al 9 (pasajeros), par e impar y de 90 a 120
  mayor: { lista: ['vagones', 'hasta-29', 'decenas', 'cien'], porDefecto: 'vagones' }, // Mayor o menor: del 0 al 10 con vagones, hasta 29, decenas con trampa y de 90 a 120
  primera: { lista: ['facil', 'dificil'], porDefecto: 'facil' }, // La primera letra: 6 letras con una trampa de sonido parecido y cuatro lejanas (fácil) u 8 con trampas también de forma parecida (difícil)
};
export const JUEGOS = Object.keys(NIVELES);

// Los números de las reglas, en un sitio para poder cambiarlos.
export const SUBE_TRAS = 2;
export const bajaConPista = (retos) => Math.ceil(retos / 2); // 3 → 2, 5 → 3, 8 → 4

const clave = (perfilId) => `ajustes/progreso/${perfilId}`;

// Niveles que cambiaron de nombre: lo guardado antes se lee con el nombre nuevo (el Taller de 9 letras, 'relleno', pasa a 'medio'; El intruso: quien estaba en PAREJAS o PARES pasa a MISMA DECENA, que ahora va antes, y quien estaba en MEZCLA pasa a PASAR 100, que ya lleva de todo).
const RENOMBRADOS = { taller: { relleno: 'medio' }, intruso: { parejas: 'una-decena', pares: 'una-decena', mezcla: 'cien' } };
const nombreActual = (juego, nivel) => RENOMBRADOS[juego]?.[nivel] ?? nivel;

const estadoAuto = (juego) => ({ modo: 'auto', minimo: NIVELES[juego].lista[0], nivel: NIVELES[juego].porDefecto, limpias: 0 });
export const estadoSolo = (nivel) => ({ modo: 'solo', minimo: nivel, nivel, limpias: 0 });

export const progresoPorDefecto = () => Object.fromEntries(JUEGOS.map((juego) => [juego, estadoAuto(juego)]));

// Lo guardado solo vale si es coherente; si no, vuelve al de por defecto (solo ese juego).
function leerEstado(juego, guardado) {
  const { lista } = NIVELES[juego];
  const crudo = guardado && { ...guardado, nivel: nombreActual(juego, guardado.nivel), minimo: nombreActual(juego, guardado.minimo) };
  if (!crudo || !lista.includes(crudo.nivel) || !lista.includes(crudo.minimo) || !Number.isInteger(crudo.limpias) || crudo.limpias < 0) return estadoAuto(juego);
  if (crudo.modo === 'solo') return crudo.minimo === crudo.nivel ? { ...crudo } : estadoAuto(juego);
  if (crudo.modo === 'auto' && lista.indexOf(crudo.minimo) <= lista.indexOf(crudo.nivel) && lista.indexOf(crudo.minimo) < lista.length - 1) return { ...crudo };
  return estadoAuto(juego);
}

// `legado`: ajustes guardados antes de que existiera esto (un nivel por juego); si no hay progreso guardado y el adulto había
// elegido un nivel distinto del de por defecto, se respeta como "solo ese nivel".
export async function leerProgreso(almacen, perfilId, legado = {}) {
  const guardado = (await almacen.get(clave(perfilId)))?.juegos;
  return Object.fromEntries(JUEGOS.map((juego) => {
    if (guardado) return [juego, leerEstado(juego, guardado[juego])];
    const { lista, porDefecto } = NIVELES[juego];
    const antiguo = nombreActual(juego, legado[juego]);
    return [juego, lista.includes(antiguo) && antiguo !== porDefecto ? estadoSolo(antiguo) : estadoAuto(juego)];
  }));
}

export const guardarProgreso = (almacen, perfilId, progreso) => almacen.put(clave(perfilId), { versionEsquema: ESQUEMA, juegos: progreso });

// Tras una tanda terminada: `resumen = { retos, conPista }`. Devuelve el estado nuevo (el recibido no se toca).
export function siguienteProgreso(estado, { retos, conPista }, lista) {
  if (estado.modo === 'solo') return estado;
  const i = lista.indexOf(estado.nivel);
  if (conPista >= bajaConPista(retos)) return { ...estado, nivel: lista[Math.max(i - 1, lista.indexOf(estado.minimo))], limpias: 0 };
  if (conPista > 0) return { ...estado, limpias: 0 };
  if (estado.limpias + 1 >= SUBE_TRAS && i < lista.length - 1) return { ...estado, nivel: lista[i + 1], limpias: 0 };
  return { ...estado, limpias: Math.min(estado.limpias + 1, SUBE_TRAS) };
}

// Apunta una tanda terminada: actualiza `progreso` (el objeto vivo que ven las pantallas) y lo guarda.
// Si no se puede guardar, el juego sigue con lo que hay en memoria: no es crítico.
export async function registrarTanda(almacen, perfilId, progreso, juego, resumen) {
  progreso[juego] = siguienteProgreso(progreso[juego], resumen, NIVELES[juego].lista);
  await guardarProgreso(almacen, perfilId, progreso).catch((error) => console.error('No se pudo guardar el progreso', error));
}

// Las configuraciones que recorre el rincón: automático (con todos los niveles) · automático desde cada nivel menos el último · solo cada nivel.
export function configuraciones(juego) {
  const { lista } = NIVELES[juego];
  return [
    ...lista.slice(0, -1).map((minimo) => ({ modo: 'auto', minimo })),
    ...lista.map((nivel) => ({ modo: 'solo', minimo: nivel })),
  ];
}

// El estado tras pasar a la configuración siguiente del rincón. Pasar de fijo a automático empieza en el nivel por defecto
// (no en el último fijado: al dar la vuelta sería el más difícil); subir el mínimo por encima del nivel actual lo sube al mínimo.
export function siguienteConfiguracion(juego, estado) {
  const { lista, porDefecto } = NIVELES[juego];
  const todas = configuraciones(juego);
  const siguiente = todas[(todas.findIndex((c) => c.modo === estado.modo && c.minimo === estado.minimo) + 1) % todas.length];
  if (siguiente.modo === 'solo') return estadoSolo(siguiente.minimo);
  const base = estado.modo === 'auto' ? estado.nivel : porDefecto;
  const nivel = lista[Math.max(lista.indexOf(base), lista.indexOf(siguiente.minimo))];
  return { modo: 'auto', minimo: siguiente.minimo, nivel, limpias: 0 };
}
