// LABO — voz del propio dispositivo (Web Speech API, español de España). Solo suena cuando el niño
// pulsa el altavoz. Si el dispositivo no tiene voz en español, `hayVoz()` es falso y el botón no aparece.

const sintesis = globalThis.speechSynthesis;
const idioma = (voz) => voz.lang.replace('_', '-').toLowerCase();
const preferida = () => {
  const voces = sintesis.getVoices().filter((v) => idioma(v).startsWith('es'));
  return voces.find((v) => idioma(v) === 'es-es') ?? voces[0];
};

export const hayVoz = () => Boolean(sintesis && preferida());

// Las voces pueden cargarse tras abrir la página: avisa cuando cambian. Devuelve la función que deja de avisar.
export function alCambiarVoces(aviso) {
  sintesis?.addEventListener?.('voiceschanged', aviso);
  return () => sintesis?.removeEventListener?.('voiceschanged', aviso);
}

// Llama a `redibujar` cuando, al llegar las voces, cambia que haya voz o no (el botón ESCUCHAR aparece o no).
// Solo entonces: redibujar sin necesidad perdería la mano fantasma o la cuenta de la ayuda. Devuelve la función que deja de avisar.
export function alAparecerVoz(habiaVoz, redibujar) {
  return alCambiarVoces(() => { if (hayVoz() !== habiaVoz) redibujar(); });
}

export function decir(texto) {
  const voz = sintesis && preferida();
  if (!voz) return;
  sintesis.cancel();
  const frase = new SpeechSynthesisUtterance(texto.toLowerCase());
  frase.voice = voz;
  frase.lang = voz.lang;
  frase.rate = 0.8;
  sintesis.speak(frase);
}
