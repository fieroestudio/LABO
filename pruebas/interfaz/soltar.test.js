import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dentroDe, masCercano, crearSoltar } from '../../src/interfaz/soltar.js';
import { QUITADA } from '../../src/interfaz/arrastre.js';

const caja = (left, top, ancho, alto) => ({ getBoundingClientRect: () => ({ left, top, right: left + ancho, bottom: top + alto, width: ancho, height: alto }) });

test('dentroDe acepta el borde y el margen que se le dé', () => {
  const r = caja(100, 100, 50, 50).getBoundingClientRect();
  assert.ok(dentroDe(r, 100, 150));
  assert.ok(!dentroDe(r, 99, 120));
  assert.ok(dentroDe(r, 90, 120, 16));
  assert.ok(!dentroDe(r, 80, 120, 16));
});

test('masCercano elige el hueco de centro más cercano si caen varios y -1 si no cae en ninguno', () => {
  const huecos = [caja(0, 0, 40, 40), caja(48, 0, 40, 40)];
  assert.equal(masCercano(huecos, 20, 20, 0), 0);
  assert.equal(masCercano(huecos, 60, 20, 0), 1);
  assert.equal(masCercano(huecos, 44, 20, 8), 0); // en el margen de los dos, más cerca del primero
  assert.equal(masCercano(huecos, 46, 20, 8), 1);
  assert.equal(masCercano(huecos, 300, 300, 16), -1);
});

test('crearSoltar: colocar es true, quitar es QUITADA (sin clac) y fuera o sin alQuitar es false', () => {
  const escenario = caja(0, 0, 100, 100);
  const inferior = { children: [caja(0, 120, 100, 40)] };
  const soltar = crearSoltar(escenario, inferior);
  const pos = (x, y) => ({ x, y, centroX: x, centroY: y });
  let colocada = null;
  let quitada = false;
  const completo = soltar({ alColocar: (a, b) => { colocada = [a, b]; }, alQuitar: () => { quitada = true; } });
  assert.equal(completo(pos(50, 25)), true);
  assert.deepEqual(colocada, [0.5, 0.25]);
  assert.equal(completo(pos(50, 140)), QUITADA);
  assert.ok(quitada);
  assert.equal(completo(pos(300, 300)), false);
  assert.equal(soltar({ alColocar() {} })(pos(50, 140)), false); // de la bandeja: abajo vuelve
});
