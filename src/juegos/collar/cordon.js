// LABO — el cordón del Collar de sonidos: una cuenta redonda por nota ensartada en una tira de papel carbón de 8 px,
// recortada a tijera en trozos entre cuenta y cuenta (una tira larga de 8 px saldría muy dentada). Hoja aprobada por Adrian
// el 07/12 ("cuentas en un cordón"). Cada cuenta tiene el color de su pad; vacía (hundida) hasta que se repite bien.

import { MARCA } from '../../interfaz/tanda.js';
import { cut, ficha, pegatina } from '../../recortes/recortes.js';

export const CUENTA = MARCA;         // lado de cada cuenta: el de las marcas de la tira, para que quepan 7 en 320 px
const PASO_MAX = 36;                 // de una cuenta a la siguiente (24 + 12 de hilo)
const PUNTA_MAX = 16;                // cordón que sobresale a cada lado
const PUNTA_MIN = 8;
const GROSOR = 8;
const SOLAPE = 6;                    // lo que cada trozo se mete bajo la cuenta
const ALTO = CUENTA + 4;             // la cuenta con su canto
const FILA = 8;                      // dónde empieza el hilo: centrado en la cara de la cuenta (12 - 4)

// Las medidas del cordón de `total` cuentas en `ancho` píxeles: lo ideal si cabe; si no, el hilo se acorta (nunca la cuenta).
export function medidasCordon(total, ancho) {
  const paso = total > 1 ? Math.min(PASO_MAX, Math.floor((ancho - CUENTA - 2 * PUNTA_MIN) / (total - 1))) : PASO_MAX;
  const punta = Math.max(0, Math.min(PUNTA_MAX, Math.floor((ancho - CUENTA - (total - 1) * paso) / 2)));
  return { paso, punta, ancho: 2 * punta + CUENTA + (total - 1) * paso };
}

const PASO_MIN = 30;                 // lo más junto que se ponen las cuentas cuando la cadena no cabe (24 + 6 de hilo)

// Cuántas cuentas caben a la vez en `ancho` píxeles con el paso mínimo (10 en 320 px).
export const maxVisibles = (ancho) => Math.max(1, Math.floor((ancho - CUENTA - 2 * PUNTA_MIN) / PASO_MIN) + 1);

// La cuenta de la izquierda de la ventana. Cadena que cabe: 0. Si no, antes de escuchar se ve el final (la cuenta nueva entra
// por la derecha); al repetir, la cuenta que toca llenar se queda en el último tercio de la ventana, siempre a la vista.
export function ventanaCordon({ total, hechas, escuchado, visibles }) {
  const ultima = Math.max(0, total - visibles);
  if (!escuchado) return ultima;
  const toca = Math.min(hechas, total - 1);
  return Math.max(0, Math.min(ultima, toca - Math.floor((2 * visibles) / 3)));
}

// Los trozos de hilo: uno por hueco entre cuentas y uno a cada punta, solapando por debajo de las cuentas.
function trozos({ paso, punta, ancho }, total) {
  const xs = [[0, punta + SOLAPE - 2], ...Array.from({ length: total - 1 }, (_, i) => [punta + CUENTA + i * paso - SOLAPE, paso - CUENTA + 2 * SOLAPE])];
  xs.push([ancho - punta - SOLAPE + 2, punta + SOLAPE - 2]);
  return xs.map(([x, w], i) => pegatina({ recorte: cut('cuadrado', w, GROSOR, { id: `cordon/trozo/${i}` }), color: 'carbon', x, y: FILA }));
}

// `colores[i]`: el color de la cuenta i. Las `hechas` primeras están llenas. `ancho`: lo que hay para el cordón.
// Si la cadena no cabe, el cordón es una ventana fija y las cuentas se deslizan dentro (solo `transform`); `desdeAntes` es
// dónde estaba la ventana, para que el cambio se vea correr. `el.desde` dice dónde queda.
export function cordonDeCuentas({ colores, hechas, escuchado, ancho, desdeAntes }) {
  const total = colores.length;
  const visibles = Math.min(total, maxVisibles(ancho));
  const medidas = medidasCordon(visibles, ancho);
  const pista = { ...medidas, ancho: medidas.ancho + (total - visibles) * medidas.paso };
  const desde = ventanaCordon({ total, hechas, escuchado, visibles });
  const el = document.createElement('div');
  el.className = 'cordon';
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', `${hechas} DE ${total}`);
  el.style.width = `${medidas.ancho}px`;
  el.style.height = `${ALTO}px`;
  const hilo = `<svg class="cordon-hilo" width="${pista.ancho}" height="${ALTO}" viewBox="0 0 ${pista.ancho} ${ALTO}" aria-hidden="true">${trozos(pista, total).join('')}</svg>`;
  const cuentas = colores.map((color, i) => `<span class="cuenta" style="left:${medidas.punta + i * medidas.paso}px">${ficha({
    recorte: cut('circulo', CUENTA, CUENTA, { id: `cordon/cuenta/${i}` }), color, fondo: 'kraft', estado: i < hechas ? 'encajada' : 'hueco',
  })}</span>`);
  el.innerHTML = `<div class="cordon-pista" style="width:${pista.ancho}px">${hilo + cuentas.join('')}</div>`;
  el.desde = desde;
  const pistaEl = el.firstChild;
  const mover = (d) => { pistaEl.style.transform = `translateX(${-d * medidas.paso}px)`; };
  const inicio = desdeAntes === undefined ? desde : Math.max(0, Math.min(total - visibles, desdeAntes)); // tras girar la ventana puede ser otra
  mover(inicio);
  if (inicio !== desde) requestAnimationFrame(() => requestAnimationFrame(() => mover(desde)));
  return el;
}
