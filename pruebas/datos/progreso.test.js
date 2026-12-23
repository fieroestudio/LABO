import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearCopia } from '../../src/datos/copia.js';
import { empezarDeCero } from '../../src/datos/de-cero.js';
import { crearMemoria } from '../../src/datos/memoria.js';
import {
  bajaConPista, configuraciones, estadoSolo, guardarProgreso, JUEGOS, leerProgreso, NIVELES, progresoPorDefecto, registrarTanda, siguienteConfiguracion, siguienteProgreso, SUBE_TRAS,
} from '../../src/datos/progreso.js';

const LISTA = ['cortas', 'medias', 'largas']; // una lista cualquiera: las reglas no dependen del juego
const auto = (nivel, limpias = 0, minimo = LISTA[0]) => ({ modo: 'auto', minimo, nivel, limpias });
const limpia = (retos = 5) => ({ retos, conPista: 0 });
const conPista = (n, retos = 5) => ({ retos, conPista: n });

test('por defecto: todos en automático, desde el primer nivel y empezando en el de por defecto', () => {
  assert.deepEqual(JUEGOS, ['taller', 'completa', 'eco', 'collar', 'robot', 'tren', 'sumas', 'intruso', 'mayor', 'primera']);
  assert.deepEqual(progresoPorDefecto().eco, auto('medias'));
  assert.deepEqual(progresoPorDefecto().tren, { modo: 'auto', minimo: 99, nivel: 120, limpias: 0 });
});

test('sube tras 2 tandas limpias seguidas, no tras 1', () => {
  const una = siguienteProgreso(auto('cortas'), limpia(), LISTA);
  assert.deepEqual(una, auto('cortas', 1));
  assert.equal(SUBE_TRAS, 2);
  assert.deepEqual(siguienteProgreso(una, limpia(), LISTA), auto('medias', 0), 'sube y vuelve a contar');
});

test('una tanda con alguna pista (menos de la mitad) ni sube ni baja, pero rompe la racha', () => {
  const una = siguienteProgreso(auto('medias'), limpia(), LISTA);
  assert.deepEqual(siguienteProgreso(una, conPista(1), LISTA), auto('medias', 0));
  assert.deepEqual(siguienteProgreso(auto('medias', 0), limpia(), LISTA).limpias, 1, 'hay que volver a empezar a contar');
});

test('baja con pista en la mitad de los retos o más (3 → 2, 5 → 3, 8 → 4)', () => {
  for (const [retos, justo] of [[3, 2], [5, 3], [8, 4]]) {
    assert.equal(bajaConPista(retos), justo);
    assert.equal(siguienteProgreso(auto('largas'), conPista(justo - 1, retos), LISTA).nivel, 'largas', `${justo - 1} de ${retos}: no baja`);
    assert.deepEqual(siguienteProgreso(auto('largas', 1), conPista(justo, retos), LISTA), auto('medias', 0), `${justo} de ${retos}: baja y vuelve a contar`);
  }
});

test('nunca baja del mínimo ni sube del último nivel', () => {
  assert.equal(siguienteProgreso(auto('cortas'), conPista(5), LISTA).nivel, 'cortas');
  assert.equal(siguienteProgreso(auto('medias', 0, 'medias'), conPista(5), LISTA).nivel, 'medias');
  let estado = auto('largas');
  for (let i = 0; i < 10; i++) estado = siguienteProgreso(estado, limpia(), LISTA);
  assert.equal(estado.nivel, 'largas');
  assert.ok(estado.limpias <= SUBE_TRAS, 'el contador no crece sin fin');
});

test('los niveles nuevos son los últimos de su lista: solo se llega con tandas limpias en el anterior', () => {
  assert.deepEqual(NIVELES.eco.lista.slice(-2), ['largas', 'xilofono']);
  assert.deepEqual(NIVELES.tren.lista, [99, 120, 'decenas']);
  const dosLimpias = (estado, lista) => siguienteProgreso(siguienteProgreso(estado, limpia(), lista), limpia(), lista);
  assert.equal(dosLimpias({ ...auto('largas'), minimo: 'cortas' }, NIVELES.eco.lista).nivel, 'xilofono');
  assert.equal(dosLimpias({ modo: 'auto', minimo: 99, nivel: 120, limpias: 0 }, NIVELES.tren.lista).nivel, 'decenas');
});

test('fijo no cambia nunca', () => {
  const fijo = { modo: 'solo', minimo: 'medias', nivel: 'medias', limpias: 0 };
  assert.deepEqual(siguienteProgreso(fijo, limpia(), LISTA), fijo);
  assert.deepEqual(siguienteProgreso(fijo, conPista(5), LISTA), fijo);
});

