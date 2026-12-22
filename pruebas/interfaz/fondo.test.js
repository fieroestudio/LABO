import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GOMA } from '../../src/interfaz/escena.js';
import { fondoHtml } from '../../src/interfaz/fondo.js';
import { PALETA } from '../../src/recortes/recortes.js';

const trazo = (t, color, puntos, grosor = 0.1) => ({ t, color, grosor, puntos });

test('sin fondo no se dibuja nada', () => {
  assert.equal(fondoHtml({ fondo: undefined, ancho: 100, alto: 100 }), '');
  assert.equal(fondoHtml({ fondo: [], ancho: 100, alto: 100 }), '');
});

test('cada trazo de color es un camino con su color, grosor y puntos en px de la hoja', () => {
  const html = fondoHtml({ fondo: [trazo(1, 'tomate', [[0.1, 0.2], [0.5, 0.2]], 0.05)], ancho: 200, alto: 100, x: 10, y: 4 });
  assert.match(html, /left:10px;top:4px;width:200px;height:100px/);
  assert.match(html, new RegExp(`<path d="M20 20L100 20" fill="none" stroke="${PALETA.tomate[0]}" stroke-width="10"`));
  assert.doesNotMatch(html, /mask/);
});

test('un toque suelto es un punto redondo', () => {
  assert.match(fondoHtml({ fondo: [trazo(1, 'hoja', [[0.5, 0.5]])], ancho: 100, alto: 100 }), /<path d="M50 50L50.1 50"/);
});

test('la goma borra lo anterior con una máscara y no lo posterior', () => {
  const fondo = [trazo(3, 'hoja', [[0.1, 0.9], [0.9, 0.9]]), trazo(1, 'tomate', [[0.1, 0.1], [0.9, 0.1]]), trazo(2, GOMA, [[0.5, 0], [0.5, 0.3]])];
  const html = fondoHtml({ fondo, ancho: 100, alto: 100 });
  const mascara = html.match(/<mask id="([^"]+)"/);
  assert.ok(mascara);
  const [antes, despues] = html.split('</mask>');
  assert.match(antes, /stroke="#000"/);
  assert.ok(despues.indexOf(PALETA.tomate[0]) < despues.indexOf('</g>')); // lo rojo, dentro de la máscara
  assert.ok(despues.indexOf(PALETA.hoja[0]) > despues.indexOf('</g>')); // lo verde, pintado después: fuera
  assert.doesNotMatch(html, /papel|FFFBF2/i);
});

test('los ids de máscara no se repiten entre dibujos', () => {
  const fondo = [trazo(1, 'tomate', [[0.1, 0.1], [0.9, 0.1]]), trazo(2, GOMA, [[0.5, 0], [0.5, 0.3]])];
  const id = () => fondoHtml({ fondo, ancho: 100, alto: 100 }).match(/<mask id="([^"]+)"/)[1];
  assert.notEqual(id(), id());
});

test('un trazo dañado se salta en vez de romper el dibujo', () => {
  const fondo = [trazo(1, 'nada', [[0.1, 0.1]]), trazo(2, 'tomate', []), trazo(3, 'hoja', [[0.5, 0.5]])];
  const html = fondoHtml({ fondo, ancho: 100, alto: 100 });
  assert.equal(html.match(/<path/g).length, 1);
  assert.equal(fondoHtml({ fondo: [trazo(1, 'nada', [[0, 0]])], ancho: 100, alto: 100 }), '');
});
