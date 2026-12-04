// LABO — iconos de interfaz: pegatinas hechas con las piezas base, en una caja de 64 de alto y, de ancho, 64 salvo que `anchoIcono` diga otra cosa.
// Provisionales: se afinan con la familia "iconos de interfaz" del generador.

import { cut, pegatina } from '../recortes/recortes.js';

export const TAMANO_ICONO = 64;
// Los iconos que necesitan más ancho que 64 lo dicen aquí: lo que se ve de las letras en fila
// (la caja de la C llega más lejos, pero su boca abierta a la derecha está vacía).
const ANCHOS = { letras: 120 };
export const anchoIcono = (nombre) => ANCHOS[nombre] ?? TAMANO_ICONO;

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
  // A, B y C del logotipo: A con muesca en la base, B con dos semicírculos sobre un palo, C como arco grueso abierto a la derecha
  letras: [
    { forma: 'letraA', x: 0, y: 4, w: 40, h: 56 },
    { forma: 'cuadrado', x: 46, y: 4, w: 10, h: 56 },
    { forma: 'semicirculo', giro: 90, x: 44, y: 11, w: 28, h: 14 },
    { forma: 'semicirculo', giro: 90, x: 44, y: 39, w: 28, h: 14 },
    { forma: 'letraC', x: 74, y: 4, w: 56, h: 56 },
  ],
  // dos corcheas unidas
  musica: [
    { forma: 'circulo', x: 4, y: 40, w: 20, h: 20 },
    { forma: 'circulo', x: 36, y: 34, w: 20, h: 20 },
    { forma: 'cuadrado', x: 16, y: 8, w: 8, h: 44 },
    { forma: 'cuadrado', x: 48, y: 2, w: 8, h: 44 },
    { forma: { poligono: [[16, 8], [56, 2], [56, 16], [16, 22]] }, x: 0, y: 0, w: 64, h: 24 },
  ],
  // dos cajones
  nevera: [
    { forma: 'cuadrado', x: 12, y: 2, w: 40, h: 22 },
    { forma: 'cuadrado', x: 12, y: 30, w: 40, h: 32 },
  ],
  // una casa: tejado de triángulo sobre un cuadrado
  casa: [
    { forma: 'triangulo', x: 4, y: 4, w: 56, h: 28 },
    { forma: 'cuadrado', x: 14, y: 34, w: 36, h: 26 },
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
  // herramientas y navegación: dibujadas con holgura de 8 px para caber en un botón de 72
  volver: [
    { forma: 'triangulo', giro: 270, x: 8, y: 14, w: 36, h: 36 },
    { forma: 'cuadrado', x: 40, y: 26, w: 16, h: 12 },
  ],
  // un cuadrado inclinado dentro de un camino de puntos que acaba en flecha
  girar: [
    { forma: 'cuadrado', giro: 20, x: 23, y: 29, w: 18, h: 18 },
    { forma: 'circulo', x: 7, y: 26, w: 8, h: 8 },
    { forma: 'circulo', x: 12, y: 17, w: 8, h: 8 },
    { forma: 'circulo', x: 20, y: 11, w: 8, h: 8 },
    { forma: 'circulo', x: 30, y: 10, w: 8, h: 8 },
    { forma: 'triangulo', giro: 180, x: 40, y: 12, w: 18, h: 18 },
  ],
  // dos cuadrados: el oscuro, detrás del claro
  fondo: [
    { forma: 'cuadrado', x: 8, y: 8, w: 36, h: 36 },
    { forma: 'cuadrado', color: 'calendula', x: 26, y: 24, w: 30, h: 30 },
  ],
  // el rincón de mayores: un candado de cuerpo cuadrado con asa redonda y ojo de cerradura
  candado: [
    { forma: 'semicirculo', x: 18, y: 6, w: 28, h: 24 },
    { forma: 'cuadrado', x: 10, y: 26, w: 44, h: 32 },
    { forma: 'circulo', color: 'papel', x: 27, y: 35, w: 10, h: 10 },
  ],
  // una papelera: cubo (cuadrado) con tapa y asa
  papelera: [
    { forma: 'cuadrado', x: 22, y: 6, w: 20, h: 10 },
    { forma: 'cuadrado', x: 8, y: 14, w: 48, h: 10 },
    { forma: 'cuadrado', x: 14, y: 26, w: 36, h: 34 },
    { forma: 'cuadrado', color: 'papel', x: 24, y: 32, w: 6, h: 22 },
    { forma: 'cuadrado', color: 'papel', x: 34, y: 32, w: 6, h: 22 },
  ],
  // tecla de borrar: flecha hacia la izquierda con un rombo dentro
  borrar: [
    { forma: 'triangulo', giro: 270, x: 4, y: 16, w: 22, h: 32 },
    { forma: 'cuadrado', x: 24, y: 16, w: 36, h: 32 },
    { forma: 'cuadrado', color: 'papel', giro: 45, x: 34, y: 26, w: 12, h: 12 },
  ],
  grande: [{ forma: 'cuadrado', x: 10, y: 10, w: 44, h: 44 }],
  pequeno: [{ forma: 'cuadrado', x: 22, y: 22, w: 20, h: 20 }],
  // cuatro gotas de color
  paleta: [
    { forma: 'circulo', x: 8, y: 8, w: 22, h: 22 },
    { forma: 'circulo', x: 34, y: 8, w: 22, h: 22 },
    { forma: 'circulo', x: 8, y: 34, w: 22, h: 22 },
    { forma: 'circulo', x: 34, y: 34, w: 22, h: 22 },
  ],
  // altavoz: cuerpo, cono y una onda
  escuchar: [
    { forma: 'cuadrado', x: 6, y: 22, w: 14, h: 20 },
    { forma: 'triangulo', giro: 270, x: 16, y: 14, w: 28, h: 36 },
    { forma: 'semicirculo', giro: 90, x: 46, y: 26, w: 24, h: 12 },
  ],
  // mano con el índice levantado ("ver cómo se juega")
  mano: [
    { forma: 'cuadrado', x: 14, y: 32, w: 38, h: 28 },
    { forma: 'cuadrado', x: 26, y: 4, w: 14, h: 34 },
    { forma: 'triangulo', giro: 270, x: 2, y: 34, w: 22, h: 22 },
  ],
  // el triángulo de reproducir ("escucha"): relleno, con las puntas a más de 35°
  play: [{ forma: 'triangulo', giro: 90, x: 14, y: 8, w: 40, h: 48 }],
  // el icono de Eco de ritmos: cuatro cuadrados como los pads, con un hueco entre ellos
  ritmos: [
    { forma: 'cuadrado', x: 4, y: 4, w: 26, h: 26 },
    { forma: 'cuadrado', x: 34, y: 4, w: 26, h: 26 },
    { forma: 'cuadrado', x: 4, y: 34, w: 26, h: 26 },
    { forma: 'cuadrado', x: 34, y: 34, w: 26, h: 26 },
  ],
  // flecha a la derecha ("siguiente")
  siguiente: [
    { forma: 'cuadrado', x: 8, y: 26, w: 22, h: 12 },
    { forma: 'triangulo', giro: 90, x: 26, y: 14, w: 36, h: 36 },
  ],
};

export const NOMBRES_ICONOS = Object.keys(ICONOS);

// Fragmento SVG del icono, con su esquina superior izquierda en (x, y).
export function icono(nombre, { color, x = 0, y = 0 }) {
  if (!Object.hasOwn(ICONOS, nombre)) throw new Error(`Icono desconocido: ${nombre}`);
  return ICONOS[nombre].map((pieza, i) => {
    const recorte = cut(pieza.forma, pieza.w, pieza.h, { id: `icono/${nombre}/${i}`, giro: pieza.giro });
    return pegatina({ recorte, color: pieza.color ?? color, x: x + pieza.x, y: y + pieza.y });
  }).join('');
}

// SVG suelto de un icono (una insignia sobre una tarjeta), de `lado` px.
export function insignia(nombre, color, lado) {
  return `<svg class="insignia" width="${lado}" height="${lado}" viewBox="0 0 ${TAMANO_ICONO} ${TAMANO_ICONO}" aria-hidden="true">${icono(nombre, { color })}</svg>`;
}
