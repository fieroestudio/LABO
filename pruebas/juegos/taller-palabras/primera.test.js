import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMPLETA } from '../../../src/juegos/taller-palabras/completa.js';
import { palabrasConDibujo } from '../../../src/juegos/taller-palabras/dibujos/index.js';
import {
  avanzar, colocar, nuevaTandaPrimera, nuevoRetoPrimera, pista, retoCompleto, siguienteJugada,
} from '../../../src/juegos/taller-palabras/logica.js';
import { PALABRAS } from '../../../src/juegos/taller-palabras/palabras.js';
import { FORMA, LETRAS, PRIMERA, SONIDO, suenaIgual, textoDe, trampasDe } from '../../../src/juegos/taller-palabras/primera.js';

function azarCon(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const NIVELES = ['facil', 'dificil'];
const SEMILLAS = Array.from({ length: 60 }, (_, i) => i + 1);
const sinTilde = (texto) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const palabra = (clave) => PRIMERA.find((p) => p.clave === clave);

test('los datos: 75 palabras (60 del Taller y 15 nuevas), claves únicas sin tilde, y todas con dibujo', () => {
  assert.equal(PRIMERA.length, 75);
  assert.equal(new Set(PRIMERA.map((p) => p.clave)).size, 75);
  const conDibujo = new Set(palabrasConDibujo());
  for (const { clave, texto, nunca } of PRIMERA) {
    assert.match(clave, /^[A-Z]+$/);
    assert.equal(sinTilde(texto), clave, `${clave}: el texto con tildes es la clave`);
    assert.ok(conDibujo.has(clave), `${clave}: sin dibujo`);
    assert.match(nunca, /^[A-Z]*$/);
    assert.ok(!nunca.includes(clave[0]), `${clave}: la buena no puede ser de las prohibidas`);
  }
  assert.equal(textoDe('AVION'), 'AVIÓN');
});

test('las 11 del Taller cuya primera letra no se oye no están; las 15 nuevas no están en el Taller ni en Completa', () => {
  for (const sin of 'HUEVO HELADO HOJA CEBRA CERDO VELA VASO VACA QUESO LLAVE JIRAFA'.split(' ')) assert.ok(!palabra(sin), sin);
  const delTaller = new Set(PALABRAS.map((p) => p.texto));
  const nuevas = PRIMERA.filter((p) => !delTaller.has(p.clave));
  assert.equal(nuevas.length, 15);
  for (const { clave } of nuevas) assert.ok(!COMPLETA.some((p) => p.texto === clave), `${clave} no está en Completa`);
  assert.equal(PRIMERA.filter((p) => delTaller.has(p.clave)).length, 60);
});

test('ninguna palabra empieza por una letra que se escriba sin oírse (H) ni ambigua (J, K, Q, V, W, Y, Z) ni con LL', () => {
  for (const { clave } of PRIMERA) assert.doesNotMatch(clave, /^(H|J|K|Q|V|W|Y|Z|LL)/, clave);
});

test('suenaIgual: lo que se escribe distinto pero suena igual al principio', () => {
  assert.ok(suenaIgual('B', 'V', 'O') && suenaIgual('V', 'B', 'A'));
  assert.ok(suenaIgual('C', 'K', 'A') && suenaIgual('C', 'Q', 'O') && suenaIgual('K', 'C', 'A'));
  assert.ok(!suenaIgual('C', 'Z', 'A')); // CA no suena como ZA
  assert.ok(suenaIgual('C', 'Z', 'E') && suenaIgual('C', 'S', 'I') && !suenaIgual('C', 'K', 'E'));
  assert.ok(suenaIgual('S', 'Z', 'O') && suenaIgual('S', 'C', 'O') && suenaIgual('Z', 'S', 'A'));
  assert.ok(suenaIgual('G', 'J', 'E') && !suenaIgual('G', 'J', 'A'));
  assert.ok(suenaIgual('I', 'Y', 'G') && suenaIgual('A', 'H', 'V'));
  assert.ok(!suenaIgual('P', 'B', 'E') && !suenaIgual('A', 'E', 'R') && !suenaIgual('B', 'D', 'O'));
});

test('las tablas de sonido y de forma son simétricas y solo usan letras de la bandeja (más Q, V y W por la forma)', () => {
  for (const tabla of [SONIDO, FORMA]) {
    for (const [a, otras] of Object.entries(tabla)) {
      for (const b of otras) assert.ok(tabla[b].includes(a), `${a}–${b} no es simétrica`);
      assert.ok(a !== 'H' && otras.every((b) => b !== a));
    }
  }
  for (const letra of Object.keys(SONIDO)) assert.ok(LETRAS.includes(letra), letra);
  for (const letra of Object.keys(FORMA)) assert.ok(`${LETRAS}QVW`.includes(letra), letra);
  for (const [a, otras] of Object.entries(SONIDO)) for (const b of otras) assert.ok(!suenaIgual(a, b, 'A') && !suenaIgual(a, b, 'E'), `${a}–${b} suena igual`);
});

test('regla de oro: tres letras distintas, la buena está y ninguna trampa suena igual ni es de las prohibidas; cada nivel su tipo de trampa', () => {
  for (const nivel of NIVELES) {
    for (const p of PRIMERA) {
      const buena = p.clave[0];
      for (const semilla of SEMILLAS) {
        const reto = nuevoRetoPrimera(p.clave, nivel, azarCon(semilla));
        const letras = reto.bandeja.map((f) => f.letra);
        assert.equal(letras.length, 3, p.clave);
        assert.equal(new Set(letras).size, 3, `${p.clave} ${nivel}: letras repetidas`);
        assert.ok(letras.includes(buena), `${p.clave}: falta la buena`);
        assert.deepEqual(reto.huecos, [null]);
        const trampas = letras.filter((l) => l !== buena);
        for (const t of trampas) {
          assert.ok(!suenaIgual(buena, t, p.clave[1]), `${p.clave} ${nivel}: ${t} suena igual que ${buena}`);
          assert.ok(!p.nunca.includes(t), `${p.clave}: ${t} está en «nunca»`);
          assert.notEqual(t, 'H');
        }
        const [sonido, otra] = trampasDe(p, nivel, azarCon(semilla));
        assert.ok(SONIDO[buena].includes(sonido), `${p.clave}: ${sonido} no se parece al oído a ${buena}`);
        if (nivel === 'dificil') assert.ok(FORMA[buena].includes(otra), `${p.clave}: ${otra} no se parece de forma a ${buena}`);
        else assert.ok(!SONIDO[buena].includes(otra) && !FORMA[buena].includes(otra), `${p.clave}: ${otra} no es lejana`);
        assert.deepEqual(trampas.sort(), [sonido, otra].sort());
      }
    }
  }
});

test('la letra de sonido parecido de cada palabra (y la de forma, en difícil) existe aunque se descarten las prohibidas', () => {
  for (const p of PRIMERA) for (const nivel of NIVELES) assert.doesNotThrow(() => trampasDe(p, nivel, Math.random), `${p.clave} ${nivel}`);
});

test('una tanda: los retos que pide el ajuste (3, 5 u 8), palabras distintas y un reto armado en cada nivel', () => {
  for (const nivel of NIVELES) {
    for (const retos of [3, 5, 8]) {
      const tanda = nuevaTandaPrimera({ nivel, retos, azar: azarCon(retos) });
      assert.equal(tanda.modo, 'primera');
      assert.equal(tanda.palabras.length, retos);
      assert.equal(new Set(tanda.palabras).size, retos);
      assert.equal(tanda.nivel, nivel);
      assert.equal(tanda.indice, 0);
      assert.equal(tanda.vistas.length, retos);
      for (const clave of tanda.palabras) assert.ok(palabra(clave), clave);
      assert.ok(tanda.reto.bandeja.some((f) => f.letra === tanda.palabras[0][0]));
      assert.equal(tanda.conPista, 0);
    }
  }
});

test('el mazo de vistas: no repite palabras hasta haber visto las 75', () => {
  let vistas = [];
  const vistasTodas = new Set();
  for (let i = 0; i < 15; i++) { // 15 tandas de 5 = 75 palabras
    const tanda = nuevaTandaPrimera({ retos: 5, vistas, azar: azarCon(i + 1) });
    for (const clave of tanda.palabras) {
      assert.ok(!vistasTodas.has(clave), `${clave} repetida antes de acabar la vuelta`);
      vistasTodas.add(clave);
    }
    vistas = tanda.vistas;
  }
  assert.equal(vistasTodas.size, 75);
});

test('colocar: solo la primera letra vale; un fallo suma uno; a 2 fallos hay pista; acertar completa el reto', () => {
  let tanda = nuevaTandaPrimera({ nivel: 'dificil', retos: 3, azar: azarCon(7) });
  const buena = tanda.palabras[0][0];
  const mala = tanda.reto.bandeja.find((f) => f.letra !== buena);
  const ficha = tanda.reto.bandeja.find((f) => f.letra === buena);
  assert.equal(pista(tanda), null);
  let r = colocar(tanda, mala.id, 0);
  assert.equal(r.acierto, false);
  assert.equal(r.tanda.reto.fallos, 1);
  assert.equal(pista(r.tanda), null);
  r = colocar(r.tanda, mala.id, 0);
  assert.equal(r.tanda.reto.fallos, 2);
  assert.equal(pista(r.tanda), 0); // el hueco: la pantalla decide si rodea ESCUCHAR o el hueco; nunca la letra
  assert.deepEqual(siguienteJugada(r.tanda), { hueco: 0, ficha: ficha.id });
  tanda = r.tanda;
  r = colocar(tanda, ficha.id, 0);
  assert.equal(r.acierto, true);
  assert.equal(retoCompleto(r.tanda), true);
  assert.equal(r.tanda.reto.bandeja.length, 2);
  assert.equal(r.tanda.reto.conPista, true);
});

test('avanzar: el reto siguiente es de la palabra que toca, y la tanda acaba tras el último con las pistas contadas', () => {
  let tanda = nuevaTandaPrimera({ retos: 3, azar: azarCon(3) });
  const buena = (t) => t.palabras[t.indice][0];
  for (let i = 0; i < 3; i++) {
    const letra = tanda.reto.bandeja.find((f) => f.letra === buena(tanda));
    tanda = colocar(tanda, letra.id, 0).tanda;
    tanda = avanzar(tanda, azarCon(i + 10));
    if (i < 2) {
      assert.equal(tanda.terminada, false);
      assert.equal(tanda.indice, i + 1);
      assert.equal(tanda.reto.bandeja.length, 3);
      assert.ok(tanda.reto.bandeja.some((f) => f.letra === buena(tanda)));
    }
  }
  assert.equal(tanda.terminada, true);
  assert.equal(tanda.conPista, 0);
});
