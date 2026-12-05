import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOTAS } from '../../../src/audio/sonidos.js';
import {
  NOTAS_XILOFONO, soloXilofono, nuevaSecuencia, nuevaTanda, escuchado, pista, tocarPad, retoCompleto, siguientePad, avanzar, retosHechos, PADS, PROPUESTAS, REPARTO, totalRetos,
} from '../../../src/juegos/eco-ritmos/logica.js';

function azarCon(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sinTresSeguidos = (s) => s.every((p, i) => i < 2 || !(p === s[i - 1] && p === s[i - 2]));

const LARGOS = REPARTO.medias[5]; // el de por defecto

test('la tanda de por defecto tiene retos de 2, 3, 3, 4 y 4 notas', () => {
  assert.deepEqual(LARGOS, [2, 3, 3, 4, 4]);
  for (let semilla = 0; semilla < 50; semilla++) {
    const azar = azarCon(semilla);
    let tanda = nuevaTanda({ azar });
    const largos = [];
    while (!tanda.terminada) {
      largos.push(tanda.reto.secuencia.length);
      tanda = avanzar(tanda, azar);
    }
    assert.deepEqual(largos, LARGOS);
  }
});

test('ninguna secuencia repite un pad tres veces seguidas ni es igual a la anterior', () => {
  for (let semilla = 0; semilla < 300; semilla++) {
    const azar = azarCon(semilla);
    let anterior = [];
    for (const largo of [...LARGOS, 6, 8]) {
      const s = nuevaSecuencia(largo, anterior, azar);
      assert.equal(s.length, largo);
      assert.ok(s.every((p) => Number.isInteger(p) && p >= 0 && p < PADS));
      assert.ok(sinTresSeguidos(s), s.join());
      assert.notEqual(s.join(), anterior.join());
      anterior = s;
    }
  }
});

test('con azar extremo tampoco se queda colgado ni repite tres', () => {
  for (const valor of [0, 0.999999]) {
    const s = nuevaSecuencia(5, [], () => valor);
    assert.ok(sinTresSeguidos(s), s.join());
  }
});

test('la tanda empieza sin escuchar y con una propuesta sin pantalla', () => {
  const tanda = nuevaTanda({ azar: azarCon(1) });
  assert.equal(tanda.indice, 0);
  assert.equal(tanda.terminada, false);
  assert.deepEqual([tanda.reto.hechas, tanda.reto.escuchado], [0, false]);
  assert.ok(PROPUESTAS.includes(tanda.propuesta));
});

test('tocar antes de escuchar no cuenta', () => {
  const tanda = nuevaTanda({ azar: azarCon(2) });
  const { tanda: despues, acierto } = tocarPad(tanda, tanda.reto.secuencia[0]);
  assert.equal(acierto, false);
  assert.equal(despues, tanda);
});

test('acierto avanza una nota; fallo vuelve a cero sin tocar la tanda de entrada', () => {
  const tanda = escuchado(nuevaTanda({ azar: azarCon(3) }));
  const [a, b] = tanda.reto.secuencia;
  const uno = tocarPad(tanda, a);
  assert.equal(uno.acierto, true);
  assert.equal(uno.tanda.reto.hechas, 1);
  assert.equal(tanda.reto.hechas, 0, 'la tanda de entrada no cambia');
  const malo = (b + 1) % PADS;
  const fallo = tocarPad(uno.tanda, malo);
  assert.equal(fallo.acierto, false);
  assert.equal(fallo.tanda.reto.hechas, 0);
  assert.equal(uno.tanda.reto.hechas, 1, 'la tanda de entrada no cambia');
  assert.equal(fallo.tanda.reto.escuchado, true, 'sigue oída: no hace falta volver a escuchar');
});

test('completar el reto, avanzar y terminar con una propuesta', () => {
  const azar = azarCon(4);
  let tanda = nuevaTanda({ azar });
  for (let i = 0; i < LARGOS.length; i++) {
    assert.equal(retosHechos(tanda), i);
    assert.equal(retoCompleto(tanda), false);
    tanda = escuchado(tanda);
    for (const pad of [...tanda.reto.secuencia]) {
      assert.equal(siguientePad(tanda), pad);
      tanda = tocarPad(tanda, pad).tanda;
    }
    assert.equal(retoCompleto(tanda), true);
    assert.equal(siguientePad(tanda), null);
    assert.equal(retosHechos(tanda), i + 1);
    assert.equal(tocarPad(tanda, 0).acierto, false, 'un reto completo no admite más toques');
    tanda = avanzar(tanda, azar);
  }
  assert.equal(tanda.terminada, true);
  assert.ok(PROPUESTAS.includes(tanda.propuesta));
});

test('escuchar de nuevo en mitad del reto empieza la secuencia desde la primera nota', () => {
  let tanda = escuchado(nuevaTanda({ azar: azarCon(5) }));
  tanda = tocarPad(tanda, tanda.reto.secuencia[0]).tanda;
  assert.equal(escuchado(tanda).reto.hechas, 0);
});

test('pista: 0 y 1 fallo no hay; con 2, rodear ESCUCHA; escuchar de nuevo o completar la apaga', () => {
  const tanda = escuchado(nuevaTanda({ azar: azarCon(3) }));
  const malo = (tanda.reto.secuencia[0] + 1) % PADS;
  assert.equal(pista(tanda), null);
  const uno = tocarPad(tanda, malo).tanda;
  assert.equal(pista(uno), null);
  const dos = tocarPad(uno, malo).tanda;
  assert.equal(pista(dos), 'escucha', 'señala volver a oír, nunca el pad');
  assert.equal(pista(tocarPad(dos, tanda.reto.secuencia[0]).tanda), 'escucha', 'un acierto suelto no la apaga: el niño sigue perdido');
  assert.equal(pista(escuchado(dos)), null);
  let completa = dos;
  for (const pad of tanda.reto.secuencia) completa = tocarPad(completa, pad).tanda;
  assert.equal(retoCompleto(completa), true);
  assert.equal(pista(completa), null);
});

test('pista: tocar antes de escuchar no es un fallo', () => {
  let tanda = nuevaTanda({ azar: azarCon(3) });
  const malo = (tanda.reto.secuencia[0] + 1) % PADS;
  for (let i = 0; i < 3; i++) tanda = tocarPad(tanda, malo).tanda;
  assert.equal(pista(tanda), null);
  assert.equal(tanda.reto.fallos, 0);
});

test('cada nivel y tamaño de tanda da su reparto, sin repetir tres pads ni la secuencia anterior', () => {
  for (const [nivel, porTamano] of Object.entries(REPARTO)) {
    for (const [retos, largos] of Object.entries(porTamano)) {
      assert.equal(largos.length, Number(retos));
      assert.deepEqual(largos, [...largos].sort((a, b) => a - b), 'de fácil a difícil');
      for (let semilla = 0; semilla < 40; semilla++) {
        const azar = azarCon(semilla);
        let tanda = nuevaTanda({ azar, retos: Number(retos), nivel });
        assert.equal(totalRetos(tanda), Number(retos));
        const vistos = [];
        while (!tanda.terminada) {
          const { secuencia } = tanda.reto;
          vistos.push(secuencia.length);
          assert.ok(sinTresSeguidos(secuencia));
          const siguiente = avanzar(tanda, azar);
          if (!siguiente.terminada) assert.notEqual(siguiente.reto.secuencia.join(), secuencia.join());
          tanda = siguiente;
        }
        assert.deepEqual(vistos, largos);
      }
    }
  }
});

test('un nivel o tamaño que no existe no crea tanda', () => {
  assert.throws(() => nuevaTanda({ nivel: 'enormes' }));
  assert.throws(() => nuevaTanda({ retos: 4 }));
});

test("xilófono: los largos son los de 'largas' y los 4 pads suenan como xilófono con 4 notas distintas, de grave a agudo", () => {
  for (const retos of [3, 5, 8]) assert.deepEqual(REPARTO.xilofono[retos], REPARTO.largas[retos]);
  assert.equal(soloXilofono(nuevaTanda({ nivel: 'xilofono' })), true);
  assert.equal(soloXilofono(nuevaTanda({ nivel: 'largas' })), false);
  const frecuencias = NOTAS_XILOFONO.map((nota) => NOTAS[nota]);
  assert.equal(frecuencias.length, 4);
  assert.ok(frecuencias.every((f, i) => f > 0 && (i === 0 || f > frecuencias[i - 1])), 'cuatro notas de grave a agudo');
  let tanda = nuevaTanda({ nivel: 'xilofono', retos: 8, azar: azarCon(3) });
  const largos = [];
  while (!tanda.terminada) { largos.push(tanda.reto.secuencia.length); tanda = avanzar(tanda, azarCon(4)); }
  assert.deepEqual(largos, REPARTO.largas[8]);
});
