// LABO — ajustes de los juegos, dentro del rincón de mayores: retos por tanda y nivel de cada juego.
// Un botón por ajuste con su valor a la vista; cada toque pasa al valor siguiente y lo guarda al momento.
// Se aplica en la siguiente tanda (el rincón está fuera del juego: nunca corta una tanda en curso).

import { boton } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';
import { div, esApaisado, esBajo } from '../interfaz/dom.js';
import { guardarAjuste, siguienteValor } from '../datos/ajustes.js';
import { guardarProgreso, JUEGOS, NIVELES, siguienteConfiguracion } from '../datos/progreso.js';
import { ALTO, HUECO } from './rincon-dentro.js';

// Cómo se dice cada nivel (≤ 12 letras) y el nombre de cada juego. Dos líneas de ≤ 18 letras por botón (a 24 px caben en 320).
const NIVEL = {
  taller: { facil: '6 LETRAS', relleno: '9 LETRAS' },
  completa: { 'un-hueco': '1 HUECO', 'dos-huecos': '2 HUECOS' },
  eco: { cortas: 'CORTAS', medias: 'MEDIAS', largas: 'LARGAS', xilofono: 'XILÓFONO' },
  robot: { facil: 'FÁCIL', normal: 'NORMAL', dificil: 'DIFÍCIL', obstaculos: 'OBSTÁCULOS' },
  tren: { 99: 'HASTA 99', 120: 'HASTA 120', decenas: '10 EN 10' },
};
const NOMBRE = { taller: 'TALLER', completa: 'COMPLETA', eco: 'ECO', robot: 'ROBOT', tren: 'TREN' };

// Un botón por juego: automático (sube y baja solo; con un mínimo si se quiere) o un nivel fijo.
const etiquetaNivel = (juego, { modo, minimo, nivel }) => {
  if (modo === 'solo') return `${NOMBRE[juego]}: SOLO\n${NIVEL[juego][nivel]}`;
  return `${NOMBRE[juego]}: AUTO\n${minimo === NIVELES[juego].lista[0] ? `AHORA: ${NIVEL[juego][nivel]}` : `DESDE ${NIVEL[juego][minimo]}`}`;
};

// ctx: { pantalla, ancho, estado, almacen, perfil, ajustes, repintar, volver }; `ajustes` es el objeto vivo que ven los juegos.
export function pintarAjustes({ pantalla, ancho, estado, almacen, perfil, ajustes, repintar, volver }) {
  const apaisado = esApaisado();
  const anchoBoton = apaisado ? Math.floor((ancho - HUECO) / 2) : ancho;

  // Guarda y vuelve a pintar. Un fallo al guardar deja un aviso (lo hecho en memoria vale hasta cerrar).
  const guardar = async (hacer) => {
    if (estado.ocupado) return;
    estado.ocupado = true;
    try {
      await hacer();
      estado.aviso = undefined;
    } catch (error) {
      console.error('No se pudo guardar el ajuste', error);
      estado.aviso = 'No se pudo guardar.';
    } finally {
      estado.ocupado = false;
    }
    repintar();
  };
  const cambiarRetos = () => guardar(async () => {
    const retos = siguienteValor('retos', ajustes.retos);
    await guardarAjuste(almacen, perfil.id, 'retos', retos);
    ajustes.retos = retos;
  });
  const cambiarNivel = (juego) => guardar(async () => {
    ajustes.progreso[juego] = siguienteConfiguracion(juego, ajustes.progreso[juego]);
    await guardarProgreso(almacen, perfil.id, ajustes.progreso);
  });

  const texto = div('rincon-texto');
  // En un móvil vertical bajo (320 × 568) seis botones de 72 llenan la pantalla: la explicación solo sale donde cabe.
  const explicar = !(esBajo() && !apaisado);
  texto.innerHTML = `${explicar ? '<p>Toca para cambiar. Se aplica en la siguiente tanda.</p>' : ''}${estado.aviso ? `<p>${estado.aviso}</p>` : ''}`;
  const botones = div('rincon-botones ajustes');
  const alto = apaisado || esBajo() ? ALTO.apaisado : ALTO.vertical;
  const nuevo = (etiqueta, alPulsar) => boton({ ancho: anchoBoton, alto, color: 'papel', etiqueta, alPulsar });
  botones.append(
    nuevo(`RETOS POR TANDA\n${ajustes.retos}`, cambiarRetos),
    ...JUEGOS.map((juego) => nuevo(etiquetaNivel(juego, ajustes.progreso[juego]), () => cambiarNivel(juego))),
  );
  pantalla.replaceChildren(cabecera({ titulo: 'Ajustes de los juegos', alVolver: volver }), texto, botones);
}
