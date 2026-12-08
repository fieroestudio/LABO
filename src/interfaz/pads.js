// LABO — los 4 pads de Música y lo que rodea a un pad, compartido por Eco de ritmos y el Collar de sonidos:
// el tablero de 2 × 2 que llena el hueco, encender un pad, tocar una secuencia con su luz, y la barra de abajo
// (ESCUCHA o SIGUIENTE, y el altavoz que enseña cómo subir el volumen).

import { acorde } from '../audio/acordes.js';
import { NOTAS } from '../audio/sonidos.js';
import { boton, LADO_TACTIL } from './boton.js';
import { div } from './dom.js';
import { iconoSvg } from './iconos.js';
import { pad } from './pad.js';

// De grave a agudo, en orden de lectura; los colores van de oscuro a claro (una pista más para distinguirlos).
export const PADS = [
  { nombre: 'TAMBOR', instrumento: 'tambor', color: 'ciruela' },
  { nombre: 'CAJA CHINA', instrumento: 'cajaChina', color: 'hoja' },
  { nombre: 'XILÓFONO', instrumento: 'xilofono', nota: NOTAS.sol, color: 'mandarina' },
  { nombre: 'CAMPANITA', instrumento: 'campanita', nota: NOTAS.do2, color: 'cielo' },
];

const ESPERA_INICIO = 0.4;   // s antes de la primera nota de la secuencia
const ENTRE_NOTAS = 0.65;    // s entre notas
const LUZ = 300;             // ms que un pad queda encendido
const GRANDE = 160;          // el pad más grande
const SEPARACION = 8;
const ANCHO_ESCUCHA = 160;
const ALTO_ESCUCHA = 96;
const LADO_ALTAVOZ = 72;
const GLOBO = 3000;          // ms que el globo del volumen se queda al tocar el altavoz
const LADO_GLOBO = 96;
const ESPERA_SIGUIENTE = 600; // ms entre pulsar SIGUIENTE y que la secuencia nueva suene sola

// `esperar(ms)`: la promesa de los plazos de la pantalla (se cancelan al girar o salir).
export function crearMesa(esperar) {
  let pads = [];
  const encender = (i) => {
    pads[i]?.classList.add('encendido');
    esperar(LUZ).then(() => pads[i]?.classList.remove('encendido'));
  };
  return {
    get pads() { return pads; },
    encender,
    // Los pads llenan `caja` en cuadrícula de 2 × 2, sin pasar de GRANDE ni bajar de lo táctil. `nombreDe(i)` es su etiqueta.
    montar(caja, { nombreDe = (i) => PADS[i].nombre, alPulsar }) {
      const { width, height } = caja.getBoundingClientRect();
      const lado = Math.max(LADO_TACTIL, Math.min(GRANDE, Math.floor((Math.min(width, height) - SEPARACION) / 2)));
      pads = PADS.map(({ color }, i) => {
        const el = pad({ lado, color, nombre: nombreDe(i) });
        // Responden al instante (pointerdown), no al soltar; con teclado, al "click" sin posición.
        el.addEventListener('pointerdown', () => alPulsar(i));
        el.addEventListener('click', (e) => { if (e.detail === 0) alPulsar(i); });
        return el;
      });
      caja.append(...pads);
    },
    vaciar() { pads = []; },
    // Toca `notas` (pads) con la luz de cada una; `sonidoDe(pad)` da `{ instrumento, nota }`. Al acabar llama a `alTerminar`.
    reproducir({ notas, secuencia, sonidoDe, alTerminar }) {
      notas.forEach((numero, k) => {
        const { instrumento, nota } = sonidoDe(numero);
        const retraso = ESPERA_INICIO + k * ENTRE_NOTAS;
        secuencia.tocar(instrumento, nota, retraso);
        esperar(retraso * 1000).then(() => encender(numero));
      });
      esperar((ESPERA_INICIO + notas.length * ENTRE_NOTAS) * 1000).then(alTerminar);
    },
  };
}

// Tras SIGUIENTE (o la ronda siguiente del Collar) la pantalla se redibuja con `estado.aOir`: la secuencia nueva suena sola a los
// 600 ms, igual que con ESCUCHA. Devuelve cómo cancelarlo (al redibujar o salir; el plazo se vuelve a poner en la pantalla nueva,
// y `escucha` apaga `aOir`, así que girar no la repite).
export function sonarSola({ estado, esperar, escucha }) {
  let vivo = !!estado.aOir;
  if (vivo) esperar(ESPERA_SIGUIENTE).then(() => { if (vivo && estado.aOir) escucha(); });
  return () => { vivo = false; };
}

// El altavoz suena y, además, enseña unos segundos cómo subir el volumen (la web no sabe si se oyó, así que sale siempre).
// Salta una vez al entrar en el juego: `estado.altavozSalto` lo recuerda mientras no se salga.
function altavoz({ estado, esperar }) {
  const caja = div('eco-altavoz');
  const globo = div('eco-globo');
  globo.innerHTML = iconoSvg('subirVolumen', { color: 'carbon', lado: LADO_GLOBO });
  let veces = 0; // cada toque reinicia los 3 s del globo
  const botonAltavoz = boton({
    ancho: LADO_ALTAVOZ, alto: LADO_ALTAVOZ, color: 'papel', etiqueta: 'PROBAR SONIDO', icono: 'escuchar', disposicion: 'solo',
    alPulsar: () => {
      acorde();
      const mio = ++veces;
      globo.classList.add('visible');
      esperar(GLOBO).then(() => { if (mio === veces) globo.classList.remove('visible'); });
    },
  });
  if (!estado.altavozSalto) {
    estado.altavozSalto = true;
    caja.classList.add('salta-altavoz'); // el salto va en la caja: el botón usa su propio transform al pulsarse
  }
  caja.append(globo, botonAltavoz);
  return caja;
}

// La barra de abajo. Solo el icono (el triángulo de reproducir, la flecha): con etiqueta no cabe junto al altavoz en 320 px.
// `completo`: el reto está hecho y toca SIGUIENTE (o TERMINAR si `ultimo`); si no, ESCUCHA, que se ve inactivo mientras suena.
export function barraInferior({ completo, ultimo, conPista, estado, esperar, alEscuchar, alSiguiente }) {
  const botonEscucha = completo
    ? boton({ ancho: ANCHO_ESCUCHA, alto: ALTO_ESCUCHA, color: 'hoja', icono: 'siguiente', disposicion: 'solo', etiqueta: ultimo ? 'TERMINAR' : 'SIGUIENTE', alPulsar: alSiguiente })
    : boton({ ancho: ANCHO_ESCUCHA, alto: ALTO_ESCUCHA, color: 'hoja', icono: 'play', disposicion: 'solo', etiqueta: 'ESCUCHA', ayuda: conPista, alPulsar: alEscuchar });
  botonEscucha.classList.add('eco-escucha');
  const inferior = div('eco-inferior');
  inferior.append(botonEscucha);
  if (!completo) {
    const inactiva = boton({ ancho: ANCHO_ESCUCHA, alto: ALTO_ESCUCHA, color: 'hoja', icono: 'play', disposicion: 'solo', etiqueta: 'ESCUCHA', inactivo: true });
    inactiva.classList.add('eco-escucha-inactiva');
    inferior.append(inactiva);
  }
  inferior.append(altavoz({ estado, esperar }));
  return { inferior, botonEscucha };
}
