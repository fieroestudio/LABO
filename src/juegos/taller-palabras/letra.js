// LABO — la letra-bicho: ficha tomate con dos ojitos encima y la letra en carbón, y su hueco.
// Todas comparten silueta (misma semilla); solo cambia la medida.

import { cut, ficha, pegatina, PALETA } from '../../recortes/recortes.js';

const recorte = (lado) => cut('cuadrado', lado, lado, { id: 'taller/letra' });

// Dos ojos de papel con pupila de carbón, en la parte de arriba de la cara.
function ojos(lado) {
  const d = Math.round(lado * 0.2);
  const pupila = Math.round(d * 0.5);
  return [0.3, 0.7].map((cx, i) => {
    const x = lado * cx - d / 2;
    const y = lado * 0.1;
    return pegatina({ recorte: cut('circulo', d, d, { id: `taller/ojo/${i}` }), color: 'papel', x, y })
      + pegatina({ recorte: cut('circulo', pupila, pupila, { id: `taller/pupila/${i}` }), color: 'carbon', x: x + (d - pupila) / 2, y: y + (d - pupila) / 2 });
  }).join('');
}

// estado: 'reposo' en la bandeja, 'arrastrada' en el aire, 'encajada' en su hueco. `ayuda`: rodeada de caléndula (la pista de ortografía).
export function fichaLetra({ letra, lado, estado = 'reposo', fondo = 'papel', ayuda = false }) {
  const texto = `<text x="${lado / 2}" y="${lado * 0.9}" font-size="${Math.round(lado * 0.55)}" fill="${PALETA.carbon[0]}" text-anchor="middle">${letra}</text>`;
  return ficha({ recorte: recorte(lado), color: 'tomate', estado, fondo, ayuda, pegatinas: ojos(lado) + texto });
}

// El hueco vacío; con `ayuda`, rodeado de caléndula.
export const huecoLetra = ({ lado, ayuda = false }) =>
  ficha({ recorte: recorte(lado), color: 'tomate', estado: 'hueco', fondo: 'kraft', ayuda });
