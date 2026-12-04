// LABO — Taller de palabras: el vocabulario y sus dibujos. Datos puros, sin DOM.
// Cada dibujo es una lista de piezas de las formas base en una caja de 200 × 150 (de abajo arriba
// = de atrás adelante). `x`, `y`, `w`, `h` son la caja sin girar; `giro` en grados. Se pintan con
// el generador de recortes, nunca con emojis (cambian en cada móvil).
// Sin tomate: en la app lo rojo son las letras. Solo letras sin tilde ni Ñ.

import { contornoDe } from '../../recortes/trazos.js';

export const CAJA_DIBUJO = { ancho: 200, alto: 150 };

const OJO = (x, y, lado) => [
  { forma: 'circulo', color: 'papel', x, y, w: lado, h: lado },
  { forma: 'circulo', color: 'carbon', x: x + lado * 0.3, y: y + lado * 0.3, w: lado * 0.45, h: lado * 0.45 },
];

// Polígonos (silueta convencional, regla de iconos funcionales) para lo que las formas base no dibujan bien.
const redondeo = (n) => Math.round(n * 10) / 10;

// Media luna clásica abierta a la derecha: el círculo grande menos otro desplazado. Con estos
// valores los cuernos miden unos 36° (la regla es que ningún ángulo baje de ~35°). Dos arcos:
// el generador los trata como curvas (borde a tijera suave) y solo deja vivos los cuernos.
function creciente(R = 60, d = 36, grados = 56) {
  const th = (grados * Math.PI) / 180;
  const hx = R * Math.cos(th);
  const hy = R * Math.sin(th);
  const r = Math.hypot(hx - d, hy);
  const deg = (a) => (a * 180) / Math.PI;
  const cuerno = deg(Math.atan2(hy, hx - d)); // ángulo del cuerno visto desde el círculo interior
  const contorno = contornoDe([
    ['A', R, R, R, grados, 360 - grados],
    ['A', R + d, R, r, -cuerno, cuerno - 360],
  ]);
  return { forma: { contornos: [contorno] }, w: redondeo(R + hx), h: 2 * R };
}

// Polígono con las medidas de su caja; los puntos están en coordenadas de la caja.
function poligono(puntos) {
  return { forma: { poligono: puntos }, w: Math.max(...puntos.map((p) => p[0])), h: Math.max(...puntos.map((p) => p[1])) };
}

// Cuerpo de pez en forma de hoja: morro redondo, más ancho hacia delante y acabado en punta en la cola
// (a la derecha). Curva suave; solo la punta de la cola es una esquina viva.
function hoja(ancho, alto, pasos = 14) {
  const medio = (t) => (alto / 2) * Math.sin(Math.PI * t ** 0.62);
  const t = (i) => i / pasos;
  const arriba = Array.from({ length: pasos }, (_, i) => [t(i) * ancho, alto / 2 - medio(t(i)), false]);
  const abajo = Array.from({ length: pasos - 1 }, (_, i) => [t(pasos - 1 - i) * ancho, alto / 2 + medio(t(pasos - 1 - i)), false]);
  return { forma: { contornos: [[...arriba, [ancho, alto / 2, true], ...abajo].map(([x, y, e]) => [redondeo(x), redondeo(y), e])] }, w: ancho, h: alto };
}

// Nube clásica: tres bultos (pequeño, grande y mediano) sobre una base plana, más ancha que alta.
// Tres arcos que se cortan en sus puntos de encuentro; los ángulos salen de esa intersección.
function nube() {
  const contorno = contornoDe([
    ['A', 24, 56, 24, 90, 280],
    ['A', 64, 36, 36, 185.8, 348.6],
    ['A', 106, 54, 26, 255, 450],
  ]);
  return { forma: { contornos: [contorno] }, w: 132, h: 80 };
}

// Estrella de cuatro puntas de radio `radio`.
function estrella(radio) {
  const puntos = Array.from({ length: 8 }, (_, i) => {
    const largo = i % 2 === 0 ? radio : radio * 0.42;
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    return [redondeo(radio + largo * Math.cos(a)), redondeo(radio + largo * Math.sin(a))];
  });
  return poligono(puntos);
}

