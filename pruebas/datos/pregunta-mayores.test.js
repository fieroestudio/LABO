import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearPregunta, enPalabras, esRespuesta } from '../../src/datos/pregunta-mayores.js';

test('números en palabras: casos que se suelen equivocar', () => {
  const esperado = {
    0: 'cero', 16: 'dieciséis', 21: 'veintiuno', 22: 'veintidós', 30: 'treinta', 31: 'treinta y uno',
    100: 'cien', 101: 'ciento uno', 115: 'ciento quince', 120: 'ciento veinte', 200: 'doscientos', 472: 'cuatrocientos setenta y dos',
    500: 'quinientos', 666: 'seiscientos sesenta y seis', 910: 'novecientos diez', 999: 'novecientos noventa y nueve',
  };
  for (const [n, palabras] of Object.entries(esperado)) assert.equal(enPalabras(Number(n)), palabras, n);
});

test('cada número de 0 a 999 tiene sus propias palabras (dos números nunca suenan igual)', () => {
  const vistas = new Set();
  for (let n = 0; n <= 999; n++) {
    const palabras = enPalabras(n);
    assert.match(palabras, /^[a-záéíóú]+( [a-záéíóú]+)*$/, n);
    assert.ok(!vistas.has(palabras), `repetido: ${palabras}`);
    vistas.add(palabras);
  }
});

test('fuera de 0–999 o con decimales, falla', () => {
  for (const n of [-1, 1000, 1.5, NaN, '5']) assert.throws(() => enPalabras(n), RangeError);
});

test('la pregunta es siempre de 3 cifras, dice su número y cambia con el azar', () => {
  for (const azar of [0, 0.5, 0.999999]) {
    const p = crearPregunta(() => azar);
    assert.match(p.respuesta, /^[1-9]\d\d$/);
    assert.equal(p.texto, `escribe en cifras: ${enPalabras(Number(p.respuesta))}`);
  }
  assert.equal(crearPregunta(() => 0).respuesta, '100');
  assert.equal(crearPregunta(() => 0.999999).respuesta, '999');
  assert.notEqual(crearPregunta(() => 0.1).respuesta, crearPregunta(() => 0.7).respuesta);
});

test('esRespuesta: solo vale la cifra exacta', () => {
  const p = crearPregunta(() => 0.5); // 550
  assert.ok(esRespuesta(p, '550'));
  for (const mal of ['551', '55', '5500', '', ' 550']) assert.ok(!esRespuesta(p, mal), mal);
});
