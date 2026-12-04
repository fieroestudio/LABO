import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ASIENTOS, avanzar, colocar, llenaElVagon, nombre, nuevaTanda, nuevoReto, partes, PROPUESTAS, retoCompleto, RETOS_POR_TANDA, retosHechos, siguienteJugada, subir,
} from '../../../src/juegos/tren/logica.js';

function azarCon(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Los retos de una tanda entera, con una semilla.
function retosDe(semilla) {
  const azar = azarCon(semilla);
  let tanda = nuevaTanda({ azar });
  const retos = [];
  while (!tanda.terminada) {
    retos.push(tanda.reto);
    tanda = avanzar(tanda, azar);
  }
  return retos;
}

test('nombre escribe los números en letras, con sus casos especiales', () => {
  const esperado = {
    0: 'CERO', 9: 'NUEVE', 10: 'DIEZ', 15: 'QUINCE', 16: 'DIECISÉIS', 19: 'DIECINUEVE', 20: 'VEINTE', 21: 'VEINTIUNO', 22: 'VEINTIDÓS',
    23: 'VEINTITRÉS', 26: 'VEINTISÉIS', 29: 'VEINTINUEVE', 30: 'TREINTA', 31: 'TREINTA Y UNO', 90: 'NOVENTA', 99: 'NOVENTA Y NUEVE',
    100: 'CIEN', 101: 'CIENTO UNO', 110: 'CIENTO DIEZ', 119: 'CIENTO DIECINUEVE', 121: 'CIENTO VEINTIUNO', 199: 'CIENTO NOVENTA Y NUEVE',
  };
  for (const [n, texto] of Object.entries(esperado)) assert.equal(nombre(Number(n)), texto, n);
  assert.throws(() => nombre(200));
  assert.throws(() => nombre(-1));
});

test('partes reparte el número en trenes, vagones llenos y pasajeros sueltos', () => {
  assert.deepEqual(partes(29), { trenes: 0, vagonesLlenos: 2, sueltos: 9 });
  assert.deepEqual(partes(30), { trenes: 0, vagonesLlenos: 3, sueltos: 0 });
  assert.deepEqual(partes(99), { trenes: 0, vagonesLlenos: 9, sueltos: 9 });
  assert.deepEqual(partes(100), { trenes: 1, vagonesLlenos: 0, sueltos: 0 });
  assert.deepEqual(partes(129), { trenes: 1, vagonesLlenos: 2, sueltos: 9 });
  assert.equal(ASIENTOS, 10);
});

test('la tanda tiene 3 cambios de decena (distintos), 1 sin cambio entre los cuatro primeros y 1 por encima de 99', () => {
  const posiciones = new Set();
  for (let semilla = 0; semilla < 200; semilla++) {
    const retos = retosDe(semilla);
    assert.equal(retos.length, RETOS_POR_TANDA);
    const iniciosDecena = retos.slice(0, 4).filter((r) => r.inicio % 10 === 9).map((r) => r.inicio);
    const sin = retos.findIndex((r) => r.inicio < 90 && r.inicio % 10 !== 9);
    assert.equal(iniciosDecena.length, 3, `semilla ${semilla}`);
    assert.equal(new Set(iniciosDecena).size, 3, `semilla ${semilla}: decenas repetidas`);
    assert.ok(iniciosDecena.every((n) => n >= 19 && n <= 89));
    assert.ok(sin >= 0 && sin <= 3);
    assert.ok([99, 100, 109, 119].includes(retos[4].inicio));
    posiciones.add(sin);
  }
  assert.deepEqual([...posiciones].sort(), [0, 1, 2, 3]);
});

test('las tarjetas son 3 números distintos y positivos, uno solo bueno, con errores reales', () => {
  for (let semilla = 0; semilla < 100; semilla++) {
    for (const { inicio, tarjetas } of retosDe(semilla)) {
      assert.equal(tarjetas.length, 3);
      assert.equal(new Set(tarjetas).size, 3);
      assert.ok(tarjetas.every((n) => Number.isInteger(n) && n > 0));
      assert.ok(tarjetas.includes(inicio + 1));
    }
  }
  const malas = (inicio) => nuevoReto('cien', [99, 100, 109, 119].filter((n) => n !== inicio), azarCon(1)).tarjetas.filter((n) => n !== inicio + 1).sort((a, b) => a - b);
  assert.deepEqual(malas(99), [90, 910]);
  assert.deepEqual(malas(100), [110, 1001]);
  assert.deepEqual(malas(109), [100, 10010]);
  assert.deepEqual(malas(119), [110, 10020]);
});

test('en un cambio de decena las equivocadas son X10 y X0; sin cambio, el mismo número y la decena de más', () => {
  const tarjetas = (tipo, inicio) => { // se busca una semilla que dé ese inicio
    for (let semilla = 0; semilla < 500; semilla++) {
      const reto = nuevoReto(tipo, [], azarCon(semilla));
      if (reto.inicio === inicio) return reto.tarjetas.slice().sort((a, b) => a - b);
    }
    throw new Error('no salió');
  };
  assert.deepEqual(tarjetas('decena', 29), [20, 30, 210]);
  assert.deepEqual(tarjetas('decena', 19), [10, 20, 110]);
  assert.deepEqual(tarjetas('sin', 34), [34, 35, 45]);
});

test('subir dos veces sube un solo pasajero', () => {
  const tanda = nuevaTanda({ azar: azarCon(3) });
  const una = subir(tanda);
  assert.equal(una.reto.subido, true);
  assert.equal(subir(una), una);
  assert.equal(tanda.reto.subido, false); // la tanda recibida no se toca
});

test('colocar: antes de subir, o una equivocada, no cambia nada; la buena completa el reto', () => {
  const tanda = nuevaTanda({ azar: azarCon(4) });
  const buena = tanda.reto.inicio + 1;
  assert.deepEqual(colocar(tanda, buena), { tanda, acierto: false });
  const subida = subir(tanda);
  const mala = subida.reto.tarjetas.find((n) => n !== buena);
  assert.deepEqual(colocar(subida, mala), { tanda: subida, acierto: false });
  assert.equal(retoCompleto(subida), false);
  const { tanda: hecha, acierto } = colocar(subida, buena);
  assert.equal(acierto, true);
  assert.equal(retoCompleto(hecha), true);
  assert.equal(colocar(hecha, buena).acierto, false); // ya colocada
});

test('siguienteJugada: pasajero, tarjeta buena y, al acabar, nada', () => {
  const tanda = nuevaTanda({ azar: azarCon(5) });
  assert.deepEqual(siguienteJugada(tanda), { tipo: 'pasajero' });
  const subida = subir(tanda);
  assert.deepEqual(siguienteJugada(subida), { tipo: 'tarjeta', valor: tanda.reto.inicio + 1 });
  assert.equal(siguienteJugada(colocar(subida, tanda.reto.inicio + 1).tanda), null);
});

test('avanzar pasa de reto, cuenta los hechos, no repite y termina con propuesta', () => {
  const azar = azarCon(6);
  let tanda = nuevaTanda({ azar });
  assert.ok(PROPUESTAS.includes(tanda.propuesta));
  for (let i = 0; i < RETOS_POR_TANDA; i++) {
    assert.equal(tanda.indice, i);
    assert.equal(retosHechos(tanda), i);
    const buena = tanda.reto.inicio + 1;
    tanda = colocar(subir(tanda), buena).tanda;
    assert.equal(retosHechos(tanda), i + 1);
    const anterior = tanda.reto.inicio;
    tanda = avanzar(tanda, azar);
    if (!tanda.terminada) assert.notEqual(tanda.reto.inicio, anterior);
  }
  assert.equal(tanda.terminada, true);
  assert.ok(PROPUESTAS.includes(tanda.propuesta));
});

test('llenaElVagon: solo el pasajero número 10 de cada vagón lo llena', () => {
  const con = (inicio) => ({ ...nuevaTanda({ azar: azarCon(7) }), reto: { inicio, subido: false, tarjetas: [], colocada: false } });
  assert.equal(llenaElVagon(con(29)), true);
  assert.equal(llenaElVagon(con(99)), true);
  assert.equal(llenaElVagon(con(100)), false);
  assert.equal(llenaElVagon(con(34)), false);
});
