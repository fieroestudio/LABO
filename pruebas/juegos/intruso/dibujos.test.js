import { test } from 'node:test';
import assert from 'node:assert/strict';
import { palabrasConDibujo } from '../../../src/interfaz/dibujos/index.js';
import { ETIQUETAS, GRUPOS, lecturas, SITIOS } from '../../../src/juegos/intruso/dibujos.js';
import { avanzar, FICHAS, marcados, nuevaTanda, nuevoReto, PROPUESTAS_DIBUJOS, REPARTO, siguienteJugada, soltar } from '../../../src/juegos/intruso/logica.js';

function azarCon(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MUCHOS = 3000;
const FUERA = ['SETA', 'GLOBO', 'FUEGO', 'GRIFO', 'FLECHA', 'BRUJA', 'MANO', 'OJO', 'DIENTE', 'NIDO', 'IGLU', 'ISLA', 'IMAN', 'UNICORNIO', 'DINOSAURIO'];

test('etiquetas: cada palabra tiene dibujo, las de fuera no están y cada grupo y sitio tiene al menos 4', () => {
  const conDibujo = palabrasConDibujo();
  for (const p of Object.keys(ETIQUETAS)) assert.ok(conDibujo.includes(p), `${p} sin dibujo`);
  for (const p of FUERA) assert.ok(!(p in ETIQUETAS), `${p} debería quedar fuera del nivel`);
  for (const g of GRUPOS) assert.ok(Object.values(ETIQUETAS).filter((e) => e.grupo === g).length >= 4, g);
  for (const s of SITIOS) assert.ok(Object.values(ETIQUETAS).filter((e) => e.sitio === s).length >= 4, s);
  for (const [p, e] of Object.entries(ETIQUETAS)) assert.ok(!e.sitio || e.grupo === 'animal', `${p}: solo los animales tienen sitio`);
});

test('el reparto de DIBUJOS: 5 fichas, lo fácil (grupos) primero y los sitios al final', () => {
  assert.equal(FICHAS.grupos, 5);
  assert.equal(FICHAS.sitios, 5);
  assert.deepEqual(REPARTO.dibujos[3], ['grupos', 'grupos', 'sitios']);
  assert.deepEqual(REPARTO.dibujos[5], ['grupos', 'grupos', 'grupos', 'sitios', 'sitios']);
  assert.equal(REPARTO.dibujos[8].filter((f) => f === 'grupos').length, 5);
  assert.deepEqual(REPARTO.dibujos[8].slice(5), ['sitios', 'sitios', 'sitios']);
});

// Regla de oro de los dibujos: los cuatro son del grupo o sitio del reto, el intruso no (ni como otra lectura) y ninguna otra etiqueta (ni el color) junta a cuatro de cinco.
test('regla de oro en miles de retos de grupos y de sitios', () => {
  const azar = azarCon(5);
  for (const forma of ['grupos', 'sitios']) {
    for (let i = 0; i < MUCHOS; i++) {
      const { fichas, intruso, tema, pista } = nuevoReto(forma, 'dibujos', [], azar);
      assert.equal(fichas.length, 5);
      assert.equal(new Set(fichas).size, 5);
      const miembros = fichas.filter((p) => p !== intruso);
      assert.ok(miembros.every((p) => lecturas(p).includes(tema)), `${forma} ${tema}: ${fichas}`);
      assert.ok(!lecturas(intruso).includes(tema), `${intruso} también es ${tema}`);
      if (forma === 'sitios') {
        assert.ok(SITIOS.includes(tema) && ETIQUETAS[intruso].grupo === 'animal' && SITIOS.includes(ETIQUETAS[intruso].sitio), `sitios: ${fichas}`);
      } else {
        assert.ok(GRUPOS.includes(tema));
      }
      const etiquetas = (p) => [...lecturas(p), `color:${ETIQUETAS[p].color}`];
      for (const e of new Set(fichas.flatMap(etiquetas))) {
        if (e !== tema) assert.notEqual(fichas.filter((p) => etiquetas(p).includes(e)).length, 4, `${e} junta a cuatro: ${fichas}`);
      }
      assert.equal(pista.length, 2);
      assert.ok(pista.every((p) => miembros.includes(p)), 'la pista marca miembros, nunca el intruso');
    }
  }
});

test('una tanda de DIBUJOS no repite grupo ni sitio mientras queden otros, ni retos', () => {
  const azar = azarCon(9);
  for (let i = 0; i < 300; i++) {
    for (const retos of [3, 5, 8]) {
      let tanda = nuevaTanda({ azar, retos, nivel: 'dibujos' });
      const gruposVistos = [];
      for (;;) {
        gruposVistos.push(tanda.reto.tema);
        tanda = avanzar(tanda, azar);
        if (tanda.terminada) break;
      }
      assert.equal(gruposVistos.length, retos);
      for (const temas of [GRUPOS, SITIOS]) {
        const vistos = gruposVistos.filter((t) => temas.includes(t));
        assert.equal(new Set(vistos).size, vistos.length, `temas repetidos: ${gruposVistos}`);
      }
    }
  }
});

test('pista tras 2 fallos: dos miembros siempre los mismos; con el reto hecho, los cuatro; nunca el intruso', () => {
  let tanda = nuevaTanda({ azar: azarCon(3), retos: 3, nivel: 'dibujos' });
  const { reto } = tanda;
  const otra = reto.fichas.find((p) => p !== reto.intruso);
  assert.deepEqual(marcados(tanda), []);
  tanda = soltar(tanda, otra).tanda;
  assert.deepEqual(marcados(tanda), []);
  tanda = soltar(tanda, otra).tanda;
  assert.deepEqual(marcados(tanda), reto.pista);
  assert.ok(!marcados(tanda).includes(reto.intruso));
  assert.deepEqual(siguienteJugada(tanda), { tipo: 'intruso', valor: reto.intruso });
  const { tanda: hecha, acierto } = soltar(tanda, reto.intruso);
  assert.ok(acierto);
  assert.equal(marcados(hecha).length, 4);
  assert.ok(!marcados(hecha).includes(reto.intruso));
  assert.equal(siguienteJugada(hecha), null);
});

test('las propuestas de final de tanda de DIBUJOS salen en ese nivel', () => {
  for (let i = 0; i < 30; i++) assert.ok(PROPUESTAS_DIBUJOS.includes(nuevaTanda({ azar: azarCon(i), nivel: 'dibujos' }).propuesta));
});
