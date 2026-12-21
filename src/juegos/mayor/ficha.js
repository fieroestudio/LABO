// LABO — las fichas de signo de Mayor o menor: una ficha de papel con el signo > < o = en pegatina carbón. En el nivel con vagones, dos puntos cobalto
// enseñan sin palabras que «la boca mira al grande»: el grande en el lado abierto y el pequeño en la punta (en el =, dos iguales).

import { SIGNO_MAYOR } from '../../interfaz/iconos.js';
import { cut, espejado, ficha, pegatina } from '../../recortes/recortes.js';

const SIGNO = 64; // el signo se dibuja en una caja de 64 y se escala
const ESCALA_MAX = 0.95; // cuánto de la caja de 64 ocupa el signo en una ficha de 72 de alto
const ESCALA_PUNTOS = 0.62; // con puntos el signo es más pequeño para dejarles sitio a los lados
const AIRE = 12; // lo que sobra a cada lado del signo sin puntos
const AIRE_PUNTOS = 40; // idem con puntos
const CENTRO_PUNTO = 18; // distancia del centro del punto al borde de la ficha
const PUNTOS = { '>': [20, 8], '<': [8, 20], '=': [14, 14] }; // diámetros del punto izquierdo y del derecho

const medidaSigno = (ancho, alto, conPuntos) => {
  const k = Math.min(conPuntos ? ESCALA_PUNTOS : ESCALA_MAX, (ancho - (conPuntos ? AIRE_PUNTOS : AIRE)) / SIGNO, alto / SIGNO);
  return { k, lado: SIGNO * k };
};

// El signo en pegatina carbón con su esquina superior izquierda en (x, y): el > es un polígono con tijera fina (detalle 2: con 1 sale mellado),
// el < es el mismo recorte dado la vuelta, y el = son dos tiras.
export function pegatinaSigno(signo, x, y, k) {
  if (signo === '=') {
    return [0, 1].map((i) => pegatina({ recorte: cut('cuadrado', 50 * k, 12 * k, { id: `mayor/igual/${i}`, detalle: 2 }), color: 'carbon', x: x + 7 * k, y: y + (17 + i * 18) * k })).join('');
  }
  const mayor = cut({ poligono: SIGNO_MAYOR.map(([px, py]) => [px * k, py * k]) }, SIGNO * k, SIGNO * k, { id: 'mayor/signo', detalle: 2 });
  return pegatina({ recorte: signo === '>' ? mayor : espejado(mayor), color: 'carbon', x, y });
}

// La ficha de un signo de `ancho` × `alto` (la cara). `estado`: reposo, arrastrada o encajada (en el hueco). `puntos`: la ayuda del nivel con vagones.
export function fichaSigno({ signo, ancho, alto = 72, estado = 'reposo', puntos = false }) {
  const { k, lado } = medidaSigno(ancho, alto, puntos);
  let pegatinas = pegatinaSigno(signo, (ancho - lado) / 2, (alto - lado) / 2, k);
  if (puntos) {
    const [izquierda, derecha] = PUNTOS[signo];
    const punto = (d, cx) => pegatina({ recorte: cut('circulo', d, d, { id: `mayor/punto/${d}` }), color: 'cobalto', x: cx - d / 2, y: alto / 2 - d / 2 });
    pegatinas += punto(izquierda, CENTRO_PUNTO) + punto(derecha, ancho - CENTRO_PUNTO);
  }
  return ficha({ recorte: cut('cuadrado', ancho, alto, { id: 'mayor/ficha' }), color: 'papel', estado, pegatinas });
}
