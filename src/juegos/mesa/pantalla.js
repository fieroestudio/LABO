// LABO — Mesa de recortes: escenas libres con las cuatro formas base, en cualquiera de los 9 colores.
// Arrastrar de la bandeja al escenario; mover lo que ya está; arrastrar de vuelta a la zona de abajo
// para quitar. Herramientas sobre la pieza seleccionada: girar, tamaño y color.
// Todo lo que importa vive en `estado` (escena, selección, color, paleta): girar el móvil redibuja
// desde él y no pierde nada. LISTO guarda la escena en la nevera; VOLVER con cambios sin guardar
// pregunta antes de salir. `estado.base` es la escena tal como se abrió.

import { arrastrable, cancelarArrastre, fantasmaFicha } from '../../interfaz/arrastre.js';
import { bandeja, medidasBandeja, ANCHO_BANDEJA_APAISADO } from '../../interfaz/bandeja.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { consigna } from '../../interfaz/consigna.js';
import { destinoAlVolver } from '../../interfaz/volver.js';
import { centro, div, APAISADO } from '../../interfaz/dom.js';
import { fichaForma } from '../../interfaz/forma.js';
import { herramientas, ANCHO_HERRAMIENTAS_APAISADO } from '../../interfaz/herramientas.js';
import { manoUnica } from '../../interfaz/mano.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { paleta, NOMBRES_COLOR } from '../../interfaz/paleta.js';
import { preguntaSalirSinGuardar } from '../../interfaz/pregunta.js';
import { papeleraArrastre } from '../../interfaz/papelera-arrastre.js';
import { crearSoltar } from '../../interfaz/soltar.js';
import { guardar } from '../../datos/nevera.js';
import {
  CONSIGNA, FORMAS, COLORES, COLOR_INICIAL, TAM_INICIAL,
  escenaVacia, anadir, mover, alFrente, alFondo, puedeIrAlFondo, girar, cambiarTam, puedeCambiarTam, pintar, quitar, dimensiones, escalaPapel,
} from './logica.js';

const LADO_BANDEJA = 64; // lado de las formas en la bandeja
const NOMBRES_FORMA = { cuadrado: 'CUADRADO', circulo: 'CÍRCULO', triangulo: 'TRIÁNGULO', semicirculo: 'SEMICÍRCULO' };

