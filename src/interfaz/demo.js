// LABO — la demostración de la mano fantasma: sale sola una vez por perfil y juego, y siempre
// que el niño pulsa VER CÓMO SE JUEGA. Si se gira el móvil antes de empezar de verdad, la repite.

import { marcarVisto, yaVisto } from '../datos/vistos.js';

const ESPERA_DEMO = 500; // ms antes de que la mano salga sola

// El botón de la cabecera que la pide (`inactivo`: no hay jugada que enseñar ahora).
export const accionDemo = (inactivo, alPulsar) => ({ etiqueta: 'VER CÓMO SE JUEGA', icono: 'mano', disposicion: 'solo', color: 'papel', inactivo, alPulsar });

// Se llama al construir la pantalla, ya añadida a la página. `estado.vistos` y `estado.demos` guardan, por
// juego, lo leído del guardado (una vez por visita; sin guardado no hay demostración sola) y si ya salió.
// `juego` es la clave que se anota en el guardado: un juego con varios pasos (el Robot) usa una por paso.
// `aunPuede` (opcional): se mira al salir la mano; si ya no se puede enseñar (el niño ya ha empezado) no sale ni se anota.
export function demostrarLaPrimeraVez({ estado, almacen, perfil, juego, pantalla, esperar, demostrar, aunPuede = () => true }) {
  estado.vistos ??= {};
  estado.demos ??= {};
  if (estado.demos[juego]) return;
  estado.vistos[juego] ??= yaVisto(almacen, perfil.id, juego).catch(() => true);
  estado.vistos[juego].then((visto) => {
    if (visto || estado.demos[juego] || !pantalla.isConnected) return;
    esperar(ESPERA_DEMO).then(() => {
      if (!aunPuede()) return;
      estado.demos[juego] = true;
      marcarVisto(almacen, perfil.id, juego).catch((error) => console.error('No se pudo anotar la demostración', error));
      demostrar();
    });
  });
}
