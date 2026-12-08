import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLORES, COLORES_BROCHA, CONSIGNA, GOMA, GROSOR, GROSOR_INICIAL, colorInicial, anadirTrazo, geometria, hayPintura } from '../../../src/juegos/brocha/logica.js';
import { anadirPieza, escenaVacia } from '../../../src/interfaz/escena.js';

const cuerpo = (escena, pieza, color, tam) => anadirPieza(escena, { pieza, color, tam, x: 0.5, y: 0.5 }).escena;

test('el color inicial es el primero de la paleta que no sea el del cuerpo más grande', () => {
  assert.equal(colorInicial(escenaVacia()), COLORES[0]);
  const e = cuerpo(cuerpo(escenaVacia(), 'cuerpo-circulo', 'tomate', 4), 'cuerpo-palo', 'carbon', 2);
  assert.equal(colorInicial(e), 'carbon'); // el más grande es el tomate, y el carbón es el primero de la paleta
  assert.equal(colorInicial(cuerpo(escenaVacia(), 'cuerpo-circulo', 'carbon', 4)), 'calendula');
  assert.equal(colorInicial(cuerpo(cuerpo(escenaVacia(), 'cuerpo-circulo', 'carbon', 2), 'cuerpo-circulo', 'calendula', 4)), 'carbon');
});

test('dos grosores en píxeles de pantalla, gorda por defecto, y la consigna', () => {
  assert.equal(GROSOR_INICIAL, 'gorda');
  assert.deepEqual(GROSOR, { gorda: 28, fina: 12 });
  assert.ok(GROSOR.fina >= 6); // el mínimo de la excepción de trazo fino
  assert.equal(CONSIGNA, 'PINTA TU MONSTRUO');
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
