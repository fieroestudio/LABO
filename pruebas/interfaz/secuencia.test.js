import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nuevaSecuencia, NUM_PADS, siguienteNota } from '../../src/interfaz/secuencia.js';

function azarCon(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sinTresSeguidos = (s) => s.every((p, i) => i < 2 || !(p === s[i - 1] && p === s[i - 2]));

test('ninguna secuencia repite un pad tres veces seguidas ni es igual a la anterior', () => {
  for (let semilla = 0; semilla < 300; semilla++) {
    const azar = azarCon(semilla);
    let anterior = [];
    for (const largo of [2, 3, 3, 4, 4, 6, 8]) {
      const s = nuevaSecuencia(largo, anterior, azar);
      assert.equal(s.length, largo);
      assert.ok(s.every((p) => Number.isInteger(p) && p >= 0 && p < NUM_PADS));
      assert.ok(sinTresSeguidos(s), s.join());
      assert.notEqual(s.join(), anterior.join());
      anterior = s;
    }
  }
});

test('con azar extremo tampoco se queda colgado ni repite tres', () => {
  for (const valor of [0, 0.999999]) {
    const s = nuevaSecuencia(5, [], () => valor);
    assert.ok(sinTresSeguidos(s), s.join());
  }
});

test('siguienteNota: nunca el pad que haría tres seguidos y siempre dentro de los 4', () => {
  for (const valor of [0, 0.3, 0.6, 0.999999]) {
    for (let pad = 0; pad < NUM_PADS; pad++) {
      const nota = siguienteNota([pad, pad], () => valor);
      assert.notEqual(nota, pad);
      assert.ok(Number.isInteger(nota) && nota >= 0 && nota < NUM_PADS);
    }
    assert.ok(siguienteNota([], () => valor) < NUM_PADS);
    assert.ok(siguienteNota([1, 2], () => valor) < NUM_PADS);
  }
});
