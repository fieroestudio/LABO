import { test } from 'node:test';
import assert from 'node:assert/strict';
import { disposicionPanel } from '../../src/interfaz/papelera-arrastre.js';

test('disposicionPanel: icono sobre el texto si cabe, junto al texto si es ancho y bajo, y solo el icono si no cabe nada', () => {
  assert.equal(disposicionPanel(328, 300), 'columna'); // girado
  assert.equal(disposicionPanel(320, 200), 'columna');
  assert.equal(disposicionPanel(320, 100), 'fila');
  assert.equal(disposicionPanel(160, 100), 'solo');
  assert.equal(disposicionPanel(100, 300), 'solo');
});
