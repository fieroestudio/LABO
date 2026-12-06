// LABO — voz del propio dispositivo (Web Speech API, español de España). Solo suena cuando el niño
// pulsa el altavoz. Si el dispositivo no tiene voz en español, `hayVoz()` es falso y el botón no aparece.

// `crearVoz` recibe la síntesis del navegador (se inyecta para poder probar sin navegador).
export function crearVoz(sintesis, Frase) {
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
    // Cancelar sin nada que cancelar, justo antes de hablar, hace que Chrome de Android se trague la frase.
    if (sintesis.speaking || sintesis.pending) sintesis.cancel();
    frase = new Frase(texto.toLowerCase());
    frase.voice = voz;
    frase.lang = voz.lang;
    frase.rate = 0.8;
    frase.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') console.error('La voz no pudo decir la palabra', e.error); };
    sintesis.speak(frase);
  }

  return { hayVoz, alAparecerVoz, decir };
}

export const { hayVoz, alAparecerVoz, decir } = crearVoz(globalThis.speechSynthesis, globalThis.SpeechSynthesisUtterance);
