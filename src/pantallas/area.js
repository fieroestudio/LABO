// LABO — área: la lista de sus juegos. Cada juego es un botón grande del color del área.
// Música, la primera vez que el perfil entra, abre con un aviso de volumen en lugar de la lista (la web no puede saber
// si el móvil está en silencio): el niño toca la campanita, y si se oye, sigue.

import { boton } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';
import { anchoBotonesFinal, div } from '../interfaz/dom.js';
import { icono } from '../interfaz/iconos.js';
import { marcarVisto, yaVisto } from '../datos/vistos.js';
import { acorde } from '../audio/acordes.js';

const ALTO_JUEGO = 96;
const ANCHO_BOTON_AVISO = 320;
const AVISO = 'aviso-volumen'; // clave del aviso en datos/vistos.js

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
  numeros: {
    titulo: 'NÚMEROS\nY LÓGICA',
    color: 'cobalto',
    juegos: [
      { etiqueta: 'ROBOT', icono: 'robot', pantalla: 'robot' },
      { etiqueta: 'TREN', icono: 'tren', pantalla: 'tren' },
    ],
  },
  musica: {
    titulo: 'MÚSICA',
    color: 'hoja',
    avisoVolumen: true,
    juegos: [{ etiqueta: 'ECO DE\nRITMOS', icono: 'ritmos', pantalla: 'eco' }],
  },
};

export function area(contenedor, { ancho, ir, estado, almacen, perfil }) {
  const { titulo, color, juegos, avisoVolumen } = AREAS[estado.area];
  const alVolver = () => ir('casa');
  let vivo = true;

  const lista = () => {
    const pantalla = div('pantalla area');
    pantalla.append(
      cabecera({ titulo, alVolver }),
      ...juegos.map(({ etiqueta, icono: nombre, pantalla: destino }) =>
        boton({ ancho, alto: ALTO_JUEGO, color, etiqueta, icono: nombre, disposicion: 'fila', alPulsar: () => ir(destino) })),
    );
    return pantalla;
  };

  const aviso = () => {
    const pantalla = div('pantalla aviso');
    const tarjeta = div('aviso-tarjeta');
    tarjeta.innerHTML = `<svg class="aviso-icono" width="96" height="96" viewBox="0 0 64 64" aria-hidden="true">${icono('escuchar', { color: 'carbon' })}</svg>`
      + '<p class="aviso-texto">¿SE OYE?</p>';
    pantalla.append(
      cabecera({ titulo, alVolver }),
      tarjeta,
      boton({ ancho: 72, alto: 72, color: 'papel', etiqueta: 'PROBAR SONIDO', icono: 'escuchar', disposicion: 'solo', alPulsar: acorde }),
      boton({
        ancho: Math.min(anchoBotonesFinal(ancho), ANCHO_BOTON_AVISO), alto: 104, color, texto: 'grande', etiqueta: 'SÍ, SE OYE',
        alPulsar: () => {
          marcarVisto(almacen, perfil.id, AVISO).catch((error) => console.error('No se pudo anotar el aviso de volumen', error));
          estado.avisar = false; // si el guardado falla, la lista se enseña igualmente
          pintar();
        },
      }),
    );
    return pantalla;
  };

  const pintar = () => contenedor.replaceChildren(estado.avisar ? aviso() : lista());

  if (!avisoVolumen) estado.avisar = false;
  if (estado.avisar !== undefined) pintar();
  else {
    const espera = div('pantalla area'); // mientras se lee: solo VOLVER, sin parpadeo de la lista
    espera.append(cabecera({ titulo, alVolver }));
    contenedor.replaceChildren(espera);
    // Se lee una vez por visita; si el guardado falla, no se molesta con el aviso.
    estado.lectura ??= yaVisto(almacen, perfil.id, AVISO).then((visto) => { estado.avisar = !visto; }, () => { estado.avisar = false; });
    estado.lectura.then(() => { if (vivo) pintar(); });
  }
  return () => { vivo = false; };
}
