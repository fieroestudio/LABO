// LABO — las fichas de El intruso: una tarjeta de papel con su número y, en PAREJAS (y en la pista de PARES), pasajeros sentados de dos en dos en columnas (como en la maqueta aprobada).
// `marca` pega una pegatina caléndula detrás de lo que enseña la familia: cada pareja, la última cifra o la primera (o las dos primeras pasado 100).

import { PALETA, cut, ficha, pegatina } from '../../recortes/recortes.js';
import { AIRE_MARCA, marcarCifras as pegarMarca } from '../../interfaz/marca-cifras.js';
import { aislarIds, CAJA_DIBUJO, dibujoSvg } from '../../interfaz/dibujos/index.js';
import { letra } from '../../interfaz/vagon.js';

const TINTA = PALETA.carbon[0];
const RELLENO = 6; // aire entre el borde de la tarjeta y su contenido
const HUECO_COLUMNA = 6; // entre columnas de pasajeros: deja ver cada pareja marcada por separado
const HUECO_FILA = 3;
const LADO_PASAJERO_MAX = 14;

// Cuántas cifras (de la izquierda) tiene la decena: la primera cifra, o las dos primeras pasado 100.
const cifrasDecena = (valor) => (valor >= 100 ? 2 : 1);

// Medidas de los pasajeros: el número arriba y los pasajeros (`cuenta`) debajo, en columnas de dos. `maximo` es la mayor cuenta del reto: todas las fichas del reto
// llevan pasajeros del mismo tamaño (el que cabe a la mayor), centrados cada una en su ficha.
export function medidasParejas(cuenta, ancho, alto, maximo = cuenta) {
  const tamano = Math.floor(Math.min(40, alto * 0.34));
  const arriba = RELLENO + tamano + 6;
  const columnasMax = Math.max(1, Math.ceil(maximo / 2));
  const lado = Math.floor(Math.max(6, Math.min(LADO_PASAJERO_MAX, (ancho - 2 * RELLENO + HUECO_COLUMNA) / columnasMax - HUECO_COLUMNA, (alto - arriba - RELLENO - HUECO_FILA) / 2)));
  const columnas = Math.ceil(cuenta / 2);
  const bloque = columnas * (lado + HUECO_COLUMNA) - HUECO_COLUMNA;
  return { tamano, columnas, lado, arriba, x0: (ancho - bloque) / 2 };
}

function pasajeros(cuenta, ancho, alto, maximo, marcadas) {
  const { lado, arriba, x0 } = medidasParejas(cuenta, ancho, alto, maximo);
  const columna = (i) => x0 + i * (lado + HUECO_COLUMNA);
  const fila = (i) => arriba + i * (lado + HUECO_FILA);
  // Una pegatina por cada pareja completa (la columna con un solo pasajero, el que se queda sin pareja, no se marca).
  const parejas = marcadas
    ? Array.from({ length: Math.floor(cuenta / 2) }, (_, i) => pegatina({
      recorte: cut('cuadrado', lado + 2 * AIRE_MARCA, 2 * lado + HUECO_FILA + 2 * AIRE_MARCA, { id: 'intruso/pareja' }),
      color: 'calendula', x: columna(i) - AIRE_MARCA, y: arriba - AIRE_MARCA,
    })).join('')
    : '';
  const radio = lado / 2;
  const puntos = Array.from({ length: cuenta }, (_, i) => `<circle cx="${columna(Math.floor(i / 2)) + radio}" cy="${fila(i % 2) + radio}" r="${radio}" fill="${PALETA.chicle[0]}"/>`).join('');
  return parejas + puntos;
}

// El dibujo de una ficha. `cuenta`: cuántos pasajeros lleva (PAREJAS: el número entero; la pista de PARES: su última cifra; null: ninguno) y `maximo` la mayor cuenta del reto.
// `marca`: 'parejas' | 'ultima' | 'decena' | null; con pasajeros, 'parejas' y 'ultima' marcan cada pareja completa.
// `estado`: reposo, arrastrada o encajada. Devuelve el SVG; `marcarCifras` completa las marcas de cifras una vez puesto en la página.
export function fichaIntruso({ valor, ancho, alto, cuenta = null, maximo = cuenta, marca = null, estado = 'reposo' }) {
  const conPasajeros = cuenta !== null;
  const tamano = conPasajeros ? medidasParejas(cuenta, ancho, alto, maximo).tamano : letra(valor, ancho, alto);
  const y = conPasajeros ? RELLENO + tamano * 0.8 : alto / 2 + tamano * 0.35;
  const numero = `<text class="intruso-numero" x="${ancho / 2}" y="${y}" font-size="${tamano}" fill="${TINTA}" text-anchor="middle">${valor}</text>`;
  const pegatinas = (conPasajeros ? pasajeros(cuenta, ancho, alto, maximo, marca === 'parejas' || marca === 'ultima') : '') + numero;
  // Mismo recorte (id) que la tarjeta del Tren y de Sube y baja: la forma de la ficha es idéntica y no debe cambiar solo en uno.
  return ficha({ recorte: cut('cuadrado', ancho, alto, { id: 'tren/tarjeta' }), color: 'papel', estado, pegatinas });
}

