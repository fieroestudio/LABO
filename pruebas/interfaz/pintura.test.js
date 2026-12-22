import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GOMA, anadirPieza, cambiarTam, escenaVacia, girar, mover, quitar, pintar, alFrente } from '../../src/interfaz/escena.js';
import { fichaPieza } from '../../src/interfaz/monstruo.js';
import { aMarco, anadirTrazo, deMarco, deshacerTrazo, geometria, hayPintura, simplificar, situar } from '../../src/interfaz/pintura.js';

const LIENZO = { ancho: 400, alto: 400 };
const G = geometria(LIENZO, 400, 400); // escala 1
const pon = (escena, pieza, x, y, extra = {}) => anadirPieza(escena, { pieza, tam: pieza.startsWith('cuerpo') ? 4 : 2, x, y, color: 'cobalto', ...extra });
const trazo = (puntos, extra = {}) => ({ color: 'calendula', grosor: 28, puntos, ...extra });
const linea = (x0, y0, x1, y1, n = 20) => Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]);

// Dos cuerpos redondos de 176 (tam 4) lado a lado, y unos ojos encima del primero.
function monstruo() {
  let e = escenaVacia();
  e = pon(e, 'cuerpo-circulo', 0.3, 0.5).escena;
  e = pon(e, 'cuerpo-circulo', 0.7, 0.5).escena;
  e = pon(e, 'ojos-dos', 0.3, 0.5).escena;
  return e;
}

test('un punto del papel va al marco de la pieza y vuelve, con giro y escala', () => {
  for (const [giro, k] of [[0, 1], [45, 1], [135, 1.5], [270, 0.5]]) {
    const g = geometria(LIENZO, 400 * k, 400 * k, 1.5);
    const s = situar({ pieza: 'cuerpo-palo', tam: 3, x: 0.4, y: 0.6, giro }, g);
    const p = [123.4, 210.2];
    const [x, y] = deMarco(aMarco(p, s), s);
    assert.ok(Math.hypot(x - p[0], y - p[1]) < 1e-9, `giro ${giro}`);
  }
  // el centro de la caja es el (0,5; alto/2) del marco, giré lo que gire
  const s = situar({ pieza: 'cuerpo-palo', tam: 3, x: 0.5, y: 0.5, giro: 90 }, G);
  const [u, v] = aMarco([s.cx, s.cy], s);
  assert.ok(Math.abs(u - 0.5) < 1e-9 && Math.abs(v - 0.11) < 0.005);
});

test('la escala de la geometría se queda en 1,5 si sobra sitio y se encoge si no cabe', () => {
  assert.equal(geometria(LIENZO, 2000, 2000).k, 1.5);
  assert.equal(geometria(LIENZO, 200, 800).k, 0.5);
  const g = geometria({ ancho: 400, alto: 200 }, 400, 400);
  assert.equal(g.oy, (400 - 200) / 2);
});

test('simplificar conserva los extremos y quita puntos; un trazo recto se queda en dos', () => {
  const recta = linea(0, 0, 100, 0, 50);
  assert.deepEqual(simplificar(recta), [recta[0], recta.at(-1)]);
  const quiebro = [...linea(0, 0, 50, 0, 25), ...linea(50, 0, 50, 50, 25).slice(1)];
  const s = simplificar(quiebro);
  assert.deepEqual([s[0], s.at(-1)], [quiebro[0], quiebro.at(-1)]);
  assert.equal(s.length, 3);
  assert.deepEqual(simplificar([[1, 1]]), [[1, 1]]);
});

test('un trazo sobre un cuerpo se guarda en su marco, en fracciones del lado, y gasta un número de trazo', () => {
  const e = anadirTrazo(monstruo(), trazo(linea(100, 200, 140, 200)), G);
  const cuerpo = e.piezas[0];
  assert.equal(cuerpo.pintura.length, 1);
  const [t] = cuerpo.pintura;
  assert.deepEqual([t.t, t.color], [1, 'calendula']);
  assert.equal(t.grosor, Math.round((28 / 176) * 1000) / 1000);
  // el punto de salida (100, 200) está a 20 px del centro (120, 200): en el marco, 0,5 − 20/176 en horizontal
  assert.ok(Math.abs(t.puntos[0][0] - (0.5 - 20 / 176)) < 0.001);
  assert.equal(e.piezas[1].pintura, undefined);
});

