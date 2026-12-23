import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearMemoria } from '../../src/datos/memoria.js';
import { perfilPrincipal } from '../../src/datos/perfiles.js';
import { guardar, listar, obtener } from '../../src/datos/nevera.js';
import { guardarMonstruo } from '../../src/datos/monstruos.js';
import { DIAS_PAPELERA, listarTiradas, purgar, recuperar, tirar } from '../../src/datos/papelera.js';
import { crearCopia, juntarCopia, leerCopia } from '../../src/datos/copia.js';

const DIA = 86400000;
const datos = { juego: 'mesa', contenido: { piezas: [] }, lienzo: { ancho: 300, alto: 300 } };

async function conDos() {
  const m = crearMemoria();
  const perfil = await perfilPrincipal(m);
  const a = await guardar(m, perfil.id, datos, 1000);
  const b = await guardar(m, perfil.id, datos, 2000);
  return { m, perfil, a, b };
}

test('tirar saca la creación de la nevera y la deja en la papelera, con todo su contenido', async () => {
  const { m, perfil, a, b } = await conDos();
  await tirar(m, perfil, a.id, 5000);
  assert.deepEqual((await listar(m, perfil.id)).map((r) => r.id), [b.id]);
  assert.equal(await obtener(m, perfil.id, a.id), undefined);
  const [tirada] = await listarTiradas(m, perfil.id);
  assert.equal(tirada.id, a.id);
  assert.equal(tirada.tirada, 5000);
  assert.deepEqual(tirada.contenido, a.contenido);
});

test('tirar escribe una sola vez y volver a tirar no cambia la fecha', async () => {
  const { m, perfil, a } = await conDos();
  await tirar(m, perfil, a.id, 5000);
  await tirar(m, perfil, a.id, 9000);
  assert.equal((await listarTiradas(m, perfil.id))[0].tirada, 5000);
});

test('el monstruo que vive en casa no se puede tirar', async () => {
  const m = crearMemoria();
  const perfil = await perfilPrincipal(m);
  const monstruo = await guardarMonstruo(m, perfil, { contenido: { piezas: [] }, lienzo: { ancho: 300, alto: 300 } });
  await assert.rejects(tirar(m, perfil, monstruo.id), /casa/);
  assert.equal((await listar(m, perfil.id)).length, 1);
});

test('tirar algo que no existe falla sin escribir nada', async () => {
  const { m, perfil } = await conDos();
  await assert.rejects(tirar(m, perfil, 'no-existe'));
  assert.equal((await m.list('creacion/')).length, 2);
});

test('recuperar devuelve la creación a la nevera, igual que estaba', async () => {
  const { m, perfil, a } = await conDos();
  await tirar(m, perfil, a.id, 5000);
  await recuperar(m, perfil, a.id, 6000);
  const vuelta = await obtener(m, perfil.id, a.id);
  assert.equal(vuelta.tirada, undefined);
  assert.deepEqual(vuelta.contenido, a.contenido);
  assert.equal(vuelta.creada, a.creada);
  assert.equal((await listarTiradas(m, perfil.id)).length, 0);
});

test('la papelera solo borra lo tirado hace más de 30 días', async () => {
  const { m, perfil, a, b } = await conDos();
  await tirar(m, perfil, a.id, 0);
  await tirar(m, perfil, b.id, 5 * DIA);
  assert.equal(await purgar(m, DIAS_PAPELERA * DIA), 0); // justo 30 días: aún no
  assert.equal(await purgar(m, DIAS_PAPELERA * DIA + 1), 1);
  assert.deepEqual((await listarTiradas(m, perfil.id)).map((r) => r.id), [b.id]);
  assert.equal(await purgar(m, 40 * DIA), 1);
  assert.equal((await m.list('creacion/')).length, 0);
});

test('purgar no toca lo que no está tirado', async () => {
  const { m } = await conDos();
  assert.equal(await purgar(m, 1000 * DIA), 0);
  assert.equal((await m.list('creacion/')).length, 2);
});

test('cargar una copia vieja no revive lo tirado ni tira lo recuperado', async () => {
  const { m, perfil, a } = await conDos();
  const vieja = leerCopia(JSON.stringify(await crearCopia(m)));
  await tirar(m, perfil, a.id, 5000);
  await juntarCopia(m, vieja);
  assert.equal(await obtener(m, perfil.id, a.id), undefined);
  const tirada = leerCopia(JSON.stringify(await crearCopia(m)));
  await recuperar(m, perfil, a.id, 6000);
  await juntarCopia(m, tirada);
  assert.ok(await obtener(m, perfil.id, a.id));
});

test('lo tirado viaja en la copia con su marca', async () => {
  const { m, perfil, a } = await conDos();
  await tirar(m, perfil, a.id, 5000);
  const copia = leerCopia(JSON.stringify(await crearCopia(m)));
  const otro = crearMemoria();
  await juntarCopia(otro, copia);
  assert.equal((await listarTiradas(otro, perfil.id))[0].tirada, 5000);
});

test('guardar sobre algo tirado no lo saca de la papelera', async () => {
  const { m, perfil, a } = await conDos();
  await tirar(m, perfil, a.id, 5000);
  await guardar(m, perfil.id, { ...datos, id: a.id }, 7000);
  assert.equal(await obtener(m, perfil.id, a.id), undefined);
  assert.equal((await listarTiradas(m, perfil.id)).length, 1);
});

test('un dibujo de Brocha gorda se tira, se recupera y pasa por la copia de seguridad', async () => {
  const m = crearMemoria();
  const perfil = await perfilPrincipal(m);
  const d = await guardar(m, perfil.id, { juego: 'brocha', contenido: { piezas: [], siguiente: 1, fondo: [{ t: 1, color: 'hoja', grosor: 0.1, puntos: [[0.1, 0.1], [0.5, 0.5]] }] }, lienzo: { ancho: 320, alto: 400 } }, 1000);
  await tirar(m, perfil, d.id, 5000);
  assert.equal((await listarTiradas(m, perfil.id))[0].juego, 'brocha');
  await recuperar(m, perfil, d.id);
  assert.deepEqual((await obtener(m, perfil.id, d.id)).contenido, d.contenido);
  const destino = crearMemoria();
  await perfilPrincipal(destino);
  await juntarCopia(destino, leerCopia(JSON.stringify(await crearCopia(m))));
  assert.deepEqual((await obtener(destino, perfil.id, d.id)).contenido, d.contenido);
});
