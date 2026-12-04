import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cut, cantoDe, espejado, ficha, pegatina, cordon, ESTADOS, PALETA } from '../../src/recortes/recortes.js';

const aqui = (ruta) => fileURLToPath(new URL(ruta, import.meta.url));

const puntos = (recorte) => recorte.contornos.flat();
const caja = (recorte) => {
  const ps = puntos(recorte);
  return {
    x0: Math.min(...ps.map((p) => p.x)), x1: Math.max(...ps.map((p) => p.x)),
    y0: Math.min(...ps.map((p) => p.y)), y1: Math.max(...ps.map((p) => p.y)),
  };
};
// Ángulo más cerrado del contorno, en grados.
function anguloMinimo(recorte) {
  let minimo = 180;
  for (const c of recorte.contornos) {
    c.forEach((p, i) => {
      const a = c[(i - 1 + c.length) % c.length];
      const b = c[(i + 1) % c.length];
      const [ux, uy, vx, vy] = [a.x - p.x, a.y - p.y, b.x - p.x, b.y - p.y];
      const coseno = (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy));
      minimo = Math.min(minimo, (Math.acos(Math.max(-1, Math.min(1, coseno))) * 180) / Math.PI);
    });
  }
  return minimo;
}

test('es determinista y no hay semilla global', () => {
  assert.deepEqual(cut('cuadrado', 64, 64, { id: 'a' }), cut('cuadrado', 64, 64, { id: 'a' }));
  assert.notDeepEqual(cut('cuadrado', 64, 64, { id: 'a' }).contornos, cut('cuadrado', 64, 64, { id: 'b' }).contornos);
});

test('la misma pieza sale igual en cualquier color y estado', () => {
  const recorte = cut('circulo', 96, 96, { id: 'c' });
  const [a, b] = [ficha({ recorte, color: 'cobalto' }), ficha({ recorte, color: 'cobalto', estado: 'pulsada' })];
  const forma = (svg) => svg.match(/<path d="([^"]+)" fill="#2F5BD3"/)[1];
  assert.equal(forma(a), forma(b));
});

test('cantidad de cortes: 2 por lado en una ficha de 64 a 96', () => {
  assert.equal(puntos(cut('cuadrado', 64, 64)).length, 8);
  assert.equal(puntos(cut('cuadrado', 96, 96)).length, 8);
  assert.equal(puntos(cut('cuadrado', 120, 120)).length, 8);
});

test('dentro de una talla el número de cortes es el mismo', () => {
  assert.equal(puntos(cut('cuadrado', 160, 160)).length, puntos(cut('cuadrado', 200, 200)).length);
});

test('el contorno no se sale de su caja (salvo menos de 1 px)', () => {
  for (const [forma, w, h] of [['cuadrado', 64, 64], ['circulo', 96, 96], ['triangulo', 96, 88], ['semicirculo', 96, 48], ['letraA', 96, 96], ['letraC', 96, 96]]) {
    const c = caja(cut(forma, w, h, { id: 'caja' }));
    assert.ok(c.x0 >= -1 && c.y0 >= -1 && c.x1 <= w + 1 && c.y1 <= h + 1, `${forma} ${JSON.stringify(c)}`);
  }
});

test('esquinas vivas: ningún ángulo de menos de 35°', () => {
  for (const id of ['a', 'b', 'c', 'd', 'e']) {
    assert.ok(anguloMinimo(cut('triangulo', 96, 88, { id })) >= 35, `triángulo ${id}`);
    assert.ok(anguloMinimo(cut('letraA', 96, 96, { id })) >= 35, `A ${id}`);
    assert.ok(anguloMinimo(cut('letraC', 56, 56, { id })) >= 35, `C ${id}`);
    assert.ok(anguloMinimo(cut('cuadrado', 64, 64, { id })) >= 80, `cuadrado ${id}`);
  }
});

test('la C está abierta a la derecha: no hay contorno en el hueco de la boca', () => {
  const c = cut('letraC', 96, 96, { id: 'c-abierta' });
  const boca = puntos(c).filter((p) => p.x > 60 && Math.abs(p.y - 48) < 10);
  assert.equal(boca.length, 0);
  assert.equal(c.contornos.length, 1);
});

