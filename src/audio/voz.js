// LABO — voz del propio dispositivo (Web Speech API, español de España). Solo suena cuando el niño
// pulsa el altavoz. Si el dispositivo no tiene voz en español, `hayVoz()` es falso y el botón no aparece.

// `crearVoz` recibe la síntesis del navegador (se inyecta para poder probar sin navegador).
// `esperar(fn, ms)` es setTimeout (también inyectable). `ESPERA_ARRANQUE`: lo que tarda como mucho en empezar a hablar.
const ESPERA_ARRANQUE = 700;

export function crearVoz(sintesis, Frase, esperar = (fn, ms) => setTimeout(fn, ms)) {
  const idioma = (voz) => voz.lang.replace('_', '-').toLowerCase();
  const preferida = () => {
    if (!sintesis) return undefined;
    const voces = sintesis.getVoices().filter((v) => idioma(v).startsWith('es'));
    return voces.find((v) => idioma(v) === 'es-es') ?? voces[0];
  };
  let frase; // Chrome puede recoger la frase como basura antes de acabar de decirla, y entonces calla: se guarda mientras suena.

  const hayVoz = () => Boolean(preferida());

  // Las voces pueden cargarse tras abrir la página: avisa cuando cambian. Devuelve la función que deja de avisar.
  const alCambiarVoces = (aviso) => {
    sintesis?.addEventListener?.('voiceschanged', aviso);
    return () => sintesis?.removeEventListener?.('voiceschanged', aviso);
  };

  // Llama a `redibujar` cuando, al llegar las voces, cambia que haya voz o no (el botón ESCUCHAR aparece o no).
  // Solo entonces: redibujar sin necesidad perdería la mano fantasma o la cuenta de la ayuda. Devuelve la función que deja de avisar.
  const alAparecerVoz = (habiaVoz, redibujar) => alCambiarVoces(() => { if (hayVoz() !== habiaVoz) redibujar(); });

  function decir(texto) {
    const voz = preferida();
    if (!voz) return;
    hablar(voz, texto.toLowerCase(), true);
  }

  // Con la app recién abierta, el motor de voz de Android a veces acepta la primera frase y no llega a decirla
  // (hay que pulsar dos veces). Si no empieza en ESPERA_ARRANQUE ms, se reinicia el motor y se repite una sola vez.
  function hablar(voz, texto, reintentar) {
    // Cancelar sin nada que cancelar, justo antes de hablar, hace que Chrome de Android se trague la frase.
    if (sintesis.speaking || sintesis.pending) sintesis.cancel();
    const propia = new Frase(texto);
    frase = propia;
    propia.voice = voz;
    propia.lang = voz.lang;
    propia.rate = 0.8;
    let empezo = false;
    propia.onstart = () => { empezo = true; };
    propia.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') console.error('La voz no pudo decir la palabra', e.error); };
    sintesis.speak(propia);
    if (reintentar) {
      esperar(() => {
        if (empezo || frase !== propia) return; // ya habla, o el niño pidió otra cosa
        hablar(voz, texto, false);
      }, ESPERA_ARRANQUE);
    }
  }

  return { hayVoz, alAparecerVoz, decir };
}

export const { hayVoz, alAparecerVoz, decir } = crearVoz(globalThis.speechSynthesis, globalThis.SpeechSynthesisUtterance);
