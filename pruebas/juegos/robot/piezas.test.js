import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bloque, contornoBloque, contornoGalleta, galleta, obstaculo } from '../../../src/juegos/robot/piezas.js';
import { flecha } from '../../../src/interfaz/iconos.js';
import { ORDEN } from '../../../src/juegos/robot/logica.js';

// El menor ángulo de un contorno de puntos [x, y], en grados.
function anguloMinimo(contorno) {
  const n = contorno.length;
  let minimo = 180;
  for (let i = 0; i < n; i++) {
    const a = contorno[(i + n - 1) % n];
    const p = contorno[i];
    const b = contorno[(i + 1) % n];
    const [u, v] = [[a[0] - p[0], a[1] - p[1]], [b[0] - p[0], b[1] - p[1]]];
    minimo = Math.min(minimo, (Math.acos((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))) * 180) / Math.PI);
  }
  return minimo;
}

test('el bloque y la galleta no tienen ningún ángulo de menos de 35°', () => {
  for (const lado of [30, 40, 49, 64]) {
    assert.ok(anguloMinimo(contornoBloque(lado)) >= 35, `bloque ${lado}`);
    assert.ok(anguloMinimo(contornoGalleta(lado)) >= 35, `galleta ${lado}`);
  }
});

test('el bloque cabe en su caja y la galleta es un círculo con un mordisco', () => {
  const [xs, ys] = [0, 1].map((k) => contornoBloque(64).map((p) => p[k]));
  assert.ok(Math.min(...xs) >= 0 && Math.max(...xs) <= 64 + 0.01 && Math.min(...ys) >= 0 && Math.max(...ys) <= 64 + 0.01);
  const radios = contornoGalleta(64).map(([x, y]) => Math.hypot(x - 32, y - 32));
  assert.ok(Math.max(...radios) <= 32.01);
  assert.ok(Math.min(...radios) < 20, 'el mordisco entra hacia el centro');
});

test('el contorno de la galleta es continuo: el mordisco une sus dos cuernos sin saltos', () => {
  const c = contornoGalleta(64);
  const saltos = c.map((p, i) => Math.hypot(p[0] - c[(i + 1) % c.length][0], p[1] - c[(i + 1) % c.length][1]));
  assert.ok(Math.max(...saltos) < 8, `salto de ${Math.max(...saltos)}`);
});

test('los bloques y la galleta se generan sin fallar, en todos sus estados y direcciones', () => {
  for (const direccion of ORDEN) {
    for (const estado of ['reposo', 'arrastrada', 'encajada', 'hueco', 'inactiva']) {
      assert.match(bloque({ direccion, estado }), /^<svg/);
    }
    assert.match(bloque({ direccion, lado: 49, ayuda: true, tactil: true }), /^<svg/);
  }
  assert.match(galleta(48), /^<svg/);
  assert.equal(bloque({ direccion: 'arriba' }), bloque({ direccion: 'arriba' })); // determinista
});

test('la flecha gira a las cuatro direcciones y no admite otra', () => {
  const dibujos = new Set(['derecha', 'abajo', 'izquierda', 'arriba'].map((d) => flecha(d, { color: 'papel' })));
  assert.equal(dibujos.size, 4);
  assert.throws(() => flecha('diagonal', { color: 'papel' }), /desconocida/);
});

test('la roca y la valla se dibujan, distintas entre sí', () => {
  for (const tipo of ['roca', 'valla']) {
    for (const lado of [40, 56, 64]) {
      const svg = obstaculo(tipo, lado);
      assert.ok(svg.startsWith('<svg'), `${tipo} ${lado}`);
    }
  }
  assert.notEqual(obstaculo('roca', 56), obstaculo('valla', 56));
});
