import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dentroDe, masCercano, crearSoltar, destinoSoltar, rectQuitar } from '../../src/interfaz/soltar.js';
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

test('destinoSoltar: el centro en el escenario manda aunque el dedo esté abajo; abajo se quita; el resto vuelve', () => {
  const escenario = caja(0, 0, 100, 100).getBoundingClientRect();
  const zona = caja(0, 120, 100, 40).getBoundingClientRect();
  const destino = (x, y, centroX, centroY) => destinoSoltar({ x, y, centroX, centroY }, escenario, zona);
  assert.equal(destino(50, 130, 50, 90), 'colocar'); // dedo ya abajo, pero el fantasma (40 px más arriba) cae en el papel
  assert.equal(destino(50, 130, 50, 100), 'colocar'); // borde exacto del escenario
  assert.equal(destino(50, 140, 50, 101), 'quitar');
  assert.equal(destino(50, 120, 50, 80 + 41), 'quitar'); // borde exacto de la zona
  assert.equal(destino(50, 110, 50, 70 + 41), 'volver'); // entre el papel y la zona
  assert.equal(destino(300, 300, 300, 260), 'volver');
  assert.equal(destinoSoltar({ x: 50, y: 140, centroX: 50, centroY: 101 }, escenario, null), 'volver'); // sin zona
});

test('rectQuitar envuelve a todos los hijos de la zona de abajo y es null si no hay', () => {
  const inferior = { children: [caja(0, 120, 152, 300), caja(160, 120, 168, 300)] };
  assert.deepEqual(rectQuitar(inferior), { left: 0, top: 120, right: 328, bottom: 420, width: 328, height: 300 });
  assert.equal(rectQuitar({ children: [] }), null);
});

test('lo que no se recoloca (Robot, Tren, Sube y baja) se quita según el puntero, aunque el fantasma, 40 px más arriba, caiga en el escenario', () => {
  const escenario = caja(0, 0, 100, 100);
  const zona = { children: [caja(0, 120, 100, 96)] };
  const pos = { x: 50, y: 140, centroX: 50, centroY: 100 }; // el dedo en lo alto del panel; su fantasma, en el borde del escenario
  assert.equal(destinoSoltar(pos, escenario.getBoundingClientRect(), rectQuitar(zona), false), 'quitar');
  assert.equal(crearSoltar(escenario, zona)({ alQuitar() {} })(pos), QUITADA);
  assert.equal(crearSoltar(escenario, zona)({ alQuitar() {} })({ x: 50, y: 60, centroX: 50, centroY: 20 }), false, 'soltar en el escenario lo devuelve');
});
