// LABO — las piezas del monstruo y cómo se dibujan. Lo usan el editor, la casa, la nevera y la primera vez.
// Cada pieza se define con trozos (`partes`) y marcas (`marcas`: pupilas y dientes) en fracciones del
// ancho de la pieza. Se dibuja con el generador de recortes (cut, ficha, pegatina): un solo cartón con
// canto, como cualquier ficha. Lo guardado de un monstruo son ids de pieza y parámetros, nunca el dibujo.
// Añadir piezas nuevas no cambia el dibujo de las que ya existen (lo protege un test de foto fija).

import { cut, cantoDe, ficha, pegatina, PALETA } from '../recortes/recortes.js';
import { curvaDe } from '../recortes/trazos.js';
import { GOMA, LADOS } from './escena.js';
import { dec, fondoHtml } from './fondo.js';

export const CAJONES = ['cuerpos', 'ojos', 'bocas'];

// ratio: alto / ancho de la caja. tam: tamaño inicial (índice en LADOS; los cuerpos grandes entran en 128 y se suben a 176; semicírculo, palo y arco en 72 y suben a 96). color: el de la ficha
// (papel o carbón en ojos y bocas) o null si el niño lo elige (cuerpos).
// parte: { forma, x, y, w, h, giro? }; marca: lo mismo más `color`. `forma` es un nombre del
// generador, { poligono } (esquinas vivas), { curva } (contorno suave por esos puntos) o
// { contorno } (puntos [x, y, esquina]); todo en fracciones de 0 a 1 de la propia caja de la parte.
// Una marca también puede llevar `giro` propio, que se suma al de la pieza.
// Ojos y bocas no se pintan: papel y carbón. Única excepción: la lengua de BOCA CON LENGUA FUERA, chicle.
const circulo = (x, y, d) => ({ forma: 'circulo', x, y, w: d, h: d });
const pupila = (cx, cy, d) => ({ ...circulo(cx - d / 2, cy - d / 2, d), color: 'carbon' });

// contorno de puntos [x, y, esquina]: un arco de elipse de g0 a g1 grados; los dos extremos son esquinas vivas
const arcoPts = (cx, cy, rx, ry, g0, g1, n) => Array.from({ length: n + 1 }, (_, i) => { const g = ((g0 + ((g1 - g0) * i) / n) * Math.PI) / 180; return [cx + rx * Math.cos(g), cy + ry * Math.sin(g), i === 0 || i === n]; });
const arco = { contorno: [...arcoPts(0.5, 1, 0.5, 1, 180, 360, 40), ...arcoPts(0.5, 1, 0.24, 0.48, 360, 180, 24)] };
const blandito = { curva: [[0.5, 0.03], [0.78, 0.08], [0.97, 0.32], [0.9, 0.62], [0.98, 0.88], [0.6, 0.97], [0.3, 0.93], [0.03, 0.8], [0.1, 0.5], [0.04, 0.2], [0.25, 0.1]] };
const onda = (() => {
  const n = 36;
  const arriba = [];
  const abajo = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const y = 0.5 + 0.28 * Math.sin(t * 2 * Math.PI);
    arriba.push([t, y - 0.22, i === 0 || i === n]);
    abajo.push([t, y + 0.22, i === 0 || i === n]);
  }
  return { contorno: [...arriba, ...abajo.reverse()] };
})();
const bigote = { curva: [[0.5, 0.28], [0.68, 0.04], [0.88, 0.06], [1, 0.4], [0.94, 0.8], [0.84, 0.5], [0.66, 0.92], [0.5, 0.7], [0.34, 0.92], [0.16, 0.5], [0.06, 0.8], [0, 0.4], [0.12, 0.06], [0.32, 0.04]] };
const dienteAbajo = { poligono: [[0, 0], [1, 0], [0.5, 1]] };

