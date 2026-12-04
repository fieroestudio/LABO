// LABO — arranque: logotipo y un botón grande JUGAR.
// Este primer toque desbloquea el audio. Si el perfil aún no tiene monstruo, antes de la casa va la primera vez.

import { boton } from '../interfaz/boton.js';
import { logo } from '../interfaz/logo.js';
import { desbloquear } from '../audio/sonidos.js';
import { monstruoDeCasa } from '../datos/monstruos.js';

const ANCHO_LOGO = 480;
const ANCHO_JUGAR = 320;

export function arranque(contenedor, { ancho, ir, estado, almacen, perfil }) {
  const pantalla = document.createElement('div');
  pantalla.className = 'pantalla arranque';

  const jugar = boton({
    ancho: Math.min(ancho, ANCHO_JUGAR), alto: 104, color: 'carbon', etiqueta: 'JUGAR', texto: 'grande',
    alPulsar: async () => {
      desbloquear(); // dentro del gesto y antes de cualquier await, o el navegador no lo deja
      if (estado.ocupado) return;
      estado.ocupado = true;
      const monstruo = await monstruoDeCasa(almacen, perfil).catch(() => true); // si falla la lectura, a la casa: no se pide un monstruo que quizá ya existe
      ir(monstruo ? 'casa' : 'primeraVez');
    },
  });

  pantalla.append(logo(Math.min(ancho, ANCHO_LOGO)), jugar);
  contenedor.append(pantalla);
}
