import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALTO_JUEGO, ALTO_JUEGO_MIN, medidasLista } from '../../src/interfaz/lista-juegos.js';

const cinco = { hueco: 16, cabecera: 72, n: 5, columnas: 1 };

test('botones de 96 si caben, y no más aunque sobre sitio', () => {
  assert.equal(medidasLista({ ...cinco, libre: 900 }).alto, ALTO_JUEGO);
  assert.equal(medidasLista({ ...cinco, n: 4, libre: 540 }).alto, ALTO_JUEGO);
});

test('si no caben, lo justo para caber; nunca menos de 72', () => {
  // 5 botones en una columna: 72 + 5 × (16 + alto) ≤ libre.
  assert.equal(medidasLista({ ...cinco, libre: 72 + 5 * (16 + 88) }).alto, 88);
  assert.equal(medidasLista({ ...cinco, libre: 72 + 5 * (16 + 78) }).alto, 78);
  assert.equal(medidasLista({ ...cinco, libre: 100 }).alto, ALTO_JUEGO_MIN);
});

test('las medidas dejan todo dentro del sitio mientras se puede', () => {
  for (let libre = 72 + 5 * (16 + ALTO_JUEGO_MIN); libre < 900; libre += 7) {
    const { alto } = medidasLista({ ...cinco, libre });
    assert.ok(72 + 5 * (16 + alto) <= libre, `${libre}: ${alto}`);
  }
});

test('en dos columnas con la cabecera arriba, si las filas bajarían de 72, la cabecera pasa a la primera fila', () => {
  const girado = { hueco: 8, cabecera: 72, n: 5, columnas: 2 };
  assert.deepEqual(medidasLista({ ...girado, libre: 330 }), { alto: 78, cabeceraJunta: false }); // 3 filas: (330 − 72 − 3 × 8) / 3
  assert.deepEqual(medidasLista({ ...girado, libre: 300 }), { alto: 94, cabeceraJunta: true }); // bajo la cabecera saldrían de 68: comparte fila (6 casillas, 3 filas)
  assert.equal(medidasLista({ ...girado, n: 4, libre: 300 }).cabeceraJunta, false); // 4 juegos: dos filas de 96 caben
  assert.equal(medidasLista({ ...cinco, libre: 100 }).cabeceraJunta, false); // una columna nunca la junta: la prioridad es no bajar de 72
});
