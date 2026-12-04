// LABO — primera vez: antes de la casa, si el perfil aún no tiene monstruo. "HOLA · VAMOS A HACER TU
// MONSTRUO", con el hueco de un monstruo y EMPEZAR, que abre el editor. VOLVER vuelve al arranque.

import { boton } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';
import { div } from '../interfaz/dom.js';
import { silueta } from '../interfaz/monstruo.js';

const ANCHO_EMPEZAR = 320;
const LADO_SILUETA = 192;

export function primeraVez(contenedor, { ancho, ir }) {
  const pantalla = div('pantalla');
  const texto = div('texto-grande');
  texto.innerHTML = 'VAMOS A HACER<br>TU MONSTRUO';
  const hueco = div('monstruo-casa');
  hueco.innerHTML = silueta(Math.min(LADO_SILUETA, ancho - 16));
  pantalla.append(
    cabecera({ titulo: 'HOLA', alVolver: () => ir('arranque') }),
    texto,
    hueco,
    boton({
      ancho: Math.min(ancho, ANCHO_EMPEZAR), alto: 104, color: 'calendula', etiqueta: 'EMPEZAR', texto: 'grande',
      alPulsar: () => ir('monstruo', { desde: 'primeraVez' }),
    }),
  );
  contenedor.append(pantalla);
}
