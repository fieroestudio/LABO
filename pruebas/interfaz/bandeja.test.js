import { test } from 'node:test';
import assert from 'node:assert/strict';
import { medidasBandeja, repartoBandeja, paginaDe } from '../../src/interfaz/bandeja.js';

test('4 casillas de 72 caben en 288 (móvil de 320): sin relleno ni hueco', () => {
  assert.deepEqual(medidasBandeja(288, 4), { relleno: 0, hueco: 0, lado: 72 });
});

test('con sitio de sobra se mantienen el relleno y el hueco de 8', () => {
  assert.deepEqual(medidasBandeja(328, 4), { relleno: 8, hueco: 8, lado: 72 });
  assert.deepEqual(medidasBandeja(168, 2), { relleno: 8, hueco: 8, lado: 72 });
});

test('las casillas nunca bajan de 72 aunque falte sitio', () => {
  assert.equal(medidasBandeja(200, 4).lado, 72);
});

test('reparto: si caben, casillas de 80; si no, de 72; si aun así no, páginas con la flecha', () => {
  // 7 piezas en 2 columnas = 4 filas: 4 × 80 + 3 × 8 + 16 = 360
  assert.deepEqual(repartoBandeja({ total: 7, columnas: 2, alto: 412 }), { casilla: 80, porPagina: 7, paginas: 1 });
  assert.deepEqual(repartoBandeja({ total: 7, columnas: 2, alto: 340 }), { casilla: 72, porPagina: 7, paginas: 1 });
  // 568 × 320: 3 filas de 72 → 5 piezas + flecha por página
  assert.deepEqual(repartoBandeja({ total: 7, columnas: 2, alto: 312 }), { casilla: 72, porPagina: 5, paginas: 2 });
  assert.deepEqual(repartoBandeja({ total: 3, columnas: 2, alto: 312 }), { casilla: 80, porPagina: 3, paginas: 1 });
});

test('las páginas reparten todas las piezas, sin repetir, y una página inexistente vale la primera', () => {
  const piezas = [1, 2, 3, 4, 5, 6, 7];
  const reparto = repartoBandeja({ total: 7, columnas: 2, alto: 312 });
  assert.deepEqual(paginaDe(piezas, reparto, 0), [1, 2, 3, 4, 5]);
  assert.deepEqual(paginaDe(piezas, reparto, 1), [6, 7]);
  assert.deepEqual(paginaDe(piezas, reparto, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(paginaDe(piezas, reparto, -1), [1, 2, 3, 4, 5]);
});
