// Regresiones de fallos hallados en /code-review. Lo táctil y visual no se puede ejecutar en Node:
// se comprueba el orden en el código fuente, que es justo lo que fallaba.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');

test('Mesa: LISTO no marca "guardando" hasta tener medidas del escenario', () => {
  const fuente = leer('src/juegos/mesa/pantalla.js');
  const medidas = fuente.indexOf('escenario.getBoundingClientRect()');
  const marca = fuente.indexOf('estado.guardando = true');
  assert.ok(medidas > 0 && marca > medidas, 'si no hay medidas y ya se marcó, LISTO se queda bloqueado');
});

test('Cabecera: la regla de 320 px va después de la regla base del título (si no, no se aplica)', () => {
  const css = leer('src/estilos/interfaz.css');
  const base = css.indexOf('.cabecera.con-accion .cabecera-titulo { font-size: var(--fs-boton)');
  const estrecha = css.indexOf('@media (max-width: 367px)');
  assert.ok(base > 0 && estrecha > base);
});

test('Taller, Robot y Tren: redibujar o salir cancela el arrastre en curso', () => {
  for (const juego of ['taller-palabras', 'robot', 'tren']) {
    const fuente = leer(`src/juegos/${juego}/pantalla.js`);
    assert.match(fuente, /function dibujar\(\) \{\s*cancelarArrastre\(\);/, juego);
    assert.match(fuente, /cancelarArrastre\(\);\s*limpiarPantalla\(\)/, juego);
  }
});

test('Taller: al soltar solo cuentan los huecos vacíos', () => {
  const fuente = leer('src/juegos/taller-palabras/pantalla.js');
  assert.ok(!/masCercano\(elementosHueco,/.test(fuente));
});

test('Mesa y Monstruo: VOLVER no hace nada mientras se guarda', () => {
  for (const juego of ['mesa', 'monstruo']) {
    const fuente = leer(`src/juegos/${juego}/pantalla.js`);
    assert.match(fuente, /const volver = \(\) => \{[^}]*if \(estado\.guardando\) return;/s, juego);
  }
});