export function mesa(contenedor, { ancho, ir, estado, almacen, perfil }) {
  estado.escena ??= estado.registro?.contenido ?? escenaVacia(); // `registro`: la creación que se abre desde la nevera
  estado.creacion ??= estado.registro?.id;
  estado.base ??= JSON.stringify(estado.escena);
  const hayCambios = () => JSON.stringify(estado.escena) !== estado.base;

  const aDondeVolver = () => ir(...destinoAlVolver(estado.desde));

  if (estado.preguntaSalir) {
    contenedor.append(preguntaSalirSinGuardar({ ancho, alSeguir: () => ir('mesa', { ...estado, preguntaSalir: false }), alSalir: aDondeVolver }));
    return;
  }
  estado.color ??= COLOR_INICIAL;
  estado.seleccion ??= null;
  estado.paleta ??= false;

  const pantalla = div('pantalla mesa');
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
    if (!(width > 0 && height > 0)) return; // sin medidas no hay miniatura posible (y LISTO no queda bloqueado)
    estado.guardando = true;
    try {
      await guardar(almacen, perfil.id, {
        id: estado.creacion, juego: 'mesa', contenido: estado.escena, lienzo: { ancho: Math.round(width / k), alto: Math.round(height / k) },
      });
      ir('nevera');
    } catch (error) {
      // Sin guardar no se sale: la escena sigue ahí y se puede volver a intentar.
      console.error('No se pudo guardar la escena', error);
      estado.guardando = false;
    }
  }
  // Mientras se guarda, VOLVER no hace nada: si no, el estado con `guardando` cruzaría a la pregunta y, si el guardado falla, LISTO quedaría muerto.
  const volver = () => {
    if (estado.guardando) return;
    return hayCambios() ? ir('mesa', { ...estado, preguntaSalir: true }) : aDondeVolver();
  };

  // LISTO está inactivo mientras el papel esté vacío: la cabecera se rehace con cada cambio.
  const hacerCabecera = () => cabecera({
    titulo: 'MESA DE\nRECORTES',
    alVolver: volver,
    accion: [
      accionDemo(estado.paleta, demostrar), // con la paleta abierta no hay bandeja que enseñar
      { etiqueta: 'LISTO', color: 'calendula', inactivo: estado.escena.piezas.length === 0, alPulsar: terminar },
    ],
  });
  pantalla.append(hacerCabecera(), consigna(CONSIGNA), escenario, inferior);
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
    const { ancho: w, alto: h } = medida(pieza);
    return fantasmaFicha({ html: fichaForma({ forma: pieza.forma, ancho: w, alto: h, giro: pieza.giro, color: pieza.color, estado: 'arrastrada' }), ancho: w, alto: h, desde: { x: origenX, y: origenY } });
  };

  const nuevaDe = (forma) => ({ forma, color: estado.color, giro: 0, tam: TAM_INICIAL });

  // La mano lleva la ficha de esa casilla al centro del papel, sin añadirla: enseña el gesto, no la respuesta.
  function llevarAlPapel(casilla, nueva) {
    const { ancho: w, alto: h } = medida(nueva);
    mano.mostrar({
      desde: centro(casilla), hasta: centro(escenario),
      pieza: { html: fichaForma({ forma: nueva.forma, ancho: w, alto: h, color: nueva.color, estado: 'arrastrada' }), ancho: w, alto: h },
    });
  }
  function demostrar() {
    const casilla = inferior.querySelector('.bandeja-casilla');
    if (casilla) llevarAlPapel(casilla, nuevaDe(FORMAS[0]));
  }

  function pintarPieza(pieza) {
    const { ancho: w, alto: h } = medida(pieza);
    const el = div('pieza');
    el.style.left = `${pieza.x * 100}%`;
    el.style.top = `${pieza.y * 100}%`;
    el.style.margin = `${-h / 2}px 0 0 ${-w / 2}px`;
    el.innerHTML = fichaForma({ forma: pieza.forma, ancho: w, alto: h, giro: pieza.giro, color: pieza.color, seleccion: pieza.id === estado.seleccion });
    arrastrable(el, {
      ...papelera,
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
    const medidas = medidasBandeja(apaisado ? ANCHO_BANDEJA_APAISADO : ancho, apaisado ? 2 : FORMAS.length);
    const { lado } = medidas;
    return bandeja({
      medidas,
      piezas: FORMAS.map((forma) => {
        const alto = forma === 'semicirculo' ? LADO_BANDEJA / 2 : LADO_BANDEJA;
        const nueva = nuevaDe(forma);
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
          alToque: (casilla) => llevarAlPapel(casilla, nueva),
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
    // Abierta, la paleta ocupa el sitio de herramientas y bandeja: nunca tapa el papel.
    inferior.replaceChildren(...(estado.paleta ? [dibujarPaleta()] : [dibujarHerramientas(), dibujarBandeja()]));
    medirPapel(); // al final: con los controles ya puestos el papel tiene su medida de verdad
    escenario.replaceChildren(...estado.escena.piezas.map(pintarPieza));
  }

  // Tocar el papel vacío quita la selección y cierra la paleta.
  escenario.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.pieza')) return;
    if (estado.seleccion === null && !estado.paleta) return;
    cambiarEscena(estado.escena, null);
  });

  dibujar();
  // La primera vez, con el papel vacío, la mano enseña a arrastrar. Una creación abierta desde la nevera ya sabe jugar.
  const sinEmpezar = () => estado.escena.piezas.length === 0 && !estado.paleta;
  if (sinEmpezar()) demostrarLaPrimeraVez({ estado, almacen, perfil, juego: 'mesa', pantalla, esperar: plazos.esperar, demostrar, aunPuede: sinEmpezar });
  return () => { cancelarArrastre(); mano.quitar(); plazos.cancelar(); };
}
