// LABO — teclado de cifras (0–9 y borrar) y visor de lo tecleado. Zonas táctiles de 72 px como mínimo.
// No guarda nada: quien lo usa lleva la cuenta de las cifras (en `estado`, para que girar no la pierda).

import { boton, LADO_TACTIL } from './boton.js';

const HUECO = 8;
const MAX_TECLA = 96;
// En vertical: 3 columnas, con el 0 centrado bajo el 8. Girado (apaisado): 4 columnas y 3 filas, con teclas de 72 para que quepa en poca altura.
const ORDEN = ['1', '2', '3', '4', '5', '6', '7', '8', '9', null, '0', 'borrar'];
const ORDEN_APAISADO = ORDEN.filter(Boolean);

const anchoTecla = (ancho) => Math.min(MAX_TECLA, Math.max(LADO_TACTIL, Math.floor((ancho - 2 * HUECO) / 3)));
// Ancho total del teclado, para que quien lo coloca sepa cuánto sitio deja al lado.
export const anchoTeclado = (ancho, apaisado) => (apaisado ? 4 * LADO_TACTIL + 3 * HUECO : 3 * anchoTecla(ancho) + 2 * HUECO);

export function teclado({ ancho, apaisado = false, alTeclear, alBorrar }) {
  const lado = apaisado ? LADO_TACTIL : anchoTecla(ancho);
  const el = document.createElement('div');
  el.className = 'teclado';
  el.style.gridTemplateColumns = `repeat(${apaisado ? 4 : 3}, ${lado}px)`;
  el.append(...(apaisado ? ORDEN_APAISADO : ORDEN).map((tecla) => {
    if (tecla === null) return document.createElement('span');
    const comun = { ancho: lado, alto: LADO_TACTIL, color: 'papel' };
    return tecla === 'borrar'
      ? boton({ ...comun, etiqueta: 'BORRAR', icono: 'borrar', disposicion: 'solo', alPulsar: alBorrar })
      : boton({ ...comun, etiqueta: tecla, alPulsar: () => alTeclear(tecla) });
  }));
  return el;
}

// `oculto`: se muestran bolas en vez de cifras (el PIN no se ve por encima del hombro).
export function visor({ casillas, oculto }) {
  const el = document.createElement('div');
  el.className = 'visor';
  el.setAttribute('role', 'img');
  const huecos = Array.from({ length: casillas }, () => el.appendChild(document.createElement('span')));
  return {
    el,
    poner(valor) {
      huecos.forEach((hueco, i) => { hueco.textContent = i < valor.length ? (oculto ? '●' : valor[i]) : ''; });
      el.setAttribute('aria-label', `${valor.length} DE ${casillas}`);
    },
  };
}
