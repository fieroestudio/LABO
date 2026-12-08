import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RETOS_POR_DEFECTO } from '../../../src/datos/ajustes.js';
import { GRUPOS, delGrupo, PALABRAS } from '../../../src/juegos/taller-palabras/palabras.js';
import {
  nuevoReto, nuevaTanda, colocar, comprobar, pista, retoCompleto, siguienteJugada, avanzar, palabraActual, retosHechos,
  elegirPalabras, FICHAS_POR_NIVEL, REPARTO, totalRetos,
} from '../../../src/juegos/taller-palabras/logica.js';

// Azar determinista (mulberry32) para que los tests no dependan de la suerte.
function azarCon(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Las fichas del nivel; una palabra que llena la bandeja fácil (6 letras) lleva siempre 2 de relleno.
const fichasEsperadas = (nivel, texto) => Math.max(FICHAS_POR_NIVEL[nivel], texto.length >= FICHAS_POR_NIVEL.facil ? texto.length + 2 : 0);

test('un reto lleva las letras de la palabra más relleno distinto, hasta el total del nivel', () => {
  for (const nivel of Object.keys(FICHAS_POR_NIVEL)) {
    for (const { texto } of PALABRAS) {
      const { huecos, bandeja } = nuevoReto(texto, nivel, azarCon(7));
      assert.equal(huecos.length, texto.length);
      assert.ok(huecos.every((h) => h === null));
      assert.equal(bandeja.length, fichasEsperadas(nivel, texto));
      assert.equal(new Set(bandeja.map((f) => f.id)).size, bandeja.length);
      const relleno = bandeja.map((f) => f.letra);
      for (const l of texto) relleno.splice(relleno.indexOf(l), 1); // cada letra de la palabra está
      assert.ok(relleno.every((l) => !texto.includes(l)), `${texto}: el relleno no repite letras de la palabra`);
      assert.equal(new Set(relleno).size, relleno.length);
    }
  }
  assert.throws(() => nuevoReto('SOL', 'imposible', azarCon(1)));
});

test('una tanda tiene 5 palabras distintas y empieza en el primer reto', () => {
  const tanda = nuevaTanda({ azar: azarCon(3) });
  assert.equal(tanda.palabras.length, RETOS_POR_DEFECTO);
  assert.equal(new Set(tanda.palabras).size, RETOS_POR_DEFECTO);
  assert.equal(tanda.indice, 0);
  assert.equal(tanda.terminada, false);
  assert.equal(tanda.reto.huecos.length, palabraActual(tanda).length);
});

test('el reparto: cada nivel y tamaño suma los retos, con palabras de sus grupos y de más fácil a más difícil', () => {
  assert.deepEqual(Object.keys(REPARTO), Object.keys(FICHAS_POR_NIVEL));
  for (const [nivel, tamanos] of Object.entries(REPARTO)) {
    assert.deepEqual(Object.keys(tamanos).map(Number), [3, 5, 8]);
    for (const [retos, grupos] of Object.entries(tamanos)) {
      assert.equal(Object.values(grupos).reduce((a, b) => a + b, 0), Number(retos), `${nivel} ${retos}`);
      for (const [grupo, cuantas] of Object.entries(grupos)) assert.ok(cuantas <= delGrupo(grupo).length);
      for (let semilla = 0; semilla < 20; semilla++) {
        const { palabras } = nuevaTanda({ nivel, retos: Number(retos), azar: azarCon(semilla) });
        const grupoDe = palabras.map((t) => PALABRAS.find((p) => p.texto === t).grupo);
        assert.deepEqual(grupoDe, [...grupoDe].sort((a, b) => GRUPOS.indexOf(a) - GRUPOS.indexOf(b)));
        for (const [grupo, cuantas] of Object.entries(grupos)) assert.equal(grupoDe.filter((g) => g === grupo).length, cuantas);
      }
    }
  }
  assert.throws(() => nuevaTanda({ nivel: 'facil', retos: 4 }));
  assert.throws(() => nuevaTanda({ nivel: 'imposible', retos: 5 }));
});

test('el mazo: la primera vuelta no repite, y después ninguna palabra sale en dos tandas seguidas', () => {
  const pool = delGrupo('trabadas'); // 13: el más pequeño
  for (let semilla = 0; semilla < 40; semilla++) {
    const azar = azarCon(semilla);
    let vistas = [];
    let anterior = [];
    const salidas = [];
    const ULTIMAS = 26; // las últimas 26 salidas (dos vueltas de 13)
    for (let t = 0; t < 40; t++) {
      const cuantas = [3, 5][t % 2];
      const res = elegirPalabras(pool, vistas, cuantas, azar);
      const textos = res.palabras.map((p) => p.texto);
      assert.equal(new Set(textos).size, cuantas, 'sin repetidas dentro de la tanda');
      assert.ok(textos.every((x) => !anterior.includes(x)), 'ninguna de la tanda anterior');
      salidas.push(...textos);
      vistas = res.vistas;
      anterior = textos;
    }
    assert.deepEqual([...salidas.slice(0, pool.length)].sort(), pool.map((p) => p.texto).sort(), 'en la primera vuelta salen todas, una vez');
    assert.ok(pool.every((p) => salidas.slice(-ULTIMAS).includes(p.texto)), 'con el tiempo vuelven todas');
  }
});

test('el mazo: no toca las vistas de otros grupos y no cambia lo que recibe', () => {
  const dificiles = delGrupo('dificiles').slice(0, 4).map((p) => p.texto);
  const trabadas = delGrupo('trabadas');
  const entrada = [...dificiles, trabadas[0].texto];
  const copia = [...entrada];
  const res = elegirPalabras(trabadas, entrada, 5, azarCon(1));
  assert.deepEqual(entrada, copia);
  assert.ok(dificiles.every((d) => res.vistas.includes(d)));
  assert.ok(!res.palabras.some((p) => p.texto === trabadas[0].texto), 'la ya vista no sale mientras queden otras');
  assert.equal(res.vistas.length, entrada.length + 5);
  // Quedan 2 sin ver y pide 5: salen esas 2 y 3 de la vuelta nueva; la vuelta nueva cuenta las 5 como vistas
  // y las 3 nuevas no son de la tanda anterior (las últimas vistas).
  const casi = trabadas.slice(0, trabadas.length - 2).map((p) => p.texto);
  const fin = elegirPalabras(trabadas, casi, 5, azarCon(2));
  assert.ok(trabadas.slice(-2).every((p) => fin.palabras.includes(p)));
  assert.deepEqual([...fin.vistas].sort(), fin.palabras.map((p) => p.texto).sort());
  assert.ok(fin.palabras.every((p) => !casi.slice(-5).includes(p.texto) || trabadas.slice(-2).includes(p)));
  assert.throws(() => elegirPalabras(trabadas, [], 14, azarCon(1)));
});

test('nuevaTanda: apunta sus palabras como vistas y a la siguiente no las repite', () => {
  for (const nivel of Object.keys(REPARTO)) {
    for (let semilla = 0; semilla < 20; semilla++) {
      const primera = nuevaTanda({ nivel, azar: azarCon(semilla) });
      assert.ok(primera.palabras.every((p) => primera.vistas.includes(p)));
      const segunda = nuevaTanda({ nivel, azar: azarCon(semilla + 50), vistas: primera.vistas });
      assert.ok(segunda.palabras.every((p) => !primera.palabras.includes(p)));
    }
  }
});

test('comprobar: la letra va en su hueco y no en otro', () => {
  assert.equal(comprobar('CASA', 0, 'C'), true);
  assert.equal(comprobar('CASA', 1, 'C'), false);
  assert.equal(comprobar('CASA', 3, 'A'), true); // la A repetida vale en sus dos huecos
  assert.equal(comprobar('CASA', 1, 'A'), true);
});

test('colocar: acierto encaja la ficha; fallo solo suma un fallo', () => {
  const tanda = nuevaTanda({ azar: azarCon(11) });
  const texto = palabraActual(tanda);
  const ficha = (letra) => tanda.reto.bandeja.find((f) => f.letra === letra);

  const mala = tanda.reto.bandeja.find((f) => f.letra !== texto[0]);
  const fallo = colocar(tanda, mala.id, 0);
  assert.equal(fallo.acierto, false);
  assert.deepEqual(fallo.tanda.reto.huecos, tanda.reto.huecos);
  assert.deepEqual(fallo.tanda.reto.bandeja, tanda.reto.bandeja);
  assert.equal(fallo.tanda.reto.fallos, 1);

  const bien = colocar(tanda, ficha(texto[0]).id, 0);
  assert.equal(bien.acierto, true);
  assert.equal(bien.tanda.reto.huecos[0], texto[0]);
  assert.equal(bien.tanda.reto.bandeja.length, tanda.reto.bandeja.length - 1);
  assert.equal(tanda.reto.huecos[0], null, 'la tanda original no cambia');

  assert.equal(colocar(bien.tanda, ficha(texto[0]).id, 0).acierto, false, 'hueco ya ocupado');
  assert.equal(colocar(tanda, 999, 0).acierto, false, 'ficha que no existe');
  assert.equal(colocar(tanda, 999, 0).tanda, tanda, 'ficha que no existe: no cuenta como fallo');
  assert.equal(colocar(bien.tanda, mala.id, 0).tanda, bien.tanda, 'hueco ya ocupado: no cuenta como fallo');
});

test('completar la palabra y avanzar hasta el final de la tanda', () => {
  let tanda = nuevaTanda({ azar: azarCon(21) });
  const azar = azarCon(22);
  for (let reto = 0; reto < RETOS_POR_DEFECTO; reto++) {
    assert.equal(retoCompleto(tanda), false);
    assert.equal(retosHechos(tanda), reto);
    for (let i = 0; i < palabraActual(tanda).length; i++) {
      const jugada = siguienteJugada(tanda);
      assert.equal(jugada.hueco, i, 'la ayuda señala el primer hueco vacío');
      const { tanda: siguiente, acierto } = colocar(tanda, jugada.ficha, jugada.hueco);
      assert.equal(acierto, true, 'la ficha de la ayuda siempre vale');
      tanda = siguiente;
    }
    assert.equal(retoCompleto(tanda), true);
    assert.equal(retosHechos(tanda), reto + 1);
    assert.equal(siguienteJugada(tanda), null);
    tanda = avanzar(tanda, azar);
  }
  assert.equal(tanda.terminada, true);
  assert.equal(tanda.indice, RETOS_POR_DEFECTO - 1);
});

test('una palabra más larga que el total del nivel no desborda la bandeja ni rompe la ayuda', () => {
  const reto = nuevoReto('ABCDEFGH', 'facil', azarCon(1));
  assert.equal(reto.bandeja.length, 10); // las letras y 2 de relleno, sin relleno negativo
  const tanda = { palabras: ['AB'], indice: 0, reto: { huecos: [null, null], bandeja: [{ id: 0, letra: 'Z' }] } };
  assert.equal(siguienteJugada(tanda), null); // ninguna ficha vale: sin jugada, no excepción
});

test('pista: 0 y 1 fallo no hay; con 2, el hueco que toca (nunca la letra); un acierto la apaga', () => {
  const tanda = nuevaTanda({ azar: azarCon(11) });
  const texto = palabraActual(tanda);
  const mala = tanda.reto.bandeja.find((f) => f.letra !== texto[0]);
  assert.equal(pista(tanda), null);
  const uno = colocar(tanda, mala.id, 0).tanda;
  assert.equal(pista(uno), null);
  const dos = colocar(uno, mala.id, 0).tanda;
  assert.equal(pista(dos), 0);
  const buena = tanda.reto.bandeja.find((f) => f.letra === texto[0]);
  const { tanda: acertada } = colocar(dos, buena.id, 0);
  assert.equal(pista(acertada), null, 'el acierto pone los fallos a 0');
  assert.equal(acertada.reto.fallos, 0);
  assert.equal(pista(avanzar(dos)), null, 'el reto nuevo empieza sin fallos');
});

test('pista: con el reto completo no hay', () => {
  let tanda = nuevaTanda({ azar: azarCon(11) });
  tanda = { ...tanda, reto: { ...tanda.reto, fallos: 2 } };
  assert.equal(pista(tanda), 0);
  while (!retoCompleto(tanda)) {
    const { hueco, ficha } = siguienteJugada(tanda);
    tanda = colocar(tanda, ficha, hueco).tanda;
  }
  assert.equal(pista(tanda), null);
});

test('la tanda lleva 3, 5 u 8 palabras distintas y la bandeja del nivel', () => {
  for (const retos of [3, 5, 8]) {
    for (const nivel of Object.keys(FICHAS_POR_NIVEL)) {
      for (let semilla = 0; semilla < 20; semilla++) {
        const azar = azarCon(semilla);
        let tanda = nuevaTanda({ azar, retos, nivel });
        assert.equal(totalRetos(tanda), retos);
        assert.equal(new Set(tanda.palabras).size, retos);
        while (!tanda.terminada) {
          assert.equal(tanda.reto.bandeja.length, fichasEsperadas(nivel, palabraActual(tanda)));
          tanda = avanzar(tanda, azar);
        }
      }
    }
  }
});
