// LABO — ajustes de los juegos, dentro del rincón de mayores: retos por tanda y nivel de cada juego.
// La lista tiene un botón por ajuste con su valor a la vista; tocarlo abre la pantalla de ese ajuste: qué significa
// y un botón que pasa al valor siguiente y lo guarda al momento (dos toques, pero nunca se cambia algo sin verlo explicado).
// Se aplica en la siguiente tanda (el rincón está fuera del juego: nunca corta una tanda en curso).

import { boton, LADO_TACTIL } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';
import { div, esApaisado, esBajo } from '../interfaz/dom.js';
import { guardarAjuste, siguienteValor } from '../datos/ajustes.js';
import { guardarProgreso, JUEGOS, NIVELES, siguienteConfiguracion } from '../datos/progreso.js';
import { ALTO, HUECO } from './rincon-dentro.js';
import { EXTRA, NIVEL, NOMBRE, parrafosJuego, RETOS, TITULO } from './rincon-explicaciones.js';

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
  const cambiarAjuste = (nombre) => guardar(async () => { // un ajuste fijo (`OPCIONES`): pasa al valor siguiente
    const valor = siguienteValor(nombre, ajustes[nombre]);
    await guardarAjuste(almacen, perfil.id, nombre, valor);
    ajustes[nombre] = valor;
  });
  const cambiarNivel = (juego) => guardar(async () => {
    ajustes.progreso[juego] = siguienteConfiguracion(juego, ajustes.progreso[juego]);
    await guardarProgreso(almacen, perfil.id, ajustes.progreso);
  });

  const alto = apaisado || esBajo() ? ALTO.apaisado : ALTO.vertical;
  const nuevo = (etiqueta, alPulsar, ancho = anchoBoton, color = 'papel') => boton({ ancho, alto, color, etiqueta, alPulsar });
  const etiquetas = {
    retos: `RETOS POR TANDA\n${ajustes.retos}`,
    ...Object.fromEntries(JUEGOS.map((juego) => [juego, etiquetaNivel(juego, ajustes.progreso[juego])])),
  };

  pantalla.classList.toggle('lista-ajustes', !estado.ajuste); // la lista se desplaza dentro de la pantalla (rincon.css)
  if (estado.ajuste) { // la pantalla de un ajuste: su explicación y el botón que lo cambia
    const clave = estado.ajuste;
    const extra = EXTRA[clave]; // el segundo ajuste de este juego, si tiene
    // Con dos botones, en un móvil bajo no cabe la línea del modo (el botón ya dice AUTO / DESDE / SOLO).
    const parrafos = clave === 'retos' ? RETOS.map((texto) => ({ texto })) : parrafosJuego(clave, ajustes.progreso[clave], { sinModo: extra && esBajo() });
    if (extra) parrafos.push({ texto: extra.texto });
    const texto = div('rincon-texto explicacion');
    if (estado.aviso) parrafos.push({ texto: estado.aviso });
    for (const { texto: frase, actual } of parrafos) {
      const p = document.createElement('p');
      p.textContent = frase;
      if (actual) p.className = 'actual';
      texto.append(p);
    }
    // Girado, el botón va en la fila de VOLVER (ver rincon.css): le queda el ancho que deja la cabecera.
    const anchoCambiar = apaisado ? ancho - LADO_TACTIL - HUECO : ancho;
    const cambiar = clave === 'retos' ? () => cambiarAjuste('retos') : () => cambiarNivel(clave);
    const botones = div('rincon-botones');
    botones.append(nuevo(etiquetas[clave], cambiar, anchoCambiar, 'calendula')); // lo que se puede hacer aquí: caléndula
    if (extra) botones.append(nuevo(extra.etiqueta(ajustes[extra.ajuste]), () => cambiarAjuste(extra.ajuste), anchoCambiar, 'calendula'));
    pantalla.replaceChildren(cabecera({ titulo: TITULO[clave], alVolver: volver }), botones, texto);
    return;
  }

  const texto = div('rincon-texto');
  // En un móvil vertical bajo (320 × 568) seis botones de 72 llenan la pantalla: la explicación solo sale donde cabe.
  const explicar = !(esBajo() && !apaisado);
  texto.innerHTML = `${explicar ? '<p>Toca un ajuste para ver qué significa y cambiarlo. Se aplica en la siguiente tanda.</p>' : ''}${estado.aviso ? `<p>${estado.aviso}</p>` : ''}`;
  const botones = div('rincon-botones ajustes');
  botones.append(...Object.entries(etiquetas).map(([clave, etiqueta]) => nuevo(etiqueta, () => { estado.ajuste = clave; estado.aviso = undefined; repintar(); })));
  pantalla.replaceChildren(cabecera({ titulo: 'Ajustes de los juegos', alVolver: volver }), texto, botones);
}
