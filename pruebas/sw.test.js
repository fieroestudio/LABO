// El service worker solo sustituye por index.html la navegación a la raíz de la app.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const contexto = { self: { addEventListener() {} }, URL };
vm.createContext(contexto);
vm.runInContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), contexto);
const SCOPE = 'https://fieroestudio.github.io/LABO/';

test('la raíz de la app y su index.html se sirven como la app', () => {
  assert.equal(contexto.esInicio(SCOPE, SCOPE), true);
  assert.equal(contexto.esInicio(`${SCOPE}?origen=icono`, SCOPE), true);
  assert.equal(contexto.esInicio(`${SCOPE}index.html`, SCOPE), true);
});

test('otras páginas del sitio no se sustituyen por la app', () => {
  assert.equal(contexto.esInicio(`${SCOPE}profesoras/`, SCOPE), false);
  assert.equal(contexto.esInicio(`${SCOPE}profesoras/index.html`, SCOPE), false);
  assert.equal(contexto.esInicio('https://fieroestudio.github.io/', SCOPE), false);
});
