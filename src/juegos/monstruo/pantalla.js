// LABO — editor de monstruos (versión mínima): cuerpo, ojos y boca, tres piezas de cada.
// Mismo manejo que la Mesa: arrastrar de la bandeja al escenario, mover, arrastrar de vuelta abajo para
// quitar; herramientas sobre la pieza seleccionada (girar, tamaño y color; el color solo en los cuerpos).
// Tres pestañas eligen el cajón de la bandeja. Todo lo que importa vive en `estado`: girar el móvil
// redibuja desde él y no pierde nada. LISTO guarda el monstruo en la nevera (el primero pasa a vivir en
// casa); VOLVER con cambios sin guardar pregunta antes de salir. `estado.desde` = 'primeraVez' si se
// llega desde la pantalla de bienvenida: entonces se vuelve a la casa en vez de a la lista de Crear.

import { arrastrable, cancelarArrastre, fantasmaFicha } from '../../interfaz/arrastre.js';
import { bandeja, medidasBandeja, ANCHO_BANDEJA_APAISADO } from '../../interfaz/bandeja.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { consigna } from '../../interfaz/consigna.js';
import { destinoAlVolver } from '../../interfaz/volver.js';
import { centro, div, APAISADO } from '../../interfaz/dom.js';
import { herramientas, ANCHO_HERRAMIENTAS_APAISADO } from '../../interfaz/herramientas.js';
import { manoUnica } from '../../interfaz/mano.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { fichaPieza } from '../../interfaz/monstruo.js';
import { paleta, NOMBRES_COLOR } from '../../interfaz/paleta.js';
import { preguntaSalirSinGuardar } from '../../interfaz/pregunta.js';
import { papeleraArrastre } from '../../interfaz/papelera-arrastre.js';
import { crearSoltar } from '../../interfaz/soltar.js';
import { guardarMonstruo } from '../../datos/monstruos.js';
import {
  CAJONES, CONSIGNA, COLORES, COLOR_INICIAL, escenaVacia, anadir, mover, girar, cambiarTam, puedeCambiarTam, pintar, puedePintar, quitar,
  piezasDe, capas, dimensiones,
} from './logica.js';

const LADO_CUERPO_BANDEJA = 64; // lado del cuerpo (o del trozo de cuerpo) en la bandeja
const LADO_PIEZA_BANDEJA = 48; // lado de ojos y bocas, que se muestran sobre un trozo de cuerpo
const NOMBRES_CAJON = { cuerpos: 'CUERPOS', ojos: 'OJOS', bocas: 'BOCAS' };

