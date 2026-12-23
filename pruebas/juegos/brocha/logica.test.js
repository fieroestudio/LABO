import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLORES, COLORES_BROCHA, GOMA, GROSOR, GROSOR_INICIAL, colorInicial, consignaDe, escenaDe, guardaComo, lienzoDeHoja, tarjetasParaPintar, anadirTrazo, geometria, hayPintura } from '../../../src/juegos/brocha/logica.js';
import { anadirPieza, escenaVacia } from '../../../src/interfaz/escena.js';

const cuerpo = (escena, pieza, color, tam) => anadirPieza(escena, { pieza, color, tam, x: 0.5, y: 0.5 }).escena;

test('el color inicial es el primero de la paleta que no sea el del cuerpo más grande', () => {
  assert.equal(colorInicial(escenaVacia()), COLORES[0]);
  const e = cuerpo(cuerpo(escenaVacia(), 'cuerpo-circulo', 'tomate', 4), 'cuerpo-palo', 'carbon', 2);
  assert.equal(colorInicial(e), 'carbon'); // el más grande es el tomate, y el carbón es el primero de la paleta
  assert.equal(colorInicial(cuerpo(escenaVacia(), 'cuerpo-circulo', 'carbon', 4)), 'calendula');
  assert.equal(colorInicial(cuerpo(cuerpo(escenaVacia(), 'cuerpo-circulo', 'carbon', 2), 'cuerpo-circulo', 'calendula', 4)), 'carbon');
});

test('dos grosores en píxeles de pantalla y gorda por defecto', () => {
  assert.equal(GROSOR_INICIAL, 'gorda');
  assert.deepEqual(GROSOR, { gorda: 28, fina: 12 });
  assert.ok(GROSOR.fina >= 6); // el mínimo de la excepción de trazo fino
});

test('DESHACER está inactivo hasta que hay pintura', () => {
  const e = cuerpo(escenaVacia(), 'cuerpo-circulo', 'tomate', 4);
  assert.ok(!hayPintura(e));
  const g = geometria({ ancho: 400, alto: 400 }, 400, 400);
  assert.ok(hayPintura(anadirTrazo(e, { color: 'hoja', grosor: 28, puntos: [[190, 200], [210, 200]] }, g)));
});

test('la goma es la décima muestra de COLOR y nunca el color inicial', () => {
  assert.equal(COLORES_BROCHA.length, 10);
  assert.equal(COLORES_BROCHA.at(-1), GOMA);
  assert.deepEqual(COLORES_BROCHA.slice(0, 9), COLORES);
  assert.notEqual(colorInicial(escenaVacia()), GOMA);
});

const monstruo = (id) => ({ id, juego: 'monstruo', contenido: escenaVacia(), lienzo: { ancho: 300, alto: 300 } });
const dibujo = (id) => ({ ...monstruo(id), juego: 'brocha' });
const mesa = (id) => ({ ...monstruo(id), juego: 'mesa' });
const tipos = (tarjetas) => tarjetas.map((t) => t.registro?.id ?? t.tipo);

test('¿QUÉ PINTAS?: la hoja primero, luego el monstruo de casa y el resto en el orden de la nevera', () => {
  const creaciones = [monstruo('nuevo'), dibujo('d1'), monstruo('casa'), monstruo('viejo')];
  assert.deepEqual(tipos(tarjetasParaPintar(creaciones, 'casa')), ['hoja', 'casa', 'nuevo', 'd1', 'viejo']);
  assert.deepEqual(tipos(tarjetasParaPintar(creaciones, undefined)), ['hoja', 'nuevo', 'd1', 'casa', 'viejo']);
});

test('¿QUÉ PINTAS?: la Mesa nunca se ofrece', () => {
  assert.deepEqual(tipos(tarjetasParaPintar([mesa('m'), monstruo('a')], 'a')), ['hoja', 'a']);
});

test('¿QUÉ PINTAS?: HAZ UN MONSTRUO solo sale si no hay ningún monstruo, aunque haya dibujos', () => {
  assert.deepEqual(tipos(tarjetasParaPintar([], undefined)), ['hoja', 'haz']);
  assert.deepEqual(tipos(tarjetasParaPintar([mesa('m'), dibujo('d')], undefined)), ['hoja', 'haz', 'd']);
  assert.ok(!tipos(tarjetasParaPintar([monstruo('a')], undefined)).includes('haz'));
});

test('la consigna depende de lo que se pinta', () => {
  assert.equal(consignaDe(monstruo('a')), 'PINTA TU MONSTRUO');
  assert.equal(consignaDe(dibujo('d')), 'PINTA LO QUE QUIERAS');
  assert.equal(consignaDe(undefined), 'PINTA LO QUE QUIERAS');
});

test('LISTO sustituye al monstruo, y con la hoja o un dibujo guarda un dibujo', () => {
  assert.equal(guardaComo(monstruo('a')), 'monstruo');
  assert.equal(guardaComo(dibujo('d')), 'brocha');
  assert.equal(guardaComo(undefined), 'brocha');
});

test('una hoja nueva empieza sin piezas ni pintura y un registro abre su escena', () => {
  assert.deepEqual(escenaDe(undefined).piezas, []);
  assert.ok(!hayPintura(escenaDe(undefined)));
  const e = cuerpo(escenaVacia(), 'cuerpo-circulo', 'tomate', 4);
  assert.equal(escenaDe({ contenido: e }), e);
});

test('la hoja nueva llena el papel: su lienzo es el papel a la escala con que se verá', () => {
  const lienzo = lienzoDeHoja(320, 400);
  assert.deepEqual(lienzo, { ancho: 320, alto: 400 }); // escala 1
  const g = geometria(lienzo, 320, 400);
  assert.ok(Math.abs(g.w - 320) <= 1 && Math.abs(g.h - 400) <= 1);
  const grande = lienzoDeHoja(1200, 700); // en un ordenador la escala se queda en el tope (1,5)
  const gg = geometria(grande, 1200, 700);
  assert.ok(Math.abs(gg.w - 1200) <= 2 && Math.abs(gg.h - 700) <= 2);
});

test('una hoja en blanco admite trazos fuera de todo cuerpo, que se guardan en el fondo', () => {
  const g = geometria(lienzoDeHoja(320, 400), 320, 400);
  const e = anadirTrazo(escenaDe(undefined), { color: 'hoja', grosor: 28, puntos: [[50, 50], [200, 120]] }, g);
  assert.equal(e.fondo.length, 1);
  assert.ok(hayPintura(e));
});
