import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMPLETA } from '../../../src/juegos/taller-palabras/completa.js';
import { palabrasConDibujo } from '../../../src/interfaz/dibujos/index.js';
import {
  avanzar, colocar, DISTINTOS, elegirPalabras, nuevaTandaPrimera, nuevoRetoPrimera, pista, posicionesDistintas, retoCompleto, siguienteJugada, totalRetos,
} from '../../../src/juegos/taller-palabras/logica.js';
import { NIVELES as NIVELES_PROGRESO, siguienteProgreso } from '../../../src/datos/progreso.js';
import { resumenTanda } from '../../../src/interfaz/pista.js';
import { PALABRAS } from '../../../src/juegos/taller-palabras/palabras.js';
import { FORMA, LETRAS, ORTOGRAFIA, PRIMERA, SONIDO, suenaIgual, textoDe, TRAMPAS, trampasDe } from '../../../src/juegos/taller-palabras/primera.js';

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
const TAMANO = { facil: 6, dificil: 8, ortografia: 8 }; // letras en la bandeja

test('los datos: 79 palabras de oído (60 del Taller y 19 nuevas), claves únicas sin tilde, y todas con dibujo', () => {
  assert.equal(PRIMERA.length, 79);
  assert.equal(new Set(PRIMERA.map((p) => p.clave)).size, 79);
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

test('las 11 del Taller cuya primera letra no se oye no están; las 19 nuevas no están en el Taller ni en Completa', () => {
  for (const sin of 'HUEVO HELADO HOJA CEBRA CERDO VELA VASO VACA QUESO LLAVE JIRAFA'.split(' ')) assert.ok(!palabra(sin), sin);
  const delTaller = new Set(PALABRAS.map((p) => p.texto));
  const nuevas = PRIMERA.filter((p) => !delTaller.has(p.clave));
  assert.equal(nuevas.length, 19);
  for (const { clave } of nuevas) assert.ok(!COMPLETA.some((p) => p.texto === clave), `${clave} no está en Completa`);
  assert.equal(PRIMERA.filter((p) => delTaller.has(p.clave)).length, 60);
});

test('ninguna palabra empieza por una letra que se escriba sin oírse (H) ni ambigua (J, K, Q, V, W, Y, Z) ni con LL', () => {
  for (const { clave } of PRIMERA) assert.doesNotMatch(clave, /^(H|J|K|Q|V|W|Y|Z|LL)/, clave);
});

test('ortografía: 18 palabras con dibujo, texto con tildes, gemela que suena igual y que no es ella misma; sin LLAVE ni QUESO', () => {
  assert.equal(ORTOGRAFIA.length, 18);
  assert.equal(new Set(ORTOGRAFIA.map((p) => p.clave)).size, 18);
  const conDibujo = new Set(palabrasConDibujo());
  for (const { clave, texto, gemela, nunca } of ORTOGRAFIA) {
    assert.ok(conDibujo.has(clave), `${clave}: sin dibujo`);
    assert.equal(sinTilde(texto), clave);
    assert.notEqual(gemela, clave[0]);
    assert.ok(!nunca.includes(gemela));
    if (clave[0] === 'H') assert.match(gemela, /[AEIOU]/, `${clave}: la H se oye como la vocal que sigue`);
    else assert.ok(suenaIgual(clave[0], gemela, clave[1]), `${clave}: ${gemela} no suena igual que ${clave[0]}`);
  }
  for (const p of ['LLAVE', 'QUESO']) assert.ok(!ORTOGRAFIA.some((o) => o.clave === p), p);
  for (const nueva of ['HUCHA', 'HORMIGA', 'HUESO', 'HELICOPTERO', 'VOLCAN', 'VENTANA']) assert.ok(ORTOGRAFIA.some((o) => o.clave === nueva), nueva);
  assert.equal(textoDe('HELICOPTERO'), 'HELICÓPTERO');
  assert.equal(textoDe('VOLCAN'), 'VOLCÁN');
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

test('regla de oro: 6 letras en FÁCIL y 8 en DIFÍCIL, distintas; la buena está y ninguna trampa suena igual ni es de las prohibidas', () => {
  for (const nivel of NIVELES) {
    for (const p of PRIMERA) {
      const buena = p.clave[0];
      for (const semilla of SEMILLAS) {
        const reto = nuevoRetoPrimera(p.clave, nivel, azarCon(semilla));
        const letras = reto.bandeja.map((f) => f.letra);
        assert.equal(letras.length, TAMANO[nivel], p.clave);
        assert.equal(new Set(letras).size, letras.length, `${p.clave} ${nivel}: letras repetidas`);
        assert.ok(letras.includes(buena), `${p.clave}: falta la buena`);
        assert.deepEqual(reto.huecos, [null]);
        assert.equal(reto.deOtroNivel, false);
        const trampas = letras.filter((l) => l !== buena);
        for (const t of trampas) {
          assert.ok(!suenaIgual(buena, t, p.clave[1]), `${p.clave} ${nivel}: ${t} suena igual que ${buena}`);
          assert.ok(!p.nunca.includes(t), `${p.clave}: ${t} está en «nunca»`);
          assert.notEqual(t, 'H');
        }
        assert.deepEqual(trampas.sort(), trampasDe(p, nivel, azarCon(semilla)).sort());
        assert.ok(trampas.some((t) => SONIDO[buena].includes(t)), `${p.clave} ${nivel}: sin trampa de sonido`);
        const parecidas = trampas.filter((t) => SONIDO[buena].includes(t) || FORMA[buena].includes(t));
        if (nivel === 'dificil') {
          assert.ok(parecidas.length >= 2 && trampas.some((t) => FORMA[buena].includes(t)), `${p.clave}: DIFÍCIL lleva una de sonido y otra de forma`);
          assert.ok(parecidas.length <= 4);
        } else assert.equal(parecidas.length, 1, `${p.clave}: FÁCIL lleva una parecida y cuatro lejanas`);
      }
    }
  }
});

test('ortografía: la buena, su gemela y seis que no suenan igual que ninguna de las dos; solo una suena como la buena', () => {
  for (const p of ORTOGRAFIA) {
    for (const semilla of SEMILLAS) {
      const reto = nuevoRetoPrimera(p.clave, 'ortografia', azarCon(semilla), 'dificil');
      const letras = reto.bandeja.map((f) => f.letra);
      assert.equal(letras.length, 8, p.clave);
      assert.equal(new Set(letras).size, 8, `${p.clave}: letras repetidas`);
      assert.ok(letras.includes(p.clave[0]) && letras.includes(p.gemela), p.clave);
      assert.deepEqual(reto.gemelas, [p.clave[0], p.gemela]);
      assert.equal(reto.tipo, 'ortografia');
      assert.equal(reto.deOtroNivel, true);
      const otras = letras.filter((l) => l !== p.clave[0] && l !== p.gemela);
      for (const l of otras) {
        assert.ok(!suenaIgual(p.clave[0], l, p.clave[1]) && !suenaIgual(p.gemela, l, p.clave[1]), `${p.clave}: ${l} suena igual que la buena o la gemela`);
        assert.ok(!p.nunca.includes(l) && l !== 'H', `${p.clave}: ${l}`);
      }
    }
  }
});

test('cada palabra tiene su trampa de sonido (y la de forma, en difícil) aunque se descarten las prohibidas', () => {
  for (const p of PRIMERA) for (const nivel of NIVELES) assert.doesNotThrow(() => trampasDe(p, nivel, Math.random), `${p.clave} ${nivel}`);
  assert.equal(TRAMPAS.facil + 1, 6);
  assert.equal(TRAMPAS.dificil + 1, 8);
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
      assert.ok(tanda.reto.bandeja.some((f) => f.letra === tanda.palabras[0][0]));
      assert.equal(tanda.conPista, 0);
      assert.equal(tanda.tipos.length, retos);
    }
  }
});

test('el mazo de vistas: no repite palabras mientras quedan sin ver de otras iniciales', () => {
  let vistas = [];
  const vistasTodas = new Set();
  for (let i = 0; i < 10; i++) { // 10 tandas de 5 = 50 palabras de 79
    const tanda = nuevaTandaPrimera({ retos: 5, vistas, azar: azarCon(i + 1) });
    for (const clave of tanda.palabras) {
      assert.ok(!vistasTodas.has(clave), `${clave} repetida antes de acabar la vuelta`);
      vistasTodas.add(clave);
    }
    vistas = tanda.vistas;
  }
  assert.equal(vistasTodas.size, 50);
});

test('los distintos: 1 en 3 y en 5, 2 en 8; nunca el primero; en 8 nunca seguidos', () => {
  assert.deepEqual(DISTINTOS, { 3: 1, 5: 1, 8: 2 });
  for (const retos of [3, 5, 8]) {
    for (const semilla of SEMILLAS) {
      const posiciones = posicionesDistintas(retos, azarCon(semilla));
      assert.equal(posiciones.length, DISTINTOS[retos]);
      assert.ok(posiciones.every((p) => p >= 1 && p < retos), `${retos}: ${posiciones}`);
      if (posiciones.length === 2) assert.ok(Math.abs(posiciones[0] - posiciones[1]) > 1, `${retos}: seguidos ${posiciones}`);
    }
  }
  assert.deepEqual(posicionesDistintas(4, azarCon(1)), []);
});

test('FÁCIL: sin conDificiles todos los retos son fáciles; con él salen los retos de DIFÍCIL del reparto, que no cuentan', () => {
  for (const retos of [3, 5, 8]) {
    for (const semilla of SEMILLAS) {
      const sin = nuevaTandaPrimera({ nivel: 'facil', retos, azar: azarCon(semilla) });
      assert.deepEqual(sin.tipos, Array(retos).fill('facil'));
      const con = nuevaTandaPrimera({ nivel: 'facil', retos, azar: azarCon(semilla), conDificiles: true });
      assert.equal(con.tipos[0], 'facil');
      assert.equal(con.tipos.filter((t) => t === 'dificil').length, DISTINTOS[retos]);
      assert.ok(!con.tipos.includes('ortografia'));
      assert.equal(con.reto.bandeja.length, 6);
    }
  }
});

test('DIFÍCIL: la ortografía sale siempre (también sin conDificiles), con palabras de ortografía y el resto de oído; iniciales distintas', () => {
  for (const retos of [3, 5, 8]) {
    for (const semilla of SEMILLAS) {
      const tanda = nuevaTandaPrimera({ nivel: 'dificil', retos, azar: azarCon(semilla) });
      assert.equal(tanda.tipos[0], 'dificil');
      assert.equal(tanda.tipos.filter((t) => t === 'ortografia').length, DISTINTOS[retos]);
      tanda.palabras.forEach((clave, i) => {
        const lista = tanda.tipos[i] === 'ortografia' ? ORTOGRAFIA : PRIMERA;
        assert.ok(lista.some((p) => p.clave === clave), `${clave} no es de ${tanda.tipos[i]}`);
      });
      assert.equal(new Set(tanda.palabras).size, retos);
      assert.equal(new Set(tanda.palabras.map((c) => c[0])).size, retos, `iniciales repetidas: ${tanda.palabras}`);
    }
  }
});

test('las letras iniciales distintas no rompen el mazo: elegirPalabras con inicial y vuelta nueva', () => {
  const cands = ['PATO', 'PINO', 'LUNA', 'LOBO', 'SOL'].map((texto) => ({ texto }));
  const inicial = ({ texto }) => texto[0];
  for (let i = 1; i <= 30; i++) {
    const { palabras } = elegirPalabras(cands, ['PATO', 'LUNA', 'SOL'], 3, azarCon(i), inicial);
    assert.equal(new Set(palabras.map(inicial)).size, 3);
    assert.equal(new Set(palabras.map((p) => p.texto)).size, 3);
  }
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
  assert.equal(r.tanda.reto.bandeja.length, 7);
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
      assert.equal(tanda.reto.bandeja.length, 6);
      assert.ok(tanda.reto.bandeja.some((f) => f.letra === buena(tanda)));
    }
  }
  assert.equal(tanda.terminada, true);
  assert.equal(tanda.conPista, 0);
});

