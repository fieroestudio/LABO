// LABO — editor de monstruos (versión mínima): cuerpo, ojos y boca, tres piezas de cada.
// Mismo manejo que la Mesa: arrastrar de la bandeja al escenario, mover, arrastrar de vuelta abajo para
// quitar; herramientas sobre la pieza seleccionada (girar, tamaño y color; el color solo en los cuerpos).
// Tres pestañas eligen el cajón de la bandeja. Todo lo que importa vive en `estado`: girar el móvil
// redibuja desde él y no pierde nada. LISTO guarda el monstruo en la nevera (el primero pasa a vivir en
// casa); VOLVER con cambios sin guardar pregunta antes de salir. `estado.desde` = 'primeraVez' si se
// llega desde la pantalla de bienvenida: entonces se vuelve a la casa en vez de a la lista de Crear.

import { arrastrable, cancelarArrastre, fantasmaFicha } from '../../interfaz/arrastre.js';
import { bandeja, medidasBandeja, repartoBandeja, paginaDe, ANCHO_BANDEJA_APAISADO } from '../../interfaz/bandeja.js';
import { LADO_TACTIL } from '../../interfaz/boton.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { consigna } from '../../interfaz/consigna.js';
import { destinoAlVolver } from '../../interfaz/volver.js';
import { centro, div, APAISADO } from '../../interfaz/dom.js';
import { herramientas, ANCHO_HERRAMIENTAS_APAISADO } from '../../interfaz/herramientas.js';
import { manoUnica } from '../../interfaz/mano.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { fondoHtml } from '../../interfaz/fondo.js';
import { fichaPieza } from '../../interfaz/monstruo.js';
import { paleta, NOMBRES_COLOR } from '../../interfaz/paleta.js';
import { preguntaSalirSinGuardar } from '../../interfaz/pregunta.js';
import { papeleraArrastre } from '../../interfaz/papelera-arrastre.js';
import { crearSoltar } from '../../interfaz/soltar.js';
import { guardarMonstruo } from '../../datos/monstruos.js';
import {
  CAJONES, CONSIGNA, COLORES, COLOR_INICIAL, escenaVacia, anadir, mover, girar, cambiarTam, puedeCambiarTam, pintar, puedePintar, quitar,
  piezasDe, capas, dimensiones, escalaPapel,
} from './logica.js';

const LADO_CUERPO_BANDEJA = 64; // lado del cuerpo (o del trozo de cuerpo) en la bandeja
const LADO_PIEZA_BANDEJA = 48; // lado de ojos y bocas, que se muestran sobre un trozo de cuerpo
const NOMBRES_CAJON = { cuerpos: 'CUERPOS', ojos: 'OJOS', bocas: 'BOCAS' };

