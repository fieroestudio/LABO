import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  avanzar, escuchado, notasEnJuego, nuevaTanda, pista, PROPUESTAS, REPARTO_ENTERA, REPARTO_PASOS, retoCompleto, retosHechos, rondaHecha,
  logroHastaFallar, partidaAcabada, siguientePad, subirRonda, terminarHastaFallar, tocarPad, TOPE, totalRetos,
} from '../../../src/juegos/collar/logica.js';
import { NIVELES } from '../../../src/datos/progreso.js';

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
const NIVELES_COLLAR = ['corta', 'media', 'larga', 'muy-larga'];

test('el nivel de los ajustes y las tablas hablan de los mismos niveles', () => {
  assert.deepEqual(NIVELES.collar.lista, NIVELES_COLLAR);
  assert.equal(NIVELES.collar.porDefecto, 'corta');
  for (const tabla of [REPARTO_PASOS, REPARTO_ENTERA]) {
    assert.deepEqual(Object.keys(tabla), NIVELES_COLLAR);
    for (const nivel of NIVELES_COLLAR) {
      assert.deepEqual(Object.keys(tabla[nivel]), ['3', '5', '8']);
      for (const retos of [3, 5, 8]) assert.equal(tabla[nivel][retos].length, retos);
    }
  }
});