// Silueta libre: curva suave cerrada que pasa por los puntos (Catmull-Rom). `vivos` = índices de los
// puntos que son esquina viva (el resto sale con borde suave). Devuelve forma y medidas de su caja.
function curva(puntos, vivos = [], pasos = 8) {
  const n = puntos.length;
  const salida = [];
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((d) => puntos[(i + d + n) % n]);
    salida.push([p1[0], p1[1], vivos.includes(i)]);
    for (let k = 1; k < pasos; k++) {
      const t = k / pasos;
      const f = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3);
      salida.push([f(0), f(1), false]);
    }
  }
  const x0 = Math.min(...salida.map((q) => q[0]));
  const y0 = Math.min(...salida.map((q) => q[1]));
  return {
    forma: { contornos: [salida.map(([x, y, e]) => [redondeo(x - x0), redondeo(y - y0), e])] },
    w: redondeo(Math.max(...salida.map((q) => q[0])) - x0),
    h: redondeo(Math.max(...salida.map((q) => q[1])) - y0),
  };
}

export const PALABRAS = [
  {
    texto: 'SOL',
    dibujo: [
      { forma: 'triangulo', color: 'mandarina', x: 85, y: 2, w: 30, h: 30 },
      { forma: 'triangulo', color: 'mandarina', giro: 180, x: 85, y: 118, w: 30, h: 30 },
      { forma: 'triangulo', color: 'mandarina', giro: 270, x: 22, y: 60, w: 30, h: 30 },
      { forma: 'triangulo', color: 'mandarina', giro: 90, x: 148, y: 60, w: 30, h: 30 },
      { forma: 'triangulo', color: 'mandarina', giro: 45, x: 132, y: 19, w: 24, h: 24 },
      { forma: 'triangulo', color: 'mandarina', giro: 135, x: 132, y: 107, w: 24, h: 24 },
      { forma: 'triangulo', color: 'mandarina', giro: 225, x: 44, y: 107, w: 24, h: 24 },
      { forma: 'triangulo', color: 'mandarina', giro: 315, x: 44, y: 19, w: 24, h: 24 },
      { forma: 'circulo', color: 'calendula', x: 60, y: 35, w: 80, h: 80 },
    ],
  },
  {
    texto: 'LUNA',
    dibujo: [
      { ...creciente(), color: 'calendula', x: 50, y: 15 },
      { ...estrella(18), color: 'ciruela', x: 140, y: 22 },
      { ...estrella(11), color: 'ciruela', x: 150, y: 100 },
    ],
  },
  {
    texto: 'CASA',
    dibujo: [
      { forma: 'cuadrado', color: 'cobalto', x: 122, y: 14, w: 18, h: 34 },
      { forma: 'cuadrado', color: 'calendula', x: 45, y: 65, w: 110, h: 80 },
      { forma: 'triangulo', color: 'ciruela', x: 35, y: 10, w: 130, h: 60 },
      { forma: 'cuadrado', color: 'cobalto', x: 70, y: 95, w: 28, h: 50 },
      { forma: 'cuadrado', color: 'cielo', x: 114, y: 85, w: 24, h: 24 },
    ],
  },
  {
    texto: 'PEZ',
    dibujo: [
      { ...poligono([[0, 28], [30, 0], [44, 28]]), color: 'mandarina', x: 62, y: 28 },
      { ...poligono([[0, 26], [44, 0], [34, 26], [44, 52]]), color: 'mandarina', x: 134, y: 59 },
      { ...hoja(110, 70), color: 'mandarina', x: 30, y: 50 },
      ...OJO(48, 71, 16),
    ],
  },
  {
    texto: 'GATO',
    dibujo: [
      { forma: 'cuadrado', color: 'carbon', giro: -8, x: 10, y: 98, w: 46, h: 7 },
      { forma: 'cuadrado', color: 'carbon', giro: 8, x: 10, y: 116, w: 46, h: 7 },
      { forma: 'cuadrado', color: 'carbon', giro: 8, x: 144, y: 98, w: 46, h: 7 },
      { forma: 'cuadrado', color: 'carbon', giro: -8, x: 144, y: 116, w: 46, h: 7 },
      { forma: 'triangulo', color: 'mandarina', x: 52, y: 12, w: 40, h: 50 },
      { forma: 'triangulo', color: 'mandarina', x: 108, y: 12, w: 40, h: 50 },
      { forma: 'triangulo', color: 'chicle', x: 62, y: 32, w: 20, h: 26 },
      { forma: 'triangulo', color: 'chicle', x: 118, y: 32, w: 20, h: 26 },
      { forma: 'circulo', color: 'mandarina', x: 45, y: 40, w: 110, h: 110 },
      ...OJO(70, 80, 20),
      ...OJO(110, 80, 20),
      { forma: 'triangulo', color: 'chicle', giro: 180, x: 92, y: 112, w: 16, h: 14 },
    ],
  },
  {
    texto: 'FLOR',
    dibujo: [
      { forma: 'cuadrado', color: 'hoja', x: 92, y: 70, w: 16, h: 70 },
      { ...hoja(46, 24), giro: -30, color: 'hoja', x: 100, y: 92 },
      { forma: 'circulo', color: 'chicle', x: 82, y: 4, w: 36, h: 36 },
      { forma: 'circulo', color: 'chicle', x: 82, y: 56, w: 36, h: 36 },
      { forma: 'circulo', color: 'chicle', x: 56, y: 30, w: 36, h: 36 },
      { forma: 'circulo', color: 'chicle', x: 108, y: 30, w: 36, h: 36 },
      { forma: 'circulo', color: 'calendula', x: 83, y: 31, w: 34, h: 34 },
    ],
  },
  {
    texto: 'PINO',
    dibujo: [
      { forma: 'cuadrado', color: 'mandarina', x: 88, y: 118, w: 24, h: 30 },
      { forma: 'triangulo', color: 'hoja', x: 40, y: 78, w: 120, h: 46 },
      { forma: 'triangulo', color: 'hoja', x: 54, y: 46, w: 92, h: 44 },
      { forma: 'triangulo', color: 'hoja', x: 68, y: 10, w: 64, h: 44 },
    ],
  },
  {
    texto: 'TREN',
    dibujo: [
      { forma: 'cuadrado', color: 'carbon', x: 34, y: 34, w: 26, h: 30 },
      { forma: 'cuadrado', color: 'hoja', x: 18, y: 58, w: 106, h: 52 },
      { forma: 'cuadrado', color: 'cobalto', x: 114, y: 28, w: 62, h: 82 },
      { forma: 'cuadrado', color: 'cielo', x: 126, y: 42, w: 36, h: 28 },
      { forma: 'circulo', color: 'carbon', x: 26, y: 98, w: 38, h: 38 },
      { forma: 'circulo', color: 'carbon', x: 76, y: 98, w: 38, h: 38 },
      { forma: 'circulo', color: 'carbon', x: 130, y: 98, w: 38, h: 38 },
    ],
  },
  {
    texto: 'BARCO',
    dibujo: [
      { ...poligono([[0, 0], [0, 64], [52, 64]]), color: 'calendula', x: 104, y: 34 },
      { ...poligono([[40, 0], [40, 44], [0, 44]]), color: 'mandarina', x: 56, y: 54 },
      { forma: 'cuadrado', color: 'carbon', x: 96, y: 26, w: 8, h: 78 },
      { ...poligono([[0, 0], [130, 0], [108, 40], [22, 40]]), color: 'cobalto', x: 35, y: 100 },
    ],
  },
  {
    texto: 'NUBE',
    dibujo: [{ ...nube(), color: 'cielo', x: 34, y: 35 }],
  },
  {
    texto: 'MESA',
    dibujo: [
      { forma: 'cuadrado', color: 'mandarina', x: 34, y: 78, w: 20, h: 68 },
      { forma: 'cuadrado', color: 'mandarina', x: 146, y: 78, w: 20, h: 68 },
      { forma: 'cuadrado', color: 'mandarina', x: 18, y: 58, w: 164, h: 28 },
      { forma: 'cuadrado', color: 'cielo', x: 84, y: 30, w: 32, h: 28 },
      { forma: 'semicirculo', color: 'cielo', giro: 90, x: 108, y: 38, w: 22, h: 11 },
    ],
  },
  {
    texto: 'COCHE',
    dibujo: [
      { ...poligono([[18, 0], [82, 0], [100, 44], [0, 44]]), color: 'cobalto', x: 50, y: 30 },
      { forma: 'cuadrado', color: 'cobalto', x: 14, y: 72, w: 172, h: 44 },
      { ...poligono([[12, 0], [58, 0], [70, 28], [0, 28]]), color: 'cielo', x: 65, y: 38 },
      { forma: 'circulo', color: 'calendula', x: 170, y: 82, w: 12, h: 12 },
      { forma: 'circulo', color: 'carbon', x: 32, y: 98, w: 44, h: 44 },
      { forma: 'circulo', color: 'carbon', x: 124, y: 98, w: 44, h: 44 },
      { forma: 'circulo', color: 'papel', x: 46, y: 112, w: 16, h: 16 },
      { forma: 'circulo', color: 'papel', x: 138, y: 112, w: 16, h: 16 },
    ],
  },
  {
    texto: 'RANA',
    dibujo: [
      { forma: 'semicirculo', color: 'hoja', x: 30, y: 48, w: 140, h: 76 },
      { forma: 'circulo', color: 'hoja', x: 36, y: 28, w: 52, h: 52 },
      { forma: 'circulo', color: 'hoja', x: 112, y: 28, w: 52, h: 52 },
      ...OJO(46, 36, 32),
      ...OJO(122, 36, 32),
      { forma: 'cuadrado', color: 'carbon', x: 72, y: 98, w: 56, h: 6 },
    ],
  },
  {
    texto: 'LIBRO',
    dibujo: [
      { forma: 'cuadrado', color: 'cobalto', x: 26, y: 24, w: 148, h: 96 },
      { forma: 'cuadrado', color: 'papel', x: 34, y: 32, w: 62, h: 80 },
      { forma: 'cuadrado', color: 'papel', x: 104, y: 32, w: 62, h: 80 },
      ...[48, 66].flatMap((y) => [42, 112].map((x) => ({ forma: 'cuadrado', color: 'cielo', x, y, w: 46, h: 6 }))),
    ],
  },
  {
    texto: 'BOTA',
    dibujo: [
      { ...poligono([[0, 0], [46, 0], [46, 62], [100, 70], [108, 92], [0, 92]]), color: 'cielo', x: 46, y: 28 },
      { forma: 'cuadrado', color: 'cobalto', x: 46, y: 28, w: 46, h: 12 },
      { forma: 'cuadrado', color: 'cobalto', x: 46, y: 108, w: 108, h: 12 },
    ],
  },
  {
    texto: 'PERA',
    dibujo: [
      { ...curva([[45, 0], [58, 12], [64, 36], [80, 60], [92, 88], [80, 116], [46, 126], [12, 116], [0, 88], [12, 60], [28, 36], [32, 12]]), color: 'calendula', x: 54, y: 22 },
      { ...poligono([[0, 0], [6, 0], [14, 22], [8, 22]]), color: 'carbon', x: 97, y: 4 },
      { ...hoja(44, 22), giro: -20, color: 'hoja', x: 104, y: 8 },
    ],
  },
  {
    texto: 'TAZA',
    dibujo: [
      { ...curva([[0, 4], [26, 4], [40, 24], [40, 52], [26, 72], [0, 72], [0, 60], [20, 58], [26, 48], [26, 28], [20, 18], [0, 18]], [0, 5, 6, 11]), color: 'chicle', x: 126, y: 30 },
      { ...curva([[0, 0], [90, 0], [90, 72], [78, 92], [12, 92], [0, 72]], [0, 1]), color: 'chicle', x: 40, y: 22 },
      { forma: 'circulo', color: 'cielo', x: 71, y: 46, w: 28, h: 28 },
    ],
  },
  {
    texto: 'GLOBO',
    dibujo: [
      { ...curva([[50, 0], [88, 14], [100, 50], [86, 88], [60, 110], [50, 114], [40, 110], [14, 88], [0, 50], [12, 14]]), color: 'cobalto', x: 50, y: 4 },
      { forma: 'triangulo', color: 'cobalto', giro: 180, x: 91, y: 114, w: 18, h: 16 },
      { forma: 'cuadrado', color: 'carbon', x: 97, y: 128, w: 6, h: 20 },
      { forma: 'circulo', color: 'papel', x: 64, y: 24, w: 16, h: 24 },
    ],
  },
  {
    texto: 'POLLO',
    dibujo: [
      { forma: 'triangulo', color: 'calendula', giro: 270, x: 16, y: 56, w: 34, h: 40 },
      { forma: 'cuadrado', color: 'mandarina', x: 82, y: 118, w: 6, h: 22 },
      { forma: 'cuadrado', color: 'mandarina', x: 106, y: 118, w: 6, h: 22 },
      { forma: 'triangulo', color: 'mandarina', giro: 90, x: 76, y: 132, w: 14, h: 12 },
      { forma: 'triangulo', color: 'mandarina', giro: 90, x: 100, y: 132, w: 14, h: 12 },
      { forma: 'circulo', color: 'calendula', x: 40, y: 44, w: 90, h: 90 },
      { forma: 'circulo', color: 'calendula', x: 100, y: 14, w: 56, h: 56 },
      { forma: 'triangulo', color: 'mandarina', giro: 90, x: 152, y: 34, w: 22, h: 20 },
      ...OJO(128, 28, 14),
      { ...hoja(40, 26), giro: 20, color: 'calendula', x: 58, y: 72 },
    ],
  },
  {
    texto: 'UVAS',
    dibujo: [
      { forma: 'cuadrado', color: 'carbon', x: 97, y: 8, w: 6, h: 22 },
      { forma: 'triangulo', color: 'hoja', giro: 90, x: 104, y: 12, w: 36, h: 24 },
      ...[[58, 28], [90, 28], [122, 28], [74, 56], [106, 56], [90, 84]].map(([x, y]) => ({ forma: 'circulo', color: 'ciruela', x, y, w: 32, h: 32 })),
    ],
  },
];
