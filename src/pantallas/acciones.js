// LABO — lo que se puede hacer con una creación de la nevera: EDITAR, TIRAR y, en un monstruo, VIVE EN CASA.
// El monstruo que vive en casa tiene VIVE EN CASA hundido y no muestra TIRAR hasta que otro ocupe su lugar.

import { boton } from '../interfaz/boton.js';
import { pantallaVitrina } from '../interfaz/vitrina.js';
import { fijarMonstruoCasa } from '../datos/monstruos.js';

const TITULOS = { monstruo: 'TU MONSTRUO', mesa: 'TU ESCENA' };

export function acciones(contenedor, { ancho, alto, ir, estado, almacen, perfil, miniaturas }) {
  const { registro } = estado;
  const esMonstruo = registro.juego === 'monstruo';
  const viveEnCasa = registro.id === perfil.casa;

  pantallaVitrina(contenedor, {
    ancho, alto, titulo: TITULOS[registro.juego] ?? 'TU CREACIÓN', alVolver: () => ir('nevera'),
    miniatura: (w, h) => miniaturas[registro.juego](registro, w, h, { suelta: true }),
    cuantos: esMonstruo + 1 + !viveEnCasa,
    botones: (anchoB, altoB) => [
      esMonstruo && boton({
        ancho: anchoB, alto: altoB, color: 'calendula', etiqueta: 'VIVE EN CASA', icono: 'casa', disposicion: 'fila', inactivo: viveEnCasa,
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
      boton({ ancho: anchoB, alto: altoB, color: 'papel', etiqueta: 'EDITAR', icono: esMonstruo ? 'monstruo' : 'crear', disposicion: 'fila', alPulsar: () => ir(registro.juego, { registro, desde: 'nevera' }) }),
      !viveEnCasa && boton({ ancho: anchoB, alto: altoB, color: 'tomate', etiqueta: 'TIRAR', icono: 'papelera', disposicion: 'fila', alPulsar: () => ir('tirar', { registro }) }),
    ].filter(Boolean),
  });
}
