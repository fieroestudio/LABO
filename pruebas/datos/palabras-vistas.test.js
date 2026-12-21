import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearCopia } from '../../src/datos/copia.js';
import { empezarDeCero } from '../../src/datos/de-cero.js';
import { leerAjustes } from '../../src/datos/ajustes.js';
import { crearMemoria } from '../../src/datos/memoria.js';
import { guardarVistas, leerVistas, vistasPorDefecto } from '../../src/datos/palabras-vistas.js';

test('sin nada guardado no hay vistas; lo guardado se lee por perfil', async () => {
  const m = crearMemoria();
  assert.deepEqual(await leerVistas(m, 'principal'), { taller: [], completa: [], primera: [] });
  await guardarVistas(m, 'principal', { taller: ['LUNA', 'CASA'], completa: ['SOL'], primera: ['ELEFANTE'] });
  assert.deepEqual(await leerVistas(m, 'principal'), { taller: ['LUNA', 'CASA'], completa: ['SOL'], primera: ['ELEFANTE'] });
  assert.deepEqual(await leerVistas(m, 'otro'), vistasPorDefecto());
});

test('lo guardado que no vale se ignora juego a juego', async () => {
  const m = crearMemoria();
  await m.put('ajustes/vistas/principal', { versionEsquema: 1, juegos: { taller: ['LUNA', 'LUNA', 'PEZ'], completa: [3, 'SOL'], primera: ['AVION', 'AVION'] } });
  assert.deepEqual(await leerVistas(m, 'principal'), { taller: ['LUNA', 'PEZ'], completa: [], primera: ['AVION'] });
  await m.put('ajustes/vistas/principal', 'basura');
  assert.deepEqual(await leerVistas(m, 'principal'), vistasPorDefecto());
});

test('van en los ajustes vivos, fuera de la copia de seguridad, y empezar de cero las borra', async () => {
  const m = crearMemoria();
  await guardarVistas(m, 'principal', { taller: ['LUNA'], completa: [], primera: [] });
  assert.deepEqual((await leerAjustes(m, 'principal')).vistas, { taller: ['LUNA'], completa: [], primera: [] });
  assert.ok(!(await crearCopia(m)).datos.some(({ clave }) => clave.startsWith('ajustes/')));
  await empezarDeCero(m);
  assert.deepEqual((await leerAjustes(m, 'principal')).vistas, vistasPorDefecto());
});
