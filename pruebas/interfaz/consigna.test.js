import { test } from 'node:test';
import assert from 'node:assert/strict';
import { medidaCartel } from '../../src/interfaz/consigna.js';
import { consignaDe as brocha } from '../../src/juegos/brocha/logica.js';
import { CONSIGNA as collar } from '../../src/juegos/collar/logica.js';
import { CONSIGNA as eco } from '../../src/juegos/eco-ritmos/logica.js';
import { CONSIGNA as mesa } from '../../src/juegos/mesa/logica.js';
import { CONSIGNA as monstruo } from '../../src/juegos/monstruo/logica.js';
import { consigna as robot } from '../../src/juegos/robot/logica.js';
import { CONSIGNA as taller, CONSIGNA_COMPLETA as completa } from '../../src/juegos/taller-palabras/logica.js';

// A 320 px la consigna (20 px, peso 800) cabe en dos líneas de unas 22 letras: pasar de ~32 la desbordaría.
test('todas las consignas están en mayúsculas y caben en dos líneas', () => {
  const todas = [eco, collar, mesa, monstruo, taller, completa, robot(1), robot(2), brocha({ juego: 'monstruo' }), brocha(undefined)];
  for (const texto of todas) {
    assert.equal(texto, texto.toUpperCase());
    assert.ok(texto.length <= 32, `${texto} es demasiado larga`);
  }
});

test('medidaCartel baja a la retícula de 8 y deja igual lo que ya cabe en ella', () => {
  assert.deepEqual(medidaCartel(250.4, 48), { ancho: 248, alto: 48 });
  assert.deepEqual(medidaCartel(304, 80.2), { ancho: 304, alto: 80 });
});
