// LABO — las piezas del monstruo y cómo se dibujan. Lo usan el editor, la casa, la nevera y la primera vez.
// Cada pieza se define con trozos (`partes`) y marcas (`marcas`: pupilas y dientes) en fracciones del
// ancho de la pieza. Se dibuja con el generador de recortes (cut, ficha, pegatina): un solo cartón con
// canto, como cualquier ficha. Lo guardado de un monstruo son ids de pieza y parámetros, nunca el dibujo.
// Añadir piezas nuevas no cambia el dibujo de las que ya existen (lo protege un test de foto fija).

import { cut, cantoDe, ficha, pegatina } from '../recortes/recortes.js';
import { LADOS } from './escena.js';

export const CAJONES = ['cuerpos', 'ojos', 'bocas'];

// ratio: alto / ancho de la caja. tam: tamaño inicial (índice en LADOS). color: el de la ficha
// (papel o carbón en ojos y bocas) o null si el niño lo elige (cuerpos).
// parte: { forma, x, y, w, h, giro? }; marca: lo mismo más `color`. `forma` es un nombre del
// generador o { poligono } con puntos de 0 a 1 dentro de la propia caja de la parte.
const circulo = (x, y, d) => ({ forma: 'circulo', x, y, w: d, h: d });
const pupila = (cx, cy, d) => ({ ...circulo(cx - d / 2, cy - d / 2, d), color: 'carbon' });

export const PIEZAS = [
  { id: 'cuerpo-circulo', cajon: 'cuerpos', nombre: 'CUERPO REDONDO', ratio: 1, tam: 4, color: null, partes: [circulo(0, 0, 1)], marcas: [] },
  { id: 'cuerpo-cuadrado', cajon: 'cuerpos', nombre: 'CUERPO CUADRADO', ratio: 1, tam: 4, color: null, partes: [{ forma: 'cuadrado', x: 0, y: 0, w: 1, h: 1 }], marcas: [] },
  { id: 'cuerpo-triangulo', cajon: 'cuerpos', nombre: 'CUERPO TRIANGULAR', ratio: 1, tam: 4, color: null, partes: [{ forma: 'triangulo', x: 0, y: 0, w: 1, h: 1 }], marcas: [] },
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
  { id: 'boca-o', cajon: 'bocas', nombre: 'BOCA EN O', ratio: 1, tam: 1, color: 'carbon', partes: [circulo(0, 0, 1)], marcas: [] },
  {
    id: 'boca-zigzag', cajon: 'bocas', nombre: 'BOCA EN ZIGZAG', ratio: 0.4, tam: 2, color: 'carbon',
    partes: [{ forma: { poligono: [[0, 0.6], [0.2, 0], [0.4, 0.6], [0.6, 0], [0.8, 0.6], [1, 0], [1, 0.4], [0.8, 1], [0.6, 0.4], [0.4, 1], [0.2, 0.4], [0, 1]] }, x: 0, y: 0, w: 1, h: 0.4 }],
    marcas: [],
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

const forma = (f, w, h) => (typeof f === 'string' ? f : { poligono: f.poligono.map(([x, y]) => [x * w, y * h]) });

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
    const recorte = cut(forma(m.forma, w, h), w, h, { id: `monstruo/${def.id}/marca${i}`, giro });
    return pegatina({ recorte, color: m.color, x: c.x - w / 2, y: c.y - h / 2 });
  }).join('');
}

// SVG de una pieza: `lado` es el ancho de su caja. `color` solo cuenta en los cuerpos.
export function fichaPieza({ pieza, lado, giro = 0, color, estado = 'reposo', fondo = 'papel', seleccion = false }) {
  const def = porId.get(pieza);
  const alto = Math.round(lado * def.ratio);
  return ficha({
    recorte: recorteDe(def, lado, alto, giro), color: def.color ?? color, estado, fondo, seleccion,
    pegatinas: marcasDe(def, lado, alto, giro),
  });
}

// ---------- el monstruo entero, a escala ----------

const LADO_MINIMO = 8; // la pieza más pequeña de una miniatura

// La escena a escala dentro de la cara (ancho × alto), centrada y sin deformarse. `suelta`: ocupa su
// sitio en la página en vez de ir encima de una tarjeta (casa, primera vez).
export function miniatura({ contenido, lienzo }, ancho, alto, { suelta = false } = {}) {
  const escala = Math.min(ancho / lienzo.ancho, alto / lienzo.alto);
  const [w, h] = [lienzo.ancho * escala, lienzo.alto * escala];
  const el = document.createElement('div');
  el.className = suelta ? 'miniatura suelta' : 'miniatura';
  el.style.cssText = `width:${ancho}px;height:${alto}px`;
  el.innerHTML = capas(contenido).map((p) => {
    const lado = Math.max(LADO_MINIMO, LADOS[p.tam] * escala);
    const caja = dimensiones({ pieza: p.pieza, tam: p.tam });
    const x = (ancho - w) / 2 + p.x * w - lado / 2;
    const y = (alto - h) / 2 + p.y * h - (lado * caja.alto) / (2 * caja.ancho);
    return `<div class="pieza" style="left:${x}px;top:${y}px">${fichaPieza({ pieza: p.pieza, lado, giro: p.giro, color: p.color })}</div>`;
  }).join('');
  return el;
}

// El hueco del monstruo que aún no existe: un cuerpo hundido con el contorno discontinuo de selección.
export function silueta(lado) {
  return ficha({ recorte: cut('circulo', lado, lado, { id: 'monstruo/silueta' }), color: 'kraft', estado: 'hueco', fondo: 'kraft', seleccion: true });
}
