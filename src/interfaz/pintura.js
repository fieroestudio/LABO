// LABO — pintura sobre las piezas de una escena. Lógica pura (sin DOM ni guardado), reutilizable por cualquier
// juego que pinte (hoy Brocha gorda; mañana un lienzo en blanco).
// Cada cuerpo puede llevar `pintura: [{ t, color, grosor, puntos }]`. `puntos` y `grosor` son fracciones del lado de la
// pieza, en su marco SIN girar (el origen es la esquina de su caja): así la pintura se mueve, gira y crece con la pieza.
// `t` es el número de trazo (el siguiente es el mayor que hay, más uno). Un trazo que cruza varios cuerpos se guarda
// en cada uno con el mismo `t`. Ojos y bocas nunca llevan pintura. Todo devuelve una escena nueva.
// Lo que se pinta fuera de los cuerpos va en `escena.fondo: [{ t, color, grosor, puntos }]`, debajo de todo: sus `puntos`
// son fracciones de la hoja (x / ancho, y / alto) y `grosor`, fracción del ancho de la hoja. Un trazo que sale de los
// cuerpos se guarda ahí entero (con el mismo `t` que sus trozos de cuerpo) y los cuerpos lo tapan.

import { GOMA, LADOS } from './escena.js';
import { contornosDe, piezaDe } from './monstruo.js';

export const GROSOR = { gorda: 28, fina: 12 }; // px de pantalla al pintar
export const TOPE_ESCALA = 1.5; // hasta cuánto crece una escena en el papel
const TOLERANCIA = 1.5; // px de pantalla que se pierden al simplificar un trazo
const DECIMALES = 1000;
const LADO_PRUEBA = 128; // lado con que se mide si un punto cae dentro de una pieza

const esCuerpo = ({ pieza }) => piezaDe(pieza)?.cajon === 'cuerpos';

// Cómo se ve la escena en el papel: `k` es la escala (hasta `tope`, también se encoge) y (ox, oy) la esquina de la escena
// centrada; `w` y `h`, su tamaño. Es el mismo reparto que la miniatura de la casa.
export function geometria(lienzo, ancho, alto, tope = TOPE_ESCALA) {
  const k = Math.min(ancho / lienzo.ancho, alto / lienzo.alto, tope);
  const [w, h] = [lienzo.ancho * k, lienzo.alto * k];
  return { k, w, h, ox: (ancho - w) / 2, oy: (alto - h) / 2 };
}

// Dónde está una pieza en el papel: centro de su caja, lado, alto y giro.
export function situar(pieza, g) {
  const lado = LADOS[pieza.tam] * g.k;
  return { cx: g.ox + pieza.x * g.w, cy: g.oy + pieza.y * g.h, lado, alto: Math.round(lado * piezaDe(pieza.pieza).ratio), giro: pieza.giro };
}

const girar = (x, y, grados) => {
  const a = (grados * Math.PI) / 180;
  return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
};

// Un punto del papel (px) → el marco de la pieza (fracciones del lado), y al revés.
export function aMarco([x, y], { cx, cy, lado, alto, giro }) {
  const [u, v] = girar(x - cx, y - cy, -giro);
  return [(u + lado / 2) / lado, (v + alto / 2) / lado];
}
export function deMarco([u, v], { cx, cy, lado, alto, giro }) {
  const [x, y] = girar(u * lado - lado / 2, v * lado - alto / 2, giro);
  return [cx + x, cy + y];
}

// Ramer–Douglas–Peucker: conserva los extremos y quita los puntos que no se apartan más de `tolerancia`.
export function simplificar(puntos, tolerancia = TOLERANCIA) {
  if (puntos.length < 3) return puntos;
  const [a, b] = [puntos[0], puntos.at(-1)];
  const largo = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let [lejos, indice] = [-1, 0];
  puntos.forEach(([x, y], i) => {
    const d = largo ? Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / largo : Math.hypot(x - a[0], y - a[1]);
    if (d > lejos) [lejos, indice] = [d, i];
  });
  if (lejos <= tolerancia) return [a, b];
  return [...simplificar(puntos.slice(0, indice + 1), tolerancia).slice(0, -1), ...simplificar(puntos.slice(indice), tolerancia)];
}

const redondear = (v) => Math.round(v * DECIMALES) / DECIMALES;

const caras = new Map(); // la cara de cada cuerpo (sin girar) a LADO_PRUEBA, para saber si un punto cae dentro
const caraDe = (pieza) => {
  if (!caras.has(pieza)) caras.set(pieza, contornosDe({ pieza, lado: LADO_PRUEBA }));
  return caras.get(pieza);
};
// Par-impar: un punto está dentro si un rayo hacia la derecha cruza los contornos un número impar de veces.
function dentro(contornos, x, y) {
  let cruces = 0;
  for (const c of contornos) {
    for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
      const [a, b] = [c[i], c[j]];
      if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) cruces++;
    }
  }
  return cruces % 2 === 1;
}

