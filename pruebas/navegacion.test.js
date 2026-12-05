import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearNavegacion } from '../src/navegacion.js';

const contenedorFalso = () => ({ vaciados: 0, replaceChildren() { this.vaciados++; } });

test('al cambiar el ancho se redibuja con el mismo estado', () => {
  const contenedor = contenedorFalso();
  const llamadas = [];
  const nav = crearNavegacion(contenedor, {
    juego: (_, { ancho, estado }) => {
      estado.piezas ??= [];
      if (llamadas.length === 0) estado.piezas.push('cuadrado');
      llamadas.push({ ancho, estado });
    },
  }, 'juego');
  nav.cambiarMedidas(400, 600);
  nav.cambiarMedidas(800, 600);
  assert.equal(llamadas.length, 2);
  assert.equal(llamadas[1].ancho, 800);
  assert.equal(llamadas[1].estado, llamadas[0].estado);
  assert.deepEqual(llamadas[1].estado.piezas, ['cuadrado']);
  assert.equal(contenedor.vaciados, 2);
});

test('las mismas medidas no redibujan, sin ancho no se dibuja y un cambio de alto sí redibuja', () => {
  const medidas = [];
  const nav = crearNavegacion(contenedorFalso(), { a: (_, { ancho, alto }) => medidas.push([ancho, alto]) }, 'a');
  nav.cambiarMedidas(0, 500);
  assert.equal(medidas.length, 0);
  nav.cambiarMedidas(300, 500);
  nav.cambiarMedidas(300, 500);
  nav.cambiarMedidas(300, 400);
  assert.deepEqual(medidas, [[300, 500], [300, 400]]);
});

test('al ir a otra pantalla el estado empieza vacío o con los datos pasados', () => {
  const estados = [];
  const nav = crearNavegacion(contenedorFalso(), {
    a: (_, { estado }) => { estado.sucio = true; estados.push(estado); },
    b: (_, { estado }) => estados.push(estado),
  }, 'a');
  nav.cambiarMedidas(300, 500);
  nav.ir('b');
  assert.deepEqual(estados[1], {});
  const datos = { nivel: 2 };
  nav.ir('b', datos);
  assert.deepEqual(estados[2], { nivel: 2 });
  assert.notEqual(estados[2], datos);
  nav.ir('a');
  assert.deepEqual(estados[3], { sucio: true });
});

test('la limpieza de la pantalla se llama antes de redibujar y al salir', () => {
  const registro = [];
  const nav = crearNavegacion(contenedorFalso(), {
    a: () => { registro.push('dibuja a'); return () => registro.push('limpia a'); },
    b: () => { registro.push('dibuja b'); },
  }, 'a');
  nav.cambiarMedidas(300, 500);
  nav.cambiarMedidas(600, 500);
  nav.ir('b');
  nav.cambiarMedidas(300, 500);
  assert.deepEqual(registro, ['dibuja a', 'limpia a', 'dibuja a', 'limpia a', 'dibuja b', 'dibuja b']);
});

test('los servicios llegan a todas las pantallas junto con el ancho y el estado', () => {
  const servicios = { almacen: {}, perfil: { id: 'principal' } };
  const recibido = [];
  const nav = crearNavegacion(contenedorFalso(), {
    a: (_, args) => recibido.push(args),
    b: (_, args) => recibido.push(args),
  }, 'a', servicios);
  nav.cambiarMedidas(300, 500);
  nav.ir('b');
  assert.equal(recibido.length, 2);
  for (const args of recibido) {
    assert.equal(args.almacen, servicios.almacen);
    assert.equal(args.perfil, servicios.perfil);
    assert.equal(args.ancho, 300);
  }
});

test('VOLVER lleva a donde se vino: nevera, casa (primera vez) o el área Crear', async () => {
  const { destinoAlVolver } = await import('../src/interfaz/volver.js');
  assert.deepEqual(destinoAlVolver('nevera'), ['nevera', {}]);
  assert.deepEqual(destinoAlVolver('primeraVez'), ['casa', {}]);
  assert.deepEqual(destinoAlVolver(undefined), ['area', { area: 'crear' }]);
});
