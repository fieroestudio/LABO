// LABO — ajustes de los juegos, dentro del rincón de mayores: retos por tanda y nivel de cada juego.
// Un botón por ajuste con su valor a la vista; cada toque pasa al valor siguiente y lo guarda al momento.
// Se aplica en la siguiente tanda (el rincón está fuera del juego: nunca corta una tanda en curso).

import { boton } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';
import { div, esApaisado, esBajo } from '../interfaz/dom.js';
import { guardarAjuste, siguienteValor } from '../datos/ajustes.js';
import { ALTO, HUECO } from './rincon-dentro.js';

// Orden de los botones y cómo se dice cada valor: nombre arriba y valor debajo, dos líneas de ≤ 18 letras (a 24 px caben en 320).
const AJUSTES = [
  { nombre: 'retos', etiqueta: (v) => `RETOS POR TANDA\n${v}` },
  { nombre: 'taller', etiqueta: (v) => `LETRAS PARA ELEGIR\nTALLER: ${v === 'facil' ? 'POCAS (6)' : 'MUCHAS (9)'}` },
  { nombre: 'completa', etiqueta: (v) => `COMPLETA PALABRA\n${v === 'un-hueco' ? 'UN HUECO' : 'DOS HUECOS'}` },
  { nombre: 'eco', etiqueta: (v) => `ECO: SECUENCIAS\n${v.toUpperCase()}` },
  { nombre: 'robot', etiqueta: (v) => `ROBOT: DIFICULTAD\n${{ facil: 'FÁCIL', normal: 'NORMAL', dificil: 'DIFÍCIL' }[v]}` },
  { nombre: 'tren', etiqueta: (v) => `TREN: NÚMEROS\nHASTA ${v}` },
];

// ctx: { pantalla, ancho, estado, almacen, perfil, ajustes, repintar, volver }; `ajustes` es el objeto vivo que ven los juegos.
export function pintarAjustes({ pantalla, ancho, estado, almacen, perfil, ajustes, repintar, volver }) {
  const apaisado = esApaisado();
  const anchoBoton = apaisado ? Math.floor((ancho - HUECO) / 2) : ancho;

  const cambiar = async (nombre) => {
    if (estado.ocupado) return;
    estado.ocupado = true;
    try {
      Object.assign(ajustes, await guardarAjuste(almacen, perfil.id, nombre, siguienteValor(nombre, ajustes[nombre])));
      estado.aviso = undefined;
    } catch (error) {
      console.error('No se pudo guardar el ajuste', error);
      estado.aviso = 'No se pudo guardar.';
    } finally {
      estado.ocupado = false;
    }
    repintar();
  };

  const texto = div('rincon-texto');
  // En un móvil vertical bajo (320 × 568) seis botones de 72 llenan la pantalla: la explicación solo sale donde cabe.
  const explicar = !(esBajo() && !apaisado);
  texto.innerHTML = `${explicar ? '<p>Toca para cambiar. Se aplica en la siguiente tanda.</p>' : ''}${estado.aviso ? `<p>${estado.aviso}</p>` : ''}`;
  const botones = div('rincon-botones ajustes');
  botones.append(...AJUSTES.map(({ nombre, etiqueta }) => boton({
    ancho: anchoBoton, alto: apaisado || esBajo() ? ALTO.apaisado : ALTO.vertical, color: 'papel', etiqueta: etiqueta(ajustes[nombre]), alPulsar: () => cambiar(nombre),
  })));
  pantalla.replaceChildren(cabecera({ titulo: 'Ajustes de los juegos', alVolver: volver }), texto, botones);
}