export function monstruo(contenedor, { ancho, alto, ir, estado, almacen, perfil }) {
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
  estado.pagina ??= 0; // de la bandeja, solo cuando no caben todas las piezas (girado y bajo)

  const pantalla = div('pantalla mesa monstruo');
  const escenario = div('escenario');
  const inferior = div('inferior');
  const soltarEn = crearSoltar(escenario, inferior);
  const mano = manoUnica();
  const plazos = crearPlazos();
  const papelera = papeleraArrastre(escenario, inferior); // el panel QUITAR sale al arrastrar una pieza puesta
  let k = 1; // escala del papel (interfaz/escena.js): las piezas crecen con él; lo guardado usa el papel dividido por k
  const medirPapel = () => { const papel = escenario.getBoundingClientRect(); k = escalaPapel(papel.width, papel.height); return papel; };
  const medida = (p) => { const d = dimensiones(p); return { ancho: d.ancho * k, alto: d.alto * k }; };
  async function terminar() {
    if (estado.guardando || estado.escena.piezas.length === 0) return;
    const { width, height } = medirPapel(); // una sola medida para el tamaño y la escala que se guardan
    if (!(width > 0 && height > 0)) return; // sin medidas no hay miniatura posible
    estado.guardando = true;
    try {
      await guardarMonstruo(almacen, perfil, {
        id: estado.creacion, contenido: estado.escena, lienzo: { ancho: Math.round(width / k), alto: Math.round(height / k) },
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
  const apaisado = matchMedia(APAISADO).matches;
  // En vertical, GIRAR y los dos tamaños van en una columna a la izquierda del papel (la mano que monta no los pulsa sin querer).
  // Girado, van con las demás herramientas, a la derecha.
  const columna = apaisado ? null : div('columna-herramientas');
  const zona = columna ? div('zona-escenario') : escenario;
  if (columna) zona.append(columna, escenario);
  pantalla.append(hacerCabecera(), consigna(CONSIGNA), zona, inferior);
  contenedor.append(pantalla);

  const piezaElegida = () => estado.escena.piezas.find((p) => p.id === estado.seleccion);

  function cambiarEscena(escena, seleccion = estado.seleccion) {
    estado.escena = escena;
    estado.seleccion = seleccion;
    estado.paleta = false;
    dibujar();
  }

  // Un fantasma de arrastre: la ficha hundida a su tamaño real, centrada donde se agarró.
  const fantasma = (pieza, origenX, origenY) => {
    const { ancho: w, alto: h } = medida(pieza);
    return fantasmaFicha({ html: fichaPieza({ pieza: pieza.pieza, lado: w, giro: pieza.giro, color: pieza.color, pintura: pieza.pintura, estado: 'arrastrada' }), ancho: w, alto: h, desde: { x: origenX, y: origenY } });
  };

  const nuevaDe = (def) => ({ pieza: def.id, color: estado.color, giro: 0, tam: def.tam });

  // La mano lleva la ficha de esa casilla al centro del escenario, sin añadirla: enseña el gesto, no la respuesta.
  function llevarAlEscenario(casilla, nueva) {
    const { ancho: w, alto: h } = medida(nueva);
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
    const { ancho: w, alto: h } = medida(pieza);
    const el = div('pieza');
    el.style.left = `${pieza.x * 100}%`;
    el.style.top = `${pieza.y * 100}%`;
    el.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`;
    el.innerHTML = fichaPieza({ pieza: pieza.pieza, lado: w, giro: pieza.giro, color: pieza.color, pintura: pieza.pintura, seleccion: pieza.id === estado.seleccion });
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

  const accionesDePieza = () => {
    const elegida = piezaElegida();
    const sobre = (accion) => () => cambiarEscena(accion(estado.escena, elegida.id));
    return [
      { etiqueta: 'GIRAR', icono: 'girar', inactiva: !elegida, alPulsar: sobre(girar) },
      { etiqueta: 'MÁS GRANDE', icono: 'grande', inactiva: !elegida || !puedeCambiarTam(elegida, 1), alPulsar: sobre((e, id) => cambiarTam(e, id, 1)) },
      { etiqueta: 'MÁS PEQUEÑO', icono: 'pequeno', inactiva: !elegida || !puedeCambiarTam(elegida, -1), alPulsar: sobre((e, id) => cambiarTam(e, id, -1)) },
    ];
  };
  const botonColor = () => ({ etiqueta: 'COLOR', icono: 'paleta', color: estado.color, seleccionada: estado.paleta, alPulsar: () => { estado.paleta = !estado.paleta; dibujar(); } });
  const botonesCajon = () => CAJONES.map((cajon) => ({
    etiqueta: NOMBRES_CAJON[cajon], icono: cajon, seleccionada: cajon === estado.cajon,
    alPulsar: () => { estado.cajon = cajon; estado.pagina = 0; estado.paleta = false; dibujar(); },
  }));

  // Vertical: los tres cajones y COLOR en una fila. Girado: herramientas y cajones en dos columnas de dos.
  function dibujarControles() {
    if (!apaisado) return [herramientas({ ancho, porFila: 4, herramientas: [...botonesCajon(), botonColor()] })];
    return [
      herramientas({ ancho: ANCHO_HERRAMIENTAS_APAISADO, porFila: 2, herramientas: [...accionesDePieza(), botonColor()] }),
      herramientas({ ancho: ANCHO_HERRAMIENTAS_APAISADO, porFila: 2, herramientas: botonesCajon() }),
    ];
  }

  // Los cuerpos, del color elegido; ojos y bocas, sobre un trozo de cuerpo de ese color, para que se vea el blanco y los dientes.
  const dibujoBandeja = (def) => (def.cajon === 'cuerpos'
    ? fichaPieza({ pieza: def.id, lado: LADO_CUERPO_BANDEJA, color: estado.color })
    : `<div class="sobre-cuerpo">${fichaPieza({ pieza: 'cuerpo-cuadrado', lado: LADO_CUERPO_BANDEJA, color: estado.color })}${fichaPieza({ pieza: def.id, lado: LADO_PIEZA_BANDEJA })}</div>`);

  function dibujarBandeja() {
    const todas = piezasDe(estado.cajon);
    // Vertical: filas de 4 (casillas de 72 de alto si la pantalla es baja: mesa.css). Girado: columnas de 2; si no caben todas, páginas.
    const columnas = apaisado ? 2 : 4;
    const reparto = apaisado ? repartoBandeja({ total: todas.length, columnas, alto: alto - 8 }) : { porPagina: todas.length, paginas: 1 };
    const piezas = paginaDe(todas, reparto, estado.pagina);
    const medidas = medidasBandeja(apaisado ? ANCHO_BANDEJA_APAISADO : ancho, columnas);
    const { lado } = medidas;
    return bandeja({
      medidas,
      casilla: reparto.casilla,
      alSiguiente: reparto.paginas > 1 ? () => { estado.pagina = ((estado.pagina % reparto.paginas) + 1) % reparto.paginas; dibujar(); } : undefined,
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
    // Abierta, la paleta ocupa el sitio de herramientas y bandeja: nunca tapa el escenario.
    const controles = div('controles');
    controles.append(...dibujarControles());
    columna?.replaceChildren(herramientas({ ancho: LADO_TACTIL, porFila: 1, herramientas: accionesDePieza() }));
    inferior.replaceChildren(...(estado.paleta ? [dibujarPaleta()] : [controles, dibujarBandeja()]));
    const { width, height } = medirPapel(); // al final: con los controles ya puestos el papel tiene su medida de verdad
    escenario.replaceChildren(...capas(estado.escena).map(pintarPieza));
    escenario.insertAdjacentHTML('afterbegin', fondoHtml({ fondo: estado.escena.fondo, ancho: width, alto: height })); // lo pintado en Brocha gorda, detrás y quieto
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
