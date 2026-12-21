// LABO — iconos de interfaz: siluetas rellenas y reconocibles, con borde a tijera, en una caja de 64 de alto
// y, de ancho, 64 salvo que `anchoIcono` diga otra cosa. Aprobados en la hoja "iconos funcionales 04".
// Regla (decisiones §3 "Iconos"): silueta convencional para un niño de 6 años; las piezas del niño y las
// puertas de área siguen con formas básicas. Se cortan con `detalle` 2 (tijera de ~1,8 px, §15.8).

import { cut, espejado, pegatina, PALETA } from '../recortes/recortes.js';
import { contornoDe, contornosDeSvg, girado, poligonoDe, sectorDe } from '../recortes/trazos.js';

export const TAMANO_ICONO = 64;
const DETALLE = 2;
// El signo > (polígono en caja de 64, ningún ángulo de menos de 53°): lo usan el icono de Mayor o menor y las fichas del juego. El < es este mismo dado la vuelta. Cortar con detalle 2: con 1 sale mellado.
export const SIGNO_MAYOR = [[8, 6], [58, 32], [8, 58], [8, 40], [24, 32], [8, 24]];
// Los iconos que necesitan más ancho que 64 lo dicen aquí.
const ANCHOS = { letras: 132, completa: 132, primera: 132 };
export const anchoIcono = (nombre) => ANCHOS[nombre] ?? TAMANO_ICONO;

// Una pieza de trazado que ocupa toda la caja: rectas y arcos (ver trazos.js).
const trazo = (...contornos) => ({ forma: { contornos: contornos.map(contornoDe) }, x: 0, y: 0, w: 64, h: 64 });
const pol = poligonoDe;
const hueco = (pieza) => ({ ...pieza, color: 'cara' }); // del color de la cara del botón

// A y B de Letras: el trazado exacto del logotipo (sin tijera), reducido a la caja de 64. La C sale del generador.
const LOGO = {
  a: 'M402.8 372.2L359.1 369.6L357.1 362.0C355.9 357.9 349.3 333.5 342.3 307.7C335.3 282.0 329.3 261.3 328.9 261.7C328.6 262.2 321.8 285.4 314.0 313.5C306.1 341.6 299.4 364.8 299.1 365.2C298.5 365.9 209.0 361.2 208.2 360.5C207.8 360.1 328.1 2.8 328.9 1.8C329.4 1.2 449.1 368.4 449.8 373.1C450.0 374.4 449.6 375.0 448.3 374.9C447.3 374.8 426.8 373.6 402.8 372.2Z',
  b: 'M472.8 378.4C472.3 378.0 472.0 294.5 472.0 192.9L472.0 8.2L480.8 7.5C491.2 6.7 519.5 8.3 534.7 10.6C580.8 17.4 613.3 35.9 625.9 62.3C631.1 73.4 632.4 80.0 632.4 96.0C632.4 112.0 630.7 120.7 625.0 132.5C616.5 150.3 597.3 166.6 575.3 174.6C571.3 176.1 568.1 177.4 568.3 177.6C568.4 177.8 573.1 178.9 578.5 180.0C584.0 181.2 593.8 183.9 600.3 186.1C641.7 199.6 666.0 221.3 674.1 251.8C677.1 262.9 677.1 283.1 674.1 295.5C663.5 339.6 621.2 367.0 549.0 376.6C535.6 378.4 474.1 379.9 472.8 378.4Z',
};
const ESCALA_LOGO = 0.15013404825737264;
const exacto = (d, dx, dy) => ({ contornos: contornosDeSvg(d, { escala: ESCALA_LOGO, dx, dy }) });

// La mano: índice inclinado, tres nudillos, palma redonda y pulgar en diagonal separado por una muesca.
// Se corta con tijera mínima (detalle 4). La mano fantasma usa la misma silueta.
const MANO_BASE = [
  ['A', 27, 8, 5, 180, 360], ['L', 32, 27],
  ['A', 36.25, 27, 4.25, 180, 360], ['L', 40.5, 29],
  ['A', 44.75, 29, 4.25, 180, 360], ['L', 49, 33],
  ['A', 53.25, 33, 4.25, 180, 360], ['L', 57.5, 44],
  ['A', 41.5, 44, 16, 0, 125], ['L', 9.27, 39.69],
  ['A', 14, 36, 6, 142, 322], ['L', 22, 38], ['L', 22, 8],
];
const MANO_GIRADA = girado(contornoDe(MANO_BASE), -18);
const DETALLE_MANO = 4;
export const MANO = {
  forma: { contornos: [MANO_GIRADA] },
  // La punta del índice (lo más alto de la silueta), que es lo que "agarra" en la mano fantasma.
  punta: MANO_GIRADA.reduce((a, p) => (p[1] < a.y ? { x: p[0], y: p[1] } : a), { x: 0, y: Infinity }),
};