export const PIEZAS = [
  { id: 'cuerpo-circulo', cajon: 'cuerpos', nombre: 'CUERPO REDONDO', ratio: 1, tam: 3, color: null, partes: [circulo(0, 0, 1)], marcas: [] },
  { id: 'cuerpo-cuadrado', cajon: 'cuerpos', nombre: 'CUERPO CUADRADO', ratio: 1, tam: 3, color: null, partes: [{ forma: 'cuadrado', x: 0, y: 0, w: 1, h: 1 }], marcas: [] },
  { id: 'cuerpo-triangulo', cajon: 'cuerpos', nombre: 'CUERPO TRIANGULAR', ratio: 1, tam: 3, color: null, partes: [{ forma: 'triangulo', x: 0, y: 0, w: 1, h: 1 }], marcas: [] },
  {
    id: 'ojos-dos', cajon: 'ojos', nombre: 'DOS OJOS', ratio: 0.44, tam: 2, color: 'papel',
    partes: [circulo(0, 0, 0.44), circulo(0.56, 0, 0.44)],
    marcas: [pupila(0.25, 0.22, 0.2), pupila(0.81, 0.22, 0.2)],
  },
  {
    id: 'ojo-ciclope', cajon: 'ojos', nombre: 'UN OJO GRANDE', ratio: 1, tam: 2, color: 'papel',
    partes: [circulo(0, 0, 1)],
    marcas: [pupila(0.54, 0.5, 0.46)],
  },
  {
    id: 'ojos-tres', cajon: 'ojos', nombre: 'TRES OJOS', ratio: 0.8, tam: 2, color: 'papel',
    partes: [circulo(0.3, 0, 0.4), circulo(0, 0.4, 0.4), circulo(0.6, 0.4, 0.4)],
    marcas: [pupila(0.52, 0.2, 0.18), pupila(0.22, 0.6, 0.18), pupila(0.82, 0.6, 0.18)],
  },
  {
    id: 'boca-sonrisa', cajon: 'bocas', nombre: 'SONRISA CON DIENTE', ratio: 0.5, tam: 2, color: 'carbon',
    partes: [{ forma: 'semicirculo', giro: 180, x: 0, y: 0, w: 1, h: 0.5 }],
    marcas: [{ forma: 'cuadrado', x: 0.2, y: 0.04, w: 0.14, h: 0.14, color: 'papel' }],
  },
  {
    id: 'boca-zigzag', cajon: 'bocas', nombre: 'BOCA EN ZIGZAG', ratio: 0.4, tam: 2, color: 'carbon',
    partes: [{ forma: { poligono: [[0, 0.6], [0.2, 0], [0.4, 0.6], [0.6, 0], [0.8, 0.6], [1, 0], [1, 0.4], [0.8, 1], [0.6, 0.4], [0.4, 1], [0.2, 0.4], [0, 1]] }, x: 0, y: 0, w: 1, h: 0.4 }],
    marcas: [],
  },
  { id: 'cuerpo-semicirculo', cajon: 'cuerpos', nombre: 'SEMICÍRCULO', ratio: 0.5, tam: 1, color: null, partes: [{ forma: 'semicirculo', x: 0, y: 0, w: 1, h: 0.5 }], marcas: [] },
  { id: 'cuerpo-palo', cajon: 'cuerpos', nombre: 'PALO', ratio: 0.22, tam: 1, color: null, partes: [{ forma: 'cuadrado', x: 0, y: 0, w: 1, h: 0.22 }], marcas: [] },
  { id: 'cuerpo-arco', cajon: 'cuerpos', nombre: 'ARCO', ratio: 0.5, tam: 1, color: null, partes: [{ forma: arco, x: 0, y: 0, w: 1, h: 0.5 }], marcas: [] },
  { id: 'cuerpo-blandito', cajon: 'cuerpos', nombre: 'CUERPO BLANDITO', ratio: 1, tam: 3, color: null, partes: [{ forma: blandito, x: 0, y: 0, w: 1, h: 1 }], marcas: [] },
  {
    id: 'ojos-medio-cerrados', cajon: 'ojos', nombre: 'OJOS MEDIO CERRADOS', ratio: 0.22, tam: 2, color: 'papel',
    partes: [{ forma: 'semicirculo', giro: 180, x: 0, y: 0, w: 0.44, h: 0.22 }, { forma: 'semicirculo', giro: 180, x: 0.56, y: 0, w: 0.44, h: 0.22 }],
    marcas: [pupila(0.22, 0.08, 0.13), pupila(0.78, 0.08, 0.13)],
  },
  {
    id: 'ojos-locos', cajon: 'ojos', nombre: 'UN OJO GRANDE Y UNO PEQUEÑO', ratio: 0.6, tam: 2, color: 'papel',
    partes: [circulo(0, 0, 0.6), circulo(0.64, 0.22, 0.36)],
    marcas: [pupila(0.4, 0.22, 0.24), pupila(0.86, 0.48, 0.15)],
  },
  {
    id: 'ojos-muchos', cajon: 'ojos', nombre: 'MUCHOS OJOS', ratio: 0.8, tam: 2, color: 'papel',
    partes: [circulo(0, 0.12, 0.3), circulo(0.35, 0, 0.3), circulo(0.7, 0.12, 0.3), circulo(0.15, 0.48, 0.3), circulo(0.55, 0.5, 0.3)],
    marcas: [pupila(0.16, 0.28, 0.13), pupila(0.52, 0.16, 0.13), pupila(0.86, 0.28, 0.13), pupila(0.32, 0.64, 0.13), pupila(0.72, 0.66, 0.13)],
  },
  {
    id: 'boca-dos-dientes', cajon: 'bocas', nombre: 'BOCA CON DOS DIENTES', ratio: 0.4, tam: 2, color: 'carbon',
    partes: [{ forma: { poligono: [[0, 0], [1, 0], [0.86, 1], [0.14, 1]] }, x: 0, y: 0, w: 1, h: 0.4 }],
    marcas: [{ forma: 'cuadrado', x: 0.36, y: 0, w: 0.13, h: 0.15, color: 'papel' }, { forma: 'cuadrado', x: 0.51, y: 0, w: 0.13, h: 0.15, color: 'papel' }],
  },
  {
    id: 'boca-lengua', cajon: 'bocas', nombre: 'LENGUA FUERA', ratio: 0.5, tam: 2, color: 'carbon',
    partes: [{ forma: 'semicirculo', giro: 180, x: 0, y: 0, w: 1, h: 0.5 }],
    marcas: [{ forma: 'semicirculo', x: 0.3, y: 0.2, w: 0.4, h: 0.2, giro: 180, color: 'chicle' }],
  },
  { id: 'boca-ondulada', cajon: 'bocas', nombre: 'BOCA ONDULADA', ratio: 0.32, tam: 2, color: 'carbon', partes: [{ forma: onda, x: 0, y: 0, w: 1, h: 0.32 }], marcas: [] },
  { id: 'boca-bigote', cajon: 'bocas', nombre: 'BIGOTE', ratio: 0.36, tam: 2, color: 'carbon', partes: [{ forma: bigote, x: 0, y: 0, w: 1, h: 0.36 }], marcas: [] },
  {
    id: 'boca-tiburon', cajon: 'bocas', nombre: 'BOCA CON MUCHOS DIENTES', ratio: 0.5, tam: 2, color: 'carbon',
    partes: [{ forma: 'semicirculo', giro: 180, x: 0, y: 0, w: 1, h: 0.5 }],
    marcas: [0.14, 0.32, 0.5, 0.68].map((x) => ({ forma: dienteAbajo, x, y: 0.03, w: 0.16, h: 0.13, color: 'papel' })),
  },
];

