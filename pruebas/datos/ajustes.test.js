import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ajustesPorDefecto, guardarAjuste, leerAjustes, OPCIONES, recargarAjustes, siguienteValor } from '../../src/datos/ajustes.js';
import { crearCopia } from '../../src/datos/copia.js';
import { empezarDeCero } from '../../src/datos/de-cero.js';
import { crearMemoria } from '../../src/datos/memoria.js';

test('ajustes: sin nada guardado salen los de por defecto (5 retos y todos los juegos en automático)', async () => {
  assert.deepEqual(await leerAjustes(crearMemoria(), 'principal'), ajustesPorDefecto());
  assert.equal(ajustesPorDefecto().retos, 5);
  assert.equal(ajustesPorDefecto().progreso.eco.nivel, 'medias');
});

test('ajustes: se guarda y se lee; cada perfil los suyos', async () => {
  const m = crearMemoria();
  await guardarAjuste(m, 'principal', 'retos', 8);
  assert.equal((await leerAjustes(m, 'principal')).retos, 8);
  assert.equal((await leerAjustes(m, 'otro')).retos, 5);
});

test('ajustes: un valor o nombre que no existe no se guarda (los niveles ya no son un ajuste, los mueve progreso)', async () => {
  const m = crearMemoria();
  await assert.rejects(guardarAjuste(m, 'principal', 'retos', 4));
  await assert.rejects(guardarAjuste(m, 'principal', 'eco', 'largas'));
  await assert.rejects(guardarAjuste(m, 'principal', 'musica', 1));
  assert.equal(await m.get('ajustes/juegos/principal'), undefined);
});

test('ajustes: guardar los retos conserva un nivel antiguo que aún no pasó a progreso', async () => {
  const m = crearMemoria();
  await m.put('ajustes/juegos/principal', { versionEsquema: 1, valores: { eco: 'largas' } });
  await guardarAjuste(m, 'principal', 'retos', 3);
  const leidos = await leerAjustes(m, 'principal');
  assert.equal(leidos.retos, 3);
  assert.deepEqual(leidos.progreso.eco, { modo: 'solo', minimo: 'largas', nivel: 'largas', limpias: 0 });
});

test('ajustes: un valor guardado que ya no vale vuelve al de por defecto', async () => {
  const m = crearMemoria();
  await m.put('ajustes/juegos/principal', { versionEsquema: 1, valores: { retos: 12 } });
  assert.deepEqual(await leerAjustes(m, 'principal'), ajustesPorDefecto());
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
  await guardarAjuste(m, 'principal', 'retos', 3);
  await recargarAjustes(m, 'principal', vivo);
  assert.equal(vivo.retos, 3);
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

test('ajustes: "ver el camino" del Robot está apagado por defecto, se guarda y alterna', async () => {
  const m = crearMemoria();
  assert.equal((await leerAjustes(m, 'principal')).robotCamino, 'no');
  await guardarAjuste(m, 'principal', 'robotCamino', siguienteValor('robotCamino', 'no'));
  assert.equal((await leerAjustes(m, 'principal')).robotCamino, 'si');
  assert.equal(siguienteValor('robotCamino', 'si'), 'no');
});

test('ajustes: la cadena del Collar es "una por reto" por defecto, se guarda, alterna y un valor raro no entra', async () => {
  const m = crearMemoria();
  assert.equal((await leerAjustes(m, 'principal')).collarCadena, 'pasos');
  await guardarAjuste(m, 'principal', 'collarCadena', siguienteValor('collarCadena', 'pasos'));
  assert.equal((await leerAjustes(m, 'principal')).collarCadena, 'entera');
  assert.equal(siguienteValor('collarCadena', 'entera'), 'hasta-fallar');
  assert.equal(siguienteValor('collarCadena', 'hasta-fallar'), 'pasos');
  await assert.rejects(() => guardarAjuste(m, 'principal', 'collarCadena', 'rara'));
  await m.put('ajustes/juegos/principal', { valores: { collarCadena: 'rara' } });
  assert.equal((await leerAjustes(m, 'principal')).collarCadena, 'pasos');
});