test('un trazo que cruza dos cuerpos se guarda en los dos con el mismo número, y deshacer quita todos sus trozos', () => {
  let e = anadirTrazo(monstruo(), trazo(linea(100, 200, 300, 200, 40)), G);
  assert.equal(e.piezas[0].pintura[0].t, 1);
  assert.equal(e.piezas[1].pintura[0].t, 1);
  e = anadirTrazo(e, trazo(linea(260, 180, 300, 180)), G);
  assert.equal(e.piezas[1].pintura.length, 2);
  e = deshacerTrazo(e);
  assert.equal(e.piezas[1].pintura.length, 1);
  assert.equal(e.piezas[0].pintura.length, 1);
  e = deshacerTrazo(e);
  assert.ok(!('pintura' in e.piezas[0]) && !('pintura' in e.piezas[1]));
  assert.ok(!hayPintura(e));
  assert.equal(deshacerTrazo(e), e);
});

test('los ojos y las bocas nunca reciben pintura, ni los cuerpos lo que cae fuera de su cara', () => {
  const e = monstruo();
  // un trazo sobre los ojos pinta el cuerpo que hay debajo, nunca los ojos
  const pintado = anadirTrazo(e, trazo(linea(100, 200, 140, 200)), G);
  assert.ok(!('pintura' in pintado.piezas[2]));
  // una esquina de la caja del círculo, fuera de su cara: no toca el cuerpo, solo va al fondo
  const esquina = anadirTrazo(e, trazo([[40, 120]], { grosor: 12 }), G);
  assert.ok(!esquina.piezas.some((p) => p.pintura));
  assert.equal(esquina.fondo.length, 1);
});

test('un trazo recto que atraviesa el cuerpo se guarda aunque sus dos extremos caigan fuera', () => {
  const e = anadirTrazo(monstruo(), trazo([[30, 200], [210, 200]]), G); // de fuera del primer cuerpo a su mitad, sin puntos intermedios
  assert.equal(e.piezas[0].pintura.length, 1);
  assert.equal(e.fondo.length, 1); // y como sale de él, también va al fondo
});

test('un trazo solo dentro de un cuerpo no va al fondo; uno que sale va al cuerpo y al fondo con el mismo número', () => {
  const dentro = anadirTrazo(monstruo(), trazo(linea(100, 200, 140, 200), { grosor: 12 }), G);
  assert.equal(dentro.fondo, undefined);
  const sale = anadirTrazo(monstruo(), trazo(linea(100, 200, 40, 200)), G); // el cuerpo termina hacia x = 32
  assert.equal(sale.piezas[0].pintura[0].t, 1);
  assert.equal(sale.fondo[0].t, 1);
});

test('un trazo solo fuera de los cuerpos va solo al fondo, en fracciones de la hoja', () => {
  const e = anadirTrazo(monstruo(), trazo(linea(40, 20, 200, 20), { grosor: 20 }), G);
  assert.ok(!e.piezas.some((p) => p.pintura));
  assert.equal(e.fondo.length, 1);
  const [t] = e.fondo;
  assert.deepEqual([t.t, t.color, t.grosor], [1, 'calendula', 0.05]);
  assert.deepEqual([t.puntos[0], t.puntos.at(-1)], [[0.1, 0.05], [0.5, 0.05]]);
  assert.ok(hayPintura(e));
});

test('el fondo se mide desde la esquina de la hoja y con su tamaño, no con el del papel', () => {
  const g = geometria({ ancho: 400, alto: 400 }, 600, 400); // la hoja de 400 × 400 queda centrada: ox = 100
  const e = anadirTrazo(monstruo(), trazo([[100, 20], [300, 20]], { grosor: 20 }), g);
  assert.deepEqual(e.fondo[0].puntos, [[0, 0.05], [0.5, 0.05]]);
});