// La ficha de un dibujo (nivel DIBUJOS): la misma tarjeta de papel con el dibujo del Taller centrado, a 4:3 y con aire. `marca` pega una pegatina caléndula detrás del dibujo.
// `origen` ('rejilla', 'hueco' o 'fantasma') aísla los id del dibujo: el mismo dibujo puede estar a la vez en la rejilla, en el hueco y bajo el dedo.
export function fichaDibujo({ palabra, ancho, alto, marca = false, estado = 'reposo', origen = 'rejilla' }) {
  const caja = Math.min(ancho - 2 * RELLENO, (alto - 2 * RELLENO) * CAJA_DIBUJO.ancho / CAJA_DIBUJO.alto);
  const [w, h] = [caja, caja * CAJA_DIBUJO.alto / CAJA_DIBUJO.ancho];
  const [x, y] = [(ancho - w) / 2, (alto - h) / 2];
  const dibujo = aislarIds(dibujoSvg(palabra), origen).replace('width="100%" height="100%"', `x="${x}" y="${y}" width="${w}" height="${h}"`);
  const pegatinas = (marca ? pegatina({ recorte: cut('cuadrado', ancho - 2 * AIRE_MARCA, alto - 2 * AIRE_MARCA, { id: 'intruso/marca-dibujo' }), color: 'calendula', x: AIRE_MARCA, y: AIRE_MARCA }) : '') + dibujo;
  return ficha({ recorte: cut('cuadrado', ancho, alto, { id: 'tren/tarjeta' }), color: 'papel', estado, pegatinas });
}

// Las cifras que se marcan con `marca`: índices de cifra dentro del número (null si no toca marcar cifras).
export function cifrasMarcadas(valor, marca) {
  const largo = String(valor).length;
  if (marca === 'ultima') return [largo - 1];
  if (marca === 'decena') return Array.from({ length: cifrasDecena(valor) }, (_, i) => i);
  return null;
}

// Pega la pegatina caléndula detrás de las cifras marcadas de cada ficha de `contenedor` (que ya está en la página: hay que medir el texto).
export const marcarCifras = (contenedor, marca) => pegarMarca(contenedor, { selector: '.intruso-numero', id: 'intruso/cifra', cifras: (valor) => cifrasMarcadas(valor, marca) });

// ---------- la rejilla de fichas ----------

const CANTO = 8;
const MAXIMO = { ancho: 112, alto: 112 }; // una ficha no crece más aunque sobre sitio
const TACTIL = 72;

// Cuántas columnas y de qué medida (cara de ancho × alto, más el canto de abajo) para `n` fichas en un `ancho` × `alto` de sitio. Vertical: 3 columnas y 8 px entre fichas;
// girado (va justo: 8 fichas en 4 columnas de 72 en un móvil de 568): 3, 4 o 5 columnas y 4 px entre fichas. Gana la que da fichas más grandes
// de al menos 72 × 72 (si ninguna llega, la que tiene el lado menor más grande).
export function medidasRejilla({ ancho, alto, n, apaisado }) {
  const hueco = apaisado ? 4 : 8;
  const opciones = (apaisado ? [3, 4, 5] : [3]).map((columnas) => ({
    columnas,
    hueco,
    ancho: Math.floor(Math.min(MAXIMO.ancho, (ancho - (columnas - 1) * hueco) / columnas)),
    alto: Math.floor(Math.min(MAXIMO.alto, (alto - (Math.ceil(n / columnas) - 1) * hueco) / Math.ceil(n / columnas) - CANTO)),
  }));
  for (const o of opciones) o.anchoTotal = o.columnas * o.ancho + (o.columnas - 1) * hueco; // lo que ocupa la fila: con ese ancho máximo no cabe otra columna
  const cumple = (o) => o.ancho >= TACTIL && o.alto >= TACTIL;
  const valor = (o) => (cumple(o) ? 1e6 : 0) + (cumple(o) ? o.ancho * o.alto : Math.min(o.ancho, o.alto));
  return opciones.reduce((mejor, o) => (valor(o) > valor(mejor) ? o : mejor));
}
