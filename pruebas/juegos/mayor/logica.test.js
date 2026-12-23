import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NIVELES } from '../../../src/datos/progreso.js';
import {
  asientosPista, avanzar, cifrasPista, consigna, DIFICILES, esTrampa, marca, nuevaTanda, nuevoReto, PROPUESTAS, RANGO, REPARTO, retoCompleto, retosHechos, retosPropios, SIGNOS,
  siguienteJugada, soltar, totalRetos,
} from '../../../src/juegos/mayor/logica.js';

function azarCon(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const NIVELES_MAYOR = NIVELES.mayor.lista;
const TAMANOS = [3, 5, 8];
const MUCHAS = 2000;
const signoDe = (a, b) => (a > b ? '>' : a < b ? '<' : '=');

// Una tanda entera de principio a fin: devuelve sus retos.
function jugar(opciones, azar) {
  let tanda = nuevaTanda({ ...opciones, azar });
  const retos = [tanda.reto];
  while (true) {
    tanda = avanzar(tanda, azar);
    if (tanda.terminada) return { retos, tanda };
    retos.push(tanda.reto);
  }
}

test('el nivel por defecto es CON VAGONES, hay cuatro niveles y cada uno tiene su rango', () => {
  assert.equal(NIVELES.mayor.porDefecto, 'vagones');
  assert.deepEqual(NIVELES_MAYOR, ['vagones', 'hasta-29', 'decenas', 'cien']);
  assert.deepEqual(Object.keys(RANGO), NIVELES_MAYOR);
  assert.deepEqual(Object.keys(REPARTO).map(Number), TAMANOS);
});

test('cada reto: el signo bueno coincide con la comparación y los números caen en el rango del nivel', () => {
  const azar = azarCon(3);
  for (const nivel of NIVELES_MAYOR) {
    const [desde, hasta] = RANGO[nivel];
    for (const retos of TAMANOS) {
      for (let i = 0; i < MUCHAS / 10; i++) {
        for (const { a, b, signo } of jugar({ retos, nivel }, azar).retos) {
          assert.equal(signo, signoDe(a, b), `${nivel}: ${a} ${signo} ${b}`);
          assert.ok(a >= desde && a <= hasta && b >= desde && b <= hasta, `${nivel}: ${a}, ${b}`);
        }
      }
    }
  }
});

test('cuántos = por tanda: 3 retos 0 o 1, 5 retos 1, 8 retos 2; nunca el primero', () => {
  const azar = azarCon(5);
  const vistos = { 3: new Set(), 5: new Set(), 8: new Set() };
  for (const nivel of NIVELES_MAYOR) {
    for (const retos of TAMANOS) {
      for (let i = 0; i < MUCHAS / 10; i++) {
        const { retos: hechos } = jugar({ retos, nivel }, azar);
        const iguales = hechos.filter((r) => r.signo === '=').length;
        const [minimo, maximo] = REPARTO[retos];
        assert.ok(iguales >= minimo && iguales <= maximo, `${retos} retos: ${iguales}`);
        assert.notEqual(hechos[0].signo, '=');
        vistos[retos].add(iguales);
      }
    }
  }
  assert.deepEqual([...vistos[3]].sort(), [0, 1]);
});

test('el resto se reparte entre > y < con uno de diferencia como mucho, y nunca salen tres seguidos iguales', () => {
  const azar = azarCon(7);
  for (const retos of TAMANOS) {
    for (let i = 0; i < MUCHAS; i++) {
      const signos = nuevaTanda({ retos, azar }).signos;
      assert.equal(signos.length, retos);
      assert.ok(signos.every((s) => SIGNOS.includes(s)));
      const [mayores, menores] = ['>', '<'].map((s) => signos.filter((x) => x === s).length);
      assert.ok(Math.abs(mayores - menores) <= 1, signos.join(' '));
      signos.forEach((s, j) => assert.ok(!(j >= 2 && s === signos[j - 1] && s === signos[j - 2]), `tres seguidos: ${signos.join(' ')}`));
    }
  }
});

test('el mismo par no sale dos veces en una tanda', () => {
  const azar = azarCon(9);
  for (const nivel of NIVELES_MAYOR) {
    for (let i = 0; i < 300; i++) {
      const pares = jugar({ retos: 8, nivel }, azar).retos.map(({ a, b }) => [Math.min(a, b), Math.max(a, b)].join(','));
      assert.equal(new Set(pares).size, pares.length, `${nivel}: ${pares}`);
    }
  }
});

test('DECENAS: casi todos los retos distintos llevan trampa (el menor con las unidades más altas, o cifras al revés)', () => {
  const azar = azarCon(11);
  let distintos = 0;
  let trampas = 0;
  for (let i = 0; i < MUCHAS; i++) {
    for (const { a, b, signo } of jugar({ retos: 8, nivel: 'decenas' }, azar).retos) {
      if (signo === '=') continue;
      distintos++;
      if (esTrampa(a, b)) trampas++;
    }
  }
  assert.ok(trampas / distintos > 0.6, `${trampas} de ${distintos}`);
});

test('PASAR 100: salen retos que cruzan el 100 y el 110, y el 99 y el 101 aparecen', () => {
  const azar = azarCon(13);
  const vistos = new Set();
  for (let i = 0; i < MUCHAS; i++) {
    for (const { a, b } of jugar({ retos: 8, nivel: 'cien' }, azar).retos) {
      const [menor, mayor] = [Math.min(a, b), Math.max(a, b)];
      if (menor < 100 && mayor >= 100) vistos.add('cruza100');
      if (menor < 110 && mayor >= 110 && menor >= 100) vistos.add('cruza110');
      if (a === 99 || b === 99) vistos.add('99');
      if (a === 101 || b === 101) vistos.add('101');
    }
  }
  assert.deepEqual([...vistos].sort(), ['101', '99', 'cruza100', 'cruza110']);
});

test('CON VAGONES: el = nunca es 0 = 0 y el vagón más lleno llega a 10', () => {
  const azar = azarCon(15);
  const mayores = new Set();
  for (let i = 0; i < MUCHAS; i++) {
    for (const { a, b, signo } of jugar({ retos: 8, nivel: 'vagones' }, azar).retos) {
      if (signo === '=') assert.ok(a >= 1);
      mayores.add(Math.max(a, b));
    }
  }
  assert.ok(mayores.has(10));
});

test('esTrampa: 29 y 31 sí, 34 y 43 sí, 24 y 28 no, 12 y 25 no', () => {
  assert.ok(esTrampa(29, 31) && esTrampa(31, 29));
  assert.ok(esTrampa(34, 43));
  assert.ok(!esTrampa(24, 28));
  assert.ok(!esTrampa(12, 25));
  assert.ok(esTrampa(99, 101));
});

test('soltar: el signo bueno cuela; uno malo suma un fallo; con el reto hecho no pasa nada', () => {
  const tanda = { ...nuevaTanda({ retos: 3, azar: azarCon(1) }) };
  const malo = SIGNOS.find((s) => s !== tanda.reto.signo);
  const { tanda: fallada, acierto } = soltar(tanda, malo);
  assert.ok(!acierto);
  assert.equal(fallada.reto.fallos, 1);
  assert.ok(!retoCompleto(fallada));
  const { tanda: hecha, acierto: bueno } = soltar(fallada, tanda.reto.signo);
  assert.ok(bueno && retoCompleto(hecha));
  assert.equal(hecha.reto.fallos, 1);
  assert.deepEqual(soltar(hecha, malo), { tanda: hecha, acierto: false });
  assert.equal(soltar(tanda, 'x').acierto, false);
});

test('las cifras de la pista: la primera distinta, las que sobran, o todas si son iguales', () => {
  assert.deepEqual(cifrasPista(29, 31), { a: [0], b: [0] });
  assert.deepEqual(cifrasPista(24, 28), { a: [1], b: [1] });
  assert.deepEqual(cifrasPista(34, 43), { a: [0], b: [0] });
  assert.deepEqual(cifrasPista(9, 15), { a: [], b: [0] });
  assert.deepEqual(cifrasPista(15, 9), { a: [0], b: [] });
  assert.deepEqual(cifrasPista(101, 99), { a: [0], b: [] });
  assert.deepEqual(cifrasPista(100, 109), { a: [2], b: [2] });
  assert.deepEqual(cifrasPista(101, 110), { a: [1], b: [1] });
  assert.deepEqual(cifrasPista(7, 7), { a: [0], b: [0] });
  assert.deepEqual(cifrasPista(105, 105), { a: [0, 1, 2], b: [0, 1, 2] });
});

test('las cifras de la pista, en miles de retos: dentro del número y nunca vacías para los dos a la vez', () => {
  const azar = azarCon(17);
  for (const nivel of ['hasta-29', 'decenas', 'cien']) {
    for (let i = 0; i < 300; i++) {
      for (const { a, b } of jugar({ retos: 8, nivel }, azar).retos) {
        const p = cifrasPista(a, b);
        assert.ok(p.a.length + p.b.length > 0);
        assert.ok(p.a.every((j) => j < String(a).length) && p.b.every((j) => j < String(b).length));
      }
    }
  }
});

test('los asientos de la pista: los pasajeros que sobran del vagón más lleno; si son iguales, todos', () => {
  assert.deepEqual(asientosPista(7, 4), { a: [4, 5, 6], b: [] });
  assert.deepEqual(asientosPista(4, 7), { a: [], b: [4, 5, 6] });
  assert.deepEqual(asientosPista(10, 0), { a: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], b: [] });
  assert.deepEqual(asientosPista(3, 3), { a: [0, 1, 2], b: [0, 1, 2] });
});

