import { test } from 'node:test';
import assert from 'node:assert/strict';
import { centroArrastrado } from '../../src/interfaz/arrastre.js';
import { medidasFila } from '../../src/interfaz/herramientas.js';

test('con dedo o lápiz el fantasma va 40 px por encima; con ratón, justo en el puntero', () => {
  assert.deepEqual(centroArrastrado({ x: 100, y: 200 }, 'touch', 40), { x: 100, y: 160 });
  assert.deepEqual(centroArrastrado({ x: 100, y: 200 }, 'pen', 40), { x: 100, y: 160 });
  assert.deepEqual(centroArrastrado({ x: 100, y: 200 }, 'mouse', 40), { x: 100, y: 200 });
});

test('la fila de herramientas nunca baja de 72 px por botón y cabe en pantallas estrechas', () => {
  for (const ancho of [288, 312, 328, 640, 880]) {
    const { lado, hueco } = medidasFila(ancho, 4);
    assert.ok(lado >= 72 && lado <= 96, `${ancho}: ${lado}`);
    assert.ok(4 * lado + 3 * hueco <= ancho, `${ancho} no cabe`);
  }
  assert.deepEqual(medidasFila(328, 4), { lado: 76, hueco: 8 });
  assert.deepEqual(medidasFila(168, 2), { lado: 80, hueco: 8 }); // columna de 2 en apaisado
  assert.deepEqual(medidasFila(152, 2), { lado: 72, hueco: 8 });
  assert.equal(medidasFila(288, 4).hueco, 0);
});
