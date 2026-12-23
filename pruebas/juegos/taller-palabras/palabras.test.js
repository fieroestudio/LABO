import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GRUPOS, PALABRAS, delGrupo } from '../../../src/juegos/taller-palabras/palabras.js';
import { ORTOGRAFIA, PRIMERA } from '../../../src/juegos/taller-palabras/primera.js';
import { aislarIds, CAJA_DIBUJO, dibujoSvg, palabrasConDibujo } from '../../../src/interfaz/dibujos/index.js';
import { C } from '../../../src/interfaz/dibujos/estilo.js';

// Rojo: tono dentro de 15° del rojo, con color y no oscuro (el naranja de la mandarina, a ~23°, no cuenta).
function esRojo(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 0.25 || max < 0.5) return false;
  let tono = 0;
  if (max === r) tono = (60 * (g - b)) / (max - min);
  else if (max === g) tono = 120 + (60 * (b - r)) / (max - min);
  else tono = 240 + (60 * (r - g)) / (max - min);
  tono = (tono + 360) % 360;
  return tono < 15 || tono > 345;
}

test('el vocabulario: 71 palabras en 3 grupos (34, 24 y 13), sin repetir, de 3 a 6 letras, sin tildes ni Ñ', () => {
  assert.equal(PALABRAS.length, 71);
  assert.equal(new Set(PALABRAS.map((p) => p.texto)).size, 71);
  assert.deepEqual(GRUPOS.map((g) => delGrupo(g).length), [34, 24, 13]);
  for (const { texto, grupo } of PALABRAS) {
    assert.match(texto, /^[A-Z]{3,6}$/);
    assert.ok(GRUPOS.includes(grupo), `${texto}: grupo ${grupo}`);
  }
});

test('las trabadas llevan dos consonantes seguidas (consonante + L o R) y las directas no', () => {
  const trabada = /[BCDFGPT][LR]/;
  for (const { texto, grupo } of PALABRAS) {
    if (grupo === 'trabadas') assert.match(texto, trabada, texto);
    if (grupo === 'directas') assert.doesNotMatch(texto, /LL|RR|CH|QU|H/, `${texto}: directa con letra difícil`);
  }
});

test('cada palabra tiene su dibujo y cada dibujo su palabra (las 71 del Taller y las 25 nuevas de LA PRIMERA LETRA)', () => {
  const nuevas = [...new Set([...PRIMERA, ...ORTOGRAFIA].map((p) => p.clave))].filter((c) => !PALABRAS.some((q) => q.texto === c));
  assert.equal(nuevas.length, 25);
  assert.deepEqual([...palabrasConDibujo()].sort(), [...PALABRAS.map((p) => p.texto), ...nuevas].sort());
  assert.throws(() => dibujoSvg('NOEXISTE'));
});

test('los dibujos: un svg de 200 × 150, sin rojo ni tomate y con los id de sus recortes propios de cada palabra', () => {
  const ids = new Map();
  for (const texto of palabrasConDibujo()) {
    const svg = dibujoSvg(texto);
    assert.ok(svg.startsWith(`<svg viewBox="0 0 ${CAJA_DIBUJO.ancho} ${CAJA_DIBUJO.alto}"`), texto);
    assert.ok(svg.length > 400, `${texto}: dibujo vacío`);
    assert.doesNotMatch(svg, /undefined|NaN/, texto);
    for (const hex of svg.match(/#[0-9A-Fa-f]{6}\b/g) ?? []) {
      assert.ok(!esRojo(hex), `${texto}: ${hex} es rojo`); // el tomate (#E8553D) es de las letras
    }
    for (const [, id] of svg.matchAll(/\bid="([^"]+)"/g)) {
      assert.ok(id.startsWith(`${texto.toLowerCase()}-`), `${texto}: id ${id} sin el nombre de la palabra`);
      assert.ok(!ids.has(id), `${texto}: id ${id} repetido en ${ids.get(id)}`);
      ids.set(id, texto);
    }
    for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(svg.includes(`id="${id}"`), `${texto}: url(#${id}) sin su id`);
  }
});

test('la paleta propia de los dibujos no tiene tomate', () => {
  assert.ok(!Object.values(C).some((c) => c.toUpperCase() === '#E8553D'));
});

test('aislarIds cambia los id y sus url a la vez', () => {
  assert.equal(aislarIds('<clipPath id="a"/><g clip-path="url(#a)"/>', 'VACA'), '<clipPath id="vaca-a"/><g clip-path="url(#vaca-a)"/>');
});
