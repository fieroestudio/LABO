// Comprueba que lo que enlazan el HTML, el manifest y el service worker existe de verdad.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { swActualizado } from '../scripts/version.js';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const leer = (ruta) => readFileSync(raiz + ruta, 'utf8');
const existe = (ruta) => existsSync(raiz + ruta);

test('los iconos del manifest existen', () => {
  for (const { src } of JSON.parse(leer('manifest.webmanifest')).icons) {
    assert.ok(existe(src), src);
  }
});

test('lo que enlaza index.html existe y las rutas son relativas', () => {
  const rutas = [...leer('index.html').matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(rutas.length > 0);
  for (const ruta of rutas) {
    assert.ok(!ruta.startsWith('/'), `ruta absoluta: ${ruta}`);
    assert.ok(existe(ruta), ruta);
  }
});

test('sw.js está al día (si falla: npm run version)', () => {
  assert.equal(leer('sw.js'), swActualizado(raiz).texto);
});
