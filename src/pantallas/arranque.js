// LABO — arranque: logotipo y un botón grande JUGAR.
// Cuando haya audio, este primer toque lo desbloquea.

import { boton } from '../interfaz/boton.js';
import { logo } from '../interfaz/logo.js';

const ANCHO_LOGO = 480;
const ANCHO_JUGAR = 320;

export function arranque(contenedor, { ancho, ir }) {
  const pantalla = document.createElement('div');
  pantalla.className = 'pantalla arranque';

  const jugar = boton({
    ancho: Math.min(ancho, ANCHO_JUGAR), alto: 104, color: 'carbon', etiqueta: 'JUGAR', texto: 'grande',
    alPulsar: () => ir('casa'),
  });

  pantalla.append(logo(Math.min(ancho, ANCHO_LOGO)), jugar);
  contenedor.append(pantalla);
}
