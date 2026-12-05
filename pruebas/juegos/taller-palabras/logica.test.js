import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RETOS_POR_DEFECTO } from '../../../src/datos/ajustes.js';
import { PALABRAS, CAJA_DIBUJO } from '../../../src/juegos/taller-palabras/palabras.js';
import { PALETA } from '../../../src/recortes/recortes.js';
import {
  nuevoReto, nuevaTanda, colocar, comprobar, pista, retoCompleto, siguienteJugada, avanzar, palabraActual, retosHechos,
  FICHAS_POR_NIVEL, totalRetos,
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

test('el vocabulario: palabras cortas, sin repetir, sin tildes y dibujables con formas base o trazado libre', () => {
  assert.ok(PALABRAS.length >= 10 && PALABRAS.length <= 24);
  assert.equal(new Set(PALABRAS.map((p) => p.texto)).size, PALABRAS.length);
  for (const { texto, dibujo } of PALABRAS) {
    assert.match(texto, /^[A-Z]{3,5}$/);
    assert.ok(dibujo.length > 0);
    for (const { forma, color, x, y, w, h } of dibujo) {
      assert.ok(x >= 0 && y >= 0 && x + w <= CAJA_DIBUJO.ancho && y + h <= CAJA_DIBUJO.alto, `${texto}: una pieza se sale de la caja`);
      // Formas base, o un polígono propio (la media luna y las estrellas; `contornos` o `poligono`).
      assert.ok(['cuadrado', 'circulo', 'triangulo', 'semicirculo'].includes(forma) || (forma.poligono ?? forma.contornos?.[0])?.length >= 3, `${texto}: ${JSON.stringify(forma)}`);
      assert.ok(Object.hasOwn(PALETA, color), `${texto}: ${color}`);
      assert.notEqual(color, 'tomate', `${texto}: lo tomate son las letras`);
    }
  }
});

test('un reto lleva las letras de la palabra más relleno distinto, hasta el total del nivel', () => {
  for (const nivel of Object.keys(FICHAS_POR_NIVEL)) {
    for (const { texto } of PALABRAS) {
      const { huecos, bandeja } = nuevoReto(texto, nivel, azarCon(7));
      assert.equal(huecos.length, texto.length);
      assert.ok(huecos.every((h) => h === null));
      assert.equal(bandeja.length, FICHAS_POR_NIVEL[nivel]);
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

test('otra tanda no repite las palabras de la anterior mientras haya otras', () => {
  const primera = nuevaTanda({ azar: azarCon(5) });
  const segunda = nuevaTanda({ azar: azarCon(6), excluir: primera.palabras });
  assert.ok(segunda.palabras.every((p) => !primera.palabras.includes(p)));
  const todas = PALABRAS.map((p) => p.texto);
  assert.equal(nuevaTanda({ azar: azarCon(6), excluir: todas }).palabras.length, RETOS_POR_DEFECTO);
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
  assert.equal(reto.bandeja.length, 8); // solo las letras, sin relleno negativo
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
          assert.equal(tanda.reto.bandeja.length, Math.max(FICHAS_POR_NIVEL[nivel], palabraActual(tanda).length));
          tanda = avanzar(tanda, azar);
        }
      }
    }
  }
});
