import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearMemoria } from '../../src/datos/memoria.js';
import { AVISO_VOLUMEN, marcarVisto, olvidarDemos, yaVisto } from '../../src/datos/vistos.js';

test('olvidarDemos borra las demostraciones del perfil y deja el aviso de volumen, otros perfiles y lo que no es visto/', async () => {
  const almacen = crearMemoria();
  for (const juego of ['monstruo', 'mesa', 'taller-palabras', 'robot-2', AVISO_VOLUMEN]) await marcarVisto(almacen, 'principal', juego);
  await marcarVisto(almacen, 'otro', 'mesa');
  await almacen.put('creacion/principal/a', { x: 1 });
  await almacen.put('ajustes/principal', { retos: 5 });

  await olvidarDemos(almacen, 'principal');

  for (const juego of ['monstruo', 'mesa', 'taller-palabras', 'robot-2']) assert.equal(await yaVisto(almacen, 'principal', juego), false, juego);
  assert.equal(await yaVisto(almacen, 'principal', AVISO_VOLUMEN), true);
  assert.equal(await yaVisto(almacen, 'otro', 'mesa'), true);
  assert.deepEqual(await almacen.get('creacion/principal/a'), { x: 1 });
  assert.deepEqual(await almacen.get('ajustes/principal'), { retos: 5 });
});

test('olvidarDemos sin nada visto no hace nada ni falla', async () => {
  await olvidarDemos(crearMemoria(), 'principal');
});
