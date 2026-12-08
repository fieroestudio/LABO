import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NIVELES } from '../../../src/datos/progreso.js';
import {
  asientosPista, avanzar, colocar, consigna, cuenta, faltan, mover, nuevaTanda, nuevoReto, paraTarjeta, PROPUESTAS, resultado, retoCompleto, retosHechos,
  REPARTO, sentados, siguienteJugada, tarjetasDe, totalRetos, vagonesDe,
} from '../../../src/juegos/sumas/logica.js';

function azarCon(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const NIVELES_SUMAS = NIVELES.sumas.lista;
const retoA = (tipo, a, b) => ({ tipo, a, b, hechos: 0, tarjetas: tarjetasDe({ tipo, a, b }), colocada: false, fallos: 0 });
const conReto = (reto) => ({ ...nuevaTanda({ azar: azarCon(1) }), reto });

test('la resta sale alguna vez: nunca la primera ni dos seguidas, en las tandas de 3, 5 y 8', () => {
  for (const [retos, tipos] of Object.entries(REPARTO)) {
    assert.equal(tipos.length, Number(retos));
    assert.equal(tipos[0], 'suma');
    assert.ok(tipos.some((t) => t === 'resta'));
    tipos.forEach((t, i) => assert.ok(!(t === 'resta' && tipos[i - 1] === 'resta')));
  }
  assert.deepEqual(REPARTO[3], ['suma', 'suma', 'resta']);
});

test('rangos de cada nivel con miles de retos', () => {
  const reglas = {
    'hasta-10-poco': { suma: (a, b) => b <= 3 && a + b <= 10, resta: (a, b) => b <= 2 && a <= 10 },
    'hasta-10': { suma: (a, b) => b <= 5 && a + b <= 10, resta: (a, b) => b <= 3 && a <= 10 },
    'pasar-10': { suma: (a, b) => a >= 6 && a <= 9 && b >= 2 && b <= 5 && a + b >= 11 && a + b <= 14, resta: (a, b) => a >= 11 && a <= 15 && a - b >= 10 },
    'hasta-20': { suma: (a, b) => b <= 9 && a + b <= 20 && a + b > 10, resta: (a, b) => a <= 18 && a - b < 10 && a > 10 },
  };
  assert.deepEqual(Object.keys(reglas), NIVELES_SUMAS);
  const azar = azarCon(7);
  for (const nivel of NIVELES_SUMAS) {
    for (const tipo of ['suma', 'resta']) {
      for (let i = 0; i < 2000; i++) {
        const { a, b } = nuevoReto(tipo, nivel, [], azar);
        assert.ok(a >= 1 && b >= 1 && resultado({ tipo, a, b }) >= 1, `${nivel} ${tipo} ${a} ${b}`);
        assert.ok(reglas[nivel][tipo](a, b), `${nivel} ${tipo} ${a} ${b}`);
      }
    }
  }
});

test('el nivel de por defecto es el primero y cada nivel pasa por la tanda', () => {
  assert.equal(NIVELES.sumas.porDefecto, 'hasta-10-poco');
  assert.equal(nuevaTanda({ azar: azarCon(3) }).nivel, 'hasta-10-poco');
  assert.throws(() => nuevaTanda({ nivel: 'raro' }), /desconocida/);
  assert.throws(() => nuevaTanda({ retos: 4 }), /desconocida/);
});

test('las tarjetas son tres, distintas, positivas y con la buena siempre dentro', () => {
  const azar = azarCon(11);
  for (const nivel of NIVELES_SUMAS) {
    for (const tipo of ['suma', 'resta']) {
      for (let i = 0; i < 500; i++) {
        const reto = nuevoReto(tipo, nivel, [], azar);
        assert.equal(new Set(reto.tarjetas).size, 3);
        assert.ok(reto.tarjetas.every((n) => n > 0));
        assert.ok(reto.tarjetas.includes(resultado(reto)));
        assert.deepEqual([...reto.tarjetas].sort(), [...tarjetasDe(reto)].sort());
      }
    }
  }
  assert.deepEqual(tarjetasDe(retoA('suma', 7, 4)), [11, 10, 12], 'uno menos (cuenta el de partida otra vez) y uno más');
  assert.deepEqual(tarjetasDe(retoA('resta', 9, 3)), [6, 7, 12], 'uno más y la suma');
});

test('sin retos repetidos en la tanda (mismo a y b)', () => {
  for (const retos of [3, 5, 8]) {
    for (let semilla = 1; semilla < 200; semilla++) {
      const azar = azarCon(semilla);
      let tanda = nuevaTanda({ azar, retos });
      const vistos = [];
      while (!tanda.terminada) {
        vistos.push(`${tanda.reto.a},${tanda.reto.b}`);
        tanda = avanzar(tanda, azar);
      }
      assert.equal(vistos.length, retos);
      assert.equal(new Set(vistos).size, retos);
    }
  }
});

test('subir no pasa de b y bajar no pasa de b; con el reto hecho no se mueve nada', () => {
  let t = conReto(retoA('suma', 7, 2));
  assert.equal(sentados(t.reto), 7);
  t = mover(t); t = mover(t);
  assert.equal(sentados(t.reto), 9);
  assert.equal(faltan(t.reto), 0);
  assert.equal(mover(t), t);
  let r = conReto(retoA('resta', 9, 3));
  for (let i = 0; i < 5; i++) r = mover(r);
  assert.equal(sentados(r.reto), 6);
  assert.equal(r.reto.hechos, 3);
  const hecha = colocar(r, 6).tanda;
  assert.equal(mover(hecha), hecha);
});

test('las tarjetas solo valen cuando han subido todos; una mala suma un fallo y la buena cierra el reto', () => {
  let t = conReto(retoA('suma', 7, 2));
  assert.equal(colocar(t, 9).acierto, false);
  assert.equal(colocar(t, 9).tanda, t, 'antes de subir no pasa nada');
  t = mover(mover(t));
  assert.ok(paraTarjeta(t));
  const mala = colocar(t, 10);
  assert.equal(mala.acierto, false);
  assert.equal(mala.tanda.reto.fallos, 1);
  assert.equal(retoCompleto(mala.tanda), false);
  const buena = colocar(mala.tanda, 9);
  assert.equal(buena.acierto, true);
  assert.ok(retoCompleto(buena.tanda));
  assert.equal(colocar(buena.tanda, 9).acierto, false, 'ya colocada');
  assert.equal(t.reto.fallos, 0, 'la tanda recibida no se toca');
});

test('segundo vagón: solo si en algún momento hay más de 10 sentados', () => {
  assert.equal(vagonesDe(retoA('suma', 6, 4)), 1);
  assert.equal(vagonesDe(retoA('suma', 6, 5)), 2);
  assert.equal(vagonesDe(retoA('resta', 10, 3)), 1);
  assert.equal(vagonesDe(retoA('resta', 11, 3)), 2);
});

test('la consigna dice lo que hay y lo que sube o baja, y luego pregunta; la cuenta lleva el signo menos', () => {
  const t = conReto(retoA('suma', 7, 4));
  assert.equal(consigna(t), 'HAY 7 · SUBEN 4');
  assert.equal(consigna(conReto(retoA('resta', 9, 3))), 'HAY 9 · BAJAN 3');
  assert.equal(consigna(conReto(retoA('suma', 7, 1))), 'HAY 7 · SUBE 1');
  assert.equal(consigna(conReto(retoA('resta', 9, 1))), 'HAY 9 · BAJA 1');
  let u = t;
  for (let i = 0; i < 4; i++) u = mover(u);
  assert.equal(consigna(u), '¿CUÁNTOS HAY?');
  assert.equal(cuenta(t.reto), '7 + 4 =');
  assert.equal(cuenta(retoA('resta', 9, 3)), '9 − 3 =');
});

test('pista: a los 2 fallos rodea los asientos movidos, nunca la tarjeta; antes no hay', () => {
  let t = mover(mover(conReto(retoA('suma', 7, 2))));
  assert.equal(asientosPista(t), null);
  t = colocar(colocar(t, 10).tanda, 8).tanda;
  assert.deepEqual(asientosPista(t), [7, 9]);
  let r = conReto(retoA('resta', 9, 3));
  for (let i = 0; i < 3; i++) r = mover(r);
  r = colocar(colocar(r, 7).tanda, 12).tanda;
  assert.deepEqual(asientosPista(r), [6, 9], 'los asientos por donde bajaron');
  assert.equal(asientosPista(colocar(r, 6).tanda), null, 'con el reto hecho no hay pista');
});

test('la mano fantasma enseña subir, bajar y luego la tarjeta buena', () => {
  let t = conReto(retoA('suma', 7, 1));
  assert.deepEqual(siguienteJugada(t), { tipo: 'subir' });
  assert.deepEqual(siguienteJugada(conReto(retoA('resta', 9, 1))), { tipo: 'bajar' });
  t = mover(t);
  assert.deepEqual(siguienteJugada(t), { tipo: 'tarjeta', valor: 8 });
  assert.equal(siguienteJugada(colocar(t, 8).tanda), null);
});

test('la tanda avanza, cuenta las pistas y termina', () => {
  const azar = azarCon(5);
  let tanda = nuevaTanda({ azar, retos: 3 });
  assert.equal(totalRetos(tanda), 3);
  assert.equal(retosHechos(tanda), 0);
  assert.ok(PROPUESTAS.includes(tanda.propuesta));
  for (let i = 0; i < 3; i++) {
    while (!paraTarjeta(tanda)) tanda = mover(tanda);
    const total = resultado(tanda.reto);
    if (i === 1) tanda = colocar(colocar(tanda, total + 100).tanda, total + 101).tanda; // dos fallos: este reto lleva pista
    tanda = colocar(tanda, total).tanda;
    assert.equal(retosHechos(tanda), i + 1);
    tanda = avanzar(tanda, azar);
  }
  assert.ok(tanda.terminada);
  assert.equal(tanda.conPista, 1);
});
