import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearVoz } from '../../src/audio/voz.js';

function sintesisFalsa({ voces = [{ lang: 'es_ES' }], speaking = false } = {}) {
  const llamadas = [];
  return {
    llamadas, speaking, pending: false,
    getVoices: () => voces,
    speak(f) { llamadas.push(['speak', f.text, f.rate, f.lang]); },
    cancel() { llamadas.push(['cancel']); },
  };
}
const Frase = class { constructor(text) { this.text = text; } };

test('decir habla la palabra en minúsculas, despacio y con voz de España', () => {
  const s = sintesisFalsa({ voces: [{ lang: 'en-US' }, { lang: 'es_MX' }, { lang: 'es_ES' }] });
  crearVoz(s, Frase).decir('GATO');
  assert.deepEqual(s.llamadas.at(-1), ['speak', 'gato', 0.8, 'es_ES']);
});

test('decir no cancela si no hay nada hablando (Chrome de Android se traga la frase)', () => {
  const s = sintesisFalsa();
  crearVoz(s, Frase).decir('SOL');
  assert.ok(!s.llamadas.some(([c]) => c === 'cancel'));
  assert.equal(s.llamadas.at(-1)[0], 'speak');
});

test('decir corta lo que esté sonando antes de empezar', () => {
  const s = sintesisFalsa({ speaking: true });
  crearVoz(s, Frase).decir('SOL');
  assert.deepEqual(s.llamadas.map(([c]) => c), ['cancel', 'speak']);
});

test('sin voz en español no hay voz ni habla', () => {
  const s = sintesisFalsa({ voces: [{ lang: 'en-US' }] });
  const voz = crearVoz(s, Frase);
  assert.equal(voz.hayVoz(), false);
  voz.decir('SOL');
  assert.deepEqual(s.llamadas, []);
});

test('sin síntesis en el navegador no lanza', () => {
  const voz = crearVoz(undefined, undefined);
  assert.equal(voz.hayVoz(), false);
  assert.doesNotThrow(() => voz.decir('SOL'));
});
