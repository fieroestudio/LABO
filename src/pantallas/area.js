// LABO — área: la lista de sus juegos. Cada juego es un botón grande del color del área.
// De momento existen Crear y Letras.

import { boton } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';

const ALTO_JUEGO = 96;

const AREAS = {
  crear: {
    titulo: 'CREAR',
    color: 'calendula',
    juegos: [
      { etiqueta: 'MONSTRUOS', icono: 'monstruo', pantalla: 'monstruo' },
      { etiqueta: 'MESA DE\nRECORTES', icono: 'crear', pantalla: 'mesa' },
    ],
  },
  letras: {
    titulo: 'LETRAS',
    color: 'tomate',
    juegos: [{ etiqueta: 'TALLER DE\nPALABRAS', icono: 'letras', pantalla: 'taller' }],
  },
};

export function area(contenedor, { ancho, ir, estado }) {
  const { titulo, color, juegos } = AREAS[estado.area];
  const pantalla = document.createElement('div');
  pantalla.className = 'pantalla area';
  pantalla.append(
    cabecera({ titulo, alVolver: () => ir('casa') }),
    ...juegos.map(({ etiqueta, icono, pantalla: destino }) =>
      boton({ ancho, alto: ALTO_JUEGO, color, etiqueta, icono, disposicion: 'fila', alPulsar: () => ir(destino) })),
  );
  contenedor.append(pantalla);
}
