import { test } from 'node:test';
import assert from 'node:assert/strict';
import { configuraciones, JUEGOS, NIVELES } from '../../src/datos/progreso.js';
import { JUEGO, lineaModo, NIVEL, NOMBRE, parrafosJuego, TITULO } from '../../src/pantallas/rincon-explicaciones.js';

test('cada juego y cada nivel tiene su etiqueta, su título y su texto; no sobra ninguno', () => {
  assert.deepEqual(Object.keys(JUEGO).sort(), [...JUEGOS].sort());
  assert.deepEqual(Object.keys(NOMBRE).sort(), [...JUEGOS].sort());
  assert.deepEqual(Object.keys(TITULO).sort(), ['retos', ...JUEGOS].sort());
  for (const juego of JUEGOS) {
    const lista = NIVELES[juego].lista.map(String).sort();
    assert.deepEqual(Object.keys(JUEGO[juego].niveles).sort(), lista, `textos de ${juego}`);
    assert.deepEqual(Object.keys(NIVEL[juego]).sort(), lista, `etiquetas de ${juego}`);
  }
});

test('la línea del modo: automático, automático desde un mínimo y fijo', () => {
  assert.equal(lineaModo('eco', { modo: 'auto', minimo: 'cortas', nivel: 'medias' }), 'AUTO: sube o baja solo según cómo le va. Ahora: MEDIAS.');
  assert.equal(lineaModo('eco', { modo: 'auto', minimo: 'medias', nivel: 'largas' }), 'AUTO DESDE MEDIAS: sube o baja solo, nunca por debajo de MEDIAS. Ahora: LARGAS.');
  assert.equal(lineaModo('tren', { modo: 'solo', minimo: 99, nivel: 99 }), 'SOLO HASTA 99: siempre este nivel; no cambia solo.');
});

test('todas las configuraciones posibles de cada juego dan un texto con el nivel actual marcado una vez', () => {
  for (const juego of JUEGOS) {
    for (const c of configuraciones(juego)) {
      for (const nivel of NIVELES[juego].lista.slice(NIVELES[juego].lista.indexOf(c.minimo))) {
        const parrafos = parrafosJuego(juego, { ...c, nivel: c.modo === 'solo' ? c.minimo : nivel });
        assert.equal(parrafos.length, NIVELES[juego].lista.length + 2);
        assert.equal(parrafos.filter((p) => p.actual).length, 1);
      }
    }
  }
});
