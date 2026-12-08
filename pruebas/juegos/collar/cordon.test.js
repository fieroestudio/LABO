import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CUENTA, medidasCordon } from '../../../src/juegos/collar/cordon.js';

test('el cordón ideal: cuentas cada 36 px y 16 px de hilo a cada lado', () => {
  assert.deepEqual(medidasCordon(5, 400), { paso: 36, punta: 16, ancho: 200 });
  assert.deepEqual(medidasCordon(1, 400), { paso: 36, punta: 16, ancho: 56 });
});

test('si no cabe, se acorta el hilo y nunca la cuenta; el cordón nunca pasa del ancho', () => {
  for (const ancho of [240, 288, 320]) {
    for (let total = 1; total <= 8; total++) {
      const { paso, punta, ancho: usado } = medidasCordon(total, ancho);
      assert.ok(usado <= ancho, `${total} cuentas en ${ancho}`);
      assert.ok(paso >= CUENTA + 4 && punta >= 0);
    }
  }
  assert.equal(medidasCordon(7, 240).paso, 33); // 7 cuentas en la columna del móvil girado
  assert.equal(medidasCordon(7, 288).paso, 36);
});
