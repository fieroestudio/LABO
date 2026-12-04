import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contornoDe, contornosDeSvg, curvaDe, girado, poligonoDe, sectorDe } from '../../src/recortes/trazos.js';
import { cut } from '../../src/recortes/recortes.js';

test('un polígono marca todas sus esquinas; un arco largo, solo sus extremos', () => {
  const cuadrado = contornoDe(poligonoDe([[0, 0], [10, 0], [10, 10], [0, 10]]));
  assert.equal(cuadrado.length, 4);
  assert.ok(cuadrado.every((p) => p[2]));
  const media = contornoDe([['A', 20, 20, 10, 180, 360], ['L', 30, 20]]);
  assert.ok(media.length > 6);
  assert.equal(media.filter((p) => p[2]).length, 2); // los dos extremos del arco con la recta
});

test('los arcos pequeños (radio 5 a 7) tienen esquina en sus extremos', () => {
  const c = contornoDe([['A', 20, 20, 6, 180, 360], ['L', 26, 40], ['L', 14, 40]]);
  assert.ok(c[0][2] && c.find((p) => Math.abs(p[0] - 26) < 0.01 && Math.abs(p[1] - 20) < 0.01)[2]);
});

test('un sector de anillo cierra y el contorno no repite el primer punto', () => {
  const c = contornoDe(sectorDe(0, 0, 10, 17, -50, 50));
  assert.notDeepEqual(c[0].slice(0, 2), c.at(-1).slice(0, 2));
});

test('girado centra el contorno en la caja', () => {
  const g = girado(contornoDe(poligonoDe([[0, 0], [10, 0], [10, 4], [0, 4]])), 30, 64);
  const xs = g.map((p) => p[0]);
  const ys = g.map((p) => p[1]);
  assert.ok(Math.abs((Math.min(...xs) + Math.max(...xs)) / 2 - 32) < 1e-9);
  assert.ok(Math.abs((Math.min(...ys) + Math.max(...ys)) / 2 - 32) < 1e-9);
});

test('contornosDeSvg aplana M, L, C y Z, y escala y mueve', () => {
  const [c] = contornosDeSvg('M0 0L10 0C10 5 5 10 0 10Z', { escala: 2, dx: 1, dy: 1 });
  assert.deepEqual(c[0], { x: 1, y: 1 });
  assert.deepEqual(c[1], { x: 21, y: 1 });
  assert.equal(c.length, 2 + 8);
  assert.deepEqual(c.at(-1), { x: 1, y: 21 });
});

test('cut acepta contornos con curvas y detalle: determinista y dentro de su caja', () => {
  const forma = { contornos: [contornoDe([['A', 32, 32, 28, 0, 360]])] };
  const a = cut(forma, 64, 64, { id: 'prueba', detalle: 2 });
  assert.deepEqual(a.contornos, cut(forma, 64, 64, { id: 'prueba', detalle: 2 }).contornos);
  assert.notDeepEqual(a.contornos, cut(forma, 64, 64, { id: 'prueba' }).contornos);
  for (const { x, y } of a.contornos.flat()) assert.ok(x > -1 && x < 65 && y > -1 && y < 65);
});

test('a más detalle, menos mordida: la tijera se mete menos', () => {
  const hondo = (detalle) => {
    const { contornos } = cut('cuadrado', 64, 64, { id: 'mordida', detalle });
    return Math.max(...contornos.flat().map((p) => Math.min(p.x, p.y, 64 - p.x, 64 - p.y)));
  };
  assert.ok(hondo(4) < hondo(1));
});

test('una forma con contornos de menos de 3 puntos falla', () => {
  assert.throws(() => cut({ contornos: [[[0, 0, true], [1, 1, true]]] }, 10, 10), /forma/);
});

test('una curva libre pasa por sus puntos, se cierra y solo marca como esquina los vivos', () => {
  const puntos = [[0, 0], [40, 0], [40, 30], [0, 30]];
  const c = curvaDe(puntos, [0, 2]);
  assert.equal(c.length, puntos.length * 8);
  puntos.forEach(([x, y], i) => assert.deepEqual(c[i * 8].slice(0, 2), [x, y]));
  assert.deepEqual(c.flatMap((p, i) => (p[2] ? [i] : [])), [0, 16]);
});