test('la marca: nada hasta 2 fallos; luego asientos (vagones) o cifras; nunca dice el signo; con el reto hecho se enciende', () => {
  const base = { a: 7, b: 4, signo: '>', fallos: 0, colocada: false };
  const marcaDe = (nivel, extra) => marca({ reto: { ...base, nivel, ...extra } });
  assert.equal(marcaDe('vagones', {}), null);
  assert.equal(marcaDe('vagones', { fallos: 1 }), null);
  assert.deepEqual(marcaDe('vagones', { fallos: 2 }), { tipo: 'asientos', a: [4, 5, 6], b: [] });
  assert.deepEqual(marcaDe('hasta-29', { fallos: 2, a: 24, b: 28 }), { tipo: 'cifras', a: [1], b: [1] });
  assert.deepEqual(marcaDe('decenas', { colocada: true, a: 29, b: 31 }), { tipo: 'cifras', a: [0], b: [0] });
  assert.ok(!('signo' in marcaDe('vagones', { fallos: 3 })));
});

test('la mano enseña el signo bueno y no enseña nada con el reto hecho', () => {
  const { reto } = nuevaTanda({ retos: 3, azar: azarCon(2) });
  assert.deepEqual(siguienteJugada({ reto }), { tipo: 'signo', valor: reto.signo });
  assert.equal(siguienteJugada({ reto: { ...reto, colocada: true } }), null);
});

