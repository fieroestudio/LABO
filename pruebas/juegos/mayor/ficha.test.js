import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fichaSigno, pegatinaSigno } from '../../../src/juegos/mayor/ficha.js';
import { PALETA } from '../../../src/recortes/recortes.js';

const COBALTO = PALETA.cobalto[0];

test('el < es exactamente el > dado la vuelta', () => {
  const trazo = (signo) => pegatinaSigno(signo, 0, 0, 1).match(/ d="([^"]+)"/)[1];
  const puntos = (d) => d.match(/-?\d+(\.\d+)?/g).map(Number);
  const [mayor, menor] = [puntos(trazo('>')), puntos(trazo('<'))];
  assert.equal(mayor.length, menor.length);
  const fmt = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
  const aParejas = (n, espejo) => Array.from({ length: n.length / 2 }, (_, i) => fmt(espejo ? 64 - n[2 * i] : n[2 * i], n[2 * i + 1])).sort();
  assert.deepEqual(aParejas(mayor, true), aParejas(menor, false));
});

test('el = son dos tiras y el > una sola pieza', () => {
  assert.equal(pegatinaSigno('=', 0, 0, 1).match(/<path/g).length, 2);
  assert.equal(pegatinaSigno('>', 0, 0, 1).match(/<path/g).length, 1);
});

test('los puntos de ayuda solo salen si se piden: dos por signo, y la ficha es la misma sin ellos', () => {
  for (const signo of ['>', '<', '=']) {
    const sin = fichaSigno({ signo, ancho: 88 });
    const con = fichaSigno({ signo, ancho: 88, puntos: true });
    assert.ok(!sin.includes(COBALTO));
    assert.equal(con.split(COBALTO).length - 1, 2, signo);
    assert.equal(sin, fichaSigno({ signo, ancho: 88, puntos: false }));
  }
});

test('el signo cabe en la ficha a 72 de ancho, con y sin puntos (la casilla más estrecha a 320)', () => {
  for (const puntos of [false, true]) {
    for (const signo of ['>', '<', '=']) {
      const svg = fichaSigno({ signo, ancho: 72, puntos });
      const [, ancho, alto] = svg.match(/viewBox="[-\d.]+ [-\d.]+ ([\d.]+) ([\d.]+)"/) ?? [];
      assert.ok(Number(ancho) >= 72 && Number(alto) >= 72, `${signo} ${puntos}`);
    }
  }
});
