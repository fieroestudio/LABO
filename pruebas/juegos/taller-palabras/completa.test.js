import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMPLETA } from '../../../src/juegos/taller-palabras/completa.js';
import { PALABRAS } from '../../../src/juegos/taller-palabras/palabras.js';
import {
  avanzar, colocar, FICHAS_COMPLETA, HUECOS_POR_NIVEL, huecosPosibles, nuevaTandaCompleta, nuevoRetoCompleta, pista, retoCompleto, siguienteJugada,
} from '../../../src/juegos/taller-palabras/logica.js';

function azarCon(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const NIVELES = Object.keys(HUECOS_POR_NIVEL);

test('los datos: 87 palabras de 3 a 6 letras, sin tilde ni Ñ, con las 71 del Taller, y posiciones dentro de la palabra', () => {
  assert.equal(COMPLETA.length, 87);
  assert.equal(new Set(COMPLETA.map((p) => p.texto)).size, COMPLETA.length);
  const textos = COMPLETA.map((p) => p.texto);
  for (const { texto } of PALABRAS) assert.ok(textos.includes(texto), `${texto} del Taller`);
  for (const { texto, evitar, parejas } of COMPLETA) {
    assert.match(texto, /^[A-Z]{3,6}$/);
    assert.deepEqual(Object.keys(evitar).map(Number), [...texto].map((_, i) => i), `${texto}: un registro por letra`);
    for (const [i, prohibidas] of Object.entries(evitar)) assert.ok(!prohibidas.includes(texto[i]), `${texto}: la correcta no está prohibida`);
    for (const par of Object.keys(parejas)) {
      const [i, j] = par.split(',').map(Number);
      assert.ok(i < j && j < texto.length, `${texto}: par ${par}`);
      assert.ok(!parejas[par].includes(texto[i]) && !parejas[par].includes(texto[j]), `${texto}: las correctas del par ${par} no están prohibidas`);
    }
  }
});

test('un hueco: toda palabra tiene al menos una posición que deja bandeja de 6; dos huecos: solo palabras de 5 o 6 letras', () => {
  for (const p of COMPLETA) {
    assert.ok(huecosPosibles(p, 'un-hueco').length > 0, `${p.texto}: sin hueco posible`);
    if (p.texto.length < 5) assert.deepEqual(huecosPosibles(p, 'dos-huecos'), [], `${p.texto}: 2 huecos en palabra corta`);
  }
  assert.ok(COMPLETA.filter((p) => huecosPosibles(p, 'dos-huecos').length > 0).length >= 8, 'palabras para una tanda de 8');
  assert.throws(() => huecosPosibles(COMPLETA[0], 'imposible'));
});

test('la bandeja lleva las letras que faltan, hasta 6 fichas, y nunca una letra que forme otra palabra ni una de la palabra', () => {
  for (const nivel of NIVELES) {
    for (const p of COMPLETA) {
      for (const hueco of huecosPosibles(p, nivel)) {
        const reto = nuevoRetoCompleta(p.texto, hueco, azarCon(5));
        const letras = reto.bandeja.map((f) => f.letra);
        assert.equal(letras.length, FICHAS_COMPLETA);
        assert.equal(new Set(reto.bandeja.map((f) => f.id)).size, FICHAS_COMPLETA);
        assert.equal(reto.huecos.filter((l) => l === null).length, HUECOS_POR_NIVEL[nivel]);
        const sobran = [...letras];
        for (const i of hueco.posiciones) { // están las que faltan
          assert.ok(sobran.includes(p.texto[i]), `${p.texto}: falta ${p.texto[i]}`);
          sobran.splice(sobran.indexOf(p.texto[i]), 1);
        }
        const prohibidas = hueco.posiciones.length === 1 ? p.evitar[hueco.posiciones[0]] : p.parejas[hueco.posiciones.join(',')];
        for (const l of sobran) {
          assert.ok(!prohibidas.includes(l), `${p.texto}: ${l} formaría otra palabra`);
          assert.ok(!p.texto.includes(l), `${p.texto}: el relleno no repite letras de la palabra`);
        }
        reto.huecos.forEach((l, i) => assert.equal(l, hueco.posiciones.includes(i) ? null : p.texto[i]));
      }
    }
  }
});

test('C_SA: la bandeja no lleva la O (COSA), solo la A', () => {
  const casa = COMPLETA.find((p) => p.texto === 'CASA');
  const reto = nuevoRetoCompleta('CASA', huecosPosibles(casa, 'un-hueco').find((h) => h.posiciones[0] === 1), azarCon(1));
  assert.ok(!reto.bandeja.some((f) => f.letra === 'O'));
  assert.ok(reto.bandeja.some((f) => f.letra === 'A'));
});

test('tandas de 3, 5 y 8 con palabras distintas; las vistas no se repiten; cada nivel su número de huecos', () => {
  for (const nivel of NIVELES) {
    for (const retos of [3, 5, 8]) {
      const tanda = nuevaTandaCompleta({ nivel, retos, azar: azarCon(retos) });
      assert.equal(tanda.palabras.length, retos);
      assert.equal(new Set(tanda.palabras).size, retos);
      assert.equal(tanda.modo, 'completa');
      assert.equal(tanda.reto.huecos.filter((l) => l === null).length, HUECOS_POR_NIVEL[nivel]);
      const otra = nuevaTandaCompleta({ nivel, retos, azar: azarCon(retos + 100), vistas: tanda.vistas });
      assert.ok(otra.palabras.every((t) => !tanda.palabras.includes(t)), 'sin repetir');
      assert.ok(tanda.palabras.every((t) => tanda.vistas.includes(t)), 'las apunta como vistas');
    }
  }
});

test('cada nivel tiene palabras de sobra para la tanda más larga (8)', () => {
  for (const nivel of NIVELES) {
    assert.ok(COMPLETA.filter((p) => huecosPosibles(p, nivel).length > 0).length >= 8, nivel);
  }
});

test('se juega como el Taller: colocar, fallo, pista tras 2 fallos en el hueco que falta, jugada de la mano y avanzar', () => {
  let tanda = nuevaTandaCompleta({ retos: 3, azar: azarCon(9) });
  for (let r = 0; r < 3; r++) {
    const texto = tanda.palabras[tanda.indice];
    const hueco = tanda.reto.huecos.indexOf(null);
    const mala = tanda.reto.bandeja.find((f) => f.letra !== texto[hueco]);
    assert.equal(pista(tanda), null);
    ({ tanda } = colocar(tanda, mala.id, hueco));
    assert.equal(colocar(tanda, mala.id, hueco).acierto, false);
    ({ tanda } = colocar(tanda, mala.id, hueco));
    assert.equal(pista(tanda), hueco, 'tras 2 fallos, rodea el hueco que falta');
    const jugada = siguienteJugada(tanda);
    assert.equal(jugada.hueco, hueco);
    const { tanda: acertada, acierto } = colocar(tanda, jugada.ficha, jugada.hueco);
    assert.ok(acierto);
    assert.ok(retoCompleto(acertada));
    tanda = avanzar(acertada, azarCon(r));
  }
  assert.equal(tanda.terminada, true);
});

test('con dos huecos, avanzar prepara el reto con sus dos huecos', () => {
  let tanda = nuevaTandaCompleta({ nivel: 'dos-huecos', retos: 3, azar: azarCon(4) });
  for (let r = 0; r < 2; r++) {
    for (const hueco of tanda.reto.huecos.flatMap((l, i) => (l === null ? [i] : []))) {
      const f = tanda.reto.bandeja.find((x) => x.letra === tanda.palabras[tanda.indice][hueco]);
      ({ tanda } = colocar(tanda, f.id, hueco));
    }
    assert.ok(retoCompleto(tanda));
    tanda = avanzar(tanda, azarCon(r));
    assert.equal(tanda.reto.huecos.filter((l) => l === null).length, 2);
  }
});
