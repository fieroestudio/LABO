import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escalaPapel } from '../../src/interfaz/escena.js';

test('escalaPapel: 1 en móviles (lado corto ≤ 320), crece con el papel y se detiene en 2,5', () => {
  assert.equal(escalaPapel(248, 600), 1);
  assert.equal(escalaPapel(316, 316), 1);
  assert.equal(escalaPapel(800, 368), 368 / 320);
  assert.equal(escalaPapel(800, 680), 2.125);
  assert.equal(escalaPapel(2000, 1500), 2.5);
});

test('escalaPapel: no depende de la orientación', () => {
  assert.equal(escalaPapel(500, 400), escalaPapel(400, 500));
});