test('REPARTO_PASOS: una sola cadena por tanda que empieza en 2, 3, 4 o 5 y gana una nota por reto', () => {
  NIVELES_COLLAR.forEach((nivel, k) => {
    for (const retos of [3, 5, 8]) {
      const largos = REPARTO_PASOS[nivel][retos];
      assert.deepEqual(largos, Array.from({ length: retos }, (_, i) => 2 + k + i), `${nivel} ${retos}`);
    }
  });
  assert.deepEqual(REPARTO_PASOS.corta[8], [2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(Math.max(...REPARTO_PASOS['muy-larga'][8]), 12);
  assert.deepEqual(REPARTO_ENTERA['muy-larga'], { 3: [6, 6, 7], 5: [6, 6, 7, 7, 7], 8: [6, 6, 6, 6, 7, 7, 7, 7] });
});

test('en "pasos" cada reto es el anterior más una nota, en todas las combinaciones', () => {
  for (let semilla = 0; semilla < 50; semilla++) {
    for (const nivel of NIVELES_COLLAR) {
      for (const retos of [3, 5, 8]) {
        const azar = azarCon(semilla);
        let tanda = nuevaTanda({ azar, retos, nivel });
        const vistos = [];
        while (!tanda.terminada) {
          const { secuencia, ronda } = tanda.reto;
          assert.equal(ronda, secuencia.length);
          assert.ok(sinTresSeguidos(secuencia), secuencia.join());
          vistos.push(secuencia);
          tanda = avanzar(tanda, azar);
        }
        assert.deepEqual(vistos.map((s) => s.length), REPARTO_PASOS[nivel][retos]);
        for (let i = 1; i < vistos.length; i++) assert.deepEqual(vistos[i].slice(0, -1), vistos[i - 1]);
      }
    }
  }
});

test('la tanda de por defecto: 5 retos, "pasos", nivel corta', () => {
  const tanda = nuevaTanda({ azar: azarCon(1) });
  assert.equal(tanda.cadena, 'pasos');
  assert.deepEqual(tanda.largos, [2, 3, 4, 5, 6]);
  assert.equal(totalRetos(tanda), 5);
  assert.ok(PROPUESTAS.includes(tanda.propuesta));
  assert.equal(tanda.reto.escuchado, false);
});

test('una tanda desconocida lanza', () => {
  assert.throws(() => nuevaTanda({ retos: 4 }));
  assert.throws(() => nuevaTanda({ nivel: 'otro' }));
  assert.throws(() => nuevaTanda({ cadena: 'otra' }));
});

test('antes de escuchar un pad no cuenta: ni acierta ni falla', () => {
  const tanda = nuevaTanda({ azar: azarCon(2), nivel: 'media' });
  const mal = (tanda.reto.secuencia[0] + 1) % 4;
  for (const pad of [tanda.reto.secuencia[0], mal]) {
    const r = tocarPad(tanda, pad);
    assert.equal(r.acierto, false);
    assert.equal(r.tanda, tanda);
  }
});

test('acierto avanza una nota; fallo vuelve a la primera de la MISMA cadena y suma un fallo', () => {
  let tanda = escuchado(nuevaTanda({ azar: azarCon(3), nivel: 'media' }));
  const cadena = tanda.reto.secuencia;
  tanda = tocarPad(tanda, cadena[0]).tanda;
  assert.equal(tanda.reto.hechas, 1);
  const mal = (cadena[1] + 1) % 4;
  const { tanda: tras, acierto } = tocarPad(tanda, mal);
  assert.equal(acierto, false);
  assert.equal(tras.reto.hechas, 0);
  assert.equal(tras.reto.fallos, 1);
  assert.deepEqual(tras.reto.secuencia, cadena);
  assert.equal(tras.reto.ronda, cadena.length);
  assert.equal(tanda.reto.fallos, 0, 'la tanda recibida no se toca');
});

test('pista tras 2 fallos; volver a escuchar la apaga pero el reto cuenta como reto con pista', () => {
  let tanda = escuchado(nuevaTanda({ azar: azarCon(4), nivel: 'media' }));
  const mal = (tanda.reto.secuencia[0] + 1) % 4;
  tanda = tocarPad(tanda, mal).tanda;
  assert.equal(pista(tanda), null);
  tanda = tocarPad(tanda, mal).tanda;
  assert.equal(pista(tanda), 'escucha');
  tanda = escuchado(tanda);
  assert.equal(pista(tanda), null);
  assert.equal(tanda.reto.fallos, 0);
  for (const pad of tanda.reto.secuencia) tanda = tocarPad(tanda, pad).tanda;
  assert.ok(retoCompleto(tanda));
  assert.equal(avanzar(tanda, azarCon(5)).conPista, 1);
});

test('un reto sin pista no suma conPista; la tanda acaba tras el último reto', () => {
  const azar = azarCon(6);
  let tanda = nuevaTanda({ azar, retos: 3, nivel: 'media' });
  for (let i = 0; i < 3; i++) {
    tanda = escuchado(tanda);
    for (const pad of tanda.reto.secuencia) tanda = tocarPad(tanda, pad).tanda;
    assert.ok(retoCompleto(tanda));
    assert.equal(retosHechos(tanda), i + 1);
    tanda = avanzar(tanda, azar);
  }
  assert.equal(tanda.terminada, true);
  assert.equal(tanda.conPista, 0);
});

test('con el reto completo un pad más no cuenta, y la mano fantasma ya no tiene jugada', () => {
  let tanda = escuchado(nuevaTanda({ azar: azarCon(7), nivel: 'media' }));
  for (const pad of tanda.reto.secuencia) tanda = tocarPad(tanda, pad).tanda;
  const r = tocarPad(tanda, 0);
  assert.equal(r.tanda, tanda);
  assert.equal(siguientePad(tanda), null);
  assert.equal(pista(tanda), null);
});

test('la mano fantasma enseña la nota que toca ahora', () => {
  let tanda = escuchado(nuevaTanda({ azar: azarCon(8), nivel: 'media' }));
  const { secuencia } = tanda.reto;
  assert.equal(siguientePad(tanda), secuencia[0]);
  tanda = tocarPad(tanda, secuencia[0]).tanda;
  assert.equal(siguientePad(tanda), secuencia[1]);
});

test('"entera": cada reto es una cadena nueva que crece de 1 hasta su largo, ronda a ronda', () => {
  for (const nivel of NIVELES_COLLAR) {
    const azar = azarCon(9);
    let tanda = nuevaTanda({ azar, retos: 5, nivel, cadena: 'entera' });
    const finales = [];
    while (!tanda.terminada) {
      const cadena = tanda.reto.secuencia;
      assert.ok(sinTresSeguidos(cadena));
      for (let ronda = 1; ronda <= cadena.length; ronda++) {
        assert.equal(tanda.reto.ronda, ronda);
        assert.deepEqual(notasEnJuego(tanda), cadena.slice(0, ronda));
        assert.equal(retoCompleto(tanda), false);
        tanda = escuchado(tanda);
        for (const pad of notasEnJuego(tanda)) tanda = tocarPad(tanda, pad).tanda;
        assert.ok(rondaHecha(tanda));
        if (ronda < cadena.length) {
          assert.equal(retoCompleto(tanda), false);
          assert.equal(retosHechos(tanda), tanda.indice);
          tanda = subirRonda(tanda);
          assert.equal(tanda.reto.escuchado, false, 'la ronda nueva no suena sola');
        }
      }
      assert.ok(retoCompleto(tanda));
      finales.push(cadena.length);
      tanda = avanzar(tanda, azar);
    }
    assert.deepEqual(finales, REPARTO_ENTERA[nivel][5]);
  }
});

test('"entera": un fallo repite la ronda en la que está, no vuelve a 1', () => {
  let tanda = nuevaTanda({ azar: azarCon(10), nivel: 'media', cadena: 'entera' });
  const cadena = tanda.reto.secuencia;
  tanda = escuchado(tanda);
  tanda = subirRonda(subirRonda(tanda)); // ronda 3
  tanda = escuchado(tanda);
  tanda = tocarPad(tanda, cadena[0]).tanda;
  tanda = tocarPad(tanda, (cadena[1] + 1) % 4).tanda;
  assert.equal(tanda.reto.hechas, 0);
  assert.equal(tanda.reto.ronda, 3);
  assert.deepEqual(tanda.reto.secuencia, cadena);
});

test('"entera": subir de ronda guarda el recuerdo de la pista para la dificultad automática', () => {
  let tanda = escuchado(nuevaTanda({ azar: azarCon(11), nivel: 'larga', retos: 3, cadena: 'entera' }));
  const mal = (tanda.reto.secuencia[0] + 1) % 4;
  tanda = tocarPad(tocarPad(tanda, mal).tanda, mal).tanda;
  assert.equal(pista(tanda), 'escucha');
  tanda = subirRonda(tanda);
  assert.equal(tanda.reto.conPista, true);
  assert.equal(tanda.reto.fallos, 0);
});

// --- HASTA FALLAR (excepción decidida por Adrian el 08/12/2026) ---

// Repite bien la cadena entera y pide la siguiente (SIGUIENTE).
const repetir = (tanda, azar) => {
  let t = escuchado(tanda);
  for (const pad of t.reto.secuencia) t = tocarPad(t, pad).tanda;
  return avanzar(t, azar);
};

test('hasta-fallar: empieza con 1 nota, sin retos, y la cadena crece de 1 en 1 sin tres iguales seguidos', () => {
  const azar = azarCon(7);
  let tanda = nuevaTanda({ azar, cadena: 'hasta-fallar', retos: 8, nivel: 'muy-larga' }); // ni retos ni nivel cuentan
  assert.equal(tanda.reto.secuencia.length, 1);
  assert.equal(tanda.reto.ronda, 1);
  assert.equal(tanda.fallado, false);
  for (let largo = 2; largo <= TOPE; largo++) {
    const antes = tanda.reto.secuencia;
    tanda = repetir(tanda, azar);
    assert.equal(tanda.reto.secuencia.length, largo);
    assert.deepEqual(tanda.reto.secuencia.slice(0, -1), antes);
    assert.equal(tanda.reto.ronda, largo);
    assert.ok(sinTresSeguidos(tanda.reto.secuencia));
    assert.equal(tanda.terminada, false);
  }
});

test('hasta-fallar: el primer fallo con 2 o más cuentas acaba la partida con las cuentas de la cadena anterior', () => {
  const azar = azarCon(3);
  let tanda = repetir(repetir(nuevaTanda({ azar, cadena: 'hasta-fallar' }), azar), azar); // cadena de 3
  tanda = escuchado(tanda);
  const bien = tanda.reto.secuencia[0];
  tanda = tocarPad(tanda, bien).tanda; // la primera nota bien
  const mal = (bien + 1) % 4 === tanda.reto.secuencia[1] ? (bien + 2) % 4 : (bien + 1) % 4;
  const { tanda: tras, acierto } = tocarPad(tanda, mal);
  assert.equal(acierto, false);
  assert.equal(tras.fallado, true);
  assert.equal(partidaAcabada(tras), true);
  assert.equal(tocarPad(tras, tras.reto.secuencia[0]).acierto, false); // ya no responde
  assert.equal(pista(tras), null);
  const fin = terminarHastaFallar(tras);
  assert.equal(fin.terminada, true);
  assert.equal(fin.cuentas, 2); // la de 3 no se repitió entera: vale la de 2
});

test('hasta-fallar: con 1 cuenta un fallo no acaba, rebota y se repite; tampoco hay pista', () => {
  let tanda = escuchado(nuevaTanda({ azar: azarCon(5), cadena: 'hasta-fallar' }));
  const mal = (tanda.reto.secuencia[0] + 1) % 4;
  for (let i = 0; i < 4; i++) {
    tanda = tocarPad(tanda, mal).tanda;
    assert.equal(tanda.fallado, false);
    assert.equal(partidaAcabada(tanda), false);
    assert.equal(pista(tanda), null);
  }
  assert.equal(tanda.reto.hechas, 0);
  tanda = tocarPad(tanda, tanda.reto.secuencia[0]).tanda; // y se puede acertar después
  assert.ok(retoCompleto(tanda));
});

test('hasta-fallar: con TOPE cuentas repetidas bien se acaba como COLLAR COMPLETO', () => {
  const azar = azarCon(11);
  let tanda = nuevaTanda({ azar, cadena: 'hasta-fallar' });
  while (tanda.reto.secuencia.length < TOPE) tanda = repetir(tanda, azar);
  assert.equal(partidaAcabada(tanda), false); // la de 30 aún no se ha repetido
  tanda = escuchado(tanda);
  for (const pad of tanda.reto.secuencia) tanda = tocarPad(tanda, pad).tanda;
  assert.equal(partidaAcabada(tanda), true);
  assert.equal(terminarHastaFallar(tanda).cuentas, TOPE);
});

test('hasta-fallar: avanzar nunca pasa de TOPE; si se pide con la de 30 hecha, la partida acaba con 30', () => {
  const azar = azarCon(13);
  let tanda = nuevaTanda({ azar, cadena: 'hasta-fallar' });
  while (tanda.reto.secuencia.length < TOPE) tanda = repetir(tanda, azar);
  tanda = escuchado(tanda);
  for (const pad of tanda.reto.secuencia) tanda = tocarPad(tanda, pad).tanda;
  const fin = avanzar(tanda, azar);
  assert.equal(fin.terminada, true);
  assert.equal(fin.cuentas, TOPE);
  assert.equal(fin.reto.secuencia.length, TOPE);
});

test('hasta-fallar: lo que dice la pantalla final según el récord anterior', () => {
  assert.deepEqual(logroHastaFallar(7, 0), { principal: 'TU COLLAR: 7 CUENTAS' }); // la primera vez solo sale lo logrado
  assert.deepEqual(logroHastaFallar(7, 5), { principal: 'TU COLLAR: 7 CUENTAS', secundaria: '¡EL MÁS LARGO!' });
  assert.deepEqual(logroHastaFallar(4, 9), { principal: 'TU COLLAR: 4 CUENTAS', secundaria: 'EL MÁS LARGO: 9' });
  assert.deepEqual(logroHastaFallar(9, 9), { principal: 'TU COLLAR: 9 CUENTAS', secundaria: 'EL MÁS LARGO: 9' });
  assert.deepEqual(logroHastaFallar(TOPE, 12), { principal: 'COLLAR COMPLETO: 30 CUENTAS' });
});
