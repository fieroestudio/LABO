import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NIVELES } from '../../../src/datos/progreso.js';
import {
  avanzar, consigna, decenaDe, esPar, FICHAS, marca, nuevaTanda, nuevoReto, PROPUESTAS, REGLA, REPARTO, retoCompleto, retosHechos, siguienteJugada, soltar,
  solitarios, totalRetos,
} from '../../../src/juegos/intruso/logica.js';

function azarCon(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const NIVELES_INTRUSO = NIVELES.intruso.lista;
const FORMAS = ['parejas', 'pares', 'decenas', 'cien'];
const MUCHOS = 3000;

test('el nivel por defecto es DIBUJOS (con él empieza un niño nuevo) y todos los niveles tienen reparto y fichas', () => {
  assert.equal(NIVELES.intruso.porDefecto, 'dibujos');
  assert.deepEqual(Object.keys(REPARTO), NIVELES_INTRUSO);
  assert.deepEqual(Object.keys(FICHAS), NIVELES_INTRUSO);
});

test('el reparto de 3, 5 y 8 retos: cada nivel con su forma; MEZCLA alterna sin tres reglas seguidas', () => {
  for (const nivel of NIVELES_INTRUSO) {
    for (const retos of [3, 5, 8]) {
      const formas = REPARTO[nivel][retos];
      assert.equal(formas.length, retos);
      if (nivel !== 'mezcla' && nivel !== 'dibujos') assert.ok(formas.every((f) => f === nivel));
    }
  }
  for (const formas of Object.values(REPARTO.mezcla)) {
    const reglas = formas.map((f) => REGLA[f]);
    reglas.forEach((r, i) => assert.ok(!(i >= 2 && r === reglas[i - 1] && r === reglas[i - 2])));
    assert.ok(reglas.includes('paridad') && reglas.includes('decena'));
  }
});

// Regla de oro: con la regla del reto solo el intruso está solo; con la otra, nadie. (En PAREJAS la decena no cuenta: ver logica.js.)
test('regla de oro en miles de retos de cada forma: un solo intruso por la regla del reto, y ninguno por la otra', () => {
  const azar = azarCon(11);
  for (const forma of FORMAS) {
    const nivel = forma;
    for (let i = 0; i < MUCHOS; i++) {
      const { fichas, intruso } = nuevoReto(forma, nivel, [], azar);
      const regla = REGLA[forma];
      assert.equal(fichas.length, FICHAS[nivel]);
      assert.equal(new Set(fichas).size, fichas.length, 'sin repetidos');
      assert.ok(fichas.includes(intruso));
      assert.deepEqual(solitarios(fichas, regla), [intruso], `${forma}: ${fichas}`);
      if (forma !== 'parejas') assert.deepEqual(solitarios(fichas, regla === 'paridad' ? 'decena' : 'paridad'), [], `${forma}: ${fichas}`);
    }
  }
});

test('la forma pares dentro de MEZCLA lleva 8 fichas y cumple la regla de oro', () => {
  const azar = azarCon(5);
  for (let i = 0; i < MUCHOS; i++) {
    const { fichas, intruso } = nuevoReto('pares', 'mezcla', [], azar);
    assert.equal(fichas.length, 8);
    assert.deepEqual(solitarios(fichas, 'paridad'), [intruso]);
    assert.deepEqual(solitarios(fichas, 'decena'), []);
  }
});

test('rangos: PAREJAS del 1 al 10, PARES de 10 a 99 en una decena, DECENAS de 10 a 99, CIEN de 90 a 120', () => {
  const azar = azarCon(3);
  for (let i = 0; i < MUCHOS; i++) {
    assert.ok(nuevoReto('parejas', 'parejas', [], azar).fichas.every((n) => n >= 1 && n <= 10));
    const pares = nuevoReto('pares', 'pares', [], azar).fichas;
    assert.ok(pares.every((n) => n >= 10 && n <= 99) && new Set(pares.map(decenaDe)).size === 1);
    assert.ok(nuevoReto('decenas', 'decenas', [], azar).fichas.every((n) => n >= 10 && n <= 99));
    assert.ok(nuevoReto('cien', 'cien', [], azar).fichas.every((n) => n >= 90 && n <= 120));
  }
});

test('PAREJAS sale con cinco pares y un impar, y con cinco impares y un par', () => {
  const azar = azarCon(9);
  const vistos = new Set();
  for (let i = 0; i < 200; i++) {
    const { fichas, intruso } = nuevoReto('parejas', 'parejas', [], azar);
    vistos.add(esPar(intruso));
    assert.equal(fichas.filter((n) => esPar(n) === esPar(intruso)).length, 1);
  }
  assert.deepEqual([...vistos].sort(), [false, true]);
});

test('DECENAS: el intruso es una trampa real (frontera, cifras al revés o misma unidad) en todos los retos', () => {
  const azar = azarCon(21);
  const tipos = new Set();
  for (let i = 0; i < MUCHOS; i++) {
    const { fichas, intruso } = nuevoReto('decenas', 'decenas', [], azar);
    const d = decenaDe(fichas.find((n) => n !== intruso));
    const frontera = intruso === (d - 1) * 10 + 9 || intruso === (d + 1) * 10;
    const reves = fichas.includes((intruso % 10) * 10 + Math.floor(intruso / 10));
    const unidad = fichas.includes(d * 10 + (intruso % 10));
    assert.ok(frontera || reves || unidad, `${fichas} / ${intruso}`);
    if (frontera) tipos.add('frontera');
    if (reves) tipos.add('reves');
    if (unidad) tipos.add('unidad');
  }
  assert.equal(tipos.size, 3);
});

test('CIEN: familias de los cien y los ciento diez, con trampas 99, 110, 120 y 101', () => {
  const azar = azarCon(8);
  const intrusos = new Set();
  for (let i = 0; i < MUCHOS; i++) {
    const { fichas, intruso } = nuevoReto('cien', 'cien', [], azar);
    const d = decenaDe(fichas.find((n) => n !== intruso));
    assert.ok(d === 10 || d === 11);
    intrusos.add(intruso);
  }
  for (const n of [99, 110, 120, 101]) assert.ok(intrusos.has(n), `falta ${n}`);
});

test('sin el mismo reto dos veces en una tanda, en todos los niveles y tamaños', () => {
  for (const nivel of NIVELES_INTRUSO) {
    for (const retos of [3, 5, 8]) {
      for (let semilla = 1; semilla <= 60; semilla++) {
        const azar = azarCon(semilla);
        let tanda = nuevaTanda({ azar, retos, nivel });
        const vistos = new Set();
        while (!tanda.terminada) {
          vistos.add([...tanda.reto.fichas].sort((a, b) => a - b).join(','));
          tanda = avanzar(tanda, azar);
        }
        assert.equal(vistos.size, retos, `${nivel} ${retos} semilla ${semilla}`);
      }
    }
  }
});

test('soltar: el intruso acierta; otra ficha suma un fallo; una ficha que no está no hace nada', () => {
  const tanda = nuevaTanda({ azar: azarCon(2), nivel: 'decenas' });
  const { reto } = tanda;
  const otra = reto.fichas.find((n) => n !== reto.intruso);
  const fallo = soltar(tanda, otra);
  assert.equal(fallo.acierto, false);
  assert.equal(fallo.tanda.reto.fallos, 1);
  assert.equal(tanda.reto.fallos, 0, 'no toca la tanda original');
  assert.equal(soltar(tanda, 1000).tanda, tanda);
  const bien = soltar(fallo.tanda, reto.intruso);
  assert.equal(bien.acierto, true);
  assert.ok(retoCompleto(bien.tanda));
  assert.equal(soltar(bien.tanda, otra).tanda, bien.tanda, 'con el reto hecho no pasa nada');
});

test('marca (pista y por qué): nada al principio, tras 2 fallos y con el reto hecho; nunca señala una ficha', () => {
  const azar = azarCon(4);
  const esperadas = { parejas: 'parejas', pares: 'ultima', decenas: 'decena', cien: 'decena' };
  for (const forma of FORMAS) {
    let tanda = { ...nuevaTanda({ azar, nivel: forma }) };
    assert.equal(marca(tanda), null);
    const otra = tanda.reto.fichas.find((n) => n !== tanda.reto.intruso);
    tanda = soltar(tanda, otra).tanda;
    assert.equal(marca(tanda), null, 'con un fallo aún no');
    tanda = soltar(tanda, otra).tanda;
    assert.equal(marca(tanda), esperadas[forma]);
    tanda = soltar(tanda, tanda.reto.intruso).tanda;
    assert.equal(marca(tanda), esperadas[forma], 'con el reto hecho se enseña el por qué');
  }
});

test('la mano fantasma enseña el intruso; con el reto hecho no hay jugada', () => {
  const tanda = nuevaTanda({ azar: azarCon(6) });
  assert.deepEqual(siguienteJugada(tanda), { tipo: 'intruso', valor: tanda.reto.intruso });
  assert.equal(siguienteJugada(soltar(tanda, tanda.reto.intruso).tanda), null);
});

test('la tanda: avanza, cuenta retos con pista y termina tras el último', () => {
  const azar = azarCon(10);
  let tanda = nuevaTanda({ azar, retos: 3 });
  assert.equal(totalRetos(tanda), 3);
  assert.equal(retosHechos(tanda), 0);
  const otra = tanda.reto.fichas.find((n) => n !== tanda.reto.intruso);
  tanda = soltar(soltar(tanda, otra).tanda, otra).tanda; // dos fallos: este reto tendrá pista
  tanda = soltar(tanda, tanda.reto.intruso).tanda;
  assert.equal(retosHechos(tanda), 1);
  tanda = avanzar(tanda, azar);
  assert.equal(tanda.indice, 1);
  assert.equal(tanda.conPista, 1);
  for (let i = 0; i < 2; i++) tanda = avanzar(soltar(tanda, tanda.reto.intruso).tanda, azar);
  assert.ok(tanda.terminada);
  assert.equal(tanda.conPista, 1);
});

test('tanda desconocida: error; consigna y propuestas', () => {
  assert.throws(() => nuevaTanda({ retos: 4 }));
  assert.throws(() => nuevaTanda({ nivel: 'otro' }));
  assert.equal(consigna(), 'BUSCA EL INTRUSO');
  assert.ok(PROPUESTAS.every((p) => p === p.toUpperCase()));
});
