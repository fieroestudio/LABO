import { test } from 'node:test';
import assert from 'node:assert/strict';
import { icono, insignia, NOMBRES_ICONOS, anchoIcono, MANO } from '../../src/interfaz/iconos.js';
import { PALETA, cut, ficha } from '../../src/recortes/recortes.js';

// Puntos [x, y] de todas las piezas de un icono, ya movidos a su sitio (translate + trazado).
function puntos(svg) {
  return [...svg.matchAll(/translate\(([-\d.]+) ([-\d.]+)\)" d="([^"]+)"/g)].flatMap(([, dx, dy, d]) => {
    const n = d.match(/-?\d+(\.\d+)?/g).map(Number);
    return Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i] + Number(dx), n[2 * i + 1] + Number(dy)]);
  });
}

test('todos los iconos se pintan dentro de su caja', () => {
  for (const nombre of NOMBRES_ICONOS) {
    const p = puntos(icono(nombre, { color: 'carbon'}));
    assert.ok(p.length > 3, nombre);
    assert.ok(Math.min(...p.map((q) => q[0])) > -2 && Math.max(...p.map((q) => q[0])) < anchoIcono(nombre) + 2, `${nombre}: ancho`);
    assert.ok(Math.min(...p.map((q) => q[1])) > -2 && Math.max(...p.map((q) => q[1])) < 66, `${nombre}: alto`);
  }
});

test('los huecos toman el color de la cara de la ficha, también hundida', () => {
  assert.ok(icono('casa', { color: 'carbon' }).includes('style="fill:var(--cara)"'));
  const caraDe = (estado) => ficha({ recorte: cut('cuadrado', 96, 64, { id: 'p' }), color: 'calendula', estado, pegatinas: icono('casa', { color: 'carbon' }) }).match(/--cara:(#\w+)/)[1];
  assert.equal(caraDe('reposo'), PALETA.calendula[0]);
  assert.notEqual(caraDe('inactiva'), PALETA.calendula[0]);
  assert.ok(insignia('casa', 'carbon', 40).includes(`--cara:${PALETA.papel[0]}`));
});

test('volver es exactamente el recorte de siguiente dado la vuelta', () => {
  const pts = (nombre) => puntos(icono(nombre, { color: 'carbon' }));
  const fmt = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
  assert.deepEqual(pts('volver').map(([x, y]) => fmt(x, y)).sort(), pts('siguiente').map(([x, y]) => fmt(64 - x, y)).sort());
});

test('Letras mide 132 de ancho y sus A y B son el trazado del logotipo, sin tijera', () => {
  assert.equal(anchoIcono('letras'), 132);
  assert.equal(icono('letras', { color: 'carbon' }), icono('letras', { color: 'carbon' }));
  const trazados = [...icono('letras', { color: 'carbon' }).matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(trazados.length, 3);
  assert.ok(trazados[0].split('L').length > 20); // curvas aplanadas, no 6 puntos
});

test('la mano tiene su punta en lo más alto de la silueta', () => {
  const ys = MANO.forma.contornos[0].map((p) => p[1]);
  assert.equal(MANO.punta.y, Math.min(...ys));
  assert.ok(MANO.punta.x > 10 && MANO.punta.x < 54);
});

test('un icono desconocido falla', () => {
  assert.throws(() => icono('no-existe', { color: 'carbon' }), /desconocido/);
});

test('subir el volumen: el altavoz es del color pedido y la flecha siempre hoja', () => {
  const svg = icono('subirVolumen', { color: 'carbon' });
  assert.equal([...svg.matchAll(/fill="(#\w+)"/g)].filter((m) => m[1] === PALETA.hoja[0]).length, 1);
  assert.ok(svg.includes(PALETA.carbon[0]));
  assert.ok(!icono('subirVolumen', { color: 'papel' }).includes(PALETA.carbon[0]));
});
