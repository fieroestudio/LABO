import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JUEGOS, PLANEADOS, FINAL, AYUDA, FORMULARIO } from '../../profesoras/datos.js';
import { secciones, contestadas, construirTexto, nombreDe, crearCodigo, cuerpoFormulario } from '../../profesoras/resumen.js';

const SECS = secciones({ ayuda: AYUDA, juegos: JUEGOS, planeados: PLANEADOS, final: FINAL });

test('solo hay secciones con preguntas, con ids únicos', () => {
  assert.ok(SECS.every((s) => s.preguntas.length));
  const claves = SECS.flatMap((s) => s.preguntas.map((p) => `${s.id}.${p.id}`));
  assert.equal(new Set(claves).size, claves.length);
});

test('el texto lleva una línea por pregunta contestada y nada más', () => {
  const r = { 'tren.hasta': '100', 'planeados.utiles': ['Parejas', 'Sílabas'], 'robot.izqder': undefined, 'final.consejo': '  ' };
  assert.equal(construirTexto(SECS, r), '• TREN DE DECENAS · ¿Hasta qué número se llega en 1º? → 100\n• IDEAS PLANEADAS · ¿Cuáles os parecen más útiles? → Parejas, Sílabas');
  assert.equal(contestadas(SECS, r), 2);
  assert.equal(construirTexto(SECS, {}), '');
});

test('un salto de línea dentro de una respuesta no parte la línea', () => {
  assert.equal(construirTexto(SECS, { 'final.consejo': 'uno\n\ndos' }), '• TU CONSEJO · ¿Qué actividad, juego o idea nos aconsejas? → uno / dos');
});

test('el cuerpo del formulario usa los tres campos y el nombre', () => {
  const r = { 'final.nombre': ' Ana ' };
  assert.equal(nombreDe(r), 'Ana');
  const cuerpo = cuerpoFormulario(FORMULARIO, 'ABCDEF', r, 'texto');
  assert.equal(cuerpo.get(FORMULARIO.codigo), 'ABCDEF');
  assert.equal(cuerpo.get(FORMULARIO.nombre), 'Ana');
  assert.equal(cuerpo.get(FORMULARIO.respuestas), 'texto');
});

test('el código tiene 6 letras', () => {
  assert.match(crearCodigo(), /^[A-Z]{6}$/);
  assert.equal(crearCodigo(() => 0), 'AAAAAA');
});
