import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CAJONES, PIEZAS, COLORES, escenaVacia, anadir, pintar, puedePintar, girar, cambiarTam, mover, quitar, capas, dimensiones,
} from '../../../src/juegos/monstruo/logica.js';

const pon = (escena, pieza, color = 'tomate', x = 0.5, y = 0.5) => anadir(escena, { pieza, color, x, y });

test('tres cajones (7 cuerpos, 6 ojos, 7 bocas), con ids distintos y sin la boca en O', () => {
  assert.deepEqual(CAJONES, ['cuerpos', 'ojos', 'bocas']);
  const cuantas = (c) => PIEZAS.filter((p) => p.cajon === c).length;
  assert.deepEqual(CAJONES.map(cuantas), [7, 6, 7]);
  assert.equal(new Set(PIEZAS.map((p) => p.id)).size, PIEZAS.length);
  assert.ok(!PIEZAS.some((p) => p.id === 'boca-o'));
});

test('ojos y bocas solo usan papel y carbón; el único otro color es la lengua, en chicle', () => {
  const colores = (def) => [def.color, ...def.marcas.map((m) => m.color)].filter(Boolean);
  for (const def of PIEZAS.filter((p) => p.cajon !== 'cuerpos')) {
    const permitidos = def.id === 'boca-lengua' ? ['carbon', 'chicle'] : ['papel', 'carbon'];
    for (const c of colores(def)) assert.ok(permitidos.includes(c), `${def.id}: ${c}`);
  }
});

test('un cuerpo guarda su color; ojos y bocas no, porque lo fija la pieza', () => {
  const cuerpo = pon(escenaVacia(), 'cuerpo-circulo', 'hoja');
  assert.deepEqual(cuerpo.escena.piezas[0], { id: 1, pieza: 'cuerpo-circulo', color: 'hoja', giro: 0, tam: 3, x: 0.5, y: 0.5 });
  const ojos = pon(cuerpo.escena, 'ojos-dos', 'hoja');
  assert.ok(!('color' in ojos.escena.piezas[1]));
  assert.equal(ojos.escena.piezas[1].tam, 2);
});

test('pieza o color desconocidos son un error', () => {
  assert.throws(() => pon(escenaVacia(), 'cuerno'), /Pieza/);
  assert.throws(() => pon(escenaVacia(), 'cuerpo-circulo', 'papel'), /Color/);
  assert.equal(pon(escenaVacia(), 'boca-zigzag', 'papel').escena.piezas.length, 1); // en una boca el color no cuenta
});

test('solo se pintan los cuerpos', () => {
  const a = pon(escenaVacia(), 'cuerpo-cuadrado');
  const b = pon(a.escena, 'ojo-ciclope');
  assert.equal(pintar(b.escena, a.id, 'cielo').piezas[0].color, 'cielo');
  assert.equal(pintar(b.escena, b.id, 'cielo'), b.escena);
  assert.equal(pintar(b.escena, 99, 'cielo'), b.escena);
  assert.ok(puedePintar(a.escena.piezas[0]) && !puedePintar(b.escena.piezas[1]));
  assert.throws(() => pintar(b.escena, a.id, 'kraft'), /Color/);
});

test('girar, cambiar el tamaño, mover y quitar funcionan como en la Mesa', () => {
  const { escena, id } = pon(escenaVacia(), 'ojos-tres');
  assert.equal(girar(escena, id).piezas[0].giro, 45);
  assert.equal(cambiarTam(escena, id, 1).piezas[0].tam, 3);
  assert.deepEqual([mover(escena, id, 2, -1).piezas[0].x, mover(escena, id, 2, -1).piezas[0].y], [1, 0]);
  assert.equal(quitar(escena, id).piezas.length, 0);
});

test('el cuerpo queda siempre detrás, aunque se ponga o se mueva después', () => {
  let e = pon(escenaVacia(), 'ojos-dos').escena;
  const cuerpo = pon(e, 'cuerpo-triangulo');
  e = mover(cuerpo.escena, cuerpo.id, 0.4, 0.4); // mover pone la pieza la última
  e = pon(e, 'boca-zigzag').escena;
  assert.deepEqual(capas(e).map((p) => p.pieza), ['cuerpo-triangulo', 'ojos-dos', 'boca-zigzag']);
});

test('una pieza que esta versión no conoce no se dibuja pero se conserva', () => {
  const e = { piezas: [{ id: 1, pieza: 'cuerpo-futuro', color: 'tomate', giro: 0, tam: 4, x: 0.5, y: 0.5 }, ...pon(escenaVacia(), 'boca-zigzag').escena.piezas.map((p) => ({ ...p, id: 2 }))], siguiente: 3 };
  assert.deepEqual(capas(e).map((p) => p.pieza), ['boca-zigzag']);
  assert.equal(e.piezas.length, 2);
});

test('las medidas salen del ancho del tamaño y de la proporción de la pieza', () => {
  assert.deepEqual(dimensiones({ pieza: 'cuerpo-circulo', tam: 4 }), { ancho: 176, alto: 176 });
  assert.deepEqual(dimensiones({ pieza: 'ojos-dos', tam: 2 }), { ancho: 96, alto: 42 });
  assert.ok(COLORES.includes('cobalto'));
});
