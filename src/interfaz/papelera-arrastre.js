// LABO — panel QUITAR: mientras se arrastra una pieza ya puesta en el escenario, tapa la zona de abajo con una
// papelera. Soltar ahí la quita; el panel se hunde (pulsada) justo cuando soltar ahora la quitaría.
// Es una capa fija en body, no un hijo de la zona de abajo: así la maquetación no se mueve a mitad de arrastre.

import { boton, LADO_TACTIL } from './boton.js';
import { div } from './dom.js';
import { destinoSoltar, rectQuitar } from './soltar.js';

// Cómo cabe el panel en su rectángulo: icono sobre el texto, icono junto al texto, o solo el icono.
export function disposicionPanel(ancho, alto) {
  if (alto >= 136 && ancho >= 140) return 'columna';
  if (alto >= LADO_TACTIL + 8 && ancho >= 220) return 'fila';
  return 'solo';
}

// Se pasa su resultado (alEmpezar, alMoverse, alTerminar) a `arrastrable` de las piezas del escenario.
// `colocable` false: la pieza no se recoloca en el escenario, así que el panel se hunde según el puntero (ver `destinoSoltar`).
export function papeleraArrastre(escenario, inferior, colocable = true) {
  let activa = null; // { capa, rectEscenario, rectZona } mientras dura el arrastre
  const quitar = () => { activa?.capa.remove(); activa = null; };
  return {
    alEmpezar() {
      quitar();
      const rectZona = rectQuitar(inferior);
      if (!rectZona) return;
      const { left, top, width, height } = rectZona;
      const capa = div('papelera-arrastre');
      capa.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
      const panel = boton({ ancho: width, alto: height, color: 'papel', etiqueta: 'QUITAR', icono: 'papelera', disposicion: disposicionPanel(width, height) });
      panel.tabIndex = -1;
      panel.setAttribute('aria-hidden', 'true');
      capa.append(panel);
      document.body.append(capa);
      activa = { capa, rectEscenario: escenario.getBoundingClientRect(), rectZona };
    },
    alMoverse(punto) {
      if (activa) activa.capa.firstElementChild.classList.toggle('pulsado', destinoSoltar(punto, activa.rectEscenario, activa.rectZona, colocable) === 'quitar');
    },
    alTerminar: quitar,
  };
}