test('un reto de otro nivel no cuenta para la dificultad automática: ni su pista ni él; el reto conserva su tipo al acertar', () => {
  let tanda = nuevaTandaPrimera({ nivel: 'dificil', retos: 3, azar: azarCon(4) });
  const falla = (t) => {
    const buena = t.palabras[t.indice][0];
    const mala = t.reto.bandeja.find((f) => f.letra !== buena);
    return colocar(colocar(t, mala.id, 0).tanda, mala.id, 0).tanda;
  };
  const acierta = (t) => colocar(t, t.reto.bandeja.find((f) => f.letra === t.palabras[t.indice][0]).id, 0).tanda;
  for (let i = 0; i < 3; i++) {
    tanda = acierta(falla(tanda)); // todos los retos con pista
    assert.equal(tanda.reto.tipo, tanda.tipos[i]);
    assert.equal(tanda.reto.deOtroNivel, tanda.tipos[i] === 'ortografia');
    tanda = avanzar(tanda, azarCon(i + 20));
  }
  assert.equal(tanda.terminada, true);
  assert.equal(tanda.conPista, 2); // el de ortografía no suma
  // Baja de nivel con pistas en la mitad de la tanda ENTERA (2 de 3), no de los retos propios (1 de 2): con 1 sola pista se queda.
  const lista = NIVELES_PROGRESO.primera.lista;
  const estado = { modo: 'auto', minimo: 'facil', nivel: 'dificil', limpias: 0 };
  assert.equal(siguienteProgreso(estado, resumenTanda(tanda, totalRetos(tanda)), lista).nivel, 'facil', '2 de 3: baja');
  assert.equal(siguienteProgreso(estado, resumenTanda({ ...tanda, conPista: 1 }, totalRetos(tanda)), lista).nivel, 'dificil', '1 de 3 (con uno de otro nivel): no baja');
});
