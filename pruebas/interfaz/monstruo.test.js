import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PIEZAS, fichaPieza, silueta } from '../../src/interfaz/monstruo.js';

const aqui = (ruta) => fileURLToPath(new URL(ruta, import.meta.url));

test('cada pieza se dibuja en cualquier giro y tamaño, y el cuerpo en cualquier color', () => {
  for (const { id } of PIEZAS) {
    for (const [lado, giro] of [[48, 0], [96, 45], [176, 270]]) {
      const svg = fichaPieza({ pieza: id, lado, giro, color: 'cielo' });
      assert.match(svg, /^<svg /);
      assert.ok(!svg.includes('NaN'), `${id} ${lado} ${giro}`);
    }
  }
});

test('ojos y bocas llevan su propio color: el elegido no cambia el dibujo', () => {
  for (const id of ['ojos-dos', 'boca-zigzag']) {
    assert.equal(fichaPieza({ pieza: id, lado: 96, color: 'tomate' }), fichaPieza({ pieza: id, lado: 96, color: 'hoja' }));
  }
  assert.notEqual(fichaPieza({ pieza: 'cuerpo-circulo', lado: 96, color: 'tomate' }), fichaPieza({ pieza: 'cuerpo-circulo', lado: 96, color: 'hoja' }));
});

test('la silueta es el hueco con el contorno discontinuo', () => {
  assert.match(silueta(200), /stroke-dasharray/);
});

// Foto fija: protege los monstruos ya guardados. Si cambia, se ha tocado el dibujo de una pieza:
// si es a propósito, regenera con `ACTUALIZAR_REFERENCIAS=1 npm test` y sube VERSION del generador.
// Las piezas nuevas se añaden a PIEZAS y generan su referencia solas; las que ya existen no deben cambiar.
for (const { id } of PIEZAS) {
  test(`foto fija: ${id}`, () => {
    const ruta = aqui(`./referencias/monstruo-${id}.svg`);
    const actual = `${fichaPieza({ pieza: id, lado: 96, giro: 45, color: 'tomate' })}\n`;
    if (process.env.ACTUALIZAR_REFERENCIAS || !existsSync(ruta)) writeFileSync(ruta, actual);
    assert.equal(actual, readFileSync(ruta, 'utf8'), `${id} ha cambiado`);
  });
}
