import { test } from 'node:test';
import assert from 'node:assert/strict';
import { iniciarDatos } from '../../src/datos/inicio.js';
import { crearMemoria } from '../../src/datos/memoria.js';

const sinRuido = async (f) => { const log = console.error; console.error = () => {}; try { return await f(); } finally { console.error = log; } };

test('si el almacén abre bien se usa y se crea el perfil', async () => {
  const bueno = crearMemoria();
  const { almacen, perfil } = await iniciarDatos(async () => bueno);
  assert.equal(almacen, bueno);
  assert.equal(perfil.id, 'principal');
});

test('si el almacén no abre, la app arranca con memoria', async () => {
  const { almacen, perfil } = await sinRuido(() => iniciarDatos(async () => { throw new Error('sin IndexedDB'); }));
  assert.equal(perfil.id, 'principal');
  assert.ok(await almacen.get('perfil/principal'));
});

test('si abre pero falla al leer o escribir el perfil, también arranca con memoria', async () => {
  const roto = { get: async () => { throw new Error('cuota'); }, put: async () => { throw new Error('cuota'); } };
  const { almacen, perfil } = await sinRuido(() => iniciarDatos(async () => roto));
  assert.notEqual(almacen, roto);
  assert.equal(perfil.id, 'principal');
});

test('iniciarDatos también devuelve los ajustes de los juegos (los guardados, o los de por defecto)', async () => {
  const m = crearMemoria();
  await m.put('ajustes/juegos/principal', { versionEsquema: 1, valores: { retos: 8 } });
  assert.equal((await iniciarDatos(async () => m)).ajustes.retos, 8);
  assert.equal((await iniciarDatos(async () => crearMemoria())).ajustes.retos, 5);
});

test('si fallan solo los ajustes, el guardado sigue siendo el real', async () => {
  const m = crearMemoria();
  const get = m.get.bind(m);
  m.get = async (clave) => { if (clave.startsWith('ajustes/')) throw new Error('registro roto'); return get(clave); };
  const { almacen, ajustes } = await sinRuido(() => iniciarDatos(async () => m));
  assert.equal(almacen, m);
  assert.equal(ajustes.retos, 5);
});
