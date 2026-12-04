// LABO — primera vez: antes de la casa, si el perfil aún no tiene monstruo. "HOLA · VAMOS A HACER TU
// MONSTRUO", con el hueco de un monstruo y EMPEZAR, que abre el editor. VOLVER vuelve al arranque.

import { boton, LADO_TACTIL } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';
import { div, espacioDe, esApaisado } from '../interfaz/dom.js';
import { silueta } from '../interfaz/monstruo.js';

const ANCHO_EMPEZAR = 320;
const ANCHO_EMPEZAR_APAISADO = 240; // deja sitio al texto, a la izquierda
const LADO_SILUETA = { min: 96, max: 192 };
const ALTO_EMPEZAR = 104;
const MARCO_SILUETA = 8; // lo que el contorno discontinuo añade al alto de la silueta
const ALTO_TEXTO = 80; // dos líneas de texto grande

export function primeraVez(contenedor, { ancho, alto, ir }) {
  const pantalla = div('pantalla primera-vez');
  contenedor.append(pantalla);
  const { libre, hueco: separacion } = espacioDe(pantalla, alto);
  // La silueta se achica si no cabe todo. Girado, silueta y EMPEZAR van a la derecha, una sobre otro.
  const apaisado = esApaisado();
  const sitio = apaisado ? libre - separacion - ALTO_EMPEZAR : libre - 3 * separacion - LADO_TACTIL - ALTO_TEXTO - ALTO_EMPEZAR;
  const lado = Math.max(LADO_SILUETA.min, Math.min(LADO_SILUETA.max, ancho - 16, sitio - MARCO_SILUETA));
  const texto = div('texto-grande');
  texto.innerHTML = 'VAMOS A HACER<br>TU MONSTRUO';
  const hueco = div('monstruo-casa');
  hueco.innerHTML = silueta(lado);
  pantalla.append(
    cabecera({ titulo: 'HOLA', alVolver: () => ir('arranque') }),
    texto,
    hueco,
    boton({
      ancho: Math.min(ancho, apaisado ? ANCHO_EMPEZAR_APAISADO : ANCHO_EMPEZAR), alto: ALTO_EMPEZAR, color: 'calendula', etiqueta: 'EMPEZAR', texto: 'grande',
      alPulsar: () => ir('monstruo', { desde: 'primeraVez' }),
    }),
  );
}
