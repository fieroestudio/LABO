// LABO — Brocha gorda (Crear): pintar un monstruo, un dibujo guardado o una hoja en blanco (la elige elegir.js). Lo pintado
// sobre los cuerpos se guarda en cada cuerpo y lo que sale de ellos, en el fondo de la escena (interfaz/pintura.js); ojos y
// bocas van siempre encima. Así se ve en casa y en la nevera (en el Robot, nunca el fondo).
// Todo lo que importa vive en `estado`: girar el móvil redibuja desde él sin perder trazos. `estado.registro` es lo que se
// pinta (sin él, una hoja nueva, con el lienzo fijado la primera vez que se mide el papel). LISTO sustituye ese registro o crea
// el dibujo (mismo id, sin traer a casa a otro monstruo); VOLVER con cambios sin guardar pregunta antes de salir.

import { PALETA } from '../../recortes/recortes.js';
import { brocha } from '../../interfaz/brocha.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { consigna } from '../../interfaz/consigna.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { div, esApaisado } from '../../interfaz/dom.js';
import { fondoHtml } from '../../interfaz/fondo.js';
import { herramientas, ANCHO_HERRAMIENTAS_APAISADO } from '../../interfaz/herramientas.js';
import { manoUnica } from '../../interfaz/mano.js';
import { capas, contornosDe, fichaPieza } from '../../interfaz/monstruo.js';
import { paleta, NOMBRES_COLOR } from '../../interfaz/paleta.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { preguntaSalirSinGuardar } from '../../interfaz/pregunta.js';
import { situar } from '../../interfaz/pintura.js';
import { guardarMonstruo } from '../../datos/monstruos.js';
import { guardar } from '../../datos/nevera.js';
import {
  COLORES_BROCHA, GOMA, GROSOR, GROSOR_INICIAL, anadirTrazo, colorInicial, consignaDe, deshacerTrazo, escenaDe, geometria, guardaComo, hayPintura, lienzoDeHoja,
} from './logica.js';

const ZIGZAG = [[0.1, 0.2], [0.9, 0.32], [0.1, 0.5], [0.9, 0.66], [0.2, 0.85]]; // de la mano que enseña a pintar, en fracciones de la hoja: cruza el monstruo y sale por los lados

