// LABO — sonidos de instrumento generados en el navegador con Web Audio: sin archivos de sonido.
// Las recetas son las de la página de prueba que Adrian aprobó (juego A de Eco de ritmos).
// El audio solo arranca dentro de un gesto: `desbloquear()` se llama en el toque de JUGAR, antes de cualquier await.
// Sin Web Audio todo es un no-hacer: nunca lanza.

export const NOTAS = { do: 523.25, mi: 659.25, sol: 783.99, do2: 1046.5 };
const VOLUMEN_SALIDA = 0.7;

// `crearContexto` devuelve un AudioContext (o undefined); se inyecta para poder probar sin navegador.
export function crearSonidos(crearContexto = () => (globalThis.AudioContext ?? globalThis.webkitAudioContext) && new (globalThis.AudioContext ?? globalThis.webkitAudioContext)()) {
  let ctx;
  let salida;
  let ruidoBuf;

  function contexto() {
    if (!ctx) {
      try {
        // iPhone: con el interruptor de silencio puesto, Web Audio calla salvo que la sesión sea de reproducción.
        if (globalThis.navigator?.audioSession) globalThis.navigator.audioSession.type = 'playback';
        ctx = crearContexto();
      } catch { /* sin Web Audio */ }
      if (!ctx) return undefined;
      const compresor = ctx.createDynamicsCompressor();
      salida = ctx.createGain();
      salida.gain.value = VOLUMEN_SALIDA;
      salida.connect(compresor);
      compresor.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume?.();
    return ctx;
  }

  const ruido = () => {
    if (!ruidoBuf) {
      ruidoBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const datos = ruidoBuf.getChannelData(0);
      for (let i = 0; i < datos.length; i++) datos[i] = Math.random() * 2 - 1;
    }
    const fuente = ctx.createBufferSource();
    fuente.buffer = ruidoBuf;
    return fuente;
  };
  const env = (t, vol, ataque, caida, destino) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + ataque + caida);
    g.connect(destino);
    return g;
  };
  const seno = (destino, t, f, vol, ataque, caida, tipo = 'sine') => {
    const o = ctx.createOscillator();
    o.type = tipo;
    o.frequency.value = f;
    o.connect(env(t, vol, ataque, caida, destino));
    o.start(t);
    o.stop(t + ataque + caida + 0.05);
  };
  const soplo = (destino, t, { f = 1000, q = 1, tipo = 'bandpass', vol = 0.5, ataque = 0.002, caida = 0.1 }) => {
    const n = ruido();
    const filtro = ctx.createBiquadFilter();
    filtro.type = tipo;
    filtro.frequency.value = f;
    filtro.Q.value = q;
    n.connect(filtro);
    filtro.connect(env(t, vol, ataque, caida, destino));
    n.start(t, Math.random() * 0.5);
    n.stop(t + ataque + caida + 0.05);
  };

  // Un seno cuya frecuencia baja de f0 a f1 en `dur` segundos y que se apaga en `caida` (por defecto, lo mismo).
  const barrido = (d, t, f0, f1, dur, vol, caida = dur) => {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    o.connect(env(t, vol, 0.002, caida, d));
    o.start(t);
    o.stop(t + Math.max(dur, caida) + 0.1);
  };

  const INSTRUMENTOS = {
    tambor: (d, t) => { // con cuerpo (elegido el 07/12): el golpe grave y, encima, un tono más agudo que el altavoz de un móvil sí da
      barrido(d, t, 170, 70, 0.18, 0.8, 0.35);
      barrido(d, t, 360, 170, 0.14, 0.65, 0.25);
      soplo(d, t, { f: 1200, q: 1.5, vol: 0.4, caida: 0.04 });
    },
    cajaChina: (d, t) => {
      seno(d, t, 1050, 0.5, 0.001, 0.07);
      seno(d, t, 1680, 0.15, 0.001, 0.04);
      soplo(d, t, { f: 1100, q: 6, vol: 0.4, caida: 0.05 });
    },
    xilofono: (d, t, f = NOTAS.do) => {
      seno(d, t, f, 0.6, 0.002, 0.5);
      seno(d, t, f * 3.93, 0.18, 0.001, 0.12);
      soplo(d, t, { f: f * 2, q: 2, vol: 0.12, caida: 0.02 });
    },
    campanita: (d, t, f = NOTAS.sol) => {
      for (const [m, vol, caida] of [[1, 0.4, 1.6], [2.76, 0.2, 0.8], [5.4, 0.1, 0.4], [8.93, 0.05, 0.2]]) seno(d, t, f * m, vol, 0.001, caida);
    },
    // Sonidos de interfaz (recetas aprobadas por Adrian el 05/12): bajitos, por debajo de los instrumentos.
    toque: (d, t) => { // al pulsar un botón o coger una pieza: cartón
      soplo(d, t, { f: 1400, tipo: 'lowpass', vol: 0.32, caida: 0.03 });
      seno(d, t, 210, 0.22, 0.002, 0.045);
    },
    clac: (d, t) => { // al encajar una pieza: clac-clac
      soplo(d, t, { f: 1500, q: 5, vol: 0.38, caida: 0.02 });
      soplo(d, t + 0.035, { f: 1000, q: 5, vol: 0.32, caida: 0.025 });
      barrido(d, t + 0.035, 130, 80, 0.07, 0.35);
    },
    vuelta: (d, t) => { // la pieza suelta en un sitio que no vale vuelve: silbidito
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(520, t);
      o.frequency.exponentialRampToValueAtTime(340, t + 0.25);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.1, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.27);
      o.connect(g);
      g.connect(d);
      o.start(t);
      o.stop(t + 0.3);
    },
  };
  const hacer = (destino, instrumento, nota, retraso) => {
    const c = contexto();
    if (!c || !INSTRUMENTOS[instrumento]) return;
    INSTRUMENTOS[instrumento](destino, c.currentTime + 0.01 + retraso, nota);
  };

  return {
    // Crea el contexto y lo despierta. Síncrono: tiene que ocurrir dentro del gesto del niño.
    desbloquear() { contexto(); },
    // Suena `instrumento` (tambor, cajaChina, xilofono, campanita; y los de interfaz toque, clac, vuelta) dentro de `retraso` segundos.
    tocar(instrumento, nota, retraso = 0) {
      if (contexto()) hacer(salida, instrumento, nota, retraso);
    },
    // Una secuencia con su propia salida: `cancelar()` la corta y no deja sonidos colgados.
    grupo() {
      if (!contexto()) return { tocar() {}, cancelar() {} };
      const ganancia = ctx.createGain();
      ganancia.connect(salida);
      return {
        tocar: (instrumento, nota, retraso = 0) => hacer(ganancia, instrumento, nota, retraso),
        cancelar: () => ganancia.disconnect(),
      };
    },
  };
}

export const { desbloquear, tocar, grupo } = crearSonidos();
