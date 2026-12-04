// LABO — ayuda por atasco: pasados unos segundos sin que el niño haga nada, avisa para que la pantalla
// rodee la jugada correcta. Nunca resuelve nada sola. Se reinicia con cada toque del niño.

const ESPERA_AYUDA = 8000; // ms

export function temporizadorAyuda(alAtascarse, espera = ESPERA_AYUDA) {
  let plazo = null;
  const parar = () => { clearTimeout(plazo); plazo = null; };
  return {
    reiniciar() { parar(); plazo = setTimeout(alAtascarse, espera); },
    parar,
  };
}
