import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearVoz } from '../../src/audio/voz.js';

function sintesisFalsa({ voces = [{ lang: 'es_ES' }], speaking = false } = {}) {
  const llamadas = [];
  return {
    llamadas, speaking, pending: false,
    getVoices: () => voces,
    speak(f) { llamadas.push(['speak', f.text, f.rate, f.lang]); this.ultima = f; },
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

function temporizador() {
  const cola = [];
  return { esperar: (fn, ms) => cola.push([fn, ms]), cola, disparar() { cola.shift()[0](); } };
}

test('si el motor no empieza a hablar, se reinicia y se repite una vez', () => {
  const s = sintesisFalsa(); const t = temporizador();
  crearVoz(s, Frase, t.esperar).decir('SOL');
  assert.equal(t.cola[0][1], 700);
  s.pending = true; // el motor aceptó la frase pero no arranca
  t.disparar();
  assert.deepEqual(s.llamadas.map(([c]) => c), ['speak', 'cancel', 'speak']);
  assert.deepEqual(s.llamadas[2], ['speak', 'sol', 0.8, 'es_ES']);
  assert.equal(t.cola.length, 0, 'no vuelve a reintentar');
});

test('si el motor empieza a hablar, no se repite', () => {
  const s = sintesisFalsa(); const t = temporizador();
  crearVoz(s, Frase, t.esperar).decir('SOL');
  s.ultima.onstart();
  t.disparar();
  assert.deepEqual(s.llamadas.map(([c]) => c), ['speak']);
});

test('si el niño pide otra palabra, el reintento de la anterior no se mete en medio', () => {
  const s = sintesisFalsa(); const t = temporizador();
  const voz = crearVoz(s, Frase, t.esperar);
  voz.decir('SOL'); voz.decir('LUNA');
  t.disparar(); // el de SOL
  assert.deepEqual(s.llamadas.map(([c, x]) => c + (x ?? '')), ['speaksol', 'speakluna']);
});

test('si el motor está parado del todo, el reintento no cancela antes de hablar', () => {
  const s = sintesisFalsa(); const t = temporizador();
  crearVoz(s, Frase, t.esperar).decir('SOL');
  t.disparar();
  assert.deepEqual(s.llamadas.map(([c]) => c), ['speak', 'speak']);
});
