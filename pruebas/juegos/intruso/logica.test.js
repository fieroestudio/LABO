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
const FORMAS = ['parejas', 'pares', 'una-decena', 'decenas', 'cien'];
// El nivel en que se prueba cada forma (el de su mismo nombre, salvo las que tienen otro).
const NIVEL_DE = { parejas: 'pasajeros', pares: 'par-impar', 'una-decena': 'una-decena', decenas: 'decenas', cien: 'cien' };
const DIBUJOS = ['grupos', 'sitios'];
const MUCHOS = 3000;

test('el nivel por defecto es DIBUJOS (con él empieza un niño nuevo), el orden es el del plan, sin MEZCLA, y toda forma tiene fichas', () => {
  assert.equal(NIVELES.intruso.porDefecto, 'dibujos');
  assert.deepEqual(NIVELES_INTRUSO, ['dibujos', 'una-decena', 'decenas', 'pasajeros', 'par-impar', 'cien']);
  assert.deepEqual(Object.keys(REPARTO), NIVELES_INTRUSO);
  const formas = new Set(Object.values(REPARTO).flatMap((r) => Object.values(r).flat()));
  assert.deepEqual([...formas].sort(), Object.keys(FICHAS).sort());
});

// Lo que añade cada nivel a lo anterior (su tipo nuevo) y el puente: la versión fácil de su regla que sale justo antes.
const NUEVO = { 'una-decena': 'una-decena', decenas: 'decenas', pasajeros: 'parejas', 'par-impar': 'pares', cien: 'cien' };
const PUENTE = { decenas: 'una-decena', pares: 'parejas', cien: 'decenas' };
const ANTERIORES = {
  'una-decena': [], decenas: ['una-decena'], pasajeros: ['una-decena', 'decenas'], 'par-impar': ['una-decena', 'decenas', 'parejas'], cien: ['decenas', 'pares', 'parejas', 'una-decena'],
};

test('el reparto de 3, 5 y 8 retos: dibujos donde toca, el tipo nuevo 1 / 2 / 3 veces (nunca el primero de números) y el resto de niveles anteriores', () => {
  for (const nivel of NIVELES_INTRUSO) {
    for (const retos of [3, 5, 8]) {
      const formas = REPARTO[nivel][retos];
      assert.equal(formas.length, retos);
      if (nivel === 'dibujos') continue;
      const dibujos = formas.map((f, i) => (DIBUJOS.includes(f) ? i : -1)).filter((i) => i >= 0);
      assert.deepEqual(dibujos, retos === 8 ? [0, 4] : [0], `${nivel} ${retos}: dibujos en el primero (y en el quinto con 8)`);
      assert.ok(formas.every((f, i) => i > 0 || f === 'grupos'));
      const nuevo = NUEVO[nivel];
      const delNivel = formas.filter((f) => f === nuevo).length;
      if (nivel === 'una-decena') { // no tiene tipo anterior de números: casi todo es suyo
        assert.equal(delNivel, retos - dibujos.length);
        continue;
      }
      assert.equal(delNivel, { 3: 1, 5: 2, 8: 3 }[retos], `${nivel} ${retos}`);
      assert.notEqual(formas.find((f) => !DIBUJOS.includes(f)), nuevo, 'el primero de números no es el nuevo');
      assert.ok(formas.every((f) => f === nuevo || DIBUJOS.includes(f) || ANTERIORES[nivel].includes(f)), `${nivel} ${retos}: ${formas}`);
      const puente = PUENTE[nuevo];
      if (puente) assert.equal(formas[formas.indexOf(nuevo) - 1], puente, `${nivel} ${retos}: puente antes del primer reto nuevo`);
    }
  }
});

test('el reparto de DECENAS mezcla retos fáciles con los de trampa: 3 retos → 1 fácil, 5 → 2, 8 → 3, y el primero de números es fácil', () => {
  for (const [retos, faciles] of [[3, 1], [5, 2], [8, 3]]) {
    const formas = REPARTO.decenas[retos];
    assert.equal(formas.filter((f) => f === 'una-decena').length, faciles);
    assert.equal(formas.filter((f) => f === 'decenas').length, retos - faciles - (retos === 8 ? 2 : 1));
    assert.equal(formas.find((f) => !DIBUJOS.includes(f)), 'una-decena');
  }
});