const porId = new Map(PIEZAS.map((p) => [p.id, p]));
export const piezaDe = (id) => porId.get(id);
export const piezasDe = (cajon) => PIEZAS.filter((p) => p.cajon === cajon);

// Medidas en px de la caja de la pieza (sin girar).
export function dimensiones({ pieza, tam }) {
  const def = porId.get(pieza);
  const ancho = LADOS[tam];
  return { ancho, alto: Math.round(ancho * def.ratio) };
}

// Los cuerpos van detrás de todo; ojos y bocas, delante, en el orden en que se pusieron.
// Una pieza que esta versión no conoce no se dibuja (pero tampoco se borra de lo guardado).
export function capas(escena) {
  return escena.piezas.filter((p) => porId.has(p.pieza))
    .sort((a, b) => Number(porId.get(a.pieza).cajon !== 'cuerpos') - Number(porId.get(b.pieza).cajon !== 'cuerpos'));
}

const rotar = ({ x, y }, giro, ancho, alto) => {
  const a = (giro * Math.PI) / 180;
  const [dx, dy] = [x - ancho / 2, y - alto / 2];
  return { x: ancho / 2 + dx * Math.cos(a) - dy * Math.sin(a), y: alto / 2 + dx * Math.sin(a) + dy * Math.cos(a) };
};

const forma = (f, w, h) => {
  if (typeof f === 'string') return f;
  if (f.poligono) return { poligono: f.poligono.map(([x, y]) => [x * w, y * h]) };
  if (f.curva) return { contornos: [curvaDe(f.curva.map(([x, y]) => [x * w, y * h]))] };
  return { contornos: [f.contorno.map(([x, y, esquina]) => [x * w, y * h, esquina])] };
};

// Un recorte con todos los trozos juntos, girado como una sola pieza alrededor del centro de la caja.
function recorteDe(def, ancho, alto, giro) {
  const contornos = def.partes.flatMap((parte, i) => {
    const [w, h] = [parte.w * ancho, parte.h * ancho];
    const trozo = cut(forma(parte.forma, w, h), w, h, { id: `monstruo/${def.id}/${i}`, giro: parte.giro ?? 0 });
    return trozo.contornos.map((c) => c.map((p) => rotar({ x: p.x + parte.x * ancho, y: p.y + parte.y * ancho }, giro, ancho, alto)));
  });
  return { contornos, ancho, alto, canto: cantoDe(ancho, alto) };
}

function marcasDe(def, ancho, alto, giro) {
  return def.marcas.map((m, i) => {
    const [w, h] = [m.w * ancho, m.h * ancho];
    const c = rotar({ x: (m.x + m.w / 2) * ancho, y: (m.y + m.h / 2) * ancho }, giro, ancho, alto);
    const recorte = cut(forma(m.forma, w, h), w, h, { id: `monstruo/${def.id}/marca${i}`, giro: giro + (m.giro ?? 0) });
    return pegatina({ recorte, color: m.color, x: c.x - w / 2, y: c.y - h / 2 });
  }).join('');
}

