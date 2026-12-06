import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { accionDemo, demostrarLaPrimeraVez } from '../../src/interfaz/demo.js';
import { crearPlazos } from '../../src/interfaz/plazos.js';
import { crearMemoria } from '../../src/datos/memoria.js';
import { yaVisto } from '../../src/datos/vistos.js';

const suelta = () => new Promise((resolver) => setImmediate(resolver));

async function lanzar(ctx, juego, estado, conectada = true, aunPuede) {
  let veces = 0;
  const plazos = crearPlazos();
  demostrarLaPrimeraVez({ estado, almacen: ctx.almacen, perfil: { id: 'p1' }, juego, pantalla: { isConnected: conectada }, esperar: plazos.esperar, demostrar: () => veces++, aunPuede });
  await suelta();
  mock.timers.tick(500);
  await suelta();
  return () => veces;
}

test('la mano sale sola una vez por perfil y juego, y se anota', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const ctx = { almacen: crearMemoria() };
    const estado = {};
    const veces = await lanzar(ctx, 'robot', estado);
    assert.equal(veces(), 1);
    assert.equal(await yaVisto(ctx.almacen, 'p1', 'robot'), true);
    assert.equal((await lanzar(ctx, 'robot', estado))(), 0); // ya salió en esta visita
    assert.equal((await lanzar(ctx, 'robot', {}))(), 0);     // otra visita: ya está anotado
    assert.equal((await lanzar(ctx, 'robot-2', estado))(), 1); // otro paso del juego: vuelve a salir
  } finally {
    mock.timers.reset();
  }
});

test('si la pantalla ya no está al llegar la lectura, no sale ni se anota', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const ctx = { almacen: crearMemoria() };
    assert.equal((await lanzar(ctx, 'tren', {}, false))(), 0);
    assert.equal(await yaVisto(ctx.almacen, 'p1', 'tren'), false);
  } finally {
    mock.timers.reset();
  }
});

test('si el niño ya ha empezado cuando iba a salir, la mano no sale ni se anota (volverá otra vez)', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const ctx = { almacen: crearMemoria() };
    assert.equal((await lanzar(ctx, 'mesa', {}, true, () => false))(), 0);
    assert.equal(await yaVisto(ctx.almacen, 'p1', 'mesa'), false);
    assert.equal((await lanzar(ctx, 'mesa', {}, true, () => true))(), 1);
  } finally {
    mock.timers.reset();
  }
});

test('si el guardado falla, no hay demostración sola', async () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const ctx = { almacen: { get: async () => { throw new Error('sin guardado'); } } };
    assert.equal((await lanzar(ctx, 'eco-ritmos', {}))(), 0);
  } finally {
    mock.timers.reset();
  }
});

test('el botón de la demostración se pide con las mismas opciones en todos los juegos', () => {
  const alPulsar = () => {};
  assert.deepEqual(accionDemo(true, alPulsar), { etiqueta: 'VER CÓMO SE JUEGA', icono: 'mano', disposicion: 'solo', color: 'papel', inactivo: true, alPulsar });
});
