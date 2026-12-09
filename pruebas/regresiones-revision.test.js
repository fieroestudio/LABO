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

test('main: el service worker se registra aunque `load` ya haya pasado (tras el await de los datos)', () => {
  const fuente = leer('src/main.js');
  assert.match(fuente, /document\.readyState === 'complete'\) registrar\(\)/);
  assert.ok(fuente.indexOf('await iniciarDatos()') < fuente.indexOf("document.readyState === 'complete'"));
});

test('Eco: VER CÓMO SE JUEGA señala la jugada de la tanda de ahora, no la de cuando se dibujó la pantalla', () => {
  const fuente = leer('src/juegos/eco-ritmos/pantalla.js');
  assert.match(fuente, /const \{ tanda: ahora \} = estado;/);
  assert.match(fuente, /siguientePad\(ahora\)/);
});

test('Collar HASTA FALLAR: si no se puede leer el récord, no se guarda uno menor encima', () => {
  const fuente = leer('src/juegos/collar/pantalla.js');
  assert.match(fuente, /estado\.masLargo = null;/);
  assert.match(fuente, /estado\.masLargo !== null && tanda\.cuentas > estado\.masLargo/);
});

test('Mesa y Monstruos girados a ≤600 px: la ayuda se quita para que LISTO no quede tapado por GIRAR', () => {
  assert.match(leer('src/estilos/mesa.css'), /max-width: 600px\) \{ \.pantalla\.mesa \.cabecera \[aria-label="VER CÓMO SE JUEGA"\] \{ display: none/);
});

test('arrastrable(): pone touch-action: none él mismo, sin depender del CSS de cada juego', () => {
  assert.match(leer('src/interfaz/arrastre.js'), /origen\.style\.touchAction = 'none'/);
});
