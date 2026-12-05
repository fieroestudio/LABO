import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONSIGNA as eco } from '../../src/juegos/eco-ritmos/logica.js';
import { CONSIGNA as mesa } from '../../src/juegos/mesa/logica.js';
import { CONSIGNA as monstruo } from '../../src/juegos/monstruo/logica.js';
import { consigna as robot } from '../../src/juegos/robot/logica.js';
import { CONSIGNA as taller, CONSIGNA_COMPLETA as completa } from '../../src/juegos/taller-palabras/logica.js';

// A 320 px la consigna (20 px, peso 800) cabe en dos líneas de unas 22 letras: pasar de ~32 la desbordaría.
test('todas las consignas están en mayúsculas y caben en dos líneas', () => {
  const todas = [eco, mesa, monstruo, taller, completa, robot(1), robot(2)];
  for (const texto of todas) {
    assert.equal(texto, texto.toUpperCase());
    assert.ok(texto.length <= 32, `${texto} es demasiado larga`);
  }
});
