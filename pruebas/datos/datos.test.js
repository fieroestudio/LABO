import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearMemoria } from '../../src/datos/memoria.js';
import { perfilPrincipal } from '../../src/datos/perfiles.js';
import { guardar, obtener, listar } from '../../src/datos/nevera.js';
import { ESQUEMA } from '../../src/datos/esquema.js';
import { VERSION } from '../../src/recortes/recortes.js';

const escena = { piezas: [{ id: 1, forma: 'circulo', color: 'tomate', giro: 0, tam: 2, x: 0.5, y: 0.5 }], siguiente: 2 };
const nueva = (extra = {}) => ({ juego: 'mesa', contenido: escena, lienzo: { ancho: 320, alto: 400 }, ...extra });

test('memoria: get, put, delete y list con prefijo, ordenado por clave', async () => {
  const m = crearMemoria();
  await m.put('b/2', { n: 2 });
  await m.put('a/1', { n: 1 });
  await m.put('b/1', { n: 3 });
  assert.deepEqual(await m.get('a/1'), { n: 1 });
  assert.equal(await m.get('no/existe'), undefined);
  assert.deepEqual((await m.list('b/')).map((e) => e.clave), ['b/1', 'b/2']);
  assert.equal((await m.list()).length, 3);
  await m.delete('b/1');
  assert.equal(await m.get('b/1'), undefined);
});

test('memoria: lo guardado y lo leído son copias', async () => {
  const m = crearMemoria();
  const valor = { lista: [1] };
  await m.put('k', valor);
  valor.lista.push(2);
  const leido = await m.get('k');
  leido.lista.push(3);
  assert.deepEqual(await m.get('k'), { lista: [1] });
});

test('el perfil principal se crea una vez y no guarda datos personales', async () => {
  const m = crearMemoria();
  const primero = await perfilPrincipal(m);
  assert.deepEqual(primero, { versionEsquema: ESQUEMA, id: 'principal' });
  assert.deepEqual(await perfilPrincipal(m), primero);
  assert.equal((await m.list('perfil/')).length, 1);
});

test('guardar crea una creación con versión de esquema y de generador', async () => {
  const m = crearMemoria();
  const r = await guardar(m, 'principal', nueva(), 1000);
  assert.equal(r.versionEsquema, ESQUEMA);
  assert.equal(r.versionGenerador, VERSION);
  assert.equal(r.creada, 1000);
  assert.deepEqual(await obtener(m, 'principal', r.id), r);
});

test('guardar con id sustituye la creación y conserva cuándo se creó', async () => {
  const m = crearMemoria();
  const r = await guardar(m, 'principal', nueva(), 1000);
  const otra = { piezas: [], siguiente: 5 };
  const editada = await guardar(m, 'principal', nueva({ id: r.id, contenido: otra }), 2000);
  assert.equal(editada.id, r.id);
  assert.equal(editada.creada, 1000);
  assert.equal(editada.modificada, 2000);
  assert.deepEqual((await obtener(m, 'principal', r.id)).contenido, otra);
  assert.equal((await listar(m, 'principal')).length, 1);
});

test('listar devuelve lo más reciente primero y solo del perfil pedido', async () => {
  const m = crearMemoria();
  const a = await guardar(m, 'principal', nueva(), 1000);
  const b = await guardar(m, 'principal', nueva(), 3000);
  const c = await guardar(m, 'principal', nueva(), 2000);
  await guardar(m, 'otro', nueva(), 5000);
  assert.deepEqual((await listar(m, 'principal')).map((r) => r.id), [b.id, c.id, a.id]);
});

test('un registro de un esquema más nuevo que la app no se lee', async () => {
  const m = crearMemoria();
  const r = await guardar(m, 'principal', nueva(), 1000);
  await m.put(`creacion/principal/${r.id}`, { ...r, versionEsquema: ESQUEMA + 1 });
  assert.deepEqual(await listar(m, 'principal'), []);
  assert.equal(await obtener(m, 'principal', r.id), undefined);
});

test('la copia de seguridad es volcar list("") y volver a poner cada clave', async () => {
  const origen = crearMemoria();
  await perfilPrincipal(origen);
  await guardar(origen, 'principal', nueva(), 1000);
  const copia = JSON.parse(JSON.stringify(await origen.list('')));
  const destino = crearMemoria();
  for (const { clave, valor } of copia) await destino.put(clave, valor);
  assert.deepEqual(await destino.list(''), await origen.list(''));
});

test('vistos: cada perfil y juego se anota por separado', async () => {
  const { yaVisto, marcarVisto } = await import('../../src/datos/vistos.js');
  const m = crearMemoria();
  assert.equal(await yaVisto(m, 'principal', 'taller-palabras'), false);
  await marcarVisto(m, 'principal', 'taller-palabras');
  assert.equal(await yaVisto(m, 'principal', 'taller-palabras'), true);
  assert.equal(await yaVisto(m, 'principal', 'mesa'), false);
  assert.equal(await yaVisto(m, 'otro', 'taller-palabras'), false);
});