// Puntos a lo largo del trazo, uno cada `paso` como mucho: al simplificar, una recta larga se queda en dos extremos.
function muestras(puntos, paso) {
  return puntos.flatMap((p, i) => {
    if (!i) return [p];
    const [a, d] = [puntos[i - 1], Math.hypot(p[0] - puntos[i - 1][0], p[1] - puntos[i - 1][1])];
    const n = Math.max(1, Math.ceil(d / paso));
    return Array.from({ length: n }, (_, j) => [a[0] + ((p[0] - a[0]) * (j + 1)) / n, a[1] + ((p[1] - a[1]) * (j + 1)) / n]);
  });
}

// ¿Pasa el trazo (con el grosor de la brocha) sobre la cara de ese cuerpo? Puntos y radio, en fracciones del lado.
function tocaCara(pieza, puntos, radio) {
  const cara = caraDe(pieza);
  const [r, escala] = [radio * LADO_PRUEBA, LADO_PRUEBA];
  return muestras(puntos, Math.max(radio, 0.02)).some(([u, v]) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([dx, dy]) => dentro(cara, u * escala + dx, v * escala + dy)));
}

const trazoMaximo = (escena) => Math.max(0, ...[...escena.piezas.flatMap((p) => p.pintura ?? []), ...(escena.fondo ?? [])].map((t) => t.t));
export const hayPintura = (escena) => Boolean(escena.fondo?.length) || escena.piezas.some((p) => p.pintura?.length);

// ¿Se ve el trazo fuera de los cuerpos? Sí si algún punto de la brocha (su centro y cuatro bordes) cae fuera de todas las caras.
function saleDeLosCuerpos(escena, puntos, grosor, g) {
  const sitios = escena.piezas.filter(esCuerpo).map((p) => ({ pieza: p.pieza, s: situar(p, g) }));
  const dentroDeAlguno = ([x, y]) => sitios.some(({ pieza, s }) => {
    const [u, v] = aMarco([x, y], s);
    return dentro(caraDe(pieza), u * LADO_PRUEBA, v * LADO_PRUEBA);
  });
  const r = grosor / 2;
  return muestras(puntos, Math.max(r / 2, 2)).some(([x, y]) => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([dx, dy]) => !dentroDeAlguno([x + dx, y + dy])));
}

// Añade un trazo { color, grosor (px de pantalla), puntos [[x, y] en px del papel] } a todos los cuerpos que toca y, si se
// sale de ellos, al fondo. `g`: la geometría del papel. Si no deja nada, devuelve la misma escena.
// La goma solo se guarda en los cuerpos que ya llevan pintura y en el fondo si ya lo hay.
export function anadirTrazo(escena, { color, grosor, puntos }, g) {
  const t = trazoMaximo(escena) + 1;
  const simples = simplificar(puntos);
  let toco = false;
  const piezas = escena.piezas.map((p) => {
    if (!esCuerpo(p) || (color === GOMA && !p.pintura?.length)) return p;
    const s = situar(p, g);
    const marco = simples.map((q) => aMarco(q, s).map(redondear));
    if (!tocaCara(p.pieza, marco, grosor / 2 / s.lado)) return p;
    toco = true;
    return { ...p, pintura: [...(p.pintura ?? []), { t, color, grosor: redondear(grosor / s.lado), puntos: marco }] };
  });
  const aFondo = (color !== GOMA || escena.fondo?.length > 0) && saleDeLosCuerpos(escena, simples, grosor, g);
  if (!toco && !aFondo) return escena;
  const trazo = { t, color, grosor: redondear(grosor / g.w), puntos: simples.map(([x, y]) => [redondear((x - g.ox) / g.w), redondear((y - g.oy) / g.h)]) };
  return { ...escena, piezas, ...(aFondo && { fondo: [...(escena.fondo ?? []), trazo] }) };
}

// Quita el último trazo, con todos sus trozos.
export function deshacerTrazo(escena) {
  const t = trazoMaximo(escena);
  if (!t) return escena;
  const { fondo, ...sinFondo } = escena;
  const quedaFondo = fondo?.filter((x) => x.t !== t);
  return {
    ...sinFondo,
    ...(quedaFondo?.length && { fondo: quedaFondo }),
    piezas: escena.piezas.map((p) => {
      if (!p.pintura?.some((x) => x.t === t)) return p;
      const { pintura, ...resto } = p;
      const quedan = pintura.filter((x) => x.t !== t);
      return quedan.length ? { ...resto, pintura: quedan } : resto;
    }),
  };
}