test('deshacer quita también los trozos del fondo, y la escena sin pintura vuelve a no tener fondo', () => {
  const sale = anadirTrazo(monstruo(), trazo(linea(100, 200, 40, 200)), G);
  const solo = anadirTrazo(sale, trazo(linea(40, 20, 200, 20)), G);
  assert.equal(solo.fondo.length, 2);
  const uno = deshacerTrazo(solo);
  assert.equal(uno.fondo.length, 1);
  const cero = deshacerTrazo(uno);
  assert.ok(!('fondo' in cero) && !hayPintura(cero));
  assert.equal(cero.piezas[0].pintura, undefined);
});

test('mover, girar o quitar piezas, y añadir otras, conservan el fondo', () => {
  const e = anadirTrazo(monstruo(), trazo(linea(40, 20, 200, 20)), G);
  for (const f of [(x) => mover(x, 1, 0.2, 0.2), (x) => girar(x, 1), (x) => quitar(x, 1), (x) => pintar(x, 1, 'tomate'), (x) => pon(x, 'cuerpo-palo', 0.5, 0.5).escena]) {
    assert.deepEqual(f(e).fondo, e.fondo);
  }
});

test('un toque suelto es un trazo de un solo punto', () => {
  const e = anadirTrazo(monstruo(), trazo([[120, 200]]), G);
  assert.equal(e.piezas[0].pintura[0].puntos.length, 1);
  assert.match(fichaPieza({ pieza: 'cuerpo-circulo', lado: 96, pintura: e.piezas[0].pintura, color: 'cobalto' }), /<path d="M[\d. ]+L[\d. ]+"/);
});

test('un garabato típico de 2 s ocupa menos de 2 KB', () => {
  const garabato = Array.from({ length: 120 }, (_, i) => [120 + 40 * Math.sin(i / 6), 200 + 30 * Math.sin(i / 3.3) + i / 4]);
  const e = anadirTrazo(monstruo(), trazo(garabato), G);
  const bytes = JSON.stringify(e.piezas[0].pintura).length;
  assert.ok(bytes < 2048, `${bytes} bytes`);
});

test('la pintura sigue a la pieza: mover, girar, cambiar tamaño, color y capas la conservan', () => {
  const e = anadirTrazo(monstruo(), trazo(linea(100, 200, 140, 200)), G);
  const pintura = e.piezas[0].pintura;
  for (const f of [(x) => mover(x, 1, 0.2, 0.2), (x) => girar(x, 1), (x) => cambiarTam(x, 1, -1), (x) => pintar(x, 1, 'tomate'), (x) => alFrente(x, 1)]) {
    assert.deepEqual(f(e).piezas.find((p) => p.id === 1).pintura, pintura);
  }
  // quitar un cuerpo se lleva su pintura
  assert.ok(!quitar(e, 1).piezas.some((p) => p.pintura));
});

test('si el cuerpo gira, el trazo sigue donde se pintó al girarlo otra vez', () => {
  let e = pon(escenaVacia(), 'cuerpo-palo', 0.5, 0.5, { giro: 90, tam: 3 }).escena; // palo de 128 × 28, de pie
  e = anadirTrazo(e, trazo(linea(200, 160, 200, 240), { grosor: 12 }), G);
  const [{ puntos }] = e.piezas[0].pintura;
  // vertical en el papel = horizontal en el marco del palo (que está girado 90°)
  assert.ok(Math.abs(puntos[0][1] - puntos.at(-1)[1]) < 0.01);
  assert.ok(Math.abs(puntos[0][0] - puntos.at(-1)[0]) > 0.4);
});

// Foto fija: un cuerpo con pintura, girado. Protege la forma de dibujar la pintura (la de las piezas sin pintura, ya está en monstruo.test.js).
test('foto fija: cuerpo con pintura y girado', () => {
  const ruta = fileURLToPath(new URL('./referencias/monstruo-cuerpo-pintado.svg', import.meta.url));
  const pintura = [{ t: 1, color: 'calendula', grosor: 0.16, puntos: [[0.1, 0.3], [0.9, 0.4], [0.2, 0.6]] }, { t: 2, color: 'chicle', grosor: 0.07, puntos: [[0.5, 0.5]] }];
  const actual = `${fichaPieza({ pieza: 'cuerpo-blandito', lado: 96, giro: 45, color: 'cobalto', pintura })}\n`;
  if (process.env.ACTUALIZAR_REFERENCIAS || !existsSync(ruta)) writeFileSync(ruta, actual);
  assert.equal(actual, readFileSync(ruta, 'utf8'));
});