// El recorte de la mano, igual para el icono y para la mano fantasma (mismo id: se corta una sola vez).
export const recorteMano = () => cut(MANO.forma, TAMANO_ICONO, TAMANO_ICONO, { id: 'icono/mano/0', detalle: DETALLE_MANO });

// La brocha: cada trozo se gira entero alrededor del centro de la caja (no trozo a trozo con `girado`, que centra cada uno por separado).
const BROCHA_MANGO = [['A', 32, 8, 5, 180, 360], ['L', 37, 28], ['L', 27, 28]];
const GIRO_BROCHA = 40;
const giroCaja = (cmds) => {
  const u = (GIRO_BROCHA * Math.PI) / 180;
  const rotado = contornoDe(cmds).map(([x, y, v]) => [32 + (x - 32) * Math.cos(u) - (y - 32) * Math.sin(u), 32 + (x - 32) * Math.sin(u) + (y - 32) * Math.cos(u), v]);
  return { forma: { contornos: [rotado] }, x: 0, y: 0, w: 64, h: 64 };
};

// La goma (Brocha gorda): goma de dos partes con una raya entre ellas, inclinada -35°. Hoja "goma de Brocha gorda", variante A:
// mismos puntos e ids de tijera que la hoja aprobada (`icono/gomaA/…`), para que se vea idéntica.
const girarPuntos = (puntos, grados) => {
  const u = (grados * Math.PI) / 180;
  return puntos.map(([x, y]) => [32 + (x - 32) * Math.cos(u) - (y - 32) * Math.sin(u), 32 + (x - 32) * Math.sin(u) + (y - 32) * Math.cos(u)]);
};
const rectangulo = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const GIRO_GOMA = -35;
const piezaGoma = (rect, i, color) => {
  const pieza = trazo(pol(girarPuntos(rect, GIRO_GOMA)));
  return { ...pieza, color, exacto: cut(pieza.forma, 64, 64, { id: `icono/gomaA/${i}`, detalle: DETALLE }) };
};

const PUNTOS_SIGUIENTE = [[58, 32], [34, 8], [34, 22], [6, 22], [6, 42], [34, 42], [34, 56]];
const SIGUIENTE = trazo(pol(PUNTOS_SIGUIENTE));

// Subir el volumen (hoja aprobada, variante C): el altavoz de `escuchar` reducido a 0,66 y bajado 14, y la flecha de
// SIGUIENTE girada hacia arriba (punta en (50, 2), escala 0,5). La flecha es siempre del verde de Música.
const ALTAVOZ = [[3, 21], [15, 21], [30, 7], [30, 57], [15, 43], [3, 43]];
const altavozDe = (k = 1, dy = 0) => [
  trazo(pol(ALTAVOZ.map(([x, y]) => [x * k, dy + y * k]))),
  trazo(sectorDe(29 * k, dy + 32 * k, 10 * k, 17 * k, -50, 50)),
  trazo(sectorDe(29 * k, dy + 32 * k, 22 * k, 29 * k, -52, 52)),
];
const flechaArriba = (cx, punta, k) => trazo(pol(PUNTOS_SIGUIENTE.map(([x, y]) => [cx + (y - 32) * k, punta + (58 - x) * k])));

// Una cuenta redonda de lado `d` sobre el arco del collar (centro (32, 28), radio 23), a `grados` del eje horizontal.
const cuentaEnArco = (grados, d) => ({ forma: 'circulo', x: 32 + 23 * Math.cos(grados * Math.PI / 180) - d / 2, y: 28 + 23 * Math.sin(grados * Math.PI / 180) - d / 2, w: d, h: d });