export function pintar(contenedor, { ancho, ir, estado, almacen, perfil }) {
  const alVolver = () => (estado.desde === 'nevera' ? ir('nevera') : ir('brocha'));
  const { registro } = estado; // sin él, una hoja nueva
  const lienzo = () => registro?.lienzo ?? estado.lienzo;

  estado.escena ??= escenaDe(registro);
  estado.base ??= JSON.stringify(estado.escena);
  estado.color ??= colorInicial(estado.escena);
  estado.grosor ??= GROSOR_INICIAL;
  estado.paleta ??= false;
  const hayCambios = () => JSON.stringify(estado.escena) !== estado.base;

  if (estado.preguntaSalir) {
    contenedor.append(preguntaSalirSinGuardar({ ancho, alSeguir: () => ir('pintar', { ...estado, preguntaSalir: false }), alSalir: alVolver }));
    return;
  }

  const apaisado = esApaisado();
  const pantalla = div('pantalla mesa brocha-gorda');
  const papel = div('escenario');
  const inferior = div('inferior');
  const mano = manoUnica();
  const plazos = crearPlazos();

  async function terminar() {
    if (estado.guardando || !hayCambios()) return;
    estado.guardando = true;
    try {
      const datos = { id: registro?.id, contenido: estado.escena, lienzo: lienzo() };
      if (guardaComo(registro) === 'monstruo') await guardarMonstruo(almacen, perfil, datos);
      else await guardar(almacen, perfil.id, { ...datos, juego: 'brocha' });
      ir('nevera');
    } catch (error) {
      console.error('No se pudo guardar', error); // sin guardar no se sale: se puede volver a intentar
      estado.guardando = false;
    }
  }
  const volver = () => {
    if (estado.guardando) return;
    return hayCambios() ? ir('pintar', { ...estado, preguntaSalir: true }) : alVolver();
  };
  const hacerCabecera = () => cabecera({
    titulo: 'BROCHA\nGORDA',
    alVolver: volver,
    accion: [
      accionDemo(estado.paleta, demostrar),
      { etiqueta: 'LISTO', color: 'calendula', inactivo: !hayCambios(), alPulsar: terminar },
    ],
  });
  pantalla.append(hacerCabecera(), consigna(consignaDe(registro)), papel, inferior);
  contenedor.append(pantalla);

  const cambiar = (escena) => { estado.escena = escena; estado.paleta = false; dibujar(); };
  const elegirGrosor = (grosor) => () => { estado.grosor = grosor; estado.paleta = false; dibujar(); };

  const conGoma = () => estado.color === GOMA; // `estado.color` cambia sin reconstruir la pantalla
  const botones = () => herramientas({
    ancho: apaisado ? ANCHO_HERRAMIENTAS_APAISADO : ancho,
    porFila: apaisado ? 2 : 4,
    herramientas: [
      { etiqueta: 'COLOR', icono: conGoma() ? 'goma' : 'paleta', color: conGoma() ? 'papel' : estado.color, seleccionada: estado.paleta, alPulsar: () => { estado.paleta = !estado.paleta; dibujar(); } },
      { etiqueta: 'GORDA', icono: 'gorda', seleccionada: estado.grosor === 'gorda', alPulsar: elegirGrosor('gorda') },
      { etiqueta: 'FINA', icono: 'fina', seleccionada: estado.grosor === 'fina', alPulsar: elegirGrosor('fina') },
      { etiqueta: 'DESHACER', icono: 'borrar', inactiva: !hayPintura(estado.escena), alPulsar: () => cambiar(deshacerTrazo(estado.escena)) },
    ],
  });
  const colores = () => paleta({
    colores: COLORES_BROCHA.map((nombre) => (nombre === GOMA ? { nombre, etiqueta: 'GOMA', icono: 'goma' } : { nombre, etiqueta: NOMBRES_COLOR[nombre] })),
    actual: estado.color,
    alElegir: (color) => { estado.color = color; estado.paleta = false; dibujar(); },
  });

  // La hoja (el papel del monstruo, con kraft alrededor si sobra sitio): el fondo, los cuerpos, la brocha encima y, por último,
  // los ojos y las bocas. Nada de esto recibe toques salvo la brocha.
  let hoja = null;
  function dibujarPapel() {
    papel.replaceChildren();
    hoja = null;
    const { width, height } = papel.getBoundingClientRect();
    if (!(width > 0 && height > 0)) return;
    if (!registro) estado.lienzo ??= lienzoDeHoja(width, height); // la hoja nueva se fija con el primer papel medido: girar no la estira
    const { ox, oy, ...medidas } = geometria(lienzo(), width, height);
    const g = { ...medidas, ox: 0, oy: 0 }; // dentro de la hoja, el origen es su esquina
    hoja = div('hoja-brocha');
    hoja.style.cssText = `left:${ox}px;top:${oy}px;width:${g.w}px;height:${g.h}px`;
    const zonas = []; // { contornos, color }: la goma pinta el papel y, encima, cada cuerpo con su color (anadirTrazo solo guarda en los cuerpos pintados)
    const pieza = (p) => {
      const s = situar(p, g);
      const [izquierda, arriba] = [s.cx - s.lado / 2, s.cy - s.alto / 2];
      const el = div('pieza');
      el.style.cssText = `left:${izquierda}px;top:${arriba}px`;
      el.innerHTML = fichaPieza({ pieza: p.pieza, lado: s.lado, giro: p.giro, color: p.color, pintura: p.pintura });
      if (p.color) zonas.push({ color: PALETA[p.color][0], contornos: contornosDe({ pieza: p.pieza, lado: s.lado, giro: p.giro }).map((c) => c.map((q) => ({ x: q.x + izquierda, y: q.y + arriba }))) });
      return el;
    };
    const todas = capas(estado.escena);
    const cuerpos = todas.filter((p) => p.color).map(pieza);
    const caras = todas.filter((p) => !p.color).map(pieza);
    const lienzoBrocha = brocha({
      zonas: conGoma() ? [{ color: PALETA.papel[0] }, ...zonas] : [{ color: PALETA[estado.color][0] }], grosor: GROSOR[estado.grosor],
      alTrazo: (puntos) => cambiar(anadirTrazo(estado.escena, { color: estado.color, grosor: GROSOR[estado.grosor], puntos }, g)),
    });
    hoja.append(...cuerpos, lienzoBrocha, ...caras);
    hoja.insertAdjacentHTML('afterbegin', fondoHtml({ fondo: estado.escena.fondo, ancho: g.w, alto: g.h }));
    papel.append(hoja);
  }

  function dibujar() {
    if (conGoma() && !hayPintura(estado.escena)) estado.color = colorInicial(estado.escena); // sin pintura la goma no haría nada: se vuelve a un color
    pantalla.firstElementChild.replaceWith(hacerCabecera());
    pantalla.classList.toggle('eligiendo', estado.paleta);
    inferior.replaceChildren(estado.paleta ? colores() : botones());
    dibujarPapel(); // al final: ya con el sitio que dejan los botones
  }

  // Un zigzag con la mano sobre el papel; no pinta ni guarda nada.
  function demostrar() {
    const r = (hoja ?? papel).getBoundingClientRect();
    mano.mostrar({ camino: ZIGZAG.map(([x, y]) => ({ x: r.left + x * r.width, y: r.top + y * r.height })) });
  }

  dibujar();
  demostrarLaPrimeraVez({ estado, almacen, perfil, juego: 'brocha', pantalla, esperar: plazos.esperar, demostrar, aunPuede: () => !hayPintura(estado.escena) && !estado.paleta });
  return () => { mano.quitar(); plazos.cancelar(); };
}
