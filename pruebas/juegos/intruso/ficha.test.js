import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cifrasMarcadas, fichaDibujo, fichaIntruso, medidasParejas, medidasRejilla } from '../../../src/juegos/intruso/ficha.js';

test('rejilla en vertical: 3 columnas y fichas de 72 como mínimo a 320 × 568, con 6 u 8 fichas', () => {
  // El sitio que queda a 320 × 568 entre la consigna y el hueco (medido en el navegador): 286 × 276.
  for (const n of [6, 8]) {
    const m = medidasRejilla({ ancho: 286, alto: 276, n, apaisado: false });
    assert.equal(m.columnas, 3);
    assert.ok(m.ancho >= 72 && m.alto >= 72, `${n}: ${m.ancho} × ${m.alto}`);
    assert.ok(m.anchoTotal <= 286);
  }
});

test('rejilla girada: 8 fichas en 2 × 4 de al menos 72 en un móvil de 568 × 320 (con 9 no cabrían)', () => {
  const sitio = { ancho: 344, alto: 168, apaisado: true };
  const m = medidasRejilla({ ...sitio, n: 8 });
  assert.equal(m.columnas, 4);
  assert.ok(m.ancho >= 72 && m.alto >= 72);
  const nueve = medidasRejilla({ ...sitio, n: 9 });
  assert.ok(nueve.ancho < 72 || nueve.alto < 72);
});

test('una ficha no crece más de 112 aunque sobre sitio', () => {
  const m = medidasRejilla({ ancho: 800, alto: 800, n: 6, apaisado: false });
  assert.ok(m.ancho <= 112 && m.alto <= 112);
});

test('pasajeros de PAREJAS: del mismo tamaño en todas las fichas del reto, dentro de la ficha y sin salirse por abajo', () => {
  const [ancho, alto] = [90, 100];
  const lado = medidasParejas(10, ancho, alto, 10).lado;
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
    const m = medidasParejas(n, ancho, alto, 10);
    assert.equal(m.lado, lado);
    assert.ok(m.x0 >= 0 && m.x0 + m.columnas * (m.lado + 6) - 6 <= ancho);
    assert.ok(m.arriba + 2 * m.lado + 3 <= alto);
  }
});

test('qué cifras se marcan: la última, la primera, las dos primeras pasado 100; en PAREJAS ninguna', () => {
  assert.deepEqual(cifrasMarcadas(34, 'ultima'), [1]);
  assert.deepEqual(cifrasMarcadas(34, 'decena'), [0]);
  assert.deepEqual(cifrasMarcadas(99, 'decena'), [0]);
  assert.deepEqual(cifrasMarcadas(105, 'decena'), [0, 1]);
  assert.deepEqual(cifrasMarcadas(105, 'ultima'), [2]);
  assert.equal(cifrasMarcadas(6, 'parejas'), null);
});

test('el dibujo: PAREJAS lleva un pasajero por unidad y una pegatina caléndula por pareja solo si se marca', () => {
  const caléndula = '#F5B82E';
  const base = { valor: 7, ancho: 90, alto: 100, cuenta: 7 };
  const sin = fichaIntruso(base);
  const con = fichaIntruso({ ...base, marca: 'parejas' });
  assert.equal(sin.match(/<circle/g).length, 7);
  assert.ok(!sin.includes(caléndula));
  assert.equal(con.split(caléndula).length - 1, 3, 'tres parejas completas; el séptimo se queda solo');
  assert.ok(!fichaIntruso({ ...base, cuenta: null }).includes('<circle'));
  // La pista de PARES: los pasajeros de la última cifra (34 → 4, en 2 parejas marcadas; 30 → ninguno).
  const par = fichaIntruso({ valor: 34, ancho: 90, alto: 100, cuenta: 4, maximo: 9, marca: 'ultima' });
  assert.equal(par.match(/<circle/g).length, 4);
  assert.equal(par.split(caléndula).length - 1, 2);
  assert.ok(!fichaIntruso({ valor: 30, ancho: 90, alto: 100, cuenta: 0, maximo: 9, marca: 'ultima' }).includes('<circle'));
});

test('rejilla de 5 dibujos: 3 + 2 en vertical y fichas de 72 como mínimo a 320 × 568; girado, de 72 si caben', () => {
  const v = medidasRejilla({ ancho: 286, alto: 276, n: 5, apaisado: false });
  assert.equal(v.columnas, 3);
  assert.ok(v.ancho >= 72 && v.alto >= 72 && v.anchoTotal <= 286);
  const g = medidasRejilla({ ancho: 344, alto: 168, n: 5, apaisado: true });
  assert.ok(g.ancho >= 72 && g.alto >= 72 && g.anchoTotal <= 344, `${g.columnas}: ${g.ancho} × ${g.alto}`);
});

test('ficha de dibujo: el dibujo cabe dentro de la tarjeta, con la marca detrás y los id aislados por origen', () => {
  const sin = fichaDibujo({ palabra: 'VACA', ancho: 88, alto: 72 });
  const con = fichaDibujo({ palabra: 'VACA', ancho: 88, alto: 72, marca: true });
  assert.ok(con.length > sin.length && con.indexOf('F5B82E') < con.lastIndexOf('<svg'), 'la marca caléndula va detrás del dibujo');
  assert.doesNotMatch(sin, /width="100%"/);
  const ids = (svg) => [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  const [rejilla, hueco] = ['rejilla', 'hueco'].map((origen) => ids(fichaDibujo({ palabra: 'VACA', ancho: 88, alto: 72, origen })));
  assert.ok(rejilla.length > 0 && rejilla.every((id) => !hueco.includes(id)));
});
