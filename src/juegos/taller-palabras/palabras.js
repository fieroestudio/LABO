// LABO — Taller de palabras: el vocabulario y sus dibujos. Datos puros, sin DOM.
// Cada dibujo es una lista de piezas de las formas base en una caja de 200 × 150 (de abajo arriba
// = de atrás adelante). `x`, `y`, `w`, `h` son la caja sin girar; `giro` en grados. Se pintan con
// el generador de recortes, nunca con emojis (cambian en cada móvil).
// Sin tomate: en la app lo rojo son las letras. Solo letras sin tilde ni Ñ.

export const CAJA_DIBUJO = { ancho: 200, alto: 150 };

const OJO = (x, y, lado) => [
  { forma: 'circulo', color: 'papel', x, y, w: lado, h: lado },
  { forma: 'circulo', color: 'carbon', x: x + lado * 0.3, y: y + lado * 0.3, w: lado * 0.45, h: lado * 0.45 },
];

export const PALABRAS = [
  {
    texto: 'SOL',
    dibujo: [
      { forma: 'triangulo', color: 'mandarina', x: 85, y: 2, w: 30, h: 30 },
      { forma: 'triangulo', color: 'mandarina', giro: 180, x: 85, y: 118, w: 30, h: 30 },
      { forma: 'triangulo', color: 'mandarina', giro: 270, x: 22, y: 60, w: 30, h: 30 },
      { forma: 'triangulo', color: 'mandarina', giro: 90, x: 148, y: 60, w: 30, h: 30 },
      { forma: 'circulo', color: 'calendula', x: 60, y: 35, w: 80, h: 80 },
    ],
  },
  {
    texto: 'LUNA',
    dibujo: [
      { forma: 'semicirculo', color: 'calendula', giro: 270, x: 40, y: 45, w: 120, h: 60 },
      { forma: 'cuadrado', color: 'cielo', giro: 45, x: 130, y: 20, w: 20, h: 20 },
      { forma: 'cuadrado', color: 'cielo', giro: 45, x: 150, y: 100, w: 14, h: 14 },
    ],
  },
  {
    texto: 'CASA',
    dibujo: [
      { forma: 'cuadrado', color: 'calendula', x: 45, y: 65, w: 110, h: 80 },
      { forma: 'triangulo', color: 'ciruela', x: 35, y: 10, w: 130, h: 60 },
      { forma: 'cuadrado', color: 'cobalto', x: 70, y: 95, w: 28, h: 50 },
      { forma: 'cuadrado', color: 'cielo', x: 114, y: 85, w: 24, h: 24 },
    ],
  },
  {
    texto: 'PEZ',
    dibujo: [
      { forma: 'triangulo', color: 'cobalto', x: 60, y: 15, w: 34, h: 30 },
      { forma: 'triangulo', color: 'mandarina', giro: 270, x: 106, y: 45, w: 60, h: 60 },
      { forma: 'circulo', color: 'mandarina', x: 30, y: 35, w: 85, h: 85 },
      ...OJO(48, 58, 18),
    ],
  },
  {
    texto: 'GATO',
    dibujo: [
      { forma: 'triangulo', color: 'mandarina', x: 52, y: 15, w: 36, h: 46 },
      { forma: 'triangulo', color: 'mandarina', x: 112, y: 15, w: 36, h: 46 },
      { forma: 'circulo', color: 'mandarina', x: 45, y: 40, w: 110, h: 110 },
      ...OJO(70, 80, 20),
      ...OJO(110, 80, 20),
      { forma: 'triangulo', color: 'chicle', giro: 180, x: 92, y: 112, w: 16, h: 14 },
    ],
  },
  {
    texto: 'FLOR',
    dibujo: [
      { forma: 'cuadrado', color: 'hoja', x: 92, y: 70, w: 16, h: 80 },
      { forma: 'triangulo', color: 'hoja', giro: 90, x: 108, y: 100, w: 36, h: 36 },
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
      { forma: 'cuadrado', color: 'carbon', x: 95, y: 22, w: 10, h: 70 },
      { forma: 'triangulo', color: 'calendula', x: 108, y: 18, w: 54, h: 66 },
      { forma: 'semicirculo', color: 'cobalto', giro: 180, x: 40, y: 85, w: 120, h: 60 },
    ],
  },
  {
    texto: 'NUBE',
    dibujo: [
      { forma: 'circulo', color: 'cielo', x: 26, y: 68, w: 58, h: 58 },
      { forma: 'circulo', color: 'cielo', x: 116, y: 60, w: 62, h: 62 },
      { forma: 'circulo', color: 'cielo', x: 56, y: 26, w: 88, h: 88 },
      { forma: 'circulo', color: 'cielo', x: 72, y: 74, w: 56, h: 56 },
    ],
  },
  {
    texto: 'MESA',
    dibujo: [
      { forma: 'cuadrado', color: 'mandarina', x: 40, y: 76, w: 20, h: 70 },
      { forma: 'cuadrado', color: 'mandarina', x: 140, y: 76, w: 20, h: 70 },
      { forma: 'cuadrado', color: 'mandarina', x: 22, y: 58, w: 156, h: 26 },
      { forma: 'circulo', color: 'hoja', x: 84, y: 18, w: 40, h: 40 },
    ],
  },
  {
    texto: 'COCHE',
    dibujo: [
      { forma: 'semicirculo', color: 'cielo', x: 50, y: 28, w: 100, h: 50 },
      { forma: 'cuadrado', color: 'cobalto', x: 14, y: 70, w: 172, h: 46 },
      { forma: 'circulo', color: 'carbon', x: 34, y: 100, w: 44, h: 44 },
      { forma: 'circulo', color: 'carbon', x: 122, y: 100, w: 44, h: 44 },
    ],
  },
];
