// LABO — la lista de juegos de un área, sin desplazar: los botones son de 96 de alto si caben y, si no, lo justo para caber, nunca menos de 72.
// Sin DOM: la pantalla del área mide cuánto sitio hay y esto decide la medida.

export const ALTO_JUEGO = 96;
export const ALTO_JUEGO_MIN = 72;

const entre = (alto) => Math.min(ALTO_JUEGO, Math.max(ALTO_JUEGO_MIN, alto));

// `libre`: alto que queda para el contenido; `hueco`: separación entre filas; `cabecera`: lo que mide la cabecera; `n` juegos en `columnas` columnas.
// Devuelve el alto de cada botón y si la cabecera tiene que ir en la primera fila (`cabeceraJunta`: en columnas, cuando con la cabecera arriba y a todo
// el ancho las filas bajarían de 72; así cabe una fila menos).
export function medidasLista({ libre, hueco, cabecera, n, columnas }) {
  const filas = Math.ceil(n / columnas);
  const debajo = Math.floor((libre - cabecera - filas * hueco) / filas);
  if (debajo >= ALTO_JUEGO_MIN || columnas === 1) return { alto: entre(debajo), cabeceraJunta: false };
  const filasJunta = Math.ceil((n + 1) / columnas);
  return { alto: entre(Math.floor((libre - (filasJunta - 1) * hueco) / filasJunta)), cabeceraJunta: true };
}