test('el giro rota la pieza y no cambia su número de puntos', () => {
  const recto = cut('cuadrado', 96, 96, { id: 'g' });
  const girado = cut('cuadrado', 96, 96, { id: 'g', giro: 30 });
  assert.equal(puntos(girado).length, puntos(recto).length);
  assert.ok(caja(girado).x1 - caja(girado).x0 > 100); // un cuadrado girado 30° es más ancho
});

test('un polígono libre se recorta y una forma desconocida falla', () => {
  const romboide = cut({ poligono: [[18, 8], [56, 2], [56, 16], [18, 22]] }, 64, 24, { id: 'viga' });
  assert.ok(puntos(romboide).length >= 8);
  assert.throws(() => cut('estrella', 64, 64), /desconocida/);
  assert.throws(() => cut('cuadrado', 0, 64), /mayores que 0/);
  assert.throws(() => cut({ poligono: [[0, 0], [1, 1]] }, 8, 8), /polígono|poligono/);
});

test('la caché devuelve el mismo objeto para la misma petición', () => {
  assert.equal(cut('circulo', 72, 72, { id: 'k' }), cut('circulo', 72, 72, { id: 'k' }));
  assert.notEqual(cut('circulo', 72, 72, { id: 'k' }), cut('circulo', 72, 72, { id: 'k', giro: 5 }));
});

test('canto fijo: 8 desde 56 px de lado mayor, 4 por debajo', () => {
  assert.equal(cantoDe(56, 20), 8);
  assert.equal(cantoDe(48, 48), 4);
  assert.equal(cut('cuadrado', 64, 64).canto, 8);
  assert.equal(cut('cuadrado', 48, 48).canto, 4);
});

test('la caja es cara + canto y no cambia con el estado', () => {
  const recorte = cut('cuadrado', 64, 64, { id: 'caja' });
  for (const estado of ESTADOS) {
    const svg = ficha({ recorte, color: 'tomate', estado });
    assert.match(svg, /width="64" height="72" viewBox="0 0 64 72"/, estado);
  }
});

test('estados: cuánto baja la cara y cuánto canto se ve', () => {
  const recorte = cut('cuadrado', 64, 64, { id: 'est' });
  const baja = (estado) => ficha({ recorte, color: 'hoja', estado }).match(/<g transform="translate\(0 (\d+)\)">/)?.[1];
  assert.equal(baja('reposo'), undefined);
  assert.equal(baja('pulsada'), '4');
  assert.equal(baja('arrastrada'), '4');
  assert.equal(baja('encajada'), '8');
  assert.equal(baja('inactiva'), '8');
  assert.equal(ficha({ recorte, color: 'hoja', estado: 'hueco' }).includes('translate'), false);
  // sin canto a ras: ni encajada ni inactiva pintan el color de canto de la ficha
  assert.ok(ficha({ recorte, color: 'hoja' }).includes(PALETA.hoja[1]));
  assert.ok(!ficha({ recorte, color: 'hoja', estado: 'inactiva' }).includes(PALETA.hoja[1]));
});

test('encajada: el hueco asoma 2 px; inactiva mezcla la ficha al 55 % con el fondo', () => {
  const recorte = cut('circulo', 96, 96, { id: 'enc' });
  const encajada = ficha({ recorte, color: 'cobalto', estado: 'encajada' });
  assert.match(encajada, new RegExp(`fill="${PALETA.kraft[1]}"[^>]*stroke-width="4"`));
  const inactiva = ficha({ recorte, color: 'cobalto', estado: 'inactiva' });
  // #2F5BD3 al 55 % hacia #EFE6D4
  assert.ok(inactiva.includes('fill="#99a7d4"'));
});

test('tactil: dos capas de canto y clases para hundir; solo en reposo', () => {
  const recorte = cut('cuadrado', 64, 64, { id: 'tac' });
  const svg = ficha({ recorte, color: 'carbon', tactil: true });
  for (const clase of ['ficha-canto-entero', 'ficha-canto-medio', 'ficha-cara']) assert.ok(svg.includes(clase), clase);
  assert.ok(svg.includes('--d:4px'));
  assert.throws(() => ficha({ recorte, color: 'carbon', estado: 'pulsada', tactil: true }), /reposo/);
});

