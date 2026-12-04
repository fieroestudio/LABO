import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { temporizadorAyuda } from '../../src/interfaz/ayuda.js';

test('la ayuda avisa pasado el plazo, una sola vez, y reiniciar lo retrasa', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    let avisos = 0;
    const t = temporizadorAyuda(() => avisos++, 1000);
    t.reiniciar();
    mock.timers.tick(900);
    t.reiniciar(); // el niño ha tocado algo
    mock.timers.tick(900);
    assert.equal(avisos, 0);
    mock.timers.tick(100);
    assert.equal(avisos, 1);
    mock.timers.tick(5000);
    assert.equal(avisos, 1);
  } finally {
    mock.timers.reset();
  }
});

test('parar cancela el aviso', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    let avisos = 0;
    const t = temporizadorAyuda(() => avisos++, 1000);
    t.reiniciar();
    t.parar();
    mock.timers.tick(5000);
    assert.equal(avisos, 0);
  } finally {
    mock.timers.reset();
  }
});
