import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearMemoria } from '../../src/datos/memoria.js';
import { ESQUEMA } from '../../src/datos/esquema.js';
import { guardarPin } from '../../src/datos/pin.js';
import { guardar } from '../../src/datos/nevera.js';
import { marcarVisto } from '../../src/datos/vistos.js';
import { perfilPrincipal, recargarPerfil, restablecerPerfil } from '../../src/datos/perfiles.js';
import { anotarCopia, crearCopia, ErrorCopia, juntarCopia, leerCopia, textoUltimaCopia } from '../../src/datos/copia.js';
import { empezarDeCero } from '../../src/datos/de-cero.js';

const DIA = 24 * 60 * 60 * 1000;
const escena = { juego: 'mesa', contenido: { piezas: [] }, lienzo: { ancho: 300, alto: 300 } };

async function almacenConDatos() {
  const m = crearMemoria();
  const perfil = await perfilPrincipal(m);
  await guardar(m, perfil.id, { ...escena, id: 'a' }, 1000);
  await guardar(m, perfil.id, { ...escena, id: 'b' }, 2000);
  await marcarVisto(m, perfil.id, 'taller');
  await guardarPin(m, '4321');
  await anotarCopia(m);
  return m;
}
const aTexto = async (m) => JSON.stringify(await crearCopia(m));

test('copia: lleva lo del niño y nunca el PIN ni los ajustes', async () => {
  const copia = await crearCopia(await almacenConDatos(), 5000);
  assert.deepEqual(Object.keys(copia), ['app', 'formato', 'versionEsquema', 'fecha', 'datos']);
  assert.equal(copia.app, 'LABO');
  assert.equal(copia.fecha, 5000);
  assert.deepEqual(copia.datos.map((d) => d.clave), ['creacion/principal/a', 'creacion/principal/b', 'perfil/principal', 'visto/principal/taller']);
  assert.equal(copia.datos.find((d) => d.clave === 'visto/principal/taller').valor, true);
});

test('copia: hacerla y cargarla en un dispositivo vacío lo deja igual (sin PIN)', async () => {
  const origen = await almacenConDatos();
  const destino = crearMemoria();
  await perfilPrincipal(destino);
  const cambios = await juntarCopia(destino, leerCopia(await aTexto(origen)));
  assert.equal(cambios, 3); // el perfil ya existía
  assert.deepEqual(await destino.list('creacion/'), await origen.list('creacion/'));
  assert.equal(await destino.get('visto/principal/taller'), true);
  assert.equal(await destino.get('ajustes/pin'), undefined);
});

test('copia: cargar la misma copia otra vez no cambia nada', async () => {
  const copia = leerCopia(await aTexto(await almacenConDatos()));
  const destino = crearMemoria();
  await juntarCopia(destino, copia);
  const antes = await destino.list('');
  assert.equal(await juntarCopia(destino, copia), 0);
  assert.deepEqual(await destino.list(''), antes);
});

test('juntar: en una creación repetida gana la modificada más reciente, y lo que falta se añade', async () => {
  const origen = await almacenConDatos();
  const copia = leerCopia(await aTexto(origen)); // a: 1000, b: 2000
  const destino = crearMemoria();
  await perfilPrincipal(destino);
  await guardar(destino, 'principal', { ...escena, id: 'a', contenido: { piezas: ['nueva'] } }, 3000); // más reciente que la copia
  await guardar(destino, 'principal', { ...escena, id: 'b', contenido: { piezas: ['vieja'] } }, 1500); // más antigua
  await guardar(destino, 'principal', { ...escena, id: 'c' }, 4000); // solo aquí
  await juntarCopia(destino, copia);
  assert.deepEqual((await destino.get('creacion/principal/a')).contenido, { piezas: ['nueva'] });
  assert.deepEqual((await destino.get('creacion/principal/b')).contenido, { piezas: [] });
  assert.ok(await destino.get('creacion/principal/c'));
});

test('juntar: lo tirado viaja con su marca y el perfil del dispositivo conserva su monstruo de casa', async () => {
  const origen = await almacenConDatos();
  await origen.put('creacion/principal/a', { ...(await origen.get('creacion/principal/a')), tirada: 9000 });
  await origen.put('perfil/principal', { ...(await origen.get('perfil/principal')), casa: 'a' });
  const copia = leerCopia(await aTexto(origen));

  const con = crearMemoria();
  await con.put('perfil/principal', { versionEsquema: ESQUEMA, id: 'principal', casa: 'z' });
  await juntarCopia(con, copia);
  assert.equal((await con.get('creacion/principal/a')).tirada, 9000);
  assert.equal((await con.get('perfil/principal')).casa, 'z');

  const sin = crearMemoria(); // sin monstruo en casa: adopta el de la copia
  const perfil = await perfilPrincipal(sin);
  await juntarCopia(sin, copia);
  await recargarPerfil(sin, perfil);
  assert.equal(perfil.casa, 'a');
});

