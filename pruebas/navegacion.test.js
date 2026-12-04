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
  nav.cambiarAncho(400);
  nav.cambiarAncho(800);
  assert.equal(llamadas.length, 2);
  assert.equal(llamadas[1].ancho, 800);
  assert.equal(llamadas[1].estado, llamadas[0].estado);
  assert.deepEqual(llamadas[1].estado.piezas, ['cuadrado']);
  assert.equal(contenedor.vaciados, 2);
});

test('el mismo ancho no redibuja y sin ancho no se dibuja', () => {
  let dibujos = 0;
  const nav = crearNavegacion(contenedorFalso(), { a: () => dibujos++ }, 'a');
  nav.cambiarAncho(0);
  assert.equal(dibujos, 0);
  nav.cambiarAncho(300);
  nav.cambiarAncho(300);
  assert.equal(dibujos, 1);
});

test('al ir a otra pantalla el estado empieza vacío o con los datos pasados', () => {
  const estados = [];
  const nav = crearNavegacion(contenedorFalso(), {
    a: (_, { estado }) => { estado.sucio = true; estados.push(estado); },
    b: (_, { estado }) => estados.push(estado),
  }, 'a');
  nav.cambiarAncho(300);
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
  nav.cambiarAncho(300);
  nav.cambiarAncho(600);
  nav.ir('b');
  nav.cambiarAncho(300);
  assert.deepEqual(registro, ['dibuja a', 'limpia a', 'dibuja a', 'limpia a', 'dibuja b', 'dibuja b']);
});

test('los servicios llegan a todas las pantallas junto con el ancho y el estado', () => {
  const servicios = { almacen: {}, perfil: { id: 'principal' } };
  const recibido = [];
  const nav = crearNavegacion(contenedorFalso(), {
    a: (_, args) => recibido.push(args),
    b: (_, args) => recibido.push(args),
  }, 'a', servicios);
  nav.cambiarAncho(300);
  nav.ir('b');
  assert.equal(recibido.length, 2);
  for (const args of recibido) {
    assert.equal(args.almacen, servicios.almacen);
    assert.equal(args.perfil, servicios.perfil);
    assert.equal(args.ancho, 300);
  }
});
