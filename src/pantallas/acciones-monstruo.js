// LABO — lo que se puede hacer con un monstruo de la nevera: VIVE EN CASA y EDITAR.
// (TIRAR llega con la papelera.) El que ya vive en casa tiene VIVE EN CASA hundido.

import { boton } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';
import { div } from '../interfaz/dom.js';
import { miniatura } from '../interfaz/monstruo.js';
import { fijarMonstruoCasa } from '../datos/monstruos.js';

const ALTO_BOTON = 96;
const ALTO_MAXIMO = 240;

export function accionesMonstruo(contenedor, { ancho, ir, estado, almacen, perfil }) {
  const { registro } = estado;
  const alto = Math.min(ALTO_MAXIMO, Math.round(ancho * 0.75));
  const vitrina = div('monstruo-casa');
  vitrina.append(miniatura(registro, ancho, alto, { suelta: true }));

  const pantalla = div('pantalla');
  pantalla.append(
    cabecera({ titulo: 'TU MONSTRUO', alVolver: () => ir('nevera') }),
    vitrina,
    boton({
      ancho, alto: ALTO_BOTON, color: 'calendula', etiqueta: 'VIVE EN CASA', icono: 'casa', disposicion: 'fila',
      inactivo: registro.id === perfil.casa,
      alPulsar: async () => {
        if (estado.ocupado) return;
        estado.ocupado = true;
        try {
          await fijarMonstruoCasa(almacen, perfil, registro.id);
          ir('casa');
        } catch (error) {
          console.error('No se pudo guardar cuál vive en casa', error);
          estado.ocupado = false;
        }
      },
    }),
    boton({ ancho, alto: ALTO_BOTON, color: 'papel', etiqueta: 'EDITAR', icono: 'monstruo', disposicion: 'fila', alPulsar: () => ir('monstruo', { registro }) }),
  );
  contenedor.append(pantalla);
}
