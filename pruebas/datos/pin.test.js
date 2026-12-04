import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearMemoria } from '../../src/datos/memoria.js';
import { CLAVE_PIN, comprobarPin, guardarPin, hayPin } from '../../src/datos/pin.js';

test('PIN: sin guardar no hay PIN y nada lo acepta', async () => {
  const m = crearMemoria();
  assert.equal(await hayPin(m), false);
  assert.equal(await comprobarPin(m, '0000'), false);
  assert.equal(await comprobarPin(m, ''), false);
});

test('PIN: se guarda, se comprueba y se cambia', async () => {
  const m = crearMemoria();
  await guardarPin(m, '0123');
  assert.equal(await hayPin(m), true);
  assert.equal(await comprobarPin(m, '0123'), true);
  assert.equal(await comprobarPin(m, '1230'), false);
  await guardarPin(m, '9876');
  assert.equal(await comprobarPin(m, '0123'), false);
  assert.equal(await comprobarPin(m, '9876'), true);
});

test('PIN: solo 4 cifras; si no, no se toca el guardado', async () => {
  const m = crearMemoria();
  await guardarPin(m, '1111');
  for (const mal of ['123', '12345', 'abcd', '12 3', 1234, undefined]) {
    await assert.rejects(() => guardarPin(m, mal), Error);
  }
  assert.equal(await comprobarPin(m, '1111'), true);
});

test('PIN: un valor guardado roto no abre nada ni cuenta como PIN', async () => {
  const m = crearMemoria();
  await m.put(CLAVE_PIN, { pin: '12' });
  assert.equal(await hayPin(m), false);
  assert.equal(await comprobarPin(m, '12'), false);
});
