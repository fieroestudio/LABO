import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PALETA } from '../../../src/recortes/recortes.js';
import {
  FORMAS, COLORES, LADOS, GIRO_PASO, TAM_INICIAL,
  escenaVacia, anadir, mover, alFrente, alFondo, puedeIrAlFondo, girar, cambiarTam, puedeCambiarTam, pintar, quitar, dimensiones,
} from '../../../src/juegos/mesa/logica.js';

const con = (forma = 'cuadrado', x = 0.5, y = 0.5) => anadir(escenaVacia(), { forma, color: 'tomate', x, y });

test('los 9 colores existen en la paleta y no incluyen papel ni kraft', () => {
  assert.equal(COLORES.length, 9);
  for (const c of COLORES) assert.ok(Object.hasOwn(PALETA, c), c);
  assert.ok(!COLORES.includes('papel') && !COLORES.includes('kraft'));
  assert.deepEqual(FORMAS, ['cuadrado', 'circulo', 'triangulo', 'semicirculo']);
});

test('añadir crea la pieza con sus parámetros, encima de las demás', () => {
  const a = con('circulo', 0.2, 0.3);
  const b = anadir(a.escena, { forma: 'triangulo', color: 'hoja', x: 0.7, y: 0.6 });
  assert.equal(a.id, 1);
  assert.equal(b.id, 2);
  assert.deepEqual(b.escena.piezas.map((p) => p.id), [1, 2]);
  assert.deepEqual(a.escena.piezas[0], { id: 1, forma: 'circulo', color: 'tomate', giro: 0, tam: TAM_INICIAL, x: 0.2, y: 0.3 });
});

test('las operaciones no modifican la escena que reciben', () => {
  const { escena, id } = con();
  const antes = JSON.stringify(escena);
  mover(escena, id, 0.1, 0.1); girar(escena, id); cambiarTam(escena, id, 1); pintar(escena, id, 'hoja'); quitar(escena, id);
  assert.equal(JSON.stringify(escena), antes);
});

test('los identificadores no se reutilizan al quitar', () => {
  const a = con();
  const sin = quitar(a.escena, a.id);
  const b = anadir(sin, { forma: 'cuadrado', color: 'hoja', x: 0.5, y: 0.5 });
  assert.equal(b.id, 2);
});

test('forma o color desconocidos son un error', () => {
  assert.throws(() => anadir(escenaVacia(), { forma: 'estrella', color: 'tomate', x: 0, y: 0 }), /Forma/);
  assert.throws(() => anadir(escenaVacia(), { forma: 'cuadrado', color: 'papel', x: 0, y: 0 }), /Color/);
  const { escena, id } = con();
  assert.throws(() => pintar(escena, id, 'kraft'), /Color/);
});

test('la posición se mantiene dentro del escenario', () => {
  const a = con('cuadrado', -2, 5);
  assert.deepEqual([a.escena.piezas[0].x, a.escena.piezas[0].y], [0, 1]);
  const m = mover(a.escena, a.id, 3, -1);
  assert.deepEqual([m.piezas[0].x, m.piezas[0].y], [1, 0]);
});

test('mover cambia la posición y pone la pieza encima', () => {
  const a = con();
  const b = anadir(a.escena, { forma: 'circulo', color: 'hoja', x: 0.1, y: 0.1 });
  const m = mover(b.escena, a.id, 0.9, 0.8);
  assert.deepEqual(m.piezas.map((p) => p.id), [2, 1]);
  assert.deepEqual([m.piezas[1].x, m.piezas[1].y], [0.9, 0.8]);
});

const tres = () => {
  let escena = escenaVacia();
  for (const forma of ['cuadrado', 'circulo', 'triangulo']) escena = anadir(escena, { forma, color: 'tomate', x: 0.5, y: 0.5 }).escena;
  return escena;
};
const orden = (escena) => escena.piezas.map((p) => p.id);

test('alFondo manda la pieza detrás de todas y alFrente, delante', () => {
  assert.deepEqual(orden(alFondo(tres(), 3)), [3, 1, 2]);
  assert.deepEqual(orden(alFondo(tres(), 2)), [2, 1, 3]);
  assert.deepEqual(orden(alFrente(tres(), 1)), [2, 3, 1]);
  assert.deepEqual(orden(alFrente(alFondo(tres(), 3), 3)), [1, 2, 3]);
});

test('alFondo y alFrente no cambian nada si ya está ahí o no existe', () => {
  const e = tres();
  assert.equal(alFondo(e, 1), e);
  assert.equal(alFrente(e, 3), e);
  assert.equal(alFondo(e, 99), e);
  assert.equal(alFrente(e, 99), e);
});

test('puedeIrAlFondo: solo si hay algo detrás', () => {
  const e = tres();
  assert.equal(puedeIrAlFondo(e, 1), false);
  assert.equal(puedeIrAlFondo(e, 3), true);
  assert.equal(puedeIrAlFondo(e, 99), false);
});

test('girar avanza en pasos fijos y da la vuelta completa', () => {
  let { escena, id } = con();
  const giros = [];
  for (let i = 0; i < 360 / GIRO_PASO; i++) {
    escena = girar(escena, id);
    giros.push(escena.piezas[0].giro);
  }
  assert.equal(giros[0], GIRO_PASO);
  assert.equal(giros.at(-1), 0);
  assert.ok(giros.every((g) => g >= 0 && g < 360));
});

test('el tamaño se detiene en los extremos', () => {
  let { escena, id } = con();
  for (let i = 0; i < LADOS.length + 3; i++) escena = cambiarTam(escena, id, 1);
  assert.equal(escena.piezas[0].tam, LADOS.length - 1);
  for (let i = 0; i < LADOS.length + 3; i++) escena = cambiarTam(escena, id, -1);
  assert.equal(escena.piezas[0].tam, 0);
});

test('puedeCambiarTam avisa de los extremos', () => {
  assert.equal(puedeCambiarTam({ tam: 0 }, -1), false);
  assert.equal(puedeCambiarTam({ tam: 0 }, 1), true);
  assert.equal(puedeCambiarTam({ tam: LADOS.length - 1 }, 1), false);
  assert.equal(puedeCambiarTam({ tam: LADOS.length - 1 }, -1), true);
});

test('pintar cambia solo el color de esa pieza', () => {
  const a = con();
  const b = anadir(a.escena, { forma: 'circulo', color: 'hoja', x: 0.1, y: 0.1 });
  const p = pintar(b.escena, a.id, 'cielo');
  assert.deepEqual(p.piezas.map((x) => x.color), ['cielo', 'hoja']);
});

test('quitar elimina la pieza; un id que no existe no cambia nada', () => {
  const a = con();
  assert.equal(quitar(a.escena, a.id).piezas.length, 0);
  assert.equal(quitar(a.escena, 99), a.escena);
  assert.equal(girar(a.escena, 99), a.escena);
  assert.equal(mover(a.escena, 99, 0, 0), a.escena);
  assert.equal(cambiarTam(a.escena, 99, 1), a.escena);
  assert.equal(pintar(a.escena, 99, 'hoja'), a.escena);
});

test('dimensiones: el semicírculo es el doble de ancho que de alto', () => {
  assert.deepEqual(dimensiones({ forma: 'cuadrado', tam: 2 }), { ancho: LADOS[2], alto: LADOS[2] });
  assert.deepEqual(dimensiones({ forma: 'semicirculo', tam: 2 }), { ancho: LADOS[2], alto: LADOS[2] / 2 });
});
