// Los juegos con retos cuentan los retos que llegaron a tener pista, para la dificultad automática (`datos/progreso.js`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resumenTanda } from '../../src/interfaz/pista.js';
import * as eco from '../../src/juegos/eco-ritmos/logica.js';
import * as robot from '../../src/juegos/robot/logica.js';
import * as taller from '../../src/juegos/taller-palabras/logica.js';
import * as tren from '../../src/juegos/tren/logica.js';

const JUEGOS = {
  eco: { logica: eco, tanda: (retos) => eco.nuevaTanda({ retos }) },
  robot: { logica: robot, tanda: (retos) => robot.nuevaTanda({ retos, dificultad: 'normal' }) },
  taller: { logica: taller, tanda: (retos) => taller.nuevaTanda({ retos }) },
  completa: { logica: taller, tanda: (retos) => taller.nuevaTandaCompleta({ retos }) },
  primera: { logica: taller, tanda: (retos) => taller.nuevaTandaPrimera({ retos }) },
  tren: { logica: tren, tanda: (retos) => tren.nuevaTanda({ retos }) },
};
const conFallos = (tanda, fallos) => ({ ...tanda, reto: { ...tanda.reto, fallos } });

// Recorre la tanda dejando `fallosPorReto[i]` fallos en el reto i y devuelve el resumen al terminar.
function recorrer({ logica, tanda }, retos, fallosPorReto) {
  let t = tanda(retos);
  for (let i = 0; !t.terminada; i++) t = logica.avanzar(conFallos(t, fallosPorReto[i] ?? 0));
  return resumenTanda(t, logica.totalRetos(t));
}

for (const [nombre, juego] of Object.entries(JUEGOS)) {
  test(`${nombre}: resumenTanda cuenta los retos con pista (2 fallos o más); uno con 5 fallos cuenta una vez`, () => {
    for (const retos of [3, 5, 8]) {
      assert.deepEqual(recorrer(juego, retos, []), { retos, conPista: 0 });
      assert.deepEqual(recorrer(juego, retos, [1, 1, 1]), { retos, conPista: 0 }, 'un fallo no enciende la pista');
      assert.deepEqual(recorrer(juego, retos, [2, 0, 5]), { retos, conPista: 2 });
      assert.deepEqual(recorrer(juego, retos, Array(retos).fill(2)), { retos, conPista: retos });
    }
  });

  test(`${nombre}: una tanda nueva empieza con 0 retos con pista`, () => {
    assert.equal(resumenTanda(juego.tanda(5), 5).conPista, 0);
  });
}

test('eco: escuchar de nuevo apaga la pista pero el reto sigue contando como con pista', () => {
  let tanda = eco.escuchado(eco.nuevaTanda({ retos: 3 }));
  const mal = (tanda.reto.secuencia[0] + 1) % eco.PADS;
  tanda = eco.tocarPad(eco.tocarPad(tanda, mal).tanda, mal).tanda;
  assert.equal(eco.pista(tanda), 'escucha');
  tanda = eco.escuchado(tanda);
  assert.equal(eco.pista(tanda), null);
  while (!tanda.terminada) tanda = eco.avanzar(tanda);
  assert.equal(resumenTanda(tanda, 3).conPista, 1);
});

test('taller: acertar tras la pista (los fallos vuelven a 0) no borra que hubo pista', () => {
  let tanda = taller.nuevaTanda({ retos: 3 });
  tanda = conFallos(tanda, 2);
  const { hueco, ficha } = taller.siguienteJugada(tanda);
  tanda = taller.colocar(tanda, ficha, hueco).tanda;
  assert.equal(tanda.reto.fallos, 0);
  while (!tanda.terminada) tanda = taller.avanzar(tanda);
  assert.equal(resumenTanda(tanda, 3).conPista, 1);
});