test('no toca el estado que recibe', () => {
  const estado = Object.freeze(auto('medias'));
  assert.doesNotThrow(() => siguienteProgreso(estado, limpia(), LISTA));
});

test('configuraciones: automático, automático desde cada nivel menos el último, y solo cada nivel', () => {
  assert.deepEqual(configuraciones('eco'), [
    { modo: 'auto', minimo: 'cortas' }, { modo: 'auto', minimo: 'medias' }, { modo: 'auto', minimo: 'largas' },
    { modo: 'solo', minimo: 'cortas' }, { modo: 'solo', minimo: 'medias' }, { modo: 'solo', minimo: 'largas' }, { modo: 'solo', minimo: 'xilofono' },
  ]);
  assert.equal(configuraciones('tren').length, 5, 'tres niveles: automático desde los dos primeros y los tres fijos');
});

test('el rincón recorre todas las configuraciones y da la vuelta', () => {
  for (const juego of JUEGOS) {
    let estado = progresoPorDefecto()[juego];
    const vistas = [];
    for (let i = 0; i < configuraciones(juego).length; i++) { vistas.push({ modo: estado.modo, minimo: estado.minimo }); estado = siguienteConfiguracion(juego, estado); }
    assert.deepEqual(vistas, configuraciones(juego));
    assert.deepEqual({ modo: estado.modo, minimo: estado.minimo }, vistas[0], `${juego}: da la vuelta`);
  }
});

test('cambiar de configuración: sube al mínimo si el nivel queda por debajo; fijo → automático empieza en el de por defecto', () => {
  assert.deepEqual(siguienteConfiguracion('eco', auto('cortas')), auto('medias', 0, 'medias'), 'el mínimo sube el nivel');
  assert.deepEqual(siguienteConfiguracion('eco', auto('largas', 1)), auto('largas', 0, 'medias'), 'el nivel actual se conserva si ya cumple');
  assert.deepEqual(siguienteConfiguracion('eco', auto('largas', 0, 'largas')), { modo: 'solo', minimo: 'cortas', nivel: 'cortas', limpias: 0 });
  const ultimoFijo = { modo: 'solo', minimo: 'xilofono', nivel: 'xilofono', limpias: 0 };
  assert.deepEqual(siguienteConfiguracion('eco', ultimoFijo), auto('medias'), 'al dar la vuelta no empieza en el nivel más difícil');
});

test('guardar y leer: el progreso vuelve igual; cada perfil el suyo', async () => {
  const m = crearMemoria();
  const progreso = progresoPorDefecto();
  progreso.eco = auto('largas', 1);
  await guardarProgreso(m, 'principal', progreso);
  assert.deepEqual(await leerProgreso(m, 'principal'), progreso);
  assert.deepEqual(await leerProgreso(m, 'otro'), progresoPorDefecto());
});

test('un estado guardado que no vale vuelve al de por defecto, solo ese juego', async () => {
  const m = crearMemoria();
  await m.put('ajustes/progreso/principal', { versionEsquema: 1, juegos: {
    eco: { modo: 'auto', minimo: 'largas', nivel: 'cortas', limpias: 0 },
    robot: { modo: 'raro', minimo: 'facil', nivel: 'facil', limpias: 0 },
    tren: { modo: 'auto', minimo: 'decenas', nivel: 'decenas', limpias: 0 },
    taller: { modo: 'solo', minimo: 'medio', nivel: 'medio', limpias: 0 },
    completa: { modo: 'auto', minimo: 'un-hueco', nivel: 'dos-huecos', limpias: -1 },
  } });
  const leido = await leerProgreso(m, 'principal');
  assert.deepEqual(leido.eco, progresoPorDefecto().eco);
  assert.deepEqual(leido.robot, progresoPorDefecto().robot);
  assert.deepEqual(leido.tren, progresoPorDefecto().tren, 'automático con mínimo en el último nivel no tiene sentido');
  assert.deepEqual(leido.completa, progresoPorDefecto().completa);
  assert.deepEqual(leido.taller, { modo: 'solo', minimo: 'medio', nivel: 'medio', limpias: 0 }, 'lo bueno se conserva');
  await m.put('ajustes/progreso/principal', 'basura');
  assert.deepEqual(await leerProgreso(m, 'principal'), progresoPorDefecto());
});

