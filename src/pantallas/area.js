// LABO — área: la lista de sus juegos. Cada juego es un botón grande del color del área.
// Música, la primera vez que el perfil entra, abre con un aviso de volumen en lugar de la lista (la web no puede saber
// si el móvil está en silencio): el niño toca el altavoz y dice si se oye. Si no, ve cómo subir el volumen.

import { boton } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';
import { anchoBotonesFinal, div, esApaisado, espacioDe } from '../interfaz/dom.js';
import { iconoSvg } from '../interfaz/iconos.js';
import { medidasLista } from '../interfaz/lista-juegos.js';
import { AVISO_VOLUMEN as AVISO, marcarVisto, yaVisto } from '../datos/vistos.js';
import { acorde } from '../audio/acordes.js';

const HUECO_COLUMNAS = 8; // el mismo `gap` de .area-dos en mesa.css
const ANCHO_BOTON_AVISO = 320;
const ALTAVOZ_AVISO = 200; // el altavoz de la pregunta, que es el botón de probar

const AREAS = {
  crear: {
    titulo: 'CREAR',
    color: 'calendula',
    juegos: [
      { etiqueta: 'MONSTRUOS', icono: 'monstruo', pantalla: 'monstruo' },
      { etiqueta: 'BROCHA\nGORDA', icono: 'brocha', pantalla: 'brocha' },
      { etiqueta: 'MESA DE\nRECORTES', icono: 'crear', pantalla: 'mesa' },
    ],
  },
  letras: {
    titulo: 'LETRAS',
    color: 'tomate',
    juegos: [
      { etiqueta: 'TALLER DE\nPALABRAS', icono: 'letras', pantalla: 'taller' },
      { etiqueta: 'COMPLETA LA\nPALABRA', icono: 'completa', pantalla: 'completa' },
      { etiqueta: 'PRIMERA\nLETRA', icono: 'primera', pantalla: 'primera' },
    ],
  },
  numeros: {
    titulo: 'NÚMEROS\nY LÓGICA',
    color: 'cobalto',
    juegos: [
      { etiqueta: 'ROBOT', icono: 'robot', pantalla: 'robot' },
      { etiqueta: 'TREN', icono: 'tren', pantalla: 'tren' },
      { etiqueta: 'SUBE Y\nBAJA', icono: 'sumas', pantalla: 'sumas' },
      { etiqueta: 'EL\nINTRUSO', icono: 'intruso', pantalla: 'intruso' },
      { etiqueta: 'MAYOR O\nMENOR', icono: 'mayor', pantalla: 'mayor' },
    ],
  },
  musica: {
    titulo: 'MÚSICA',
    color: 'hoja',
    avisoVolumen: true,
    juegos: [
      { etiqueta: 'ECO DE\nRITMOS', icono: 'ritmos', pantalla: 'eco' },
      { etiqueta: 'COLLAR DE\nSONIDOS', icono: 'collar', pantalla: 'collar' },
    ],
  },
};

export function area(contenedor, { ancho, alto, ir, estado, almacen, perfil }) {
  const { titulo, color, juegos, avisoVolumen } = AREAS[estado.area];
  const alVolver = () => ir('casa');
  let vivo = true;

  const lista = () => {
    // Girado, con tres juegos o más no caben en una columna: van de dos en dos.
    const dosColumnas = esApaisado() && juegos.length > 2;
    const anchoJuego = dosColumnas ? Math.floor((ancho - HUECO_COLUMNAS) / 2) : ancho;
    const pantalla = div(dosColumnas ? 'pantalla area area-dos' : 'pantalla area');
    const encabezado = cabecera({ titulo, alVolver });
    pantalla.append(encabezado);
    contenedor.replaceChildren(pantalla); // ya en la página (hay que medir): los botones son tan altos como cabe, de 72 a 96. `pintar` la vuelve a poner, es el mismo nodo
    const { libre, hueco } = espacioDe(pantalla, alto);
    const { alto: altoJuego, cabeceraJunta } = medidasLista({ libre, hueco, cabecera: encabezado.offsetHeight, n: juegos.length, columnas: dosColumnas ? 2 : 1 });
    pantalla.classList.toggle('area-junta', cabeceraJunta);
    pantalla.append(...juegos.map(({ etiqueta, icono: nombre, pantalla: destino }) =>
      boton({ ancho: anchoJuego, alto: altoJuego, color, etiqueta, icono: nombre, disposicion: 'fila', alPulsar: () => ir(destino) })));
    return pantalla;
  };

  const sabidoQueSeOye = () => {
    marcarVisto(almacen, perfil.id, AVISO).catch((error) => console.error('No se pudo anotar el aviso de volumen', error));
    estado.avisar = false; // si el guardado falla, la lista se enseña igualmente
    pintar();
  };
  const anchoAviso = Math.min(anchoBotonesFinal(ancho), ANCHO_BOTON_AVISO);
  // `fila` es su sitio en la columna de la derecha cuando el móvil está girado (ver musica.css).
  const botonAviso = (etiqueta, color, fila, alPulsar) => {
    const el = boton({ ancho: anchoAviso, alto: 104, color, texto: 'grande', etiqueta, alPulsar });
    el.classList.add(fila);
    return el;
  };

  // Pregunta: el altavoz es el botón de probar. NO SE OYE no anota nada y lleva a la ayuda.
  const aviso = () => {
    const pantalla = div('pantalla aviso');
    const probar = boton({ ancho: ALTAVOZ_AVISO, alto: 152, color: 'papel', texto: 'grande', etiqueta: '¿SE OYE?', icono: 'escuchar', alPulsar: acorde });
    probar.classList.add('aviso-probar');
    pantalla.append(
      cabecera({ titulo, alVolver }),
      probar,
      botonAviso('SÍ, SE OYE', color, 'aviso-arriba', sabidoQueSeOye),
      botonAviso('NO SE OYE', 'papel', 'aviso-abajo', () => { estado.ayudaVolumen = true; pintar(); }),
    );
    return pantalla;
  };

  // Ayuda: cómo subir el volumen, el altavoz para volver a probar y YA SE OYE (igual que SÍ).
  const ayuda = () => {
    const pantalla = div('pantalla aviso aviso-ayuda');
    const tarjeta = div('aviso-tarjeta');
    tarjeta.innerHTML = iconoSvg('subirVolumen', { color: 'carbon', lado: 96, clase: 'aviso-icono' })
      + '<p class="aviso-texto">SUBE EL VOLUMEN</p>';
    const probar = boton({ ancho: 72, alto: 72, color: 'papel', etiqueta: 'PROBAR SONIDO', icono: 'escuchar', disposicion: 'solo', alPulsar: acorde });
    probar.classList.add('aviso-arriba');
    pantalla.append(cabecera({ titulo, alVolver }), tarjeta, probar, botonAviso('YA SE OYE', color, 'aviso-abajo', sabidoQueSeOye));
    return pantalla;
  };

  const pintar = () => contenedor.replaceChildren(!estado.avisar ? lista() : estado.ayudaVolumen ? ayuda() : aviso());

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