const ICONOS = {
  // triángulo sobre cuadrado y círculo
  crear: [
    { forma: 'triangulo', x: 16, y: 0, w: 32, h: 28 },
    { forma: 'cuadrado', x: 2, y: 34, w: 28, h: 28 },
    { forma: 'circulo', x: 34, y: 34, w: 28, h: 28 },
  ],
  // escalera de tres barras
  numeros: [
    { forma: 'cuadrado', x: 4, y: 48, w: 16, h: 16 },
    { forma: 'cuadrado', x: 24, y: 32, w: 16, h: 32 },
    { forma: 'cuadrado', x: 44, y: 16, w: 16, h: 48 },
  ],
  // A y B del logotipo (trazado exacto) y C del generador
  letras: [
    { exacto: exacto(LOGO.a, -31.22788203753351, 3.729758713136729) },
    { exacto: exacto(LOGO.b, -30.863270777479883, 2.8739946380697052) },
    { forma: 'letraC', x: 76, y: 4, w: 56, h: 56 },
  ],
  // dos corcheas unidas
  musica: [
    { forma: 'circulo', x: 4, y: 40, w: 20, h: 20 },
    { forma: 'circulo', x: 36, y: 34, w: 20, h: 20 },
    { forma: 'cuadrado', x: 16, y: 8, w: 8, h: 44 },
    { forma: 'cuadrado', x: 48, y: 2, w: 8, h: 44 },
    { forma: { poligono: [[16, 8], [56, 2], [56, 16], [16, 22]] }, x: 0, y: 0, w: 64, h: 24 },
  ],
  // COMPLETA LA PALABRA: la A y la C de Letras con un hueco de papel entre las dos
  completa: [
    { exacto: exacto(LOGO.a, -31.22788203753351, 3.729758713136729) },
    { forma: 'cuadrado', color: 'papel', x: 52, y: 12, w: 28, h: 40 },
    { forma: 'letraC', x: 76, y: 4, w: 56, h: 56 },
  ],
  // LA PRIMERA LETRA: un hueco de papel delante de la B y la C de Letras (la letra que falta es la primera)
  primera: [
    { forma: 'cuadrado', color: 'papel', x: 4, y: 12, w: 28, h: 40 },
    { exacto: exacto(LOGO.b, -30.863270777479883, 2.8739946380697052) },
    { forma: 'letraC', x: 76, y: 4, w: 56, h: 56 },
  ],
  // dos cajones con tirador
  nevera: [
    { forma: 'cuadrado', x: 14, y: 2, w: 36, h: 21 },
    { forma: 'cuadrado', x: 14, y: 27, w: 36, h: 35 },
    hueco({ forma: 'cuadrado', x: 19, y: 9, w: 5, h: 10 }),
    hueco({ forma: 'cuadrado', x: 19, y: 32, w: 5, h: 14 }),
  ],
  // casa de una pieza: aleros rectos y puerta que es un hueco hasta abajo
  casa: [
    trazo(pol([[32, 4], [60, 30], [60, 35], [53, 35], [53, 60], [11, 60], [11, 35], [4, 35], [4, 30]])),
    hueco({ forma: 'cuadrado', x: 26, y: 40, w: 12, h: 22 }),
  ],
  // un monstruo: cuerpo redondo con dos ojos de papel
  monstruo: [
    { forma: 'circulo', x: 6, y: 6, w: 52, h: 52 },
    { forma: 'circulo', color: 'papel', x: 15, y: 20, w: 15, h: 15 },
    { forma: 'circulo', color: 'papel', x: 34, y: 20, w: 15, h: 15 },
  ],
  // cajones del editor: cuerpos (círculo y triángulo), ojos y boca
  cuerpos: [
    { forma: 'circulo', x: 2, y: 20, w: 34, h: 34 },
    { forma: 'triangulo', x: 30, y: 12, w: 32, h: 40 },
  ],
  ojos: [
    { forma: 'circulo', x: 4, y: 16, w: 28, h: 28 },
    { forma: 'circulo', x: 34, y: 16, w: 28, h: 28 },
    { forma: 'circulo', color: 'papel', x: 12, y: 24, w: 12, h: 12 },
    { forma: 'circulo', color: 'papel', x: 42, y: 24, w: 12, h: 12 },
  ],
  bocas: [
    { forma: 'semicirculo', giro: 180, x: 6, y: 16, w: 52, h: 26 },
    { forma: 'cuadrado', color: 'papel', x: 18, y: 18, w: 9, h: 9 },
  ],
  // el icono de Robot (identidad de juego, formas básicas): un bloque de la tira, con su pestaña, y una flecha de papel encima
  robot: [
    trazo([['M', 8, 10], ['L', 46, 10], ['L', 46, 24], ['A', 46, 32, 8, -90, 90], ['L', 46, 54], ['L', 8, 54]]),
    hueco(trazo(pol([[20, 22], [40, 32], [20, 42]]))),
  ],
  // el icono del Tren (silueta convencional de locomotora): chimenea, caldera, cabina con ventana y dos ruedas
  tren: [
    trazo(pol([[10, 12], [22, 12], [22, 24], [34, 24], [34, 8], [58, 8], [58, 46], [6, 46], [6, 24], [10, 24]])),
    hueco({ forma: 'cuadrado', x: 40, y: 14, w: 12, h: 12 }),
    { forma: 'circulo', x: 10, y: 44, w: 16, h: 16 },
    { forma: 'circulo', x: 38, y: 44, w: 16, h: 16 },
  ],
  // flechas: volver es el mismo recorte de siguiente, dado la vuelta (no otro recorte espejado: saldría con otra tijera)
  volver: [{ ...SIGUIENTE, espejoDe: 'siguiente' }],
  siguiente: [SIGUIENTE],
  // flecha circular gruesa
  girar: (() => {
    const c = 32; const re = 22; const ri = 12; const fin = 400; const rm = (re + ri) / 2;
    const u = (fin * Math.PI) / 180;
    const tangente = [-Math.sin(u), Math.cos(u)];
    const en = (r) => [c + r * Math.cos(u), c + r * Math.sin(u)];
    const punta = [c + rm * Math.cos(u) + 15 * tangente[0], c + rm * Math.sin(u) + 15 * tangente[1]];
    return [trazo([['A', c, c, re, 150, fin], ['L', ...en(re + 7)], ['L', ...punta], ['L', ...en(ri - 7)], ['L', ...en(ri)], ['A', c, c, ri, fin, 150]])];
  })(),
  // dos cuadrados: el oscuro, detrás del claro
  fondo: [
    { forma: 'cuadrado', x: 8, y: 8, w: 36, h: 36 },
    { forma: 'cuadrado', color: 'calendula', x: 26, y: 24, w: 30, h: 30 },
  ],
  // cuadrado con cuatro flechas hacia fuera / hacia dentro
  grande: [
    { forma: 'cuadrado', x: 18, y: 18, w: 28, h: 28 },
    trazo(pol([[4, 4], [20, 4], [4, 20]])),
    trazo(pol([[60, 4], [60, 20], [44, 4]])),
    trazo(pol([[60, 60], [44, 60], [60, 44]])),
    trazo(pol([[4, 60], [4, 44], [20, 60]])),
  ],
  pequeno: [
    { forma: 'cuadrado', x: 26, y: 26, w: 12, h: 12 },
    trazo(pol([[22, 22], [6, 16], [16, 6]])),
    trazo(pol([[42, 22], [48, 6], [58, 16]])),
    trazo(pol([[42, 42], [58, 48], [48, 58]])),
    trazo(pol([[22, 42], [16, 58], [6, 48]])),
  ],
  // el rincón de mayores: candado con asa en arco y bocallave
  candado: [
    trazo([['M', 16, 34], ['A', 32, 24, 16, 180, 360], ['L', 48, 34], ['L', 40, 34], ['A', 32, 24, 8, 360, 180], ['L', 24, 34]]),
    { forma: 'cuadrado', x: 10, y: 30, w: 44, h: 30 },
    hueco(trazo([['A', 32, 41, 5.5, 120, 420], ['L', 36, 53], ['L', 28, 53]])),
  ],
  // cubo con tapa, asa y dos ranuras
  papelera: [
    { forma: 'cuadrado', x: 24, y: 4, w: 16, h: 8 },
    { forma: 'cuadrado', x: 8, y: 11, w: 48, h: 8 },
    trazo(pol([[12, 23], [52, 23], [47, 61], [17, 61]])),
    hueco({ forma: 'cuadrado', x: 23, y: 29, w: 5, h: 26 }),
    hueco({ forma: 'cuadrado', x: 36, y: 29, w: 5, h: 26 }),
  ],
  // tecla de borrar: punta a la izquierda con una X
  borrar: [
    trazo(pol([[4, 32], [20, 12], [60, 12], [60, 52], [20, 52]])),
    hueco({ forma: 'cuadrado', giro: 45, x: 25, y: 28, w: 26, h: 8 }),
    hueco({ forma: 'cuadrado', giro: -45, x: 25, y: 28, w: 26, h: 8 }),
  ],
  // paleta de pintor con agujero para el pulgar y tres gotas
  paleta: [
    trazo([['A', 32, 32, 27, 20, 340], ['A', 50, 32, 9, 220, 140]]),
    hueco({ forma: 'circulo', x: 33, y: 40, w: 11, h: 11 }),
    hueco({ forma: 'circulo', x: 14, y: 26, w: 10, h: 10 }),
    hueco({ forma: 'circulo', x: 21, y: 12, w: 10, h: 10 }),
    hueco({ forma: 'circulo', x: 35, y: 12, w: 10, h: 10 }),
  ],
  // el icono de Eco de ritmos (identidad de juego, formas básicas): cuatro cuadrados como los pads, con un hueco entre ellos
  ritmos: [
    { forma: 'cuadrado', x: 4, y: 4, w: 26, h: 26 },
    { forma: 'cuadrado', x: 34, y: 4, w: 26, h: 26 },
    { forma: 'cuadrado', x: 4, y: 34, w: 26, h: 26 },
    { forma: 'cuadrado', x: 34, y: 34, w: 26, h: 26 },
  ],
  // el icono del Collar de sonidos (hoja aprobada, variante B): un collar de cuentas con una cuenta mayor y hueca, la que falta
  collar: [
    trazo(sectorDe(32, 28, 20, 26, -60, 240)),
    ...[155, 115, 75].map((g) => cuentaEnArco(g, 16)),
    cuentaEnArco(35, 20),
    hueco(cuentaEnArco(35, 10)),
  ],
  // el icono de Sube y baja (hoja aprobada, variante B): un más y un menos. Mismos ids de tijera que la hoja (`icono/subeB/…`), para que se vea idéntico.
  sumas: [{ x: 0, y: 26, w: 32, h: 12 }, { x: 10, y: 16, w: 12, h: 32 }, { x: 36, y: 26, w: 28, h: 12 }]
    .map((p, i) => ({ ...p, forma: 'cuadrado', exacto: cut('cuadrado', p.w, p.h, { id: `icono/subeB/${i}`, detalle: DETALLE }) })),
  // el icono de El intruso (hoja aprobada, variante A): tres círculos y un triángulo, el distinto. Mismos ids de tijera que la hoja (`icono/intrusoA/…`).
  intruso: [
    { forma: 'circulo', x: 2, y: 2, w: 26, h: 26 }, { forma: 'circulo', x: 36, y: 2, w: 26, h: 26 },
    { forma: 'circulo', x: 2, y: 36, w: 26, h: 26 }, { forma: 'triangulo', x: 35, y: 35, w: 28, h: 27 },
  ].map((p, i) => ({ ...p, exacto: cut(p.forma, p.w, p.h, { id: `icono/intrusoA/${i}`, detalle: DETALLE }) })),
  // el icono de Mayor o menor (hoja aprobada, variante B): un círculo grande, el signo > y un círculo pequeño. Mismos ids de tijera que la hoja (`icono/mayorB/…`).
  mayor: [
    { forma: 'circulo', x: 0, y: 19, w: 26, h: 26 },
    { forma: { poligono: SIGNO_MAYOR.map(([x, y]) => [x * 0.36, y * 0.36]) }, x: 28, y: 20.5, w: 64 * 0.36, h: 64 * 0.36 },
    { forma: 'circulo', x: 53, y: 27, w: 10, h: 10 },
  ].map((p, i) => ({ ...p, exacto: cut(p.forma, p.w, p.h, { id: `icono/mayorB/${i}`, detalle: DETALLE }) })),
  // altavoz: caja con cono y dos ondas en arco
  escuchar: altavozDe(),
  // subir el volumen: altavoz pequeño y flecha hacia arriba
  subirVolumen: [...altavozDe(0.66, 14), { ...flechaArriba(50, 2, 0.5), color: 'hoja' }],
  // mano que enseña cómo se juega ("ver cómo se juega")
  mano: [{ forma: MANO.forma, x: 0, y: 0, w: 64, h: 64, detalle: DETALLE_MANO }],
  // Brocha gorda (identidad de juego): una brocha plana (mango, virola y pelo) inclinada 40°. Hoja "Brocha gorda 01", variante A.
  brocha: [giroCaja(BROCHA_MANGO), giroCaja(pol([[24, 31], [40, 31], [40, 40], [24, 40]])), giroCaja(pol([[23, 43], [41, 43], [46, 61], [18, 61]]))],
  // grosores de la brocha: un punto gordo y uno fino (hoja "Brocha gorda 01", variante A)
  gorda: [{ forma: 'circulo', x: 10, y: 10, w: 44, h: 44 }],
  fina: [{ forma: 'circulo', x: 23, y: 23, w: 18, h: 18 }],
  // goma de borrar de Brocha gorda (hoja "goma", variante A)
  goma: [piezaGoma(rectangulo(2, 17, 60, 30), 0), piezaGoma(rectangulo(39, 17, 6, 30), 1, 'cara')],
  // ✓ de LISTO y triángulo de reproducir
  listo: [trazo(pol([[5, 34], [15, 24], [26, 35], [49, 12], [59, 22], [26, 55]]))],
  play: [trazo(pol([[16, 8], [56, 32], [16, 56]]))],
};

