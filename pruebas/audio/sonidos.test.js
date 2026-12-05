import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearSonidos, NOTAS } from '../../src/audio/sonidos.js';

// AudioContext falso mínimo: anota lo que se crea y lo que se conecta.
function contextoFalso({ estado = 'suspended' } = {}) {
  const registro = { nodos: [], reanudado: 0, desconectados: 0, arrancados: 0 };
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const nodo = (extra = {}) => {
    const n = {
      connect() {}, disconnect() { registro.desconectados++; }, start() { registro.arrancados++; }, stop() {},
      gain: param(), frequency: param(), Q: param(), ...extra,
    };
    registro.nodos.push(n);
    return n;
  };
  return {
    registro,
    state: estado, currentTime: 0, sampleRate: 100, destination: {},
    resume() { registro.reanudado++; },
    createGain: () => nodo(), createOscillator: () => nodo(), createBiquadFilter: () => nodo(),
    createDynamicsCompressor: () => nodo(), createBufferSource: () => nodo(),
    createBuffer: () => ({ getChannelData: () => new Float32Array(100) }),
  };
}

test('sin desbloquear no se crea ningún contexto', () => {
  let creados = 0;
  crearSonidos(() => { creados++; return contextoFalso(); });
  assert.equal(creados, 0);
});

test('desbloquear crea el contexto una vez y lo reanuda', () => {
  const ctx = contextoFalso();
  let creados = 0;
  const s = crearSonidos(() => { creados++; return ctx; });
  s.desbloquear();
  s.desbloquear();
  assert.equal(creados, 1);
  assert.equal(ctx.registro.reanudado, 2);
});

test('cada instrumento programa nodos sin lanzar', () => {
  for (const instrumento of ['tambor', 'cajaChina', 'xilofono', 'campanita']) {
    const ctx = contextoFalso({ estado: 'running' });
    const s = crearSonidos(() => ctx);
    s.desbloquear();
    const antes = ctx.registro.arrancados;
    s.tocar(instrumento, NOTAS.sol, 0.5);
    assert.ok(ctx.registro.arrancados > antes, instrumento);
  }
});

test('un instrumento desconocido no suena ni rompe', () => {
  const ctx = contextoFalso({ estado: 'running' });
  const s = crearSonidos(() => ctx);
  s.desbloquear();
  const antes = ctx.registro.arrancados;
  s.tocar('kazoo');
  assert.equal(ctx.registro.arrancados, antes);
});

test('sin Web Audio no hace nada y no lanza', () => {
  for (const crear of [() => undefined, () => { throw new Error('no hay'); }]) {
    const s = crearSonidos(crear);
    s.desbloquear();
    s.tocar('tambor');
    const g = s.grupo();
    g.tocar('xilofono', NOTAS.do);
    g.cancelar();
  }
});

test('cancelar desconecta la salida de la secuencia', () => {
  const ctx = contextoFalso({ estado: 'running' });
  const s = crearSonidos(() => ctx);
  s.desbloquear();
  const g = s.grupo();
  g.tocar('tambor');
  g.tocar('campanita', NOTAS.do2, 0.65);
  assert.equal(ctx.registro.desconectados, 0);
  g.cancelar();
  assert.equal(ctx.registro.desconectados, 1);
});

test('los sonidos de interfaz suenan sin lanzar y respetan el retraso', () => {
  for (const nombre of ['toque', 'clac', 'vuelta']) {
    const ctx = contextoFalso({ estado: 'running' });
    const programados = [];
    const crear = ctx.createOscillator;
    ctx.createOscillator = () => { const o = crear(); o.start = (t) => programados.push(t); return o; };
    ctx.createBufferSource = () => { const n = { connect() {}, start: (t) => programados.push(t), stop() {} }; return n; };
    const s = crearSonidos(() => ctx);
    s.desbloquear();
    s.tocar(nombre);
    assert.ok(programados.length > 0, nombre);
    assert.ok(programados.every((t) => t >= 0.01), nombre);
    const sinRetraso = [...programados];
    programados.length = 0;
    s.tocar(nombre, undefined, 0.5);
    assert.equal(programados.length, sinRetraso.length, nombre);
    sinRetraso.forEach((t, i) => assert.ok(Math.abs(programados[i] - (t + 0.5)) < 1e-9, nombre));
  }
});
