import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearMemoria } from '../../src/datos/memoria.js';
import { perfilPrincipal } from '../../src/datos/perfiles.js';
import { monstruoDeCasa, fijarMonstruoCasa, guardarMonstruo } from '../../src/datos/monstruos.js';
import { guardar, listar } from '../../src/datos/nevera.js';

const datos = { contenido: { piezas: [], siguiente: 1 }, lienzo: { ancho: 320, alto: 300 } };

test('un perfil nuevo no tiene monstruo en casa', async () => {
  const m = crearMemoria();
  assert.equal(await monstruoDeCasa(m, await perfilPrincipal(m)), undefined);
});

test('el primer monstruo guardado pasa a vivir en casa y el segundo no', async () => {
  const m = crearMemoria();
  const perfil = await perfilPrincipal(m);
  const primero = await guardarMonstruo(m, perfil, datos);
  assert.equal(primero.juego, 'monstruo');
  assert.equal(perfil.casa, primero.id);
  assert.equal((await monstruoDeCasa(m, perfil)).id, primero.id);
  await guardarMonstruo(m, perfil, datos);
  assert.equal(perfil.casa, primero.id);
  assert.equal((await listar(m, perfil.id)).length, 2);
});

test('volver a guardar el mismo monstruo no cambia cuál vive en casa', async () => {
  const m = crearMemoria();
  const perfil = await perfilPrincipal(m);
  const a = await guardarMonstruo(m, perfil, datos);
  const b = await guardarMonstruo(m, perfil, datos);
  await guardarMonstruo(m, perfil, { ...datos, id: b.id });
  assert.equal(perfil.casa, a.id);
});

test('fijar el monstruo de casa se recuerda al volver a abrir la app', async () => {
  const m = crearMemoria();
  const perfil = await perfilPrincipal(m);
  const a = await guardarMonstruo(m, perfil, datos);
  const b = await guardarMonstruo(m, perfil, datos);
  await fijarMonstruoCasa(m, perfil, b.id);
  assert.equal((await perfilPrincipal(m)).casa, b.id);
  assert.notEqual(a.id, b.id);
});

test('si el monstruo de casa ya no existe, el perfil vuelve a no tener', async () => {
  const m = crearMemoria();
  const perfil = await perfilPrincipal(m);
  await fijarMonstruoCasa(m, perfil, 'borrado');
  assert.equal(await monstruoDeCasa(m, perfil), undefined);
});

test('si falla leer el monstruo de casa, uno nuevo no le quita la casa', async () => {
  const m = crearMemoria();
  const perfil = await perfilPrincipal(m);
  const a = await guardarMonstruo(m, perfil, datos);
  const get = m.get.bind(m);
  m.get = async (clave) => { if (clave.endsWith(a.id)) throw new Error('no se puede leer'); return get(clave); };
  const b = await guardarMonstruo(m, perfil, datos);
  assert.notEqual(b.id, a.id);
  assert.equal(perfil.casa, a.id);
});

test('un dibujo de Brocha gorda se guarda, se lista y no cambia cuál vive en casa', async () => {
  const m = crearMemoria();
  const perfil = await perfilPrincipal(m);
  const casa = await guardarMonstruo(m, perfil, datos);
  const dibujo = await guardar(m, perfil.id, { juego: 'brocha', contenido: { piezas: [], siguiente: 1, fondo: [] }, lienzo: datos.lienzo });
  assert.deepEqual((await listar(m, perfil.id)).map((r) => r.juego).sort(), ['brocha', 'monstruo']);
  const otra = await guardar(m, perfil.id, { id: dibujo.id, juego: 'brocha', contenido: dibujo.contenido, lienzo: datos.lienzo });
  assert.equal(otra.creada, dibujo.creada); // seguir pintando sustituye, no duplica
  assert.equal((await listar(m, perfil.id)).length, 2);
  assert.equal(perfil.casa, casa.id);
});