// Regla de oro: con la regla del reto solo el intruso está solo; con la otra, nadie; y por acabar en 0 tampoco se delata el intruso. (En PAREJAS todas son de la misma decena.)
test('regla de oro en miles de retos de cada forma: un solo intruso por la regla del reto, ninguno por la otra y el intruso nunca solo por acabar en 0', () => {
  const azar = azarCon(11);
  for (const forma of FORMAS) {
    const nivel = NIVEL_DE[forma];
    for (let i = 0; i < MUCHOS; i++) {
      const { fichas, intruso } = nuevoReto(forma, nivel, [], azar);
      const regla = REGLA[forma];
      assert.equal(fichas.length, FICHAS[forma]);
      assert.equal(new Set(fichas).size, fichas.length, 'sin repetidos');
      assert.ok(fichas.includes(intruso));
      assert.deepEqual(solitarios(fichas, regla), [intruso], `${forma}: ${fichas}`);
      assert.deepEqual(solitarios(fichas, regla === 'paridad' ? 'decena' : 'paridad'), [], `${forma}: ${fichas}`);
      assert.ok(!solitarios(fichas, 'cero').includes(intruso), `${forma}: ${fichas} / ${intruso} se delata por acabar en 0`);
    }
  }
});

test('rangos: PAREJAS del 1 al 9, PARES de 10 a 99 en una decena, DECENAS de 10 a 99, CIEN de 90 a 120', () => {
  const azar = azarCon(3);
  for (let i = 0; i < MUCHOS; i++) {
    assert.ok(nuevoReto('parejas', 'pasajeros', [], azar).fichas.every((n) => n >= 1 && n <= 9));
    const pares = nuevoReto('pares', 'par-impar', [], azar).fichas;
    assert.ok(pares.every((n) => n >= 10 && n <= 99) && new Set(pares.map(decenaDe)).size === 1);
    assert.ok(nuevoReto('decenas', 'decenas', [], azar).fichas.every((n) => n >= 10 && n <= 99));
    assert.ok(nuevoReto('cien', 'cien', [], azar).fichas.every((n) => n >= 90 && n <= 120));
  }
});

test('MISMA DECENA: cinco de una decena (la del 10 incluida) y un intruso de una cifra o de una decena a 2 o más; nunca redondo; al menos 2 pares y 2 impares', () => {
  const azar = azarCon(15);
  const decenas = new Set();
  const intrusos = { unaCifra: 0, lejano: 0 };
  for (const nivel of ['una-decena', 'decenas']) {
    for (let i = 0; i < MUCHOS; i++) {
      const { fichas, intruso } = nuevoReto('una-decena', nivel, [], azar);
      const grupo = fichas.filter((n) => n !== intruso);
      const d = decenaDe(grupo[0]);
      decenas.add(d);
      assert.ok(d >= 1 && d <= 9 && grupo.every((n) => decenaDe(n) === d));
      assert.equal(intruso % 10 !== 0, true, 'el intruso no es redondo');
      if (intruso < 10) intrusos.unaCifra++;
      else { assert.ok(Math.abs(decenaDe(intruso) - d) >= 2, `${fichas} / ${intruso}`); intrusos.lejano++; }
      assert.ok(fichas.filter(esPar).length >= 2 && fichas.filter((n) => !esPar(n)).length >= 2);
    }
  }
  assert.deepEqual([...decenas].sort(), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.ok(intrusos.unaCifra > 0 && intrusos.lejano > 0);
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
  const esperadas = { parejas: 'parejas', pares: 'ultima', 'una-decena': 'decena', decenas: 'decena', cien: 'decena' };
  for (const forma of FORMAS) {
    // El primer reto de cada tanda de números es de dibujos: se avanza hasta uno de la forma.
    let tanda = nuevaTanda({ azar, nivel: NIVEL_DE[forma] });
    while (tanda.reto.forma !== forma) tanda = avanzar(soltar(tanda, tanda.reto.intruso).tanda, azar);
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

test('un reto de dibujos dentro de un nivel de números es de otro nivel: no cuenta, ni él ni su pista', () => {
  const azar = azarCon(12);
  for (const nivel of NIVELES_INTRUSO.filter((n) => n !== 'dibujos')) {
    for (const retos of [3, 5, 8]) {
      let tanda = nuevaTanda({ azar, retos, nivel });
      assert.equal(tanda.reto.deOtroNivel, true, 'el primero es de dibujos');
      // Dos fallos en el reto de dibujos: no suman a la pista de la tanda.
      const otra = tanda.reto.fichas.find((f) => f !== tanda.reto.intruso);
      tanda = soltar(soltar(tanda, otra).tanda, otra).tanda;
      tanda = avanzar(soltar(tanda, tanda.reto.intruso).tanda, azar);
      assert.equal(tanda.conPista, 0);
      assert.equal(tanda.reto.deOtroNivel, false);
    }
  }
  const dibujos = nuevaTanda({ azar, retos: 5, nivel: 'dibujos' });
  assert.equal(dibujos.reto.deOtroNivel, false);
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
