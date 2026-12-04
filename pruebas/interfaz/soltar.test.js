import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dentroDe, masCercano } from '../../src/interfaz/soltar.js';

const caja = (left, top, ancho, alto) => ({ getBoundingClientRect: () => ({ left, top, right: left + ancho, bottom: top + alto, width: ancho, height: alto }) });

test('dentroDe acepta el borde y el margen que se le dé', () => {
  const r = caja(100, 100, 50, 50).getBoundingClientRect();
  assert.ok(dentroDe(r, 100, 150));
  assert.ok(!dentroDe(r, 99, 120));
  assert.ok(dentroDe(r, 90, 120, 16));
  assert.ok(!dentroDe(r, 80, 120, 16));
});

test('masCercano elige el hueco de centro más cercano si caen varios y -1 si no cae en ninguno', () => {
  const huecos = [caja(0, 0, 40, 40), caja(48, 0, 40, 40)];
  assert.equal(masCercano(huecos, 20, 20, 0), 0);
  assert.equal(masCercano(huecos, 60, 20, 0), 1);
  assert.equal(masCercano(huecos, 44, 20, 8), 0); // en el margen de los dos, más cerca del primero
  assert.equal(masCercano(huecos, 46, 20, 8), 1);
  assert.equal(masCercano(huecos, 300, 300, 16), -1);
});