test('una tanda se juega de principio a fin: 3, 5 y 8 retos, y termina solo cuando se pide avanzar tras el último', () => {
  for (const retos of TAMANOS) {
    const azar = azarCon(retos);
    let tanda = nuevaTanda({ retos, azar });
    assert.equal(totalRetos(tanda), retos);
    for (let i = 0; i < retos; i++) {
      assert.equal(tanda.indice, i);
      assert.equal(retosHechos(tanda), i);
      assert.ok(!tanda.terminada);
      tanda = { ...tanda, ...soltar(tanda, tanda.reto.signo).tanda };
      assert.equal(retosHechos(tanda), i + 1);
      tanda = avanzar(tanda, azar);
    }
    assert.ok(tanda.terminada);
  }
});

test('conPista cuenta los retos con pista (un reto con 3 fallos cuenta una vez)', () => {
  const azar = azarCon(21);
  let tanda = nuevaTanda({ retos: 3, azar });
  const fallar = (t, veces) => { let r = t; for (let i = 0; i < veces; i++) r = soltar(r, SIGNOS.find((s) => s !== r.reto.signo)).tanda; return r; };
  tanda = avanzar({ ...soltar(fallar(tanda, 3), tanda.reto.signo).tanda }, azar);
  assert.equal(tanda.conPista, 1);
  tanda = avanzar({ ...soltar(fallar(tanda, 1), tanda.reto.signo).tanda }, azar);
  assert.equal(tanda.conPista, 1);
});

