// LABO — lo que se puede hacer con un monstruo de la nevera: VIVE EN CASA y EDITAR.
// (TIRAR llega con la papelera.) El que ya vive en casa tiene VIVE EN CASA hundido.

import { boton, LADO_TACTIL } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';
import { div, espacioDe, esApaisado } from '../interfaz/dom.js';
import { miniatura } from '../interfaz/monstruo.js';
import { fijarMonstruoCasa } from '../datos/monstruos.js';

const ALTO_BOTON = 96;
const ANCHO_BOTON_APAISADO = 288; // el de VIVE EN CASA con su icono
const ALTO_VITRINA = { min: 96, max: 240 };

export function accionesMonstruo(contenedor, { ancho, alto, ir, estado, almacen, perfil }) {
  const { registro } = estado;
  const pantalla = div('pantalla acciones');
  contenedor.append(pantalla);
  const { libre, hueco } = espacioDe(pantalla, alto);
  // En vertical, todo en una columna: la vitrina se achica si no caben cabecera, vitrina y los dos botones.
  // Girado, los botones van a la derecha y la vitrina ocupa el resto, bajo la cabecera.
  const apaisado = esApaisado();
  const anchoBotones = apaisado ? ANCHO_BOTON_APAISADO : ancho;
  const anchoVitrina = apaisado ? ancho - ANCHO_BOTON_APAISADO - hueco : ancho;
  const altoVitrina = Math.max(ALTO_VITRINA.min, Math.min(ALTO_VITRINA.max, Math.round(anchoVitrina * 0.75),
    apaisado ? libre - LADO_TACTIL - hueco : libre - 3 * hueco - LADO_TACTIL - 2 * ALTO_BOTON));
  const vitrina = div('monstruo-casa');
  vitrina.append(miniatura(registro, anchoVitrina, altoVitrina, { suelta: true }));
  const botones = div('acciones-botones');

  pantalla.append(
    cabecera({ titulo: 'TU MONSTRUO', alVolver: () => ir('nevera') }),
    vitrina,
    botones,
  );
  botones.append(
    boton({
      ancho: anchoBotones, alto: ALTO_BOTON, color: 'calendula', etiqueta: 'VIVE EN CASA', icono: 'casa', disposicion: 'fila',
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
    boton({ ancho: anchoBotones, alto: ALTO_BOTON, color: 'papel', etiqueta: 'EDITAR', icono: 'monstruo', disposicion: 'fila', alPulsar: () => ir('monstruo', { registro }) }),
  );
}
