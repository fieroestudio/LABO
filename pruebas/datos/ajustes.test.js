import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ajustesPorDefecto, guardarAjuste, leerAjustes, OPCIONES, recargarAjustes, siguienteValor } from '../../src/datos/ajustes.js';
import { crearCopia } from '../../src/datos/copia.js';
import { empezarDeCero } from '../../src/datos/de-cero.js';
import { crearMemoria } from '../../src/datos/memoria.js';

test('ajustes: sin nada guardado salen los de por defecto (5 retos, taller 6 letras, completa un hueco, eco medias, robot normal, tren hasta 120)', async () => {
  assert.deepEqual(await leerAjustes(crearMemoria(), 'principal'), { retos: 5, taller: 'facil', completa: 'un-hueco', eco: 'medias', robot: 'normal', tren: 120 });
});

test('ajustes: se guardan de uno en uno y los demás se conservan', async () => {
  const m = crearMemoria();
  await guardarAjuste(m, 'principal', 'retos', 8);
  const todos = await guardarAjuste(m, 'principal', 'eco', 'largas');
  assert.deepEqual(todos, { ...ajustesPorDefecto(), retos: 8, eco: 'largas' });
  assert.deepEqual(await leerAjustes(m, 'principal'), todos);
  assert.deepEqual(await leerAjustes(m, 'otro'), ajustesPorDefecto(), 'cada perfil los suyos');
});

test('ajustes: un valor o nombre que no existe no se guarda', async () => {
  const m = crearMemoria();
  await assert.rejects(guardarAjuste(m, 'principal', 'retos', 4));
  await assert.rejects(guardarAjuste(m, 'principal', 'tren', '99'));
  await assert.rejects(guardarAjuste(m, 'principal', 'musica', 1));
  assert.equal(await m.get('ajustes/juegos/principal'), undefined);
});

test('ajustes: un valor guardado que ya no vale vuelve al de por defecto, solo ese', async () => {
  const m = crearMemoria();
  await m.put('ajustes/juegos/principal', { versionEsquema: 1, valores: { retos: 12, eco: 'largas', robot: 7 } });
  assert.deepEqual(await leerAjustes(m, 'principal'), { ...ajustesPorDefecto(), eco: 'largas' });
  await m.put('ajustes/juegos/principal', 'basura');
  assert.deepEqual(await leerAjustes(m, 'principal'), ajustesPorDefecto());
});

test('ajustes: siguienteValor recorre los valores y da la vuelta', () => {
  for (const [nombre, { valores }] of Object.entries(OPCIONES)) {
    let valor = valores[0];
    const vistos = [];
    for (let i = 0; i < valores.length; i++) { vistos.push(valor); valor = siguienteValor(nombre, valor); }
    assert.deepEqual(vistos, valores);
    assert.equal(valor, valores[0]);
  }
});

test('ajustes: recargarAjustes pone lo guardado en el objeto vivo que ven las pantallas', async () => {
  const m = crearMemoria();
  const vivo = ajustesPorDefecto();
  await guardarAjuste(m, 'principal', 'tren', 99);
  await recargarAjustes(m, 'principal', vivo);
  assert.equal(vivo.tren, 99);
  await empezarDeCero(m);
  await recargarAjustes(m, 'principal', vivo);
  assert.deepEqual(vivo, ajustesPorDefecto());
});

test('ajustes: no entran en la copia de seguridad y empezar de cero los borra', async () => {
  const m = crearMemoria();
  await guardarAjuste(m, 'principal', 'retos', 3);
  assert.equal(JSON.stringify(await crearCopia(m)).includes('ajustes/juegos'), false);
  await empezarDeCero(m);
  assert.equal(await m.get('ajustes/juegos/principal'), undefined);
});
