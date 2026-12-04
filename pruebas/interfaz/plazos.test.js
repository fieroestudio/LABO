import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { crearPlazos } from '../../src/interfaz/plazos.js';

test('esperar se cumple pasado el plazo y cancelar deja sin cumplir los que quedan', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const plazos = crearPlazos();
    const cumplidos = [];
    plazos.esperar(100).then(() => cumplidos.push('corto'));
    plazos.esperar(500).then(() => cumplidos.push('largo'));
    mock.timers.tick(100);
    await Promise.resolve();
    assert.deepEqual(cumplidos, ['corto']);
    plazos.cancelar();
    mock.timers.tick(1000);
    await Promise.resolve();
    assert.deepEqual(cumplidos, ['corto']);
  } finally {
    mock.timers.reset();
  }
});
