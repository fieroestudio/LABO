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

test('vagonesPorFila: con tope, un ordenador no pasa de ese número y un móvil no cambia', () => {
  assert.ok(vagonesPorFila(880) > 5);
  assert.equal(vagonesPorFila(880, 5), 5);
  for (const ancho of [312, 364]) assert.equal(vagonesPorFila(ancho, 5), vagonesPorFila(ancho));
  assert.equal(vagonesPorFila(100, 5), 3, 'el mínimo de 3 se mantiene');
});