export const NOMBRES_ICONOS = Object.keys(ICONOS);

// Fragmento SVG del icono, con su esquina superior izquierda en (x, y). Las piezas con color 'cara'
// (los huecos) toman el color de la cara de la ficha donde van.
export function icono(nombre, { color, x = 0, y = 0 }) {
  if (!Object.hasOwn(ICONOS, nombre)) throw new Error(`Icono desconocido: ${nombre}`);
  return ICONOS[nombre].map((pieza, i) => {
    const cortado = pieza.exacto
      ?? cut(pieza.forma, pieza.w, pieza.h, { id: `icono/${pieza.espejoDe ?? nombre}/${i}`, giro: pieza.giro, detalle: pieza.detalle ?? DETALLE });
    const recorte = pieza.espejoDe ? espejado(cortado) : cortado;
    return pegatina({ recorte, color: pieza.color ?? color, x: x + (pieza.x ?? 0), y: y + (pieza.y ?? 0) });
  }).join('');
}

// SVG suelto de un icono de `lado` px (`clase` opcional), para pintarlo fuera de un botón.
export function iconoSvg(nombre, { color, lado, clase = '' }) {
  return `<svg${clase ? ` class="${clase}"` : ''} width="${lado}" height="${lado}" viewBox="0 0 ${TAMANO_ICONO} ${TAMANO_ICONO}" aria-hidden="true">${icono(nombre, { color })}</svg>`;
}

