import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PALETA } from '../../../src/recortes/recortes.js';
import { pasajero } from '../../../src/juegos/tren/piezas.js';

const carbon = (svg) => svg.split(`fill="${PALETA.carbon[0]}"`).length - 1;

test('todo pasajero lleva dos ojos carbón, también el más pequeño y sentado', () => {
  for (const [lado, estado, fondo] of [[56, 'reposo', 'kraft'], [56, 'arrastrada', 'kraft'], [40, 'encajada', 'cobalto'], [12, 'encajada', 'cobalto']]) {
    assert.equal(carbon(pasajero({ lado, estado, fondo })), 2, `${lado} ${estado}`);
  }
});
