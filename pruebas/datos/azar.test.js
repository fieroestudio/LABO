import { test } from 'node:test';
import assert from 'node:assert/strict';
import { barajar, elegir, entero } from '../../src/datos/azar.js';

const fijo = (...valores) => { let i = 0; return () => valores[i++ % valores.length]; };

test('entero reparte [0, 1) en n tramos y nunca se sale de 0 a n - 1', () => {
  assert.equal(entero(4, () => 0), 0);
  assert.equal(entero(4, () => 0.26), 1);
  assert.equal(entero(4, () => 0.999999), 3);
});

test('elegir toma el elemento que cae en el tramo', () => {
  assert.equal(elegir(['a', 'b', 'c'], () => 0.5), 'b');
});

test('barajar conserva los elementos, no toca la lista original y depende solo del azar dado', () => {
  const original = [1, 2, 3, 4, 5];
  const a = barajar(original, fijo(0.1, 0.7, 0.4, 0.9));
  assert.deepEqual(original, [1, 2, 3, 4, 5]);
  assert.deepEqual([...a].sort(), [1, 2, 3, 4, 5]);
  assert.deepEqual(barajar(original, fijo(0.1, 0.7, 0.4, 0.9)), a);
  assert.deepEqual(barajar([], fijo(0)), []);
});
