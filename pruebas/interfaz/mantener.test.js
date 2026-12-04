import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { crearMantener } from '../../src/interfaz/mantener.js';

const con = (duracion) => {
  const sucesos = [];
  const m = crearMantener({
    duracion,
    alEmpezar: () => sucesos.push('empieza'),
    alCancelar: () => sucesos.push('cancela'),
    alCompletar: () => sucesos.push('completa'),
  });
  return { m, sucesos };
};

test('mantener el tiempo entero completa, una sola vez', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const { m, sucesos } = con(3000);
    m.empezar();
    mock.timers.tick(2999);
    assert.deepEqual(sucesos, ['empieza']);
    mock.timers.tick(1);
    mock.timers.tick(10000);
    assert.deepEqual(sucesos, ['empieza', 'completa']);
    m.cancelar(); // soltar después de completar no cancela nada
    assert.deepEqual(sucesos, ['empieza', 'completa']);
  } finally {
    mock.timers.reset();
  }
});

test('soltar antes no hace nada y se puede volver a intentar', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const { m, sucesos } = con(3000);
    m.empezar();
    mock.timers.tick(2900);
    m.cancelar();
    mock.timers.tick(5000);
    assert.deepEqual(sucesos, ['empieza', 'cancela']);
    m.empezar();
    mock.timers.tick(3000);
    assert.deepEqual(sucesos, ['empieza', 'cancela', 'empieza', 'completa']);
  } finally {
    mock.timers.reset();
  }
});

test('un segundo toque a la vez no reinicia la cuenta y cancelar sin empezar no avisa', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const { m, sucesos } = con(1000);
    m.cancelar();
    m.empezar();
    mock.timers.tick(600);
    m.empezar();
    mock.timers.tick(400);
    assert.deepEqual(sucesos, ['empieza', 'completa']);
  } finally {
    mock.timers.reset();
  }
});
