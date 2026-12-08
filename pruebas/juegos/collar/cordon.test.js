import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CUENTA, maxVisibles, medidasCordon, ventanaCordon } from '../../../src/juegos/collar/cordon.js';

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

test('caben 10 cuentas a la vez en 320 px y 7 en 240', () => {
  assert.equal(maxVisibles(320), 10);
  assert.equal(maxVisibles(240), 7);
  for (const ancho of [240, 288, 320, 400]) assert.ok(medidasCordon(maxVisibles(ancho), ancho).paso >= 30);
});

test('ventana del cordón: cadena que cabe, 0', () => {
  for (const escuchado of [false, true]) for (let hechas = 0; hechas <= 5; hechas++) assert.equal(ventanaCordon({ total: 5, hechas, escuchado, visibles: 9 }), 0);
});

test('ventana del cordón: antes de escuchar se ve el final de la cadena', () => {
  assert.equal(ventanaCordon({ total: 12, hechas: 0, escuchado: false, visibles: 9 }), 3);
});

test('ventana del cordón: al repetir sigue a la cuenta que toca, en el último tercio, sin salirse de la cadena', () => {
  const v = (hechas) => ventanaCordon({ total: 12, hechas, escuchado: true, visibles: 9 });
  assert.equal(v(0), 0);
  assert.equal(v(6), 0);
  assert.equal(v(7), 1);
  assert.equal(v(9), 3);
  assert.equal(v(12), 3);
  for (let hechas = 0; hechas <= 12; hechas++) {
    const desde = v(hechas);
    const toca = Math.min(hechas, 11);
    assert.ok(toca >= desde && toca < desde + 9, `la cuenta ${toca} se ve`);
    assert.ok(desde >= 0 && desde <= 3);
  }
});
