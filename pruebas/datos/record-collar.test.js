import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearCopia } from '../../src/datos/copia.js';
import { empezarDeCero } from '../../src/datos/de-cero.js';
import { crearMemoria } from '../../src/datos/memoria.js';
import { guardarMasLargo, leerMasLargo } from '../../src/datos/record-collar.js';

test('el collar más largo: 0 sin nada, se guarda por perfil y lo que no vale es 0', async () => {
  const m = crearMemoria();
  assert.equal(await leerMasLargo(m, 'principal'), 0);
  await guardarMasLargo(m, 'principal', 12);
  assert.equal(await leerMasLargo(m, 'principal'), 12);
  assert.equal(await leerMasLargo(m, 'otro'), 0);
  for (const basura of [-3, 2.5, '7', null]) {
    await m.put('ajustes/collar/principal', { versionEsquema: 1, masLargo: basura });
    assert.equal(await leerMasLargo(m, 'principal'), 0);
  }
});

test('el récord queda fuera de la copia de seguridad y empezar de cero lo borra', async () => {
  const m = crearMemoria();
  await guardarMasLargo(m, 'principal', 12);
  assert.ok(!JSON.stringify(await crearCopia(m)).includes('masLargo'));
  await empezarDeCero(m);
  assert.equal(await leerMasLargo(m, 'principal'), 0);
});
