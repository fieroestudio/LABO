// LABO — Mesa de recortes: escenas libres con las cuatro formas base, en cualquiera de los 9 colores.
// Arrastrar de la bandeja al escenario; mover lo que ya está; arrastrar de vuelta a la zona de abajo
// para quitar. Herramientas sobre la pieza seleccionada: girar, tamaño y color.
// Todo lo que importa vive en `estado` (escena, selección, color, paleta): girar el móvil redibuja
// desde él y no pierde nada. LISTO guarda la escena en la nevera; VOLVER con cambios sin guardar
// pregunta antes de salir. `estado.base` es la escena tal como se abrió.

import { arrastrable, cancelarArrastre } from '../../interfaz/arrastre.js';
import { bandeja } from '../../interfaz/bandeja.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { fichaForma } from '../../interfaz/forma.js';
import { herramientas, medidasFila } from '../../interfaz/herramientas.js';
import { paleta } from '../../interfaz/paleta.js';
import { pregunta } from '../../interfaz/pregunta.js';
import { guardar } from '../../datos/nevera.js';
import {
  FORMAS, COLORES, COLOR_INICIAL, TAM_INICIAL,
  escenaVacia, anadir, mover, alFrente, alFondo, puedeIrAlFondo, girar, cambiarTam, puedeCambiarTam, pintar, quitar, dimensiones,
} from './logica.js';

const RELLENO_BANDEJA = 8; // el de .bandeja en interfaz.css
// En apaisado, herramientas y bandeja van en columnas de 2 (mesa.css): 2 × 72 + hueco, más el relleno de la bandeja.
const ANCHO_HERRAMIENTAS_APAISADO = 152;
const ANCHO_BANDEJA_APAISADO = 168;
const APAISADO = '(orientation: landscape) and (max-height: 560px)'; // el mismo de mesa.css
const LADO_BANDEJA = 64; // lado de las formas en la bandeja
const NOMBRES_COLOR = {
  carbon: 'CARBÓN', calendula: 'CALÉNDULA', cobalto: 'COBALTO', tomate: 'TOMATE', hoja: 'HOJA',
  chicle: 'CHICLE', ciruela: 'CIRUELA', mandarina: 'MANDARINA', cielo: 'CIELO',
};
const NOMBRES_FORMA = { cuadrado: 'CUADRADO', circulo: 'CÍRCULO', triangulo: 'TRIÁNGULO', semicirculo: 'SEMICÍRCULO' };

const div = (clase) => {
  const el = document.createElement('div');
  el.className = clase;
  return el;
};
const dentro = ({ left, top, right, bottom }, x, y) => x >= left && x <= right && y >= top && y <= bottom;

