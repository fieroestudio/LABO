import { test } from 'node:test';
import assert from 'node:assert/strict';
import { medidasBandeja } from '../../src/interfaz/bandeja.js';

test('4 casillas de 72 caben en 288 (móvil de 320): sin relleno ni hueco', () => {
  assert.deepEqual(medidasBandeja(288, 4), { relleno: 0, hueco: 0, lado: 72 });
});

test('con sitio de sobra se mantienen el relleno y el hueco de 8', () => {
  assert.deepEqual(medidasBandeja(328, 4), { relleno: 8, hueco: 8, lado: 72 });
  assert.deepEqual(medidasBandeja(168, 2), { relleno: 8, hueco: 8, lado: 72 });
});

test('las casillas nunca bajan de 72 aunque falte sitio', () => {
  assert.equal(medidasBandeja(200, 4).lado, 72);
});
