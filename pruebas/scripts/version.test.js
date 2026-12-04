import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { calcularVersion, escribirBloque, listarArchivos } from '../../scripts/version.js';

function crearApp() {
  const raiz = mkdtempSync(join(tmpdir(), 'labo-'));
  mkdirSync(join(raiz, 'src', 'estilos'), { recursive: true });
  mkdirSync(join(raiz, 'recursos', 'iconos'), { recursive: true });
  writeFileSync(join(raiz, 'index.html'), '<!DOCTYPE html>');
  writeFileSync(join(raiz, 'manifest.webmanifest'), '{}');
  writeFileSync(join(raiz, 'src', 'main.js'), '');
  writeFileSync(join(raiz, 'src', 'estilos', 'base.css'), '');
  writeFileSync(join(raiz, 'src', '.oculto'), '');
  mkdirSync(join(raiz, 'src', '.borradores'));
  writeFileSync(join(raiz, 'src', '.borradores', 'prueba.js'), '');
  writeFileSync(join(raiz, 'recursos', 'iconos', 'Thumbs.db'), '');
  writeFileSync(join(raiz, 'recursos', 'desktop.ini'), '');
  writeFileSync(join(raiz, 'recursos', 'iconos', 'icon-192.png'), 'png');
  return raiz;
}

test('lista los archivos de la app ordenados, con rutas relativas y sin ocultos ni basura del sistema', () => {
  assert.deepEqual(listarArchivos(crearApp()), [
    'index.html',
    'manifest.webmanifest',
    'recursos/iconos/icon-192.png',
    'src/estilos/base.css',
    'src/main.js',
  ]);
});

test('la versión solo cambia si cambia algún archivo', () => {
  const raiz = crearApp();
  const archivos = listarArchivos(raiz);
  const antes = calcularVersion(raiz, archivos);
  assert.equal(calcularVersion(raiz, archivos), antes);
  writeFileSync(join(raiz, 'src', 'main.js'), 'console.log(1);');
  assert.notEqual(calcularVersion(raiz, archivos), antes);
});

test('reescribe solo el bloque generado de sw.js', () => {
  const sw = "antes\n// <generado>\nconst VERSION = 'x';\n// </generado>\ndespués\n";
  assert.equal(
    escribirBloque(sw, 'abc', ['index.html']),
    `antes\n// <generado>\nconst VERSION = 'abc';\nconst ARCHIVOS = [\n  "index.html",\n];\n// </generado>\ndespués\n`
  );
});

test('avisa si sw.js no tiene el bloque generado', () => {
  assert.throws(() => escribirBloque('sin bloque', 'abc', []), /bloque/);
});
