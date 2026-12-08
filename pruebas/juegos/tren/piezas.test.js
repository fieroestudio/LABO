import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LLENO, piezaVagon, trenDe, vagonesPorFila } from '../../../src/juegos/tren/piezas.js';

// Las piezas del Tren se dibujan con el DOM (los desbordes las miran en un navegador); aquí se comprueba que el módulo carga con lo que importa de interfaz/vagon.js.
test('el módulo de piezas del Tren carga y exporta lo que usa su pantalla', () => {
  assert.equal(typeof trenDe, 'function');
  assert.equal(typeof piezaVagon, 'function');
  assert.equal(LLENO.ancho, 52);
  assert.ok(vagonesPorFila(320) >= 3);
});