test('un nivel fijado antes de que existiera esto se respeta como "solo ese nivel" (si no era el de por defecto)', async () => {
  const m = crearMemoria();
  const leido = await leerProgreso(m, 'principal', { eco: 'largas', robot: 'normal', tren: 99, taller: 'raro' });
  assert.deepEqual(leido.eco, { modo: 'solo', minimo: 'largas', nivel: 'largas', limpias: 0 });
  assert.deepEqual(leido.tren, { modo: 'solo', minimo: 99, nivel: 99, limpias: 0 });
  assert.deepEqual(leido.robot, progresoPorDefecto().robot);
  assert.deepEqual(leido.taller, progresoPorDefecto().taller);
});

test('registrarTanda: actualiza el objeto vivo y lo guarda; si guardar falla, sigue en memoria', async () => {
  const m = crearMemoria();
  const vivo = progresoPorDefecto();
  await registrarTanda(m, 'principal', vivo, 'eco', limpia());
  await registrarTanda(m, 'principal', vivo, 'eco', limpia());
  assert.deepEqual(vivo.eco, auto('largas', 0));
  assert.deepEqual((await leerProgreso(m, 'principal')).eco, vivo.eco);
  const roto = { put: async () => { throw new Error('cuota'); } };
  const consola = console.error;
  console.error = () => {};
  try { await registrarTanda(roto, 'principal', vivo, 'robot', conPista(5)); } finally { console.error = consola; }
  assert.equal(vivo.robot.nivel, 'facil', 'el cambio vale aunque no se guarde');
});

test('el progreso no entra en la copia de seguridad y empezar de cero lo borra', async () => {
  const m = crearMemoria();
  await guardarProgreso(m, 'principal', progresoPorDefecto());
  assert.equal(JSON.stringify(await crearCopia(m)).includes('ajustes/progreso'), false);
  await empezarDeCero(m);
  assert.equal(await m.get('ajustes/progreso/principal'), undefined);
});

test('el Taller de 9 letras de antes ("relleno") pasa a "medio", guardado o como nivel antiguo', async () => {
  const m = crearMemoria();
  await m.put('ajustes/progreso/principal', { versionEsquema: 1, juegos: { taller: { modo: 'solo', minimo: 'relleno', nivel: 'relleno', limpias: 0 } } });
  assert.deepEqual((await leerProgreso(m, 'principal')).taller, estadoSolo('medio'));
  await m.put('ajustes/progreso/principal', { versionEsquema: 1, juegos: { taller: { modo: 'auto', minimo: 'facil', nivel: 'relleno', limpias: 1 } } });
  assert.deepEqual((await leerProgreso(m, 'principal')).taller, { modo: 'auto', minimo: 'facil', nivel: 'medio', limpias: 1 });
  assert.deepEqual((await leerProgreso(crearMemoria(), 'principal', { taller: 'relleno' })).taller, estadoSolo('medio'), 'ajuste de antes de la dificultad automática');
});

test('El intruso: quien estaba en PAREJAS o PARES pasa a MISMA DECENA (que ahora va antes) y quien estaba en MEZCLA, a PASAR 100; lo demás no cambia', async () => {
  const m = crearMemoria();
  const guardar = (intruso) => m.put('ajustes/progreso/principal', { versionEsquema: 1, juegos: { intruso } });
  await guardar({ modo: 'auto', minimo: 'dibujos', nivel: 'pares', limpias: 1 });
  assert.deepEqual((await leerProgreso(m, 'principal')).intruso, { modo: 'auto', minimo: 'dibujos', nivel: 'una-decena', limpias: 1 });
  await guardar({ modo: 'solo', minimo: 'parejas', nivel: 'parejas', limpias: 0 });
  assert.deepEqual((await leerProgreso(m, 'principal')).intruso, estadoSolo('una-decena'));
  await guardar({ modo: 'auto', minimo: 'parejas', nivel: 'decenas', limpias: 0 });
  assert.deepEqual((await leerProgreso(m, 'principal')).intruso, { modo: 'auto', minimo: 'una-decena', nivel: 'decenas', limpias: 0 });
  await guardar({ modo: 'auto', minimo: 'dibujos', nivel: 'mezcla', limpias: 0 });
  assert.equal((await leerProgreso(m, 'principal')).intruso.nivel, 'cien', 'MEZCLA desapareció: PASAR 100 lleva de todo');
  await guardar({ modo: 'solo', minimo: 'mezcla', nivel: 'mezcla', limpias: 0 });
  assert.deepEqual((await leerProgreso(m, 'principal')).intruso, estadoSolo('cien'));
  await guardar({ modo: 'auto', minimo: 'dibujos', nivel: 'pasajeros', limpias: 0 });
  assert.equal((await leerProgreso(m, 'principal')).intruso.nivel, 'pasajeros');
});