// Los contornos de la cara de una pieza (puntos { x, y } desde la esquina de su caja), para recortar lo que se pinta encima.
export function contornosDe({ pieza, lado, giro = 0 }) {
  const def = porId.get(pieza);
  return recorteDe(def, lado, Math.round(lado * def.ratio), giro).contornos;
}

// La pintura de un cuerpo (ver pintura.js): trazos gordos y redondos dentro de la cara, antes de las marcas.
// Los puntos están en fracciones del lado y en el marco de la pieza sin girar: se giran con ella aquí.
// Un trazo de goma (color 'goma') se pinta con la cara del cuerpo, sea cual sea su estado: así no se ve ningún parche.
// El id del recorte sale de la pieza, el lado y el giro: igual si son iguales (mismo dibujo), distinto si no.
function pinturaSvg(pintura, recorte, { pieza, lado, alto, giro }) {
  const id = `pintura-${pieza}-${dec(lado)}-${giro}`;
  const trazos = pintura.map(({ color, grosor, puntos }) => {
    const tinta = color === GOMA ? 'style="stroke:var(--cara)"' : `stroke="${PALETA[color][0]}"`;
    const pts = puntos.length > 1 ? puntos : [puntos[0], [puntos[0][0] + 0.0005, puntos[0][1]]]; // un toque suelto: un punto redondo
    return `<path d="M${pts.map(([x, y]) => `${dec(x * lado)} ${dec(y * lado)}`).join('L')}" fill="none" ${tinta} stroke-width="${dec(grosor * lado)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).join('');
  return `<clipPath id="${id}" clip-rule="evenodd">${pegatina({ recorte, color: 'carbon' })}</clipPath>`
    + `<g clip-path="url(#${id})"><g transform="rotate(${giro} ${lado / 2} ${alto / 2})">${trazos}</g></g>`;
}

// SVG de una pieza: `lado` es el ancho de su caja. `color` solo cuenta en los cuerpos. `pintura`: los trazos de un cuerpo.
export function fichaPieza({ pieza, lado, giro = 0, color, pintura, estado = 'reposo', fondo = 'papel', seleccion = false }) {
  const def = porId.get(pieza);
  const alto = Math.round(lado * def.ratio);
  const recorte = recorteDe(def, lado, alto, giro);
  return ficha({
    recorte, color: def.color ?? color, estado, fondo, seleccion,
    pegatinas: (pintura?.length ? pinturaSvg(pintura, recorte, { pieza, lado, alto, giro }) : '') + marcasDe(def, lado, alto, giro),
  });
}

// ---------- el monstruo entero, a escala ----------

const LADO_MINIMO = 8; // la pieza más pequeña de una miniatura

// La escena a escala dentro de la cara (ancho × alto), centrada y sin deformarse. `suelta`: ocupa su
// sitio en la página en vez de ir encima de una tarjeta (casa, primera vez). `sinFondo`: sin lo pintado fuera de los cuerpos
// (el Robot: el monstruo es un personaje que anda por las casillas).
export function miniatura({ contenido, lienzo }, ancho, alto, { suelta = false, sinFondo = false } = {}) {
  const escala = Math.min(ancho / lienzo.ancho, alto / lienzo.alto);
  const [w, h] = [lienzo.ancho * escala, lienzo.alto * escala];
  const el = document.createElement('div');
  el.className = suelta ? 'miniatura suelta' : 'miniatura';
  el.style.cssText = `width:${ancho}px;height:${alto}px`;
  const fondo = sinFondo ? '' : fondoHtml({ fondo: contenido.fondo, ancho: w, alto: h, x: (ancho - w) / 2, y: (alto - h) / 2 });
  el.innerHTML = fondo + capas(contenido).map((p) => {
    const lado = Math.max(LADO_MINIMO, LADOS[p.tam] * escala);
    const caja = dimensiones({ pieza: p.pieza, tam: p.tam });
    const x = (ancho - w) / 2 + p.x * w - lado / 2;
    const y = (alto - h) / 2 + p.y * h - (lado * caja.alto) / (2 * caja.ancho);
    return `<div class="pieza" style="left:${x}px;top:${y}px">${fichaPieza({ pieza: p.pieza, lado, giro: p.giro, color: p.color, pintura: p.pintura })}</div>`;
  }).join('');
  return el;
}

// El hueco del monstruo que aún no existe: un cuerpo hundido con el contorno discontinuo de selección.
export function silueta(lado) {
  return ficha({ recorte: cut('circulo', lado, lado, { id: 'monstruo/silueta' }), color: 'kraft', estado: 'hueco', fondo: 'kraft', seleccion: true });
}
