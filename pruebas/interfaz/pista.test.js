import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fuePista, pistasTrasReto } from '../../src/interfaz/pista.js';

test('fuePista: con 2 fallos, o si ya la hubo aunque los fallos hayan vuelto a 0', () => {
  assert.equal(fuePista({ fallos: 1 }), false);
  assert.equal(fuePista({ fallos: 2 }), true);
  assert.equal(fuePista({ fallos: 0, conPista: true }), true);
});

test('pistasTrasReto suma el reto que se deja', () => {
  assert.equal(pistasTrasReto({ conPista: 1, reto: { fallos: 0 } }), 1);
  assert.equal(pistasTrasReto({ conPista: 1, reto: { fallos: 3 } }), 2);
});
