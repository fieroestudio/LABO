import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ASIENTOS, avanzar, colocar, consigna, seVeElAbierto, listo, llenaElVagon, nombre, nuevaTanda, nuevoReto, partes, poner, PROPUESTAS, pista, quitar, resultado, retoCompleto, retosHechos, siguienteJugada, sinRotulo100, subir, tiposDeTanda, totalRetos, TAMANOS,
} from '../../../src/juegos/tren/logica.js';

function azarCon(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Una tanda con un reto ya hecho a mano (para probar cada tipo).
const conReto = (reto) => ({ ...nuevaTanda({ azar: azarCon(1) }), reto });
const hacer = (objetivo, vagones = 0, sueltos = 0) => conReto({ tipo: 'hacer', objetivo, vagones, sueltos, completado: false, fallos: 0 });

// Los retos de una tanda entera, con una semilla.
function retosDe(semilla) {
  const azar = azarCon(semilla);
  let tanda = nuevaTanda({ azar });
  const retos = [];
  while (!tanda.terminada) {
    retos.push(tanda.reto);
    tanda = avanzar(tanda, azar);
  }
  return retos;
}

test('nombre escribe los números en letras, con sus casos especiales', () => {
  const esperado = {
    0: 'CERO', 9: 'NUEVE', 10: 'DIEZ', 15: 'QUINCE', 16: 'DIECISÉIS', 19: 'DIECINUEVE', 20: 'VEINTE', 21: 'VEINTIUNO', 22: 'VEINTIDÓS',
    23: 'VEINTITRÉS', 26: 'VEINTISÉIS', 29: 'VEINTINUEVE', 30: 'TREINTA', 31: 'TREINTA Y UNO', 90: 'NOVENTA', 99: 'NOVENTA Y NUEVE',
    100: 'CIEN', 101: 'CIENTO UNO', 110: 'CIENTO DIEZ', 119: 'CIENTO DIECINUEVE', 121: 'CIENTO VEINTIUNO', 199: 'CIENTO NOVENTA Y NUEVE',
  };
  for (const [n, texto] of Object.entries(esperado)) assert.equal(nombre(Number(n)), texto, n);
  assert.throws(() => nombre(200));
  assert.throws(() => nombre(-1));
});

test('partes reparte el número en trenes, vagones llenos y pasajeros sueltos', () => {
  assert.deepEqual(partes(29), { trenes: 0, vagonesLlenos: 2, sueltos: 9 });
  assert.deepEqual(partes(30), { trenes: 0, vagonesLlenos: 3, sueltos: 0 });
  assert.deepEqual(partes(99), { trenes: 0, vagonesLlenos: 9, sueltos: 9 });
  assert.deepEqual(partes(100), { trenes: 1, vagonesLlenos: 0, sueltos: 0 });
  assert.deepEqual(partes(129), { trenes: 1, vagonesLlenos: 2, sueltos: 9 });
  assert.equal(ASIENTOS, 10);
});

test('cada reto de la tanda cumple su rango y ningún número se repite', () => {
  for (let semilla = 0; semilla < 300; semilla++) {
    const retos = retosDe(semilla);
    const numeros = retos.flatMap((r) => (r.inicio === undefined ? [resultado(r)] : [r.inicio, r.inicio + 1]));
    assert.equal(new Set(numeros).size, numeros.length, `semilla ${semilla}: número repetido`);
    for (const r of retos) {
      if (r.tipo === 'leer') assert.ok(r.numero >= 21 && r.numero <= 89 && r.numero % 10 !== 0 && r.numero % 10 !== Math.floor(r.numero / 10));
      if (r.tipo === 'hacer') assert.ok(r.objetivo >= 11 && r.objetivo <= 59 && r.objetivo % 10 !== 0);
      if (r.tipo === 'decena') assert.ok(r.inicio % 10 === 9 && r.inicio >= 19 && r.inicio <= 89);
      if (r.tipo === 'cien') assert.ok([99, 100, 109, 119].includes(r.inicio));
    }
  }
  assert.equal(totalRetos(nuevaTanda()), 5);
});

test('las tarjetas son 3 números distintos y positivos, uno solo bueno', () => {
  for (let semilla = 0; semilla < 100; semilla++) {
    for (const reto of retosDe(semilla).filter((r) => r.tarjetas)) {
      assert.equal(reto.tarjetas.length, 3);
      assert.equal(new Set(reto.tarjetas).size, 3);
      assert.ok(reto.tarjetas.every((n) => Number.isInteger(n) && n > 0));
      assert.equal(reto.tarjetas.filter((n) => n === resultado(reto)).length, 1);
    }
  }
});

test('leer: las equivocadas son la cifra invertida y la decena escrita como suena', () => {
  const reto = (numero) => { // se busca una semilla que dé ese número
    for (let semilla = 0; semilla < 2000; semilla++) {
      const r = nuevoReto('leer', [], azarCon(semilla));
      if (r.numero === numero) return r.tarjetas.slice().sort((a, b) => a - b);
    }
    throw new Error('no salió');
  };
  assert.deepEqual(reto(34), [34, 43, 304]);
  assert.deepEqual(reto(81), [18, 81, 801]);
});

test('uno más: errores reales según el paso', () => {
  const malas = (tipo, inicio) => {
    for (let semilla = 0; semilla < 500; semilla++) {
      const r = nuevoReto(tipo, [], azarCon(semilla));
      if (r.inicio === inicio) return r.tarjetas.filter((n) => n !== inicio + 1).sort((a, b) => a - b);
    }
    throw new Error('no salió');
  };
  assert.deepEqual(malas('decena', 29), [20, 210]);
  assert.deepEqual(malas('decena', 19), [10, 110]);
  assert.deepEqual(malas('cien', 99), [90, 910]);
  assert.deepEqual(malas('cien', 100), [110, 1001]);
  assert.deepEqual(malas('cien', 109), [100, 10010]);
  assert.deepEqual(malas('cien', 119), [110, 10020]);
});

test('subir dos veces sube un solo pasajero, y solo en los "uno más"', () => {
  const tanda = conReto(nuevoReto('decena', [], azarCon(3)));
  const una = subir(tanda);
  assert.equal(una.reto.subido, true);
  assert.equal(subir(una), una);
  assert.equal(tanda.reto.subido, false); // la tanda recibida no se toca
  const leer = conReto(nuevoReto('leer', [], azarCon(3)));
  assert.equal(subir(leer), leer);
});

test('colocar: antes de subir no cambia nada, una equivocada suma un fallo; la buena completa el reto', () => {
  const tanda = conReto(nuevoReto('decena', [], azarCon(4)));
  const buena = tanda.reto.inicio + 1;
  assert.deepEqual(colocar(tanda, buena), { tanda, acierto: false });
  const subida = subir(tanda);
  const mala = subida.reto.tarjetas.find((n) => n !== buena);
  const fallada = colocar(subida, mala);
  assert.equal(fallada.acierto, false);
  assert.equal(fallada.tanda.reto.fallos, 1);
  assert.equal(retoCompleto(subida), false);
  const { tanda: hecha, acierto } = colocar(subida, buena);
  assert.equal(acierto, true);
  assert.equal(retoCompleto(hecha), true);
  assert.equal(colocar(hecha, buena).acierto, false); // ya colocada
});

test('leer: se coloca desde el principio, sin subir nada', () => {
  const tanda = conReto(nuevoReto('leer', [], azarCon(5)));
  const mala = tanda.reto.tarjetas.find((n) => n !== tanda.reto.numero);
  assert.equal(colocar(tanda, mala).acierto, false);
  const { tanda: hecha, acierto } = colocar(tanda, tanda.reto.numero);
  assert.equal(acierto, true);
  assert.equal(retoCompleto(hecha), true);
});

test('hacer: poner, quitar, y 10 pasajeros son 1 vagón', () => {
  let tanda = hacer(23);
  tanda = poner(poner(tanda, 'vagon'), 'vagon');
  for (let i = 0; i < 3; i++) tanda = poner(tanda, 'pasajero');
  assert.deepEqual([tanda.reto.vagones, tanda.reto.sueltos], [2, 3]);
  tanda = quitar(quitar(tanda, 'pasajero'), 'vagon');
  assert.deepEqual([tanda.reto.vagones, tanda.reto.sueltos], [1, 2]);
  assert.equal(quitar(hacer(23), 'pasajero').reto.sueltos, 0); // nada que quitar
  assert.equal(quitar(hacer(23), 'vagon').reto.vagones, 0);
  let nueve = hacer(23, 0, 9);
  nueve = poner(nueve, 'pasajero');
  assert.deepEqual([nueve.reto.vagones, nueve.reto.sueltos], [1, 0]);
  assert.equal(poner(hacer(23, 9, 0), 'vagon').reto.vagones, 9); // como mucho 9 vagones
  assert.equal(poner(hacer(23, 9, 9), 'pasajero').reto.sueltos, 9);
  const original = hacer(23);
  poner(original, 'vagon');
  assert.equal(original.reto.vagones, 0); // la tanda recibida no se toca
});

test('hacer: LISTO solo acierta con el número justo y, si falla, solo suma un fallo', () => {
  const mal = hacer(23, 2, 2);
  const { tanda: fallada, acierto: noAcierta } = listo(mal);
  assert.equal(noAcierta, false);
  assert.deepEqual({ ...fallada.reto, fallos: 0 }, mal.reto);
  assert.equal(fallada.reto.fallos, 1);
  const vacio = hacer(23);
  assert.equal(listo(vacio).acierto, false);
  const { tanda, acierto } = listo(hacer(23, 2, 3));
  assert.equal(acierto, true);
  assert.equal(retoCompleto(tanda), true);
  assert.equal(poner(tanda, 'vagon'), tanda); // ya hecho: no se toca
  assert.equal(listo(tanda).acierto, false);
  assert.equal(listo(hacer(23, 1, 3)).acierto, false);
});

test('siguienteJugada en cada caso', () => {
  const uno = conReto(nuevoReto('decena', [], azarCon(5)));
  assert.deepEqual(siguienteJugada(uno), { tipo: 'pasajero' });
  const subida = subir(uno);
  assert.deepEqual(siguienteJugada(subida), { tipo: 'tarjeta', valor: uno.reto.inicio + 1 });
  assert.equal(siguienteJugada(colocar(subida, uno.reto.inicio + 1).tanda), null);
  const leer = conReto(nuevoReto('leer', [], azarCon(5)));
  assert.deepEqual(siguienteJugada(leer), { tipo: 'tarjeta', valor: leer.reto.numero });
  assert.deepEqual(siguienteJugada(hacer(23)), { tipo: 'vagon' });
  assert.deepEqual(siguienteJugada(hacer(23, 2, 0)), { tipo: 'pasajero' });
  assert.deepEqual(siguienteJugada(hacer(23, 3, 3)), { tipo: 'quitar', pieza: 'vagon' });
  assert.deepEqual(siguienteJugada(hacer(23, 2, 5)), { tipo: 'quitar', pieza: 'pasajero' });
  assert.deepEqual(siguienteJugada(hacer(23, 2, 3)), { tipo: 'listo' });
  assert.equal(siguienteJugada(listo(hacer(23, 2, 3)).tanda), null);
});

test('consigna de cada tipo', () => {
  assert.equal(consigna(conReto(nuevoReto('leer', [], azarCon(1)))), '¿CUÁNTOS PASAJEROS HAY?');
  assert.equal(consigna(hacer(23)), 'SUBE 23 PASAJEROS');
  const uno = conReto(nuevoReto('decena', [], azarCon(1)));
  assert.equal(consigna(uno), 'SUBE UN PASAJERO');
  assert.equal(consigna(subir(uno)), '¿Y AHORA CUÁNTOS HAY?');
  assert.equal(consigna(colocar(subir(uno), uno.reto.inicio + 1).tanda), '¿Y AHORA CUÁNTOS HAY?'); // no cambia al acertar
});

test('avanzar pasa de reto, cuenta los hechos y termina con propuesta', () => {
  const azar = azarCon(6);
  let tanda = nuevaTanda({ azar });
  assert.ok(PROPUESTAS.includes(tanda.propuesta));
  for (let i = 0; i < totalRetos(tanda); i++) {
    assert.equal(tanda.indice, i);
    assert.equal(retosHechos(tanda), i);
    const { reto } = tanda;
    if (reto.tipo === 'hacer') {
      for (let v = 0; v < Math.floor(reto.objetivo / 10); v++) tanda = poner(tanda, 'vagon');
      for (let u = 0; u < reto.objetivo % 10; u++) tanda = poner(tanda, 'pasajero');
      tanda = listo(tanda).tanda;
    } else tanda = colocar(subir(tanda), resultado(reto)).tanda;
    assert.equal(retosHechos(tanda), i + 1);
    tanda = avanzar(tanda, azar);
  }
  assert.equal(tanda.terminada, true);
  assert.ok(PROPUESTAS.includes(tanda.propuesta));
});

test('llenaElVagon: solo el pasajero número 10 de cada vagón lo llena', () => {
  const con = (inicio) => conReto({ tipo: 'decena', inicio, subido: false, tarjetas: [], colocada: false });
  assert.equal(llenaElVagon(con(29)), true);
  assert.equal(llenaElVagon(con(99)), true);
  assert.equal(llenaElVagon(con(100)), false);
  assert.equal(llenaElVagon(con(34)), false);
});

test('pista: 0 y 1 fallo no hay; con 2, solo dónde mirar; lo que no es fallo no cuenta', () => {
  const tanda = conReto(nuevoReto('decena', [], azarCon(4)));
  const buena = tanda.reto.inicio + 1;
  const subida = subir(tanda);
  const mala = subida.reto.tarjetas.find((n) => n !== buena);
  assert.equal(pista(colocar(tanda, mala).tanda), null, 'antes de subir no es un fallo');
  const uno = colocar(subida, mala).tanda;
  assert.equal(pista(uno), null);
  const dos = colocar(uno, mala).tanda;
  assert.equal(pista(dos), 'vagones', 'rodea los vagones, no la tarjeta');
  assert.equal(pista(colocar(dos, buena).tanda), null, 'completo: sin pista');
  assert.equal(pista(avanzar(dos)), null, 'el reto nuevo empieza sin fallos');
});

test('pista en leer: tras 2 tarjetas equivocadas, los vagones', () => {
  const tanda = conReto(nuevoReto('leer', [], azarCon(5)));
  const mala = tanda.reto.tarjetas.find((n) => n !== tanda.reto.numero);
  assert.equal(pista(colocar(tanda, mala).tanda), null);
  assert.equal(pista(colocar(colocar(tanda, mala).tanda, mala).tanda), 'vagones');
});

test('pista en hacer: dos LISTO con el tren mal; vagones si las decenas fallan, pasajeros si no', () => {
  const fallar = (t) => listo(listo(t).tanda).tanda;
  assert.equal(pista(listo(hacer(23, 1, 3)).tanda), null, 'un solo fallo');
  assert.equal(pista(fallar(hacer(23, 1, 3))), 'vagones');
  assert.equal(pista(fallar(hacer(23, 3, 3))), 'vagones');
  assert.equal(pista(fallar(hacer(23, 2, 5))), 'sueltos');
  assert.equal(pista(fallar(hacer(23, 2, 2))), 'sueltos');
  const bien = listo(poner(fallar(hacer(23, 2, 2)), 'pasajero')); // se corrige y acierta
  assert.equal(bien.acierto, true);
  assert.equal(pista(bien.tanda), null);
});

const numerosDeReto = (r) => (r.tipo === 'decena' || r.tipo === 'cien' ? [r.inicio, r.inicio + 1] : [resultado(r)]);

const unoMas = (tipos) => tipos.map((t, i) => (t === 'decena' || t === 'cien' ? i : -1)).filter((i) => i >= 0);

test('el orden de la tanda es aleatorio: 1 o 2 "uno más", nunca seguidos, el cien nunca primero (3, 5 y 8 retos, todos los niveles)', () => {
  for (const hasta of [99, 120, 'decenas']) {
    for (const retos of TAMANOS) {
      const vistos = new Set();
      const cuantos = new Set();
      for (let semilla = 0; semilla < 400; semilla++) {
        const tipos = tiposDeTanda(retos, hasta, azarCon(semilla));
        vistos.add(tipos.join());
        const sitios = unoMas(tipos);
        cuantos.add(sitios.length);
        const nota = `${hasta}, ${retos} retos, semilla ${semilla}: ${tipos}`;
        assert.equal(tipos.length, retos, nota);
        assert.ok(sitios.length >= 1 && sitios.length <= 2, nota);
        assert.ok(sitios.every((p, i) => i === 0 || p - sitios[i - 1] > 1), `seguidos: ${nota}`);
        assert.notEqual(tipos[0], 'cien', nota);
        assert.equal(tipos.filter((t) => t === 'cien').length, hasta === 99 ? 0 : 1, nota);
        assert.ok(!tipos.includes('diez') || hasta === 'decenas', nota);
        if (hasta !== 'decenas') assert.ok(tipos.every((t) => ['hacer', 'leer', 'decena', 'cien'].includes(t)), nota);
        else {
          assert.equal(tipos.filter((t) => t === 'diez').length, 1, nota);
          assert.ok(tipos.includes('camino'), nota);
        }
      }
      assert.ok(vistos.size > 1, `el orden no cambia: ${hasta}, ${retos}`);
      assert.deepEqual([...cuantos].sort(), retos === 3 && hasta === 'decenas' ? [1] : [1, 2], `${hasta}, ${retos}`);
    }
  }
});

test('con 5 y 8 retos entran hacer y leer en las tandas de hasta 99 y 120', () => {
  for (const hasta of [99, 120]) {
    for (const retos of [5, 8]) {
      for (let semilla = 0; semilla < 200; semilla++) {
        const tipos = tiposDeTanda(retos, hasta, azarCon(semilla));
        assert.ok(tipos.includes('hacer') && tipos.includes('leer'), `${hasta}, ${retos}: ${tipos}`);
      }
    }
  }
});

test('cada tanda lleva sus tipos en el orden sorteado y no repite ningún número', () => {
  for (const hasta of [99, 120]) {
    for (const retos of TAMANOS) {
      for (let semilla = 0; semilla < 200; semilla++) {
        const azar = azarCon(semilla);
        let tanda = nuevaTanda({ azar, retos, hasta });
        assert.equal(totalRetos(tanda), retos);
        const vistos = [];
        const numeros = [];
        while (!tanda.terminada) {
          vistos.push(tanda.reto.tipo);
          numeros.push(...numerosDeReto(tanda.reto));
          tanda = avanzar(tanda, azar);
        }
        assert.deepEqual(vistos, tanda.tipos);
        assert.equal(new Set(numeros).size, numeros.length, `números repetidos con semilla ${semilla}`);
      }
    }
  }
});

test('hasta 99: ningún número de la tanda pasa de 99 (con 3, 5 y 8 retos)', () => {
  for (const retos of [3, 5, 8]) {
    for (let semilla = 0; semilla < 200; semilla++) {
      const azar = azarCon(semilla);
      let tanda = nuevaTanda({ azar, retos, hasta: 99 });
      assert.ok(!tanda.tipos.includes('cien'));
      assert.equal(tanda.tipos.length, retos);
      const numeros = [];
      while (!tanda.terminada) {
        numeros.push(...numerosDeReto(tanda.reto), ...(tanda.reto.tarjetas ?? []).filter((t) => t === resultado(tanda.reto)));
        tanda = avanzar(tanda, azar);
      }
      assert.ok(numeros.every((n) => n <= 99), numeros.join());
    }
  }
});

test('un tamaño de tanda que no existe no crea tanda', () => {
  assert.throws(() => nuevaTanda({ retos: 4 }));
});

// ---------- nivel 'decenas': diez más y camino de números ----------

const tandaDecenas = (retos, semilla) => {
  const azar = azarCon(semilla);
  let tanda = nuevaTanda({ azar, retos, hasta: 'decenas' });
  const hechos = [];
  while (!tanda.terminada) { hechos.push(tanda.reto); tanda = avanzar(tanda, azar); }
  return hechos;
};
test('decenas: los retos salen en el orden sorteado y sin ningún número repetido en la tanda', () => {
  for (const retos of [3, 5, 8]) {
    for (let semilla = 0; semilla < 1500; semilla++) {
      const hechos = tandaDecenas(retos, semilla);
      assert.equal(hechos.length, retos);
      assert.equal(totalRetos(nuevaTanda({ retos, hasta: 'decenas' })), retos);
      const numeros = hechos.flatMap((r) => {
        if (r.tipo === 'diez') return [r.inicio, r.inicio + 10];
        if (r.tipo === 'camino') return r.fila.map((n) => n ?? r.respuesta);
        return r.inicio === undefined ? [resultado(r)] : [r.inicio, r.inicio + 1];
      });
      assert.equal(new Set(numeros).size, numeros.length, `${retos} retos, semilla ${semilla}: número repetido`);
    }
  }
});

test('diez: de 11 a 89 sin decenas exactas, y a lo sumo uno de 91 a 99 por tanda', () => {
  for (let semilla = 0; semilla < 1500; semilla++) {
    const dieces = tandaDecenas(8, semilla).filter((r) => r.tipo === 'diez');
    for (const { inicio } of dieces) assert.ok(inicio >= 11 && inicio <= 99 && inicio % 10 !== 0, `inicio ${inicio}`);
    assert.ok(dieces.filter((r) => r.inicio > 90).length <= 1, `semilla ${semilla}: dos que pasan de 100`);
  }
});

test('diez: la buena es inicio + 10 y las equivocadas son sumar uno o sumar once', () => {
  for (let semilla = 0; semilla < 200; semilla++) {
    const reto = nuevoReto('diez', [], azarCon(semilla));
    assert.equal(resultado(reto), reto.inicio + 10);
    assert.deepEqual([...reto.tarjetas].sort((a, b) => a - b), [reto.inicio + 1, reto.inicio + 10, reto.inicio + 11]);
  }
});

test('diez: antes de subir el vagón no se coloca nada; después, la buena acaba el reto y la mala suma un fallo', () => {
  const tanda = conReto(nuevoReto('diez', [], azarCon(2)));
  const buena = tanda.reto.inicio + 10;
  assert.equal(consigna(tanda), 'SUBE UN VAGÓN LLENO');
  assert.deepEqual(colocar(tanda, buena), { tanda, acierto: false });
  assert.deepEqual(siguienteJugada(tanda), { tipo: 'vagon' });
  const subida = subir(tanda);
  assert.equal(consigna(subida), '¿Y AHORA CUÁNTOS HAY?');
  assert.deepEqual(siguienteJugada(subida), { tipo: 'tarjeta', valor: buena });
  const fallada = colocar(subida, tanda.reto.inicio + 1);
  assert.equal(fallada.acierto, false);
  assert.equal(fallada.tanda.reto.fallos, 1);
  const hecha = colocar(subida, buena);
  assert.equal(hecha.acierto, true);
  assert.equal(retoCompleto(hecha.tanda), true);
  assert.equal(siguienteJugada(hecha.tanda), null);
});

test('diez: la pista, tras 2 fallos, señala los vagones (nunca la respuesta)', () => {
  const subida = subir(conReto(nuevoReto('diez', [], azarCon(2))));
  const mala = subida.reto.inicio + 1;
  const dos = colocar(colocar(subida, mala).tanda, mala).tanda;
  assert.equal(pista(subida), null);
  assert.equal(pista(dos), 'vagones');
});

test('camino: 4 números con el hueco en el cambio de decena y 3 tarjetas, una sola buena', () => {
  const vistas = new Set();
  for (let semilla = 0; semilla < 2000; semilla++) {
    const reto = nuevoReto('camino', [], azarCon(semilla));
    const [a, b, hueco, d] = reto.fila;
    vistas.add(reto.respuesta);
    assert.equal(hueco, null);
    assert.equal(b, a + 1);
    assert.equal(reto.respuesta % 10, 0, 'la respuesta es la decena nueva');
    assert.equal(reto.respuesta, b + 1);
    assert.equal(d, reto.respuesta + 1);
    assert.equal(resultado(reto), reto.respuesta);
    assert.equal(reto.tarjetas.length, 3);
    assert.equal(new Set(reto.tarjetas).size, 3);
    assert.equal(reto.tarjetas.filter((n) => n === reto.respuesta).length, 1);
    assert.ok(reto.tarjetas.every((n) => Number.isInteger(n) && n > 0));
  }
  assert.deepEqual([...vistas].sort((x, y) => x - y), [20, 30, 40, 50, 60, 70, 80, 90, 100], 'salen todas las decenas, también 98, 99, __, 101');
});

test('camino: la equivocadas son las de siempre (X10 y X0, y las de 100)', () => {
  const malas = (respuesta) => {
    for (let semilla = 0; semilla < 2000; semilla++) {
      const r = nuevoReto('camino', [], azarCon(semilla));
      if (r.respuesta === respuesta) return r.tarjetas.filter((n) => n !== respuesta).sort((x, y) => x - y);
    }
    throw new Error('no salió');
  };
  assert.deepEqual(malas(30), [20, 210]);
  assert.deepEqual(malas(100), [90, 910]);
});

test('camino: se coloca desde el principio, sin subir nada; la mala suma un fallo y a 2 la pista rodea la fila', () => {
  const tanda = conReto(nuevoReto('camino', [], azarCon(6)));
  assert.equal(consigna(tanda), '¿QUÉ NÚMERO FALTA?');
  assert.deepEqual(siguienteJugada(tanda), { tipo: 'tarjeta', valor: tanda.reto.respuesta });
  assert.equal(subir(tanda), tanda, 'no hay nada que subir');
  const mala = tanda.reto.tarjetas.find((n) => n !== tanda.reto.respuesta);
  const dos = colocar(colocar(tanda, mala).tanda, mala).tanda;
  assert.equal(dos.reto.fallos, 2);
  assert.equal(pista(tanda), null);
  assert.equal(pista(dos), 'fila');
  const { tanda: hecha, acierto } = colocar(dos, tanda.reto.respuesta);
  assert.equal(acierto, true);
  assert.equal(pista(hecha), null);
  assert.equal(siguienteJugada(hecha), null);
});

test('el nivel de la tanda debe existir en la lista de niveles del Tren', () => {
  assert.throws(() => nuevaTanda({ hasta: 'raro' }));
  assert.equal(nuevaTanda({ hasta: 99 }).tipos.includes('cien'), false);
  assert.equal(nuevaTanda({ hasta: 120 }).tipos.includes('cien'), true);
});

test('antes de subir el pasajero el vagón abierto se ve siempre, también con 100 + 1 (vacío)', () => {
  assert.equal(seVeElAbierto({ tipo: 'cien', inicio: 100, subido: false }), true);
  assert.equal(seVeElAbierto({ tipo: 'cien', inicio: 100, subido: true }), true); // 101: lleva uno
  for (const tipo of ['decena', 'cien']) { // cualquier reto que pueda salir: hay dónde subirlo
    for (let i = 0; i < 200; i++) {
      const reto = nuevoReto(tipo, [], () => i / 200);
      assert.equal(seVeElAbierto(reto), true, `${tipo} ${reto.inicio}`);
    }
  }
  assert.equal(seVeElAbierto({ tipo: 'diez', inicio: 34, subido: false }), true);
});

test('el rótulo «100» solo se quita con 99 + 1 sin responder', () => {
  assert.equal(sinRotulo100({ tipo: 'cien', inicio: 99, subido: true }), true);
  assert.equal(sinRotulo100({ tipo: 'cien', inicio: 99, subido: true, colocada: true }), false);
  for (const inicio of [100, 109, 119]) assert.equal(sinRotulo100({ tipo: 'cien', inicio, subido: true }), false);
  assert.equal(sinRotulo100({ tipo: 'leer', numero: 43 }), false);
});

test('solo "99 + 1" da 100 en el tren (la pantalla le quita la pegatina «100» mientras no se responde)', () => {
  const reto = (tipo, inicio) => ({ tipo, inicio, subido: true });
  assert.equal(resultado(reto('cien', 99)), 100);
  assert.deepEqual(partes(100), { trenes: 1, vagonesLlenos: 0, sueltos: 0 });
  for (const inicio of [100, 109, 119]) assert.notEqual(resultado(reto('cien', inicio)), 100);
  for (let inicio = 11; inicio < 90; inicio++) if (inicio % 10) assert.notEqual(resultado(reto('diez', inicio)), 100);
});

test('el vagón abierto se oculta fuera de "hacer" cuando está vacío y no se llena', () => {
  const uno = (inicio, extra) => ({ tipo: 'decena', inicio, subido: false, ...extra });
  assert.equal(seVeElAbierto(uno(29)), true);                          // 29: el abierto lleva 9
  assert.equal(seVeElAbierto(uno(29, { subido: true })), false);       // 30: un lleno más y el abierto vacío
  assert.equal(seVeElAbierto(uno(29, { subido: true }), true), true);  // pero mientras se llena se ve
  assert.equal(seVeElAbierto(uno(34, { subido: true })), true);        // 35
  assert.equal(seVeElAbierto(uno(119, { subido: true })), false);      // 120
  assert.equal(seVeElAbierto({ tipo: 'diez', inicio: 34, subido: true }), true); // 44
  assert.equal(seVeElAbierto({ tipo: 'diez', inicio: 30, subido: false }), false); // exactas no se piden, pero vale la regla
  assert.equal(seVeElAbierto({ tipo: 'leer', numero: 40 }), false);
  assert.equal(seVeElAbierto({ tipo: 'leer', numero: 43 }), true);
  assert.equal(seVeElAbierto(hacer(23).reto), true);                   // en "hacer" siempre
  assert.equal(seVeElAbierto(hacer(23, 0, 0).reto), true);
});