export function monstruo(contenedor, { ancho, ir, estado, almacen, perfil }) {
  estado.escena ??= estado.registro?.contenido ?? escenaVacia(); // `registro`: la creación que se abre desde la nevera
  estado.creacion ??= estado.registro?.id;
  estado.base ??= JSON.stringify(estado.escena);
  const hayCambios = () => JSON.stringify(estado.escena) !== estado.base;
  const aDondeVolver = () => ir(...destinoAlVolver(estado.desde));

  if (estado.preguntaSalir) {
    contenedor.append(preguntaSalirSinGuardar({ ancho, alSeguir: () => ir('monstruo', { ...estado, preguntaSalir: false }), alSalir: aDondeVolver }));
    return;
  }
  estado.color ??= COLOR_INICIAL;
  estado.seleccion ??= null;
  estado.paleta ??= false;
  estado.cajon ??= CAJONES[0];

  const pantalla = div('pantalla mesa monstruo');
  const escenario = div('escenario');
  const inferior = div('inferior');
  const soltarEn = crearSoltar(escenario, inferior);
  const mano = manoUnica();
  const plazos = crearPlazos();
  const papelera = papeleraArrastre(escenario, inferior); // el panel QUITAR sale al arrastrar una pieza puesta
  async function terminar() {
    if (estado.guardando || estado.escena.piezas.length === 0) return;
    const { width, height } = escenario.getBoundingClientRect();
    if (!(width > 0 && height > 0)) return; // sin medidas no hay miniatura posible
    estado.guardando = true;
    try {
      await guardarMonstruo(almacen, perfil, {
        id: estado.creacion, contenido: estado.escena, lienzo: { ancho: Math.round(width), alto: Math.round(height) },
      });
      ir(estado.desde === 'primeraVez' ? 'casa' : 'nevera');
    } catch (error) {
      // Sin guardar no se sale: el monstruo sigue ahí y se puede volver a intentar.
      console.error('No se pudo guardar el monstruo', error);
      estado.guardando = false;
    }
  }
  const volver = () => { // mientras se guarda no hace nada: el estado con `guardando` cruzaría a la pregunta y, si falla, LISTO quedaría muerto
    if (estado.guardando) return;
    return hayCambios() ? ir('monstruo', { ...estado, preguntaSalir: true }) : aDondeVolver();
  };

  // LISTO está inactivo mientras el escenario esté vacío: la cabecera se rehace con cada cambio.
  const hacerCabecera = () => cabecera({
    titulo: 'MI\nMONSTRUO',
    alVolver: volver,
    accion: [
      accionDemo(estado.paleta, demostrar), // con la paleta abierta no hay bandeja que enseñar
      { etiqueta: 'LISTO', color: 'calendula', inactivo: estado.escena.piezas.length === 0, alPulsar: terminar },
    ],
  });
  pantalla.append(hacerCabecera(), consigna(CONSIGNA), escenario, inferior);
  contenedor.append(pantalla);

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
    return fantasmaFicha({ html: fichaPieza({ pieza: pieza.pieza, lado: w, giro: pieza.giro, color: pieza.color, estado: 'arrastrada' }), ancho: w, alto: h, desde: { x: origenX, y: origenY } });
  };

  const nuevaDe = (def) => ({ pieza: def.id, color: estado.color, giro: 0, tam: def.tam });

  // La mano lleva la ficha de esa casilla al centro del escenario, sin añadirla: enseña el gesto, no la respuesta.
  function llevarAlEscenario(casilla, nueva) {
    const { ancho: w, alto: h } = dimensiones(nueva);
    mano.mostrar({
      desde: centro(casilla), hasta: centro(escenario),
      pieza: { html: fichaPieza({ pieza: nueva.pieza, lado: w, color: nueva.color, estado: 'arrastrada' }), ancho: w, alto: h },
    });
  }
  function demostrar() {
    const casilla = inferior.querySelector('.bandeja-casilla');
    if (casilla) llevarAlEscenario(casilla, nuevaDe(piezasDe(estado.cajon)[0]));
  }

  function pintarPieza(pieza) {
    const { ancho: w, alto: h } = dimensiones(pieza);
    const el = div('pieza');
    el.style.left = `${pieza.x * 100}%`;
    el.style.top = `${pieza.y * 100}%`;
    el.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`;
    el.innerHTML = fichaPieza({ pieza: pieza.pieza, lado: w, giro: pieza.giro, color: pieza.color, seleccion: pieza.id === estado.seleccion });
    arrastrable(el, {
      ...papelera,
      crearFantasma: () => {
        const r = el.getBoundingClientRect();
        return fantasma(pieza, r.left + w / 2, r.top + h / 2);
      },
      alToque: () => {
        if (puedePintar(pieza)) estado.color = pieza.color;
        cambiarEscena(estado.escena, pieza.id);
      },
      alSoltar: soltarEn({
        alColocar: (x, y) => cambiarEscena(mover(estado.escena, pieza.id, x, y), pieza.id),
        alQuitar: () => cambiarEscena(quitar(estado.escena, pieza.id), null),
      }),
    });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    return el;
  }

  function dibujarHerramientas() {
    const elegida = piezaElegida();
    const sobre = (accion) => () => cambiarEscena(accion(estado.escena, elegida.id));
    return herramientas({
      ancho: apaisado ? ANCHO_HERRAMIENTAS_APAISADO : ancho,
      porFila: apaisado ? 2 : 4,
      herramientas: [
        { etiqueta: 'GIRAR', icono: 'girar', inactiva: !elegida, alPulsar: sobre(girar) },
        { etiqueta: 'MÁS GRANDE', icono: 'grande', inactiva: !elegida || !puedeCambiarTam(elegida, 1), alPulsar: sobre((e, id) => cambiarTam(e, id, 1)) },
        { etiqueta: 'MÁS PEQUEÑO', icono: 'pequeno', inactiva: !elegida || !puedeCambiarTam(elegida, -1), alPulsar: sobre((e, id) => cambiarTam(e, id, -1)) },
        { etiqueta: 'COLOR', icono: 'paleta', color: estado.color, seleccionada: estado.paleta, alPulsar: () => { estado.paleta = !estado.paleta; dibujar(); } },
      ],
    });
  }

  function dibujarPestanas() {
    return herramientas({
      ancho: apaisado ? ANCHO_HERRAMIENTAS_APAISADO : ancho,
      porFila: apaisado ? 2 : CAJONES.length,
      herramientas: CAJONES.map((cajon) => ({
        etiqueta: NOMBRES_CAJON[cajon], icono: cajon, seleccionada: cajon === estado.cajon,
        alPulsar: () => { estado.cajon = cajon; estado.paleta = false; dibujar(); },
      })),
    });
  }

  // Los cuerpos, del color elegido; ojos y bocas, sobre un trozo de cuerpo de ese color, para que se vea el blanco y los dientes.
  const dibujoBandeja = (def) => (def.cajon === 'cuerpos'
    ? fichaPieza({ pieza: def.id, lado: LADO_CUERPO_BANDEJA, color: estado.color })
    : `<div class="sobre-cuerpo">${fichaPieza({ pieza: 'cuerpo-cuadrado', lado: LADO_CUERPO_BANDEJA, color: estado.color })}${fichaPieza({ pieza: def.id, lado: LADO_PIEZA_BANDEJA })}</div>`);

  function dibujarBandeja() {
    const piezas = piezasDe(estado.cajon);
    const porFila = apaisado ? 2 : piezas.length;
    const medidas = medidasBandeja(apaisado ? ANCHO_BANDEJA_APAISADO : ancho, porFila);
    const { lado } = medidas;
    return bandeja({
      medidas,
      piezas: piezas.map((def) => {
        const nueva = nuevaDe(def);
        const alColocar = (x, y) => {
          const creada = anadir(estado.escena, { pieza: def.id, color: estado.color, x, y });
          cambiarEscena(creada.escena, creada.id);
        };
        return {
          etiqueta: def.nombre,
          html: dibujoBandeja(def),
          ancho: lado,
          crearFantasma: (casilla) => {
            const r = casilla.getBoundingClientRect();
            return fantasma(nueva, r.left + r.width / 2, r.top + r.height / 2);
          },
          alSoltar: soltarEn({ alColocar }),
          alToque: (casilla) => llevarAlEscenario(casilla, nueva),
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
    escenario.replaceChildren(...capas(estado.escena).map(pintarPieza));
    // Abierta, la paleta ocupa el sitio de herramientas y bandeja: nunca tapa el escenario.
    const controles = div('controles');
    controles.append(dibujarHerramientas(), dibujarPestanas());
    inferior.replaceChildren(...(estado.paleta ? [dibujarPaleta()] : [controles, dibujarBandeja()]));
  }

  // Tocar el escenario vacío quita la selección y cierra la paleta.
  escenario.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.pieza')) return;
    if (estado.seleccion === null && !estado.paleta) return;
    cambiarEscena(estado.escena, null);
  });

  dibujar();
  // La primera vez, con el escenario vacío, la mano enseña a arrastrar. Un monstruo abierto desde la nevera ya sabe jugar.
  const sinEmpezar = () => estado.escena.piezas.length === 0 && !estado.paleta;
  if (sinEmpezar()) demostrarLaPrimeraVez({ estado, almacen, perfil, juego: 'monstruo', pantalla, esperar: plazos.esperar, demostrar, aunPuede: sinEmpezar });
  return () => { cancelarArrastre(); mano.quitar(); plazos.cancelar(); };
}