test('ayuda y selección: aro de caléndula con la separación en el color del fondo', () => {
  const recorte = cut('cuadrado', 64, 64, { id: 'ayu' });
  const ayuda = ficha({ recorte, color: 'calendula', ayuda: true, fondo: 'papel' });
  assert.ok(ayuda.includes('stroke-width="20"') && ayuda.includes('stroke-width="8"'));
  assert.ok(ayuda.includes(`stroke="${PALETA.papel[0]}"`));
  const seleccion = ficha({ recorte, color: 'cobalto', seleccion: true });
  assert.ok(seleccion.includes('stroke-dasharray="10 8"') && seleccion.includes('stroke-width="12"'));
});

test('pegatina y cordón', () => {
  const ojo = cut('circulo', 28, 28, { id: 'ojo' });
  const p = pegatina({ recorte: ojo, color: 'papel', x: 10, y: 12 });
  assert.match(p, /^<path transform="translate\(10 12\)" d="M/);
  assert.ok(p.includes(`fill="${PALETA.papel[0]}"`));
  assert.ok(ficha({ recorte: cut('cuadrado', 64, 64), color: 'cobalto', pegatinas: p }).includes(p));
  assert.equal(cordon('M0 0L10 10', 'chicle'), `<path d="M0 0L10 10" fill="none" stroke="${PALETA.chicle[0]}" stroke-width="10" stroke-linecap="round"/>`);
});

test('colores y estados desconocidos fallan', () => {
  const recorte = cut('cuadrado', 64, 64);
  assert.throws(() => ficha({ recorte, color: 'fucsia' }), /Color/);
  assert.throws(() => ficha({ recorte, color: 'hoja', estado: 'volando' }), /Estado/);
});

test('la paleta coincide con tokens.css', () => {
  const css = readFileSync(aqui('../../src/estilos/tokens.css'), 'utf8');
  for (const [nombre, [relleno, canto]] of Object.entries(PALETA)) {
    assert.ok(new RegExp(`--${nombre}:\\s*${relleno};`).test(css), `${nombre} relleno`);
    assert.ok(new RegExp(`--${nombre}-canto:\\s*${canto};`).test(css), `${nombre} canto`);
  }
});

// Foto fija: protege lo ya guardado. Si cambia, se ha tocado el recorte de las piezas:
// si es a propósito, regenera con `ACTUALIZAR_REFERENCIAS=1 npm test` y sube VERSION.
const REFERENCIAS = {
  'cuadrado-64-reposo': () => ficha({ recorte: cut('cuadrado', 64, 64, { id: 'ref/cuadrado' }), color: 'calendula' }),
  'circulo-96-pulsada': () => ficha({ recorte: cut('circulo', 96, 96, { id: 'ref/circulo' }), color: 'cobalto', estado: 'pulsada' }),
  'triangulo-96-encajada': () => ficha({ recorte: cut('triangulo', 96, 88, { id: 'ref/triangulo' }), color: 'tomate', estado: 'encajada' }),
  'semicirculo-64-reposo': () => ficha({ recorte: cut('semicirculo', 64, 32, { id: 'ref/semicirculo' }), color: 'hoja' }),
  'letra-c-96-reposo': () => ficha({ recorte: cut('letraC', 96, 96, { id: 'ref/letra-c' }), color: 'tomate' }),
  'letra-a-96-girada': () => ficha({ recorte: cut('letraA', 96, 96, { id: 'ref/letra-a', giro: 6 }), color: 'tomate' }),
};

for (const [nombre, generar] of Object.entries(REFERENCIAS)) {
  test(`foto fija: ${nombre}`, () => {
    const ruta = aqui(`./referencias/${nombre}.svg`);
    const actual = generar();
    if (process.env.ACTUALIZAR_REFERENCIAS || !existsSync(ruta)) writeFileSync(ruta, `${actual}\n`);
    assert.equal(`${actual}\n`, readFileSync(ruta, 'utf8'), `${nombre} ha cambiado`);
  });
}

test('espejado da la vuelta al recorte sin tocar el original, y dos veces lo deja igual', () => {
  const r = cut('triangulo', 40, 30, { id: 'espejo' });
  const e = espejado(r);
  assert.equal(e.canto, r.canto);
  assert.equal(e.contornos[0].length, r.contornos[0].length);
  assert.ok(e.contornos[0].every((p, i) => Math.abs(p.x - (40 - r.contornos[0][i].x)) < 1e-9 && p.y === r.contornos[0][i].y));
  assert.deepEqual(espejado(e).contornos, r.contornos);
});
