// LABO — escena de piezas: lo que comparten la Mesa de recortes y el editor de monstruos. Lógica pura.
// Una escena es { piezas, siguiente } y, si es un monstruo pintado, `fondo` (ver pintura.js): toda operación conserva lo que no conoce.
// Cada pieza guarda solo parámetros, nunca el dibujo:
// { id, color, giro (grados), tam (índice en LADOS), x, y } más lo que añada cada juego (la forma, la pieza).
// x e y son la posición del centro como fracción del escenario (0–1), así girar el móvil no descoloca nada.
// Todas las operaciones devuelven una escena nueva; la que reciben no se toca.

// Los 9 colores del editor: sin papel ni kraft, que son los del fondo (sección 6).
export const COLORES = ['carbon', 'calendula', 'cobalto', 'tomate', 'hoja', 'chicle', 'ciruela', 'mandarina', 'cielo'];
export const COLOR_INICIAL = 'cobalto';

export const GIRO_PASO = 45;
// El color de un trazo de pintura que frota (goma): devuelve al cuerpo su propio color (ver pintura.js).
export const GOMA = 'goma';
// Lado en px de cada tamaño.
export const LADOS = [48, 72, 96, 128, 176];

// Escala de las piezas según el lado corto del papel: 1 hasta un móvil (≤ 320 px), y crece con la pantalla hasta 2,5.
// El papel guardado es el «lógico» (medida real / escala), así lo guardado no depende del dispositivo.
export const escalaPapel = (ancho, alto) => limitar(Math.min(ancho, alto) / 320, 1, 2.5);

export const escenaVacia = () => ({ piezas: [], siguiente: 1 });

export const limitar = (v, min, max) => Math.max(min, Math.min(max, v));

export const cambiar = (escena, id, hacer) => {
  if (!escena.piezas.some((p) => p.id === id)) return escena;
  return { ...escena, piezas: escena.piezas.map((p) => (p.id === id ? hacer(p) : p)) };
};

// El orden de `piezas` es el de las capas: la primera está al fondo y la última, delante.
export function alFrente(escena, id) {
  const pieza = escena.piezas.find((p) => p.id === id);
  if (!pieza || escena.piezas.at(-1) === pieza) return escena;
  return { ...escena, piezas: [...escena.piezas.filter((p) => p !== pieza), pieza] };
}

export function alFondo(escena, id) {
  const pieza = escena.piezas.find((p) => p.id === id);
  if (!pieza || escena.piezas[0] === pieza) return escena;
  return { ...escena, piezas: [pieza, ...escena.piezas.filter((p) => p !== pieza)] };
}

// Si la pieza tiene otras detrás: es lo que dice si "al fondo" cambia algo.
export function puedeIrAlFondo(escena, id) {
  return escena.piezas.findIndex((p) => p.id === id) > 0;
}

// Mover pone la pieza delante de todas.
export function mover(escena, id, x, y) {
  return alFrente(cambiar(escena, id, (p) => ({ ...p, x: limitar(x, 0, 1), y: limitar(y, 0, 1) })), id);
}

// Si el tamaño puede cambiar en ese sentido (paso: +1 agranda, −1 achica).
export function puedeCambiarTam({ tam }, paso) {
  return tam + paso >= 0 && tam + paso < LADOS.length;
}

export function girar(escena, id) {
  return cambiar(escena, id, (p) => ({ ...p, giro: (p.giro + GIRO_PASO) % 360 }));
}

// paso: +1 agranda, −1 achica; se detiene en el primer y el último tamaño.
export function cambiarTam(escena, id, paso) {
  return cambiar(escena, id, (p) => ({ ...p, tam: limitar(p.tam + paso, 0, LADOS.length - 1) }));
}

export function pintar(escena, id, color) {
  if (!COLORES.includes(color)) throw new Error(`Color desconocido: ${color}`);
  return cambiar(escena, id, (p) => ({ ...p, color }));
}

export function quitar(escena, id) {
  if (!escena.piezas.some((p) => p.id === id)) return escena;
  return { ...escena, piezas: escena.piezas.filter((p) => p.id !== id) };
}

// Añade una pieza (con sus parámetros) encima de todas. Devuelve { escena, id }.
export function anadirPieza(escena, parametros) {
  const id = escena.siguiente;
  const pieza = { id, giro: 0, ...parametros, x: limitar(parametros.x, 0, 1), y: limitar(parametros.y, 0, 1) };
  return { escena: { ...escena, piezas: [...escena.piezas, pieza], siguiente: id + 1 }, id };
}