test('la consigna y las propuestas; una tanda desconocida da error', () => {
  assert.equal(consigna(), 'PON EL SIGNO');
  assert.ok(PROPUESTAS.length >= 3 && PROPUESTAS.every((p) => p === p.toUpperCase()));
  assert.throws(() => nuevaTanda({ retos: 4 }));
  assert.throws(() => nuevaTanda({ retos: 3, nivel: 'imposible' }));
  assert.equal(nuevoReto('=', 'vagones', [], azarCon(1)).a, nuevoReto('=', 'vagones', [], azarCon(1)).b);
});

// ---------- retos del nivel siguiente (solo cuando le va bien) ----------

test('sin `conDificiles` ninguno es de otro nivel; en PASAR 100 tampoco hay (no hay nivel siguiente)', () => {
  const azar = azarCon(31);
  for (const nivel of NIVELES_MAYOR) {
    for (const retos of TAMANOS) {
      for (let i = 0; i < 200; i++) {
        const { retos: hechos, tanda } = jugar({ retos, nivel, conDificiles: nivel === 'cien' }, azar);
        assert.ok(hechos.every((r) => r.nivel === nivel && !r.deOtroNivel), `${nivel}`);
        assert.equal(retosPropios(tanda), retos);
      }
    }
  }
});

test('con `conDificiles`: 1 en 3 y en 5, 2 en 8; nunca el primero, nunca con =, en 8 nunca seguidos; son del nivel siguiente', () => {
  const azar = azarCon(32);
  for (const nivel of ['vagones', 'hasta-29', 'decenas']) {
    const arriba = NIVELES_MAYOR[NIVELES_MAYOR.indexOf(nivel) + 1];
    for (const retos of TAMANOS) {
      for (let i = 0; i < MUCHAS; i++) {
        const { retos: hechos, tanda } = jugar({ retos, nivel, conDificiles: true }, azar);
        const dificiles = hechos.map((r, n) => (r.deOtroNivel ? n : -1)).filter((n) => n >= 0);
        assert.equal(dificiles.length, DIFICILES[retos], `${nivel} ${retos}`);
        assert.ok(!dificiles.includes(0));
        assert.ok(dificiles.every((n) => hechos[n].signo !== '=' && hechos[n].nivel === arriba));
        assert.ok(dificiles.every((n, k) => k === 0 || n - dificiles[k - 1] > 1));
        assert.ok(hechos.every((r, n) => dificiles.includes(n) || r.nivel === nivel));
        const [desde, hasta] = RANGO[arriba];
        assert.ok(dificiles.every((n) => hechos[n].a >= desde && hechos[n].a <= hasta && hechos[n].b >= desde && hechos[n].b <= hasta));
        assert.equal(retosPropios(tanda), retos - DIFICILES[retos]);
        assert.ok(!hechos.some((_, n) => n >= 2 && [0, 1, 2].every((k) => hechos[n - k].signo === hechos[n].signo)), 'tres signos seguidos');
      }
    }
  }
});

test('el reto difícil de CON VAGONES es de HASTA 29: su marca es de cifras, no de asientos', () => {
  const azar = azarCon(33);
  const { retos } = jugar({ retos: 8, nivel: 'vagones', conDificiles: true }, azar);
  for (const reto of retos) assert.equal(marca({ reto: { ...reto, fallos: 2 } }).tipo, reto.deOtroNivel ? 'cifras' : 'asientos');
});

test('un reto difícil no cuenta para la dificultad automática: ni él ni su pista', () => {
  const azar = azarCon(34);
  let tanda = nuevaTanda({ retos: 3, nivel: 'hasta-29', conDificiles: true, azar });
  const fallar = (t) => { let r = t; for (let i = 0; i < 2; i++) r = soltar(r, SIGNOS.find((s) => s !== r.reto.signo)).tanda; return r; };
  while (!tanda.terminada) {
    const difícil = tanda.reto.deOtroNivel;
    const antes = tanda.conPista;
    tanda = avanzar(soltar(fallar(tanda), tanda.reto.signo).tanda, azar);
    assert.equal(tanda.conPista, difícil ? antes : antes + 1);
  }
  assert.equal(tanda.conPista, 2);
  assert.equal(retosPropios(tanda), 2);
});
