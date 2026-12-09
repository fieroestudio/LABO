// LABO — arrastre con eventos de puntero: ratón, dedo y lápiz con el mismo código.
// Un toque corto no es un arrastre. Al arrastrar aparece un "fantasma" (la ficha hundida) que
// sigue al puntero; con dedo o lápiz va --arrastre-offset px por encima, para verlo bajo el dedo.
// Si la pantalla se redibuja a mitad (girar el móvil), `cancelarArrastre()` lo deshace sin más:
// no se llama a `alSoltar`, así que nada se penaliza ni se guarda.

import { tocar } from '../audio/sonidos.js';
import { centro, div, rebotar } from './dom.js';

const UMBRAL = 8; // px que hay que moverse para que sea un arrastre y no un toque

// Lo que devuelve `alSoltar` cuando la pieza se ha quitado en vez de encajar: no hace clac.
export const QUITADA = 'quitada';

let activo = null; // limpiar() del arrastre en curso; solo hay uno a la vez

// Centro del fantasma: el puntero, subido `elevacion` px con dedo o lápiz (con ratón, justo en el puntero).
export function centroArrastrado({ x, y }, tipoPuntero, elevacion) {
  return { x, y: y - (tipoPuntero === 'mouse' ? 0 : elevacion) };
}

const token = (nombre) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(nombre));

export function cancelarArrastre() {
  activo?.();
}

// opciones:
//   crearFantasma(e) → { elemento, ancho, alto, origenX, origenY }  se llama al empezar a arrastrar;
//       `elemento` es la ficha que se ve (ancho × alto de su cara), centrada en el puntero, y
//       origenX/origenY el centro al que vuelve si se suelta mal.
//   alToque(e)  se llama si se suelta sin haber arrastrado.
//   alEmpezar() / alMoverse({ x, y, centroX, centroY }) / alTerminar()  (opcionales) para pintar algo mientras dura el arrastre
//       (el panel de quitar): al nacer el fantasma, con cada movimiento, y al soltar o cancelar (siempre, y puede repetirse).
//   alSoltar({ x, y, centroX, centroY }) → false si el sitio no vale: el fantasma vuelve deslizándose (suena la vuelta);
//       QUITADA si la pieza se quita (sin sonido); cualquier otra cosa es colocar, también mover una pieza ya puesta (suena el clac).
export function arrastrable(origen, { crearFantasma, alToque, alSoltar, alEmpezar, alMoverse, alTerminar }) {
  origen.style.touchAction = 'none'; // sin esto el dedo desplaza la página y el navegador cancela el arrastre
  origen.addEventListener('pointerdown', (e) => {
    if (activo || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const inicio = { x: e.clientX, y: e.clientY };
    let elevacion;
    let fantasma = null; // { capa, pieza, f }
    let plazo = null;

    function limpiar() {
      origen.removeEventListener('pointermove', alMover);
      origen.removeEventListener('pointerup', alLevantar);
      origen.removeEventListener('pointercancel', limpiar);
      origen.classList.remove('arrastrando');
      clearTimeout(plazo);
      alTerminar?.();
      fantasma?.capa.remove();
      if (activo === limpiar) activo = null;
    }
    const colocar = ({ capa, f }, { x, y }) => { capa.style.transform = `translate(${x - f.ancho / 2}px, ${y - f.alto / 2}px)`; };

    const centroDe = (m) => {
      const c = centroArrastrado({ x: m.clientX, y: m.clientY }, e.pointerType, elevacion);
      return { centroX: c.x, centroY: c.y };
    };

    function alMover(m) {
      if (m.pointerId !== e.pointerId) return;
      if (!fantasma) {
        if (Math.hypot(m.clientX - inicio.x, m.clientY - inicio.y) < UMBRAL) return;
        elevacion = token('--arrastre-offset');
        const f = crearFantasma(e);
        const capa = document.createElement('div');
        capa.className = 'arrastre';
        const pieza = document.createElement('div');
        pieza.className = 'arrastre-pieza';
        pieza.append(f.elemento);
        capa.append(pieza);
        document.body.append(capa);
        origen.classList.add('arrastrando');
        fantasma = { capa, pieza, f };
        alEmpezar?.();
        if (e.pointerType !== 'mouse') requestAnimationFrame(() => { pieza.style.transform = `translateY(${-elevacion}px)`; });
      }
      colocar(fantasma, { x: m.clientX, y: m.clientY });
      alMoverse?.({ x: m.clientX, y: m.clientY, ...centroDe(m) });
    }

    function alLevantar(m) {
      if (m.pointerId !== e.pointerId) return;
      if (!fantasma) {
        limpiar();
        alToque?.(m);
        return;
      }
      alTerminar?.();
      const resultado = alSoltar({ x: m.clientX, y: m.clientY, ...centroDe(m) });
      if (resultado !== false) {
        if (resultado !== QUITADA) tocar('clac');
        limpiar();
        return;
      }
      // Suelto en un sitio que no vale: vuelve deslizándose, sin penalizar.
      const { capa, pieza, f } = fantasma;
      tocar('vuelta');
      capa.classList.add('volviendo');
      pieza.style.transform = '';
      colocar(fantasma, { x: f.origenX, y: f.origenY });
      capa.addEventListener('transitionend', (ev) => { if (ev.target === capa) limpiar(); });
      plazo = setTimeout(limpiar, 400); // por si no llega transitionend (p. ej. sin movimiento reducido)
    }

    activo = limpiar;
    tocar('toque');
    origen.setPointerCapture(e.pointerId);
    origen.addEventListener('pointermove', alMover);
    origen.addEventListener('pointerup', alLevantar);
    origen.addEventListener('pointercancel', limpiar);
  });
}

// El fantasma de una ficha (su cara ya dibujada en `html`, de `ancho` × `alto`) que vuelve a `desde` si se suelta mal.
export function fantasmaFicha({ html, ancho, alto, desde }) {
  const elemento = div('arrastre-ficha');
  elemento.innerHTML = html;
  return { elemento, ancho, alto, origenX: desde.x, origenY: desde.y };
}

// Para las piezas de una bandeja: el fantasma sale de la casilla y un fallo (`fallar`) hace rebotar la casilla
// de la que se arrastraba, sin anotar nada. Una por pantalla.
export function fantasmasDeBandeja() {
  let ultima = null;
  return {
    crear(casilla, { html, ancho, alto }) {
      ultima = casilla;
      return fantasmaFicha({ html, ancho, alto, desde: centro(casilla) });
    },
    fallar() {
      if (ultima) rebotar(ultima);
      return false;
    },
  };
}