// SVG suelto de un icono (una insignia sobre una tarjeta de papel), de `lado` px.
export function insignia(nombre, color, lado) {
  return `<svg class="insignia" width="${lado}" height="${lado}" viewBox="0 0 ${TAMANO_ICONO} ${TAMANO_ICONO}" style="--cara:${PALETA.papel[0]}" aria-hidden="true">${icono(nombre, { color })}</svg>`;
}

// La flecha de `siguiente` girada hacia una dirección (la silueta convencional: es un icono funcional), como una pegatina de
// `lado` px con su esquina superior izquierda en (x, y). La usan los bloques del Robot.
const GIRO_FLECHA = { derecha: 0, abajo: 90, izquierda: 180, arriba: 270 };
export function flecha(direccion, { color, x = 0, y = 0, lado = TAMANO_ICONO }) {
  if (!Object.hasOwn(GIRO_FLECHA, direccion)) throw new Error(`Dirección desconocida: ${direccion}`);
  const u = (GIRO_FLECHA[direccion] * Math.PI) / 180;
  const k = lado / TAMANO_ICONO;
  const centro = TAMANO_ICONO / 2;
  const puntos = PUNTOS_SIGUIENTE.map(([px, py]) => [
    (centro + (px - centro) * Math.cos(u) - (py - centro) * Math.sin(u)) * k,
    (centro + (px - centro) * Math.sin(u) + (py - centro) * Math.cos(u)) * k,
  ]);
  const recorte = cut({ contornos: [contornoDe(pol(puntos))] }, lado, lado, { id: `icono/flecha/${direccion}/${lado}`, detalle: DETALLE });
  return pegatina({ recorte, color, x, y });
}
