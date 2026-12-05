// LABO — las piezas del Robot, dibujadas con el generador de recortes: el bloque de flecha (una ficha cobalto con
// forma de pieza de puzle) y la galleta (un círculo con un mordisco y pepitas). Lo que se mueve en el tablero
// es el monstruo de casa; aquí solo está lo que el juego inventa.

import { cut, ficha, pegatina } from '../../recortes/recortes.js';
import { flecha } from '../../interfaz/iconos.js';
import { contornoDe, poligonoDe } from '../../recortes/trazos.js';
import { hundirAlPulsar } from '../../interfaz/boton.js';

export const LADO_BLOQUE = 64; // cara del bloque en la bandeja y en los botones
const PESTANA = 0.14;     // radio de la pestaña y la muesca, como fracción del lado
const FLECHA = 0.6;       // la flecha sobre el bloque, como fracción del lado

// El bloque: un cuadrado con una pestaña de semicírculo a la derecha (convexa) y la muesca a la izquierda (cóncava).
// Todo cabe en lado × lado; cada semicírculo arranca con un ángulo recto, nunca uno agudo.
export function contornoBloque(lado) {
  const r = lado * PESTANA;
  const m = lado / 2;
  const cuerpo = lado - r;
  return contornoDe([
    ['M', 0, 0], ['L', cuerpo, 0], ['L', cuerpo, m - r], ['A', cuerpo, m, r, -90, 90], ['L', cuerpo, lado], ['L', 0, lado],
    ['L', 0, m + r], ['A', 0, m, r, 90, -90],
  ]);
}

// ficha del bloque (cara de lado × lado, más su canto) con su flecha de papel. `estado`: reposo, arrastrada, encajada o hueco (sin flecha).
export function bloque({ direccion, lado = LADO_BLOQUE, estado = 'reposo', fondo = 'kraft', ayuda = false, tactil = false }) {
  const recorte = cut({ contornos: [contornoBloque(lado)] }, lado, lado, { id: 'robot/bloque' });
  const tam = Math.round(lado * FLECHA);
  const cuerpo = lado * (1 - PESTANA);
  const pegatinas = estado === 'hueco' ? '' : flecha(direccion, { color: 'papel', x: (cuerpo - tam) / 2, y: (lado - tam) / 2, lado: tam });
  return ficha({ recorte, color: 'cobalto', estado, fondo, pegatinas, ayuda, tactil });
}

// El bloque como botón (nivel 1): toca para dar un paso. La caja táctil es de 72 aunque el bloque sea más estrecho.
export function botonBloque({ direccion, alPulsar }) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'boton robot-bloque';
  el.setAttribute('aria-label', direccion.toUpperCase());
  el.innerHTML = bloque({ direccion, fondo: 'papel', tactil: true });
  hundirAlPulsar(el);
  el.addEventListener('click', alPulsar);
  return el;
}

// La galleta: un círculo con un mordisco arriba a la derecha (dos arcos, la punta de cada cuerno es una esquina
// viva de más de 35°). `d` es su diámetro.
const MORDISCO = 0.45; // radio del mordisco, como fracción del radio de la galleta
const DIRECCION_MORDISCO = -45; // grados: arriba a la derecha
const grados = (rad) => (rad * 180) / Math.PI;

export function contornoGalleta(d) {
  const R = d / 2;
  const rb = R * MORDISCO;
  const mitad = grados(2 * Math.asin(rb / (2 * R))); // cada cuerno, a esta distancia angular de la dirección del mordisco
  const [a, b] = [DIRECCION_MORDISCO - mitad, DIRECCION_MORDISCO + mitad];
  const punto = (g) => [R + R * Math.cos((g * Math.PI) / 180), R + R * Math.sin((g * Math.PI) / 180)];
  const centroMordisco = punto(DIRECCION_MORDISCO);
  const anguloDesde = ([x, y]) => grados(Math.atan2(y - centroMordisco[1], x - centroMordisco[0]));
  // El arco del mordisco va de un cuerno al otro por dentro de la galleta (su punto medio mira al centro).
  const desde = anguloDesde(punto(a));
  let hasta = anguloDesde(punto(b));
  while (hasta < desde) hasta += 360;
  const porDentro = Math.cos(((desde + hasta) / 2 - DIRECCION_MORDISCO - 180) * (Math.PI / 180)) > 0;
  return contornoDe([
    ['A', R, R, R, b, a + 360],
    ['A', ...centroMordisco, rb, desde, porDentro ? hasta : hasta - 360],
  ]);
}

// Pepitas: cuadriláteros irregulares (puntos de 0 a 1), lejos del centro para que no se lean como ojos y boca.
const PEPITAS = [
  { x: 0.2, y: 0.34, forma: [[0, 0.3], [0.55, 0], [1, 0.45], [0.4, 1]] },
  { x: 0.27, y: 0.68, forma: [[0.1, 0], [1, 0.25], [0.7, 1], [0, 0.7]] },
  { x: 0.58, y: 0.8, forma: [[0, 0.4], [0.6, 0], [1, 0.6], [0.35, 1]] },
  { x: 0.78, y: 0.55, forma: [[0.2, 0], [1, 0.3], [0.8, 1], [0, 0.65]] },
];
const PEPITA = 0.17; // lado de la caja de cada pepita, como fracción de la galleta

export function galleta(d) {
  const recorte = cut({ contornos: [contornoGalleta(d)] }, d, d, { id: 'robot/galleta' });
  const lado = d * PEPITA;
  const pegatinas = PEPITAS.map(({ x, y, forma }, i) => pegatina({
    recorte: cut({ poligono: forma.map(([px, py]) => [px * lado, py * lado]) }, lado, lado, { id: `robot/pepita/${i}` }),
    color: 'carbon', x: x * d - lado / 2, y: y * d - lado / 2,
  })).join('');
  return ficha({ recorte, color: 'calendula', fondo: 'papel', pegatinas });
}

// Obstáculos (hoja aprobada por Adrian el 05/12/2026: roca A y valla A). Polígonos en una caja de 64; la roca es carbón y la valla,
// un solo contorno de tres tablas con punta unidas por una barra, en hoja. Fichas sobre fondo papel, como la galleta.
const OBSTACULOS = {
  roca: { color: 'carbon', puntos: [[6, 58], [10, 34], [22, 18], [38, 14], [52, 24], [58, 42], [56, 58]] },
  valla: {
    color: 'hoja',
    puntos: [[6, 60], [6, 14], [12, 4], [18, 14], [18, 30], [26, 30], [26, 14], [32, 4], [38, 14], [38, 30], [46, 30], [46, 14], [52, 4], [58, 14], [58, 60],
      [46, 60], [46, 44], [38, 44], [38, 60], [26, 60], [26, 44], [18, 44], [18, 60]],
  },
};

export function obstaculo(tipo, lado) {
  const { color, puntos } = OBSTACULOS[tipo];
  const escala = lado / 64;
  const contorno = contornoDe(poligonoDe(puntos.map(([x, y]) => [x * escala, y * escala])));
  return ficha({ recorte: cut({ contornos: [contorno] }, lado, lado, { id: `robot/${tipo}A` }), color, fondo: 'papel' });
}
