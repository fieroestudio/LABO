// LABO — la tarjeta de una creación guardada (nevera y "¿QUÉ PINTAS?"): su miniatura sobre una ficha de papel, con la
// insignia de la casa si es el monstruo que vive allí. Mide lo que dicen `medidasTarjeta` y `CANTO`.

import { boton } from './boton.js';
import { insignia } from './iconos.js';
import { CANTO } from './tarjetas.js';

export function tarjetaCreacion({ registro, anchoTarjeta, alto, perfil, miniaturas, etiqueta = 'ABRIR', alPulsar }) {
  const el = boton({ ancho: anchoTarjeta, alto: alto + CANTO, color: 'papel', etiqueta, disposicion: 'solo', alPulsar });
  el.append(miniaturas[registro.juego](registro, anchoTarjeta, alto));
  if (registro.id === perfil.casa) el.insertAdjacentHTML('beforeend', insignia('casa', 'carbon', 40)); // el monstruo que vive en casa
  return el;
}