test('leer: rechaza lo que no es una copia de LABO, sin escribir nada', () => {
  for (const mal of ['', 'no es json', '[]', 'null', '{}', '{"app":"OTRA"}', '{"app":"LABO","formato":1,"versionEsquema":1,"fecha":1,"datos":{}}']) {
    assert.throws(() => leerCopia(mal), ErrorCopia, mal);
  }
});

test('leer: una copia de versión más nueva se rechaza con aviso de actualizar', () => {
  const base = { app: 'LABO', formato: 1, versionEsquema: ESQUEMA, fecha: 1, datos: [] };
  assert.throws(() => leerCopia(JSON.stringify({ ...base, versionEsquema: ESQUEMA + 1 })), /más nueva/);
  assert.throws(() => leerCopia(JSON.stringify({ ...base, formato: 2 })), /más nueva/);
  const registro = { versionEsquema: ESQUEMA + 1, id: 'x', juego: 'mesa', creada: 1, modificada: 1, contenido: {} };
  assert.throws(() => leerCopia(JSON.stringify({ ...base, datos: [{ clave: 'creacion/principal/x', valor: registro }] })), /más nueva/);
  assert.doesNotThrow(() => leerCopia(JSON.stringify(base)));
});

test('leer: rechaza claves desconocidas, el PIN, valores raros y claves repetidas', () => {
  const copia = (datos) => JSON.stringify({ app: 'LABO', formato: 1, versionEsquema: ESQUEMA, fecha: 1, datos });
  const bien = { versionEsquema: ESQUEMA, id: 'x', juego: 'mesa', creada: 1, modificada: 1, contenido: {} };
  const malas = [
    [{ clave: 'ajustes/pin', valor: { versionEsquema: 1, pin: '1234' } }],
    [{ clave: 'ajustes/ultima-copia', valor: { versionEsquema: 1, fecha: 1 } }],
    [{ clave: 'otra/cosa', valor: true }],
    [{ clave: 'visto/principal/taller', valor: { x: 1 } }],
    [{ clave: 'creacion/principal/y', valor: bien }], // el id no coincide con la clave
    [{ clave: 'creacion/principal/x', valor: { ...bien, modificada: 'ayer' } }],
    [{ clave: 'creacion/../x', valor: bien }],
    [{ clave: 'creacion/principal/x', valor: bien }, { clave: 'creacion/principal/x', valor: bien }],
    [{ clave: 'perfil/principal', valor: { versionEsquema: 1, id: 'otro' } }],
    ['texto'], [null],
  ];
  for (const datos of malas) assert.throws(() => leerCopia(copia(datos)), ErrorCopia, JSON.stringify(datos));
  assert.doesNotThrow(() => leerCopia(copia([{ clave: 'creacion/principal/x', valor: bien }, { clave: 'visto/principal/taller', valor: true }])));
});

test('leer: un archivo enorme se rechaza', () => {
  assert.throws(() => leerCopia(' '.repeat(21 * 1024 * 1024)), /demasiado grande/);
});

test('última copia: nunca, hoy, ayer y hace N días', async () => {
  const m = crearMemoria();
  assert.equal(await textoUltimaCopia(m, 100 * DIA), 'Última copia: todavía ninguna');
  await anotarCopia(m, 100 * DIA);
  assert.equal(await textoUltimaCopia(m, 100 * DIA + 3600000), 'Última copia: hoy');
  assert.equal(await textoUltimaCopia(m, 101 * DIA), 'Última copia: ayer');
  assert.equal(await textoUltimaCopia(m, 107 * DIA), 'Última copia: hace 7 días');
  assert.equal(await textoUltimaCopia(m, 90 * DIA), 'Última copia: hoy'); // reloj atrasado
});

test('empezar de cero: el almacén queda vacío, PIN incluido, y el perfil como recién creado', async () => {
  const m = await almacenConDatos();
  const perfil = await perfilPrincipal(m);
  perfil.casa = 'a';
  await empezarDeCero(m);
  assert.deepEqual(await m.list(''), []);
  await restablecerPerfil(m, perfil);
  assert.deepEqual(perfil, { versionEsquema: ESQUEMA, id: 'principal' });
  assert.deepEqual(await m.get('perfil/principal'), perfil);
});

test('copia: el aviso de volumen es del dispositivo; ni se guarda ni se carga de una copia antigua', async () => {
  const m = await almacenConDatos();
  const perfil = await perfilPrincipal(m);
  await marcarVisto(m, perfil.id, 'aviso-volumen');
  const copia = await crearCopia(m);
  assert.ok(!copia.datos.some(({ clave }) => clave.endsWith('/aviso-volumen')));
  assert.ok(copia.datos.some(({ clave }) => clave.endsWith('/taller')), 'las demostraciones sí viajan');
  copia.datos.push({ clave: `visto/${perfil.id}/aviso-volumen`, valor: true });
  const otro = crearMemoria();
  await juntarCopia(otro, leerCopia(JSON.stringify(copia)));
  assert.equal(await otro.get(`visto/${perfil.id}/aviso-volumen`), undefined);
});