export function mesa(contenedor, { ancho, ir, estado, almacen, perfil }) {
  estado.escena ??= estado.registro?.contenido ?? escenaVacia(); // `registro`: la creación que se abre desde la nevera
  estado.creacion ??= estado.registro?.id;
  estado.base ??= JSON.stringify(estado.escena);
  const hayCambios = () => JSON.stringify(estado.escena) !== estado.base;

  if (estado.preguntaSalir) {
    contenedor.append(pregunta({
      ancho,
      texto: '¿SALIR SIN\nGUARDAR?',
      seguir: { etiqueta: 'SEGUIR CREANDO', color: 'calendula', alPulsar: () => ir('mesa', { ...estado, preguntaSalir: false }) },
      salir: { etiqueta: 'SALIR', alPulsar: () => ir('area', { area: 'crear' }) },
    }));
    return;
  }
  estado.color ??= COLOR_INICIAL;
  estado.seleccion ??= null;
  estado.paleta ??= false;

  const pantalla = div('pantalla mesa');
  const escenario = div('escenario');
  const inferior = div('inferior');
  async function terminar() {
    if (estado.guardando || estado.escena.piezas.length === 0) return;
    estado.guardando = true;
    const { width, height } = escenario.getBoundingClientRect();
    if (!(width > 0 && height > 0)) return; // sin medidas no hay miniatura posible
    try {
      await guardar(almacen, perfil.id, {
        id: estado.creacion, juego: 'mesa', contenido: estado.escena, lienzo: { ancho: Math.round(width), alto: Math.round(height) },
      });
      ir('nevera');
    } catch (error) {
      // Sin guardar no se sale: la escena sigue ahí y se puede volver a intentar.
      console.error('No se pudo guardar la escena', error);
      estado.guardando = false;
    }
  }
  const volver = () => (hayCambios() ? ir('mesa', { ...estado, preguntaSalir: true }) : ir('area', { area: 'crear' }));

  // LISTO está inactivo mientras el papel esté vacío: la cabecera se rehace con cada cambio.
  const hacerCabecera = () => cabecera({
    titulo: 'MESA DE\nRECORTES',
    alVolver: volver,
    accion: { etiqueta: 'LISTO', color: 'calendula', inactivo: estado.escena.piezas.length === 0, alPulsar: terminar },
  });
  pantalla.append(hacerCabecera(), escenario, inferior);
  contenedor.append(pantalla);

  // Móvil girado: el escenario ocupa la izquierda y abajo pasa a columnas a la derecha.
  const apaisado = matchMedia(APAISADO).matches;
  const piezaElegida = () => estado.escena.piezas.find((p) => p.id === estado.seleccion);

  function cambiarEscena(escena, seleccion = estado.seleccion) {
    estado.escena = escena;
    estado.seleccion = seleccion;
    estado.paleta = false;
    dibujar();
  }

  // Un fantasma de arrastre: la ficha hundida a su tamaño real, centrada donde se agarró.
  const fantasma = (pieza, origenX, origenY) => {
    const { ancho: w, alto: h } = dimensiones(pieza);
    const elemento = div('arrastre-ficha');
    elemento.innerHTML = fichaForma({ forma: pieza.forma, ancho: w, alto: h, giro: pieza.giro, color: pieza.color, estado: 'arrastrada' });
    return { elemento, ancho: w, alto: h, origenX, origenY };
  };

  function pintarPieza(pieza) {
    const { ancho: w, alto: h } = dimensiones(pieza);
    const el = div('pieza');
    el.style.left = `${pieza.x * 100}%`;
    el.style.top = `${pieza.y * 100}%`;
    el.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`;
    el.innerHTML = fichaForma({ forma: pieza.forma, ancho: w, alto: h, giro: pieza.giro, color: pieza.color, seleccion: pieza.id === estado.seleccion });
    arrastrable(el, {
      crearFantasma: () => {
        const r = el.getBoundingClientRect();
        return fantasma(pieza, r.left + w / 2, r.top + h / 2);
      },
      alToque: () => {
        estado.color = pieza.color;
        cambiarEscena(alFrente(estado.escena, pieza.id), pieza.id); // tocar una pieza la pone delante
      },
      alSoltar: soltarEn({
        alColocar: (x, y) => cambiarEscena(mover(estado.escena, pieza.id, x, y), pieza.id),
        alQuitar: () => cambiarEscena(quitar(estado.escena, pieza.id), null),
      }),
    });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    return el;
  }

  // Dónde cae algo: dentro del escenario se coloca (su centro manda); sobre la zona de abajo se quita;
  // en cualquier otro sitio vuelve deslizándose.
  // `alQuitar` falta en lo que viene de la bandeja: soltarlo abajo vuelve a la bandeja.
  function soltarEn({ alColocar, alQuitar }) {
    return ({ x, y, centroX, centroY }) => {
      const e = escenario.getBoundingClientRect();
      if (dentro(e, centroX, centroY)) {
        alColocar((centroX - e.left) / e.width, (centroY - e.top) / e.height);
        return true;
      }
      // Zona de abajo: herramientas y bandeja (o paleta), sea cual sea la disposición.
      if (![...inferior.children].some((hijo) => dentro(hijo.getBoundingClientRect(), x, y))) return false;
      if (!alQuitar) return false;
      alQuitar();
      return true;
    };
  }

  function dibujarHerramientas() {
    const elegida = piezaElegida();
    const sobre = (accion) => () => cambiarEscena(accion(estado.escena, elegida.id));
    return herramientas({
      ancho: apaisado ? ANCHO_HERRAMIENTAS_APAISADO : ancho,
      porFila: apaisado ? 2 : 3,
      herramientas: [
        { etiqueta: 'GIRAR', icono: 'girar', inactiva: !elegida, alPulsar: sobre(girar) },
        { etiqueta: 'MÁS GRANDE', icono: 'grande', inactiva: !elegida || !puedeCambiarTam(elegida, 1), alPulsar: sobre((e, id) => cambiarTam(e, id, 1)) },
        { etiqueta: 'MÁS PEQUEÑO', icono: 'pequeno', inactiva: !elegida || !puedeCambiarTam(elegida, -1), alPulsar: sobre((e, id) => cambiarTam(e, id, -1)) },
        { etiqueta: 'AL FONDO', icono: 'fondo', inactiva: !elegida || !puedeIrAlFondo(estado.escena, elegida.id), alPulsar: sobre(alFondo) },
        { etiqueta: 'COLOR', icono: 'paleta', color: estado.color, seleccionada: estado.paleta, alPulsar: () => { estado.paleta = !estado.paleta; dibujar(); } },
      ],
    });
  }

  function dibujarBandeja() {
    const { lado } = medidasFila((apaisado ? ANCHO_BANDEJA_APAISADO : ancho) - 2 * RELLENO_BANDEJA, apaisado ? 2 : FORMAS.length);
    return bandeja({
      piezas: FORMAS.map((forma) => {
        const alto = forma === 'semicirculo' ? LADO_BANDEJA / 2 : LADO_BANDEJA;
        const nueva = { forma, color: estado.color, giro: 0, tam: TAM_INICIAL };
        const alColocar = (x, y) => {
          const creada = anadir(estado.escena, { forma, color: estado.color, x, y });
          cambiarEscena(creada.escena, creada.id);
        };
        return {
          etiqueta: NOMBRES_FORMA[forma],
          html: fichaForma({ forma, ancho: LADO_BANDEJA, alto, color: estado.color, fondo: 'papel' }),
          ancho: lado,
          crearFantasma: (casilla) => {
            const r = casilla.getBoundingClientRect();
            return fantasma(nueva, r.left + r.width / 2, r.top + r.height / 2);
          },
          alSoltar: soltarEn({ alColocar }),
        };
      }),
    });
  }

  function dibujarPaleta() {
    return paleta({
      colores: COLORES.map((nombre) => ({ nombre, etiqueta: NOMBRES_COLOR[nombre] })),
      actual: estado.color,
      alElegir: (color) => {
        estado.color = color;
        cambiarEscena(estado.seleccion ? pintar(estado.escena, estado.seleccion, color) : estado.escena);
      },
    });
  }

  function dibujar() {
    cancelarArrastre();
    pantalla.firstElementChild.replaceWith(hacerCabecera());
    escenario.replaceChildren(...estado.escena.piezas.map(pintarPieza));
    // Abierta, la paleta ocupa el sitio de herramientas y bandeja: nunca tapa el papel.
    inferior.replaceChildren(...(estado.paleta ? [dibujarPaleta()] : [dibujarHerramientas(), dibujarBandeja()]));
  }

  // Tocar el papel vacío quita la selección y cierra la paleta.
  escenario.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.pieza')) return;
    if (estado.seleccion === null && !estado.paleta) return;
    cambiarEscena(estado.escena, null);
  });

  dibujar();
  return cancelarArrastre;
}
