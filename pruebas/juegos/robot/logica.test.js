import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  caminoPrevisto, caminosEnL, anadirBloque, anotarFallo, avanzar, CAPACIDAD, COLUMNAS, consigna, DIRECCIONES, ejecutar, FILAS, marcarComida, mover, nuevaTanda, nuevoReto, PROPUESTAS, REPARTO, totalRetos,
  pista, quitarEn, quitarUltimo, retoCompleto, retosHechos, siguienteJugada,
} from '../../../src/juegos/robot/logica.js';

function azarCon(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const distancia = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
// Un reto de nivel 2 a mano: salida, galleta y programa.
const reto2 = (salida, galleta, programa = []) => ({
  tanda: { plan: REPARTO.normal[5], indice: 2, terminada: false, propuesta: 'X', reto: { nivel: 2, columnas: COLUMNAS, filas: FILAS, salida, galleta, posicion: salida, programa, comida: false, fallos: 0 } },
});
const reto1 = (salida, galleta) => {
  const { tanda } = reto2(salida, galleta);
  return { ...tanda, indice: 0, reto: { ...tanda.reto, nivel: 1 } };
};

const NIVELES = [1, 1, 2, 2, 2]; // los de la tanda de por defecto (normal, 5 retos)

test('la tanda de por defecto tiene retos de nivel 1, 1, 2, 2 y 2', () => {
  assert.equal(totalRetos(nuevaTanda()), 5);
  for (let semilla = 0; semilla < 50; semilla++) {
    const azar = azarCon(semilla);
    let tanda = nuevaTanda({ azar });
    const niveles = [];
    while (!tanda.terminada) {
      niveles.push(tanda.reto.nivel);
      tanda = avanzar(tanda, azar);
    }
    assert.deepEqual(niveles, NIVELES);
  }
});

test('las distancias: de 2 a 4 en el nivel 1 y de 2, 3 y 4 en el nivel 2, girando a 3 y 4', () => {
  for (let semilla = 0; semilla < 300; semilla++) {
    const azar = azarCon(semilla);
    let tanda = nuevaTanda({ azar });
    const distancias = [];
    while (!tanda.terminada) {
      const { salida, galleta, nivel } = tanda.reto;
      const d = distancia(salida, galleta);
      distancias.push(d);
      if (nivel === 1) assert.ok(d >= 2 && d <= 4);
      if (nivel === 2 && d >= 3) assert.ok(salida.x !== galleta.x && salida.y !== galleta.y, 'hace falta girar');
      assert.deepEqual(tanda.reto.posicion, salida);
      assert.deepEqual(tanda.reto.programa, []);
      tanda = avanzar(tanda, azar);
    }
    assert.deepEqual(distancias.slice(2), [2, 3, 4]);
  }
});

test('ningún reto es igual al anterior y todo cabe en el tablero de 4 × 4', () => {
  for (let semilla = 0; semilla < 300; semilla++) {
    const azar = azarCon(semilla);
    let tanda = nuevaTanda({ azar });
    while (!tanda.terminada) {
      const siguiente = avanzar(tanda, azar);
      if (!siguiente.terminada) {
        const [a, b] = [tanda.reto, siguiente.reto];
        assert.ok(!(distancia(a.salida, b.salida) === 0 && distancia(a.galleta, b.galleta) === 0));
      }
      for (const { x, y } of [tanda.reto.salida, tanda.reto.galleta]) assert.ok(x >= 0 && x < 4 && y >= 0 && y < 4);
      tanda = siguiente;
    }
  }
  const anterior = nuevoReto(1, 2, null, azarCon(1));
  for (let semilla = 0; semilla < 100; semilla++) {
    const reto = nuevoReto(1, 2, anterior, azarCon(semilla));
    assert.ok(!(distancia(reto.salida, anterior.salida) === 0 && distancia(reto.galleta, anterior.galleta) === 0));
  }
});

test('la tanda termina con una propuesta sin pantalla', () => {
  let tanda = nuevaTanda();
  assert.ok(PROPUESTAS.includes(tanda.propuesta));
  for (let i = 0; i < totalRetos(tanda); i++) tanda = avanzar(tanda);
  assert.equal(tanda.terminada, true);
});

test('mover contra el borde no cambia la posición ni cuenta como nada', () => {
  const tanda = reto1({ x: 0, y: 0 }, { x: 3, y: 3 });
  for (const direccion of ['izquierda', 'arriba']) {
    const { tanda: nueva, paso } = mover(tanda, direccion);
    assert.deepEqual(nueva.reto.posicion, { x: 0, y: 0 });
    assert.deepEqual(paso, { desde: { x: 0, y: 0 }, hasta: { x: 0, y: 0 }, choca: true, come: false });
    assert.equal(nueva.reto.comida, false);
  }
});

test('mover da un paso, come en la galleta y no toca la tanda de entrada', () => {
  const tanda = reto1({ x: 1, y: 1 }, { x: 2, y: 1 });
  const copia = structuredClone(tanda);
  const { tanda: nueva, paso } = mover(tanda, 'derecha');
  assert.deepEqual(paso, { desde: { x: 1, y: 1 }, hasta: { x: 2, y: 1 }, choca: false, come: true });
  assert.equal(retoCompleto(nueva), true);
  assert.equal(retosHechos(nueva), 1);
  assert.deepEqual(tanda, copia);
  assert.equal(mover(nueva, 'derecha').paso, null); // ya completo
  assert.equal(mover(reto2({ x: 0, y: 0 }, { x: 1, y: 1 }).tanda, 'derecha').paso, null); // el nivel 2 no se mueve así
});

test('anadirBloque respeta la capacidad y no toca la tanda de entrada', () => {
  let tanda = reto2({ x: 0, y: 0 }, { x: 3, y: 3 }).tanda;
  const original = tanda;
  for (let i = 0; i < CAPACIDAD + 3; i++) tanda = anadirBloque(tanda, 'derecha');
  assert.equal(tanda.reto.programa.length, CAPACIDAD);
  assert.deepEqual(original.reto.programa, []);
  assert.equal(anadirBloque(tanda, 'abajo'), tanda); // llena: la misma tanda
  assert.equal(anadirBloque(reto1({ x: 0, y: 0 }, { x: 2, y: 0 }), 'derecha').reto.programa.length, 0); // nivel 1: no hay tira
});

test('quitarUltimo quita solo el último', () => {
  let tanda = reto2({ x: 0, y: 0 }, { x: 3, y: 3 }, ['derecha', 'abajo']).tanda;
  tanda = quitarUltimo(tanda);
  assert.deepEqual(tanda.reto.programa, ['derecha']);
  tanda = quitarUltimo(quitarUltimo(tanda));
  assert.deepEqual(tanda.reto.programa, []);
});

test('quitarEn quita el bloque de en medio y corre los de detrás', () => {
  const { tanda } = reto2({ x: 0, y: 0 }, { x: 3, y: 3 }, ['derecha', 'abajo', 'izquierda']);
  const sin = quitarEn(tanda, 1);
  assert.deepEqual(sin.reto.programa, ['derecha', 'izquierda']);
  assert.deepEqual(quitarEn(tanda, 2).reto.programa, quitarUltimo(tanda).reto.programa);
  assert.deepEqual(tanda.reto.programa, ['derecha', 'abajo', 'izquierda']); // no toca la original
  assert.equal(sin.reto.fallos, tanda.reto.fallos); // quitar no es fallar
});

test('quitarEn con un índice que no existe, o con el reto comido, devuelve la misma tanda', () => {
  const { tanda } = reto2({ x: 0, y: 0 }, { x: 3, y: 3 }, ['derecha']);
  for (const i of [-1, 1, 0.5, undefined]) assert.equal(quitarEn(tanda, i), tanda);
  const comida = marcarComida(tanda);
  assert.equal(quitarEn(comida, 0), comida);
});

test('ejecutar para al pasar por la galleta: los bloques que sobran no cuentan', () => {
  const { tanda } = reto2({ x: 0, y: 0 }, { x: 2, y: 0 }, ['derecha', 'derecha', 'abajo', 'abajo']);
  const { pasos, choque, llega } = ejecutar(tanda.reto);
  assert.deepEqual(pasos, [{ x: 1, y: 0, bloque: 0 }, { x: 2, y: 0, bloque: 1 }]);
  assert.equal(llega, true);
  assert.equal(choque, null);
  assert.deepEqual(marcarComida(tanda).reto.posicion, { x: 2, y: 0 });
  assert.equal(retoCompleto(marcarComida(tanda)), true);
});

test('ejecutar para al salirse del tablero, y no llega si acaba en otra casilla', () => {
  const salida = ejecutar(reto2({ x: 0, y: 0 }, { x: 3, y: 3 }, ['derecha', 'arriba', 'abajo']).tanda.reto);
  assert.deepEqual(salida, { pasos: [{ x: 1, y: 0, bloque: 0 }], choque: 1, llega: false });
  const corto = ejecutar(reto2({ x: 0, y: 0 }, { x: 3, y: 3 }, ['derecha', 'abajo']).tanda.reto);
  assert.deepEqual(corto, { pasos: [{ x: 1, y: 0, bloque: 0 }, { x: 1, y: 1, bloque: 1 }], choque: null, llega: false });
  assert.deepEqual(ejecutar(reto2({ x: 0, y: 0 }, { x: 3, y: 3 }).tanda.reto), { pasos: [], choque: null, llega: false });
});

test('siguienteJugada en el nivel 1: la flecha que acerca, la horizontal primero', () => {
  assert.deepEqual(siguienteJugada(reto1({ x: 1, y: 1 }, { x: 3, y: 0 })), { tipo: 'flecha', direccion: 'derecha' });
  assert.deepEqual(siguienteJugada(reto1({ x: 3, y: 1 }, { x: 1, y: 0 })), { tipo: 'flecha', direccion: 'izquierda' });
  assert.deepEqual(siguienteJugada(reto1({ x: 2, y: 1 }, { x: 2, y: 3 })), { tipo: 'flecha', direccion: 'abajo' });
  assert.deepEqual(siguienteJugada(reto1({ x: 2, y: 3 }, { x: 2, y: 0 })), { tipo: 'flecha', direccion: 'arriba' });
});

test('siguienteJugada en el nivel 2: flecha, PLAY o BORRAR', () => {
  const galleta = { x: 2, y: 2 };
  const salida = { x: 0, y: 0 };
  assert.deepEqual(siguienteJugada(reto2(salida, galleta).tanda), { tipo: 'flecha', direccion: 'derecha' }); // tira vacía
  assert.deepEqual(siguienteJugada(reto2(salida, galleta, ['derecha', 'derecha']).tanda), { tipo: 'flecha', direccion: 'abajo' }); // sigue acercando
  assert.deepEqual(siguienteJugada(reto2(salida, galleta, ['derecha', 'derecha', 'abajo', 'abajo']).tanda), { tipo: 'play' });
  assert.deepEqual(siguienteJugada(reto2(salida, galleta, ['derecha', 'izquierda']).tanda), { tipo: 'borrar' }); // un paso que aleja
  assert.deepEqual(siguienteJugada(reto2(salida, galleta, ['arriba']).tanda), { tipo: 'borrar' }); // se sale
  assert.equal(siguienteJugada(marcarComida(reto2(salida, galleta).tanda)), null);
});

test('siguiendo siempre la ayuda se llega a la galleta en cualquier reto', () => {
  for (let semilla = 0; semilla < 200; semilla++) {
    const azar = azarCon(semilla);
    let tanda = nuevaTanda({ azar });
    while (!tanda.terminada) {
      for (let pasos = 0; pasos < 10 && !retoCompleto(tanda); pasos++) {
        const jugada = siguienteJugada(tanda);
        if (tanda.reto.nivel === 1) tanda = mover(tanda, jugada.direccion).tanda;
        else if (jugada.tipo === 'flecha') tanda = anadirBloque(tanda, jugada.direccion);
        else {
          assert.equal(jugada.tipo, 'play');
          tanda = marcarComida(tanda);
        }
      }
      assert.ok(retoCompleto(tanda));
      tanda = avanzar(tanda, azar);
    }
  }
});

test('avanzar y retosHechos', () => {
  let tanda = nuevaTanda({ azar: azarCon(3) });
  assert.equal(retosHechos(tanda), 0);
  tanda = mover(tanda, siguienteJugada(tanda).direccion).tanda;
  while (!retoCompleto(tanda)) tanda = mover(tanda, siguienteJugada(tanda).direccion).tanda;
  assert.equal(retosHechos(tanda), 1);
  assert.equal(avanzar(tanda).indice, 1);
  assert.equal(retosHechos(avanzar(tanda)), 1);
});

test('consigna: una para el nivel 1 (mover) y otra para el 2 (flechas y play)', () => {
  assert.equal(consigna({ nivel: 1 }), 'LLEVA AL MONSTRUO A LA GALLETA');
  assert.equal(consigna({ nivel: 2, obstaculos: [] }), 'PON LAS FLECHAS Y DALE A PLAY');
});

test('pista (nivel 2): sin 2 fallos no hay; con 2, el primer bloque que se equivoca o el primer hueco libre', () => {
  const galleta = { x: 2, y: 2 };
  const salida = { x: 0, y: 0 };
  const con = (programa, fallos = 2) => { const { tanda } = reto2(salida, galleta, programa); return { ...tanda, reto: { ...tanda.reto, fallos } }; };
  assert.equal(pista(con(['derecha', 'izquierda'], 0)), null);
  assert.equal(pista(con(['derecha', 'izquierda'], 1)), null);
  assert.equal(pista(con(['derecha', 'izquierda'])), 1, 'el paso que aleja');
  assert.equal(pista(con(['arriba'])), 0, 'el que se sale del tablero');
  assert.equal(pista(con(['derecha', 'derecha', 'arriba'])), 2, 'el primero que se sale tras unos buenos');
  assert.equal(pista(con(['izquierda', 'derecha', 'derecha'])), 0, 'se sale antes que nada');
  assert.equal(pista(con(['derecha', 'abajo'])), 2, 'todo acerca pero se queda corto: el primer hueco libre');
  assert.equal(pista(con(['derecha', 'derecha', 'abajo', 'abajo'])), null, 'ya llega: solo falta PLAY');
  assert.equal(pista(con([])), 0);
});

test('anotarFallo suma uno; el reto nuevo y el nivel 1 no tienen pista', () => {
  const { tanda } = reto2({ x: 0, y: 0 }, { x: 2, y: 2 }, ['arriba']);
  const dos = anotarFallo(anotarFallo(tanda));
  assert.equal(dos.reto.fallos, 2);
  assert.equal(tanda.reto.fallos, 0, 'la tanda de entrada no cambia');
  assert.equal(avanzar(dos).reto.fallos, 0);
  assert.equal(pista(anotarFallo(anotarFallo(reto1({ x: 0, y: 0 }, { x: 2, y: 2 })))), null);
  assert.equal(pista(anotarFallo(anotarFallo(marcarComida(tanda)))), null, 'reto completo');
});

test('cada dificultad y tamaño de tanda da su reparto de niveles y distancias', () => {
  for (const [dificultad, porTamano] of Object.entries(REPARTO)) {
    for (const [retos, plan] of Object.entries(porTamano)) {
      assert.equal(plan.length, Number(retos));
      for (let semilla = 0; semilla < 40; semilla++) {
        const azar = azarCon(semilla);
        let tanda = nuevaTanda({ azar, retos: Number(retos), dificultad });
        assert.equal(totalRetos(tanda), Number(retos));
        let i = 0;
        while (!tanda.terminada) {
          const { reto } = tanda;
          const d = distancia(reto.salida, reto.galleta);
          if (plan[i] === 'uno') {
            assert.equal(reto.nivel, 1);
            assert.ok(d >= 2 && d <= 4);
          } else if (typeof plan[i] === 'string') { // 'o2', 'o3': nivel 2 con esos obstáculos (su distancia la prueba la de obstáculos)
            assert.equal(reto.nivel, 2);
            assert.equal(reto.obstaculos.length, Number(plan[i][1]));
          } else {
            assert.equal(reto.nivel, 2);
            assert.equal(d, plan[i]);
            assert.deepEqual(reto.obstaculos, []);
          }
          tanda = avanzar(tanda, azar);
          i++;
        }
        assert.equal(i, Number(retos));
      }
    }
  }
});

test('difícil con distancia 5: cabe en la tira y la ayuda llega a la galleta', () => {
  for (let semilla = 0; semilla < 100; semilla++) {
    let tanda = nuevaTanda({ azar: azarCon(semilla), retos: 3, dificultad: 'dificil' });
    tanda = avanzar(avanzar(tanda, azarCon(semilla)), azarCon(semilla)); // el reto de distancia 5
    assert.equal(distancia(tanda.reto.salida, tanda.reto.galleta), 5);
    assert.ok(tanda.reto.salida.x !== tanda.reto.galleta.x && tanda.reto.salida.y !== tanda.reto.galleta.y);
    for (let paso = 0; paso < CAPACIDAD; paso++) {
      const jugada = siguienteJugada(tanda);
      if (jugada.tipo === 'play') break;
      assert.equal(jugada.tipo, 'flecha');
      tanda = anadirBloque(tanda, jugada.direccion);
    }
    assert.equal(ejecutar(tanda.reto).llega, true);
    assert.ok(tanda.reto.programa.length <= CAPACIDAD);
  }
});

test('una dificultad o tamaño que no existe no crea tanda', () => {
  assert.throws(() => nuevaTanda({ dificultad: 'imposible' }));
  assert.throws(() => nuevaTanda({ retos: 4 }));
});

// ---------- nivel de obstáculos ----------

const mismas = (a, b) => a.x === b.x && a.y === b.y;
const pasosMinimos = (reto) => { // búsqueda en anchura aparte de la de la lógica
  const vistos = new Map([[`${reto.salida.x},${reto.salida.y}`, 0]]);
  const cola = [reto.salida];
  for (const c of cola) {
    for (const [dx, dy] of Object.values(DIRECCIONES)) {
      const v = { x: c.x + dx, y: c.y + dy };
      const libre = v.x >= 0 && v.y >= 0 && v.x < reto.columnas && v.y < reto.filas && !reto.obstaculos.some((o) => mismas(o, v));
      if (!libre || vistos.has(`${v.x},${v.y}`)) continue;
      vistos.set(`${v.x},${v.y}`, vistos.get(`${c.x},${c.y}`) + 1);
      cola.push(v);
    }
  }
  return vistos.get(`${reto.galleta.x},${reto.galleta.y}`);
};

test('el reparto del nivel obstáculos: 3, 5 y 8 retos, con 2 y 3 obstáculos en los de obstáculos', () => {
  for (const retos of [3, 5, 8]) {
    for (let semilla = 0; semilla < 20; semilla++) {
      const azar = azarCon(semilla);
      let tanda = nuevaTanda({ azar, retos, dificultad: 'obstaculos' });
      const cuantos = [];
      while (!tanda.terminada) {
        assert.equal(tanda.reto.nivel, 2);
        cuantos.push(tanda.reto.obstaculos.length);
        tanda = avanzar(tanda, azar);
      }
      assert.deepEqual(cuantos, { 3: [2, 3, 3], 5: [0, 2, 2, 3, 3], 8: [0, 0, 2, 2, 2, 3, 3, 3] }[retos]);
    }
  }
});

test('cada reto con obstáculos: fuera de salida y galleta, de 3 a 5 pasos, los dos caminos en L cortados, mezcla de roca y valla', () => {
  for (let semilla = 0; semilla < 3000; semilla++) {
    const azar = azarCon(semilla);
    let tanda = nuevaTanda({ azar, retos: 8, dificultad: 'obstaculos' });
    while (!tanda.terminada) {
      const { reto } = tanda;
      if (reto.obstaculos.length) {
        for (const o of reto.obstaculos) assert.ok(!mismas(o, reto.salida) && !mismas(o, reto.galleta));
        assert.equal(new Set(reto.obstaculos.map((o) => `${o.x},${o.y}`)).size, reto.obstaculos.length, 'sin repetir casilla');
        const pasos = pasosMinimos(reto);
        assert.ok(pasos >= 3 && pasos <= CAPACIDAD, `pasos ${pasos}`);
        for (const camino of caminosEnL(reto.salida, reto.galleta)) assert.ok(camino.some((c) => reto.obstaculos.some((o) => mismas(o, c))), 'un camino en L libre');
        assert.deepEqual([...new Set(reto.obstaculos.map((o) => o.tipo))].sort(), ['roca', 'valla']);
      }
      tanda = avanzar(tanda, azar);
    }
  }
});

test('un reto con obstáculos nunca es igual al anterior', () => {
  const azar = azarCon(7);
  let tanda = nuevaTanda({ azar, retos: 8, dificultad: 'obstaculos' });
  while (!tanda.terminada) {
    const anterior = tanda.reto;
    tanda = avanzar(tanda, azar);
    if (tanda.terminada) break;
    const igualAlAnterior = mismas(anterior.salida, tanda.reto.salida) && mismas(anterior.galleta, tanda.reto.galleta)
      && anterior.obstaculos.length === tanda.reto.obstaculos.length && anterior.obstaculos.every((o) => tanda.reto.obstaculos.some((p) => mismas(o, p)));
    assert.ok(!igualAlAnterior);
  }
});

test('chocar con un obstáculo es como salirse: el programa se para ahí y el paso no cuenta', () => {
  const { tanda } = reto2({ x: 0, y: 3 }, { x: 3, y: 0 }, ['derecha', 'derecha', 'arriba']);
  const reto = { ...tanda.reto, obstaculos: [{ x: 2, y: 3, tipo: 'roca' }] };
  const { pasos, choque, llega } = ejecutar(reto);
  assert.deepEqual(pasos.map(({ x, y }) => [x, y]), [[1, 3]]);
  assert.equal(choque, 1);
  assert.equal(llega, false);
});

test('seguir la ayuda llega siempre a la galleta sin chocar, y la pista no manda contra un obstáculo', () => {
  for (let semilla = 0; semilla < 500; semilla++) {
    const azar = azarCon(semilla);
    let tanda = nuevaTanda({ azar, retos: 8, dificultad: 'obstaculos' });
    for (let reto = 0; reto < 8; reto++) {
      for (let vueltas = 0; vueltas < 8 && siguienteJugada(tanda)?.tipo === 'flecha'; vueltas++) tanda = anadirBloque(tanda, siguienteJugada(tanda).direccion);
      assert.equal(siguienteJugada(tanda).tipo, 'play');
      const { choque, llega } = ejecutar(tanda.reto);
      assert.ok(llega && choque === null);
      tanda = avanzar(marcarComida(tanda), azar);
    }
  }
});

test('la pista del nivel obstáculos señala el primer bloque que choca', () => {
  const { tanda: base } = reto2({ x: 0, y: 3 }, { x: 3, y: 0 }, ['derecha', 'derecha', 'arriba']);
  const reto = { ...base.reto, obstaculos: [{ x: 2, y: 3, tipo: 'roca' }, { x: 0, y: 2, tipo: 'valla' }], fallos: 2 };
  assert.equal(pista({ ...base, reto }), 1);
});

test('la consigna del nivel con obstáculos habla de piedras', () => {
  assert.equal(consigna({ nivel: 2, obstaculos: [{ x: 1, y: 1, tipo: 'roca' }] }), 'ESQUIVA Y DALE A PLAY');
});

test('caminoPrevisto: programa vacío, que llega, que se sale a mitad y que choca con un obstáculo', () => {
  const base = { nivel: 2, columnas: 4, filas: 4, salida: { x: 0, y: 0 }, galleta: { x: 2, y: 0 }, obstaculos: [], posicion: { x: 0, y: 0 }, comida: false, fallos: 0 };
  assert.deepEqual(caminoPrevisto({ ...base, programa: [] }), [{ x: 0, y: 0 }]);
  assert.deepEqual(caminoPrevisto({ ...base, programa: ['derecha', 'derecha'] }).map(({ x, y }) => [x, y]), [[0, 0], [1, 0], [2, 0]]);
  assert.deepEqual(caminoPrevisto({ ...base, programa: ['abajo', 'izquierda', 'abajo'] }).map(({ x, y }) => [x, y]), [[0, 0], [0, 1]]);
  const roca = { ...base, obstaculos: [{ x: 1, y: 0, tipo: 'roca' }], programa: ['derecha', 'abajo'] };
  assert.deepEqual(caminoPrevisto(roca).map(({ x, y }) => [x, y]), [[0, 0]]);
});
