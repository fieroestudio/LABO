// LABO — "¿TIRAR ESTO?": la creación en grande, NO ME LO QUEDO (carbón) y SÍ, TIRAR (tomate) que hay que mantener 2 s.
// Tirar la manda a la papelera (datos/papelera.js); se recupera desde el rincón de mayores.

import { boton } from '../interfaz/boton.js';
import { conBarra } from '../interfaz/mantener.js';
import { pantallaVitrina } from '../interfaz/vitrina.js';
import { tirar as tirarCreacion } from '../datos/papelera.js';

const MANTENER_TIRAR = 2000; // ms

export function tirar(contenedor, { ancho, alto, ir, estado, almacen, perfil, miniaturas }) {
  const { registro } = estado;
  const volver = () => ir('acciones', { registro });
  let cancelar;

  pantallaVitrina(contenedor, {
    ancho, alto, titulo: '¿TIRAR ESTO?', alVolver: volver,
    miniatura: (w, h) => miniaturas[registro.juego](registro, w, h, { suelta: true }),
    cuantos: 2, conBarras: 1,
    botones: (anchoB, altoB) => {
      const si = conBarra(boton({ ancho: anchoB, alto: altoB, color: 'tomate', etiqueta: 'SÍ, TIRAR', icono: 'papelera', disposicion: 'fila' }), {
        duracion: MANTENER_TIRAR,
        alCompletar: async () => {
          if (estado.ocupado) return;
          estado.ocupado = true;
          try {
            await tirarCreacion(almacen, perfil, registro.id);
            ir('nevera');
          } catch (error) {
            console.error('No se pudo tirar', error);
            estado.ocupado = false;
          }
        },
      });
      cancelar = si.cancelar;
      return [boton({ ancho: anchoB, alto: altoB, color: 'carbon', etiqueta: 'NO, ME LO QUEDO', alPulsar: volver }), si.caja];
    },
  });
  return () => cancelar?.(); // una pulsación a medias no debe completarse al girar o salir
}