test('sin pintura el dibujo es exactamente el de siempre', () => {
  assert.equal(fichaPieza({ pieza: 'cuerpo-circulo', lado: 96, color: 'cobalto', pintura: [] }), fichaPieza({ pieza: 'cuerpo-circulo', lado: 96, color: 'cobalto' }));
});

test('el id del recorte es el mismo para el mismo dibujo y distinto si cambia el giro', () => {
  const p = [{ t: 1, color: 'tomate', grosor: 0.1, puntos: [[0.2, 0.2], [0.6, 0.6]] }];
  const id = (giro) => fichaPieza({ pieza: 'cuerpo-circulo', lado: 96, giro, color: 'cobalto', pintura: p }).match(/clipPath id="([^"]+)"/)[1];
  assert.equal(id(0), id(0));
  assert.notEqual(id(0), id(45));
});

test('la goma solo se guarda en los cuerpos que ya llevan pintura, y DESHACER la quita', () => {
  const e = monstruo();
  assert.equal(anadirTrazo(e, trazo(linea(100, 200, 140, 200), { color: GOMA }), G), e); // sin pintura no guarda nada
  const pintado = anadirTrazo(e, trazo(linea(100, 200, 140, 200)), G);
  const borrado = anadirTrazo(pintado, trazo(linea(110, 200, 130, 200), { color: GOMA }), G);
  const [izq, der] = [borrado.piezas[0], borrado.piezas[1]];
  assert.deepEqual(izq.pintura.map((t) => [t.t, t.color]), [[1, 'calendula'], [2, GOMA]]);
  assert.equal(der.pintura, undefined);
  assert.deepEqual(deshacerTrazo(borrado), pintado);
});

test('un trazo de goma que cruza un cuerpo pintado y otro sin pintar solo se guarda en el primero', () => {
  const pintado = anadirTrazo(monstruo(), trazo(linea(100, 200, 140, 200)), G);
  const borrado = anadirTrazo(pintado, trazo(linea(100, 200, 300, 200), { color: GOMA }), G);
  assert.equal(borrado.piezas[0].pintura.length, 2);
  assert.equal(borrado.piezas[1].pintura, undefined);
});

test('la goma sobre el fondo solo se guarda si ya hay fondo, y DESHACER la quita', () => {
  const e = monstruo();
  const vacia = anadirTrazo(e, trazo(linea(40, 20, 200, 20), { color: GOMA }), G);
  assert.equal(vacia, e); // sin pintura en ningún sitio no guarda nada
  const pintado = anadirTrazo(e, trazo(linea(40, 20, 200, 20)), G);
  const borrado = anadirTrazo(pintado, trazo(linea(100, 20, 150, 20), { color: GOMA }), G);
  assert.deepEqual(borrado.fondo.map((t) => [t.t, t.color]), [[1, 'calendula'], [2, GOMA]]);
  assert.deepEqual(deshacerTrazo(borrado), pintado);
});

test('un trazo de goma se dibuja con la cara del cuerpo, y la sigue si cambia de color', () => {
  const pintura = [{ t: 1, color: 'calendula', grosor: 0.2, puntos: [[0.3, 0.5], [0.7, 0.5]] }, { t: 2, color: GOMA, grosor: 0.2, puntos: [[0.4, 0.5], [0.6, 0.5]] }];
  const svg = (color) => fichaPieza({ pieza: 'cuerpo-circulo', lado: 128, color, pintura });
  assert.match(svg('cobalto'), /style="stroke:var\(--cara\)"/);
  assert.match(svg('cobalto'), /--cara:#[0-9A-Fa-f]{6}/);
  assert.notEqual(svg('cobalto'), svg('tomate'));
  assert.doesNotMatch(svg('cobalto'), /goma/);
});
