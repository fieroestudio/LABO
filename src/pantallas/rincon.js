// LABO — rincón de mayores: pide el PIN, o la pregunta de mayores si aún no hay PIN o se ha olvidado.
// Nunca se borra nada sin querer. Dentro (rincon-dentro.js): PIN, copia de seguridad, papelera y empezar de cero.
//
// `estado` lleva el paso y lo tecleado, así que girar el móvil no pierde nada. Pasos:
//   entrar → (PIN bien) dentro            pregunta → (acierta) nuevo → repetir → dentro
//   entrar → "he olvidado" → pregunta     dentro → "cambiar PIN" → nuevo
//   dentro → "empezar de cero" → borrar (VOLVER → dentro)
//   dentro → "papelera" o "ajustes de los juegos" (VOLVER → dentro)
// `motivo`: crear (primera vez), recuperar (olvidado) o cambiar (desde dentro); solo decide a dónde lleva VOLVER.

import { boton, LADO_TACTIL } from '../interfaz/boton.js';
import { cabecera } from '../interfaz/cabecera.js';
import { div, esApaisado } from '../interfaz/dom.js';
import { anchoTeclado, teclado, visor } from '../interfaz/teclado.js';
import { CIFRAS_PIN, comprobarPin, guardarPin, hayPin } from '../datos/pin.js';
import { crearPregunta, esRespuesta } from '../datos/pregunta-mayores.js';
import { pintarDentro as dentro } from './rincon-dentro.js';
import { pintarAjustes } from './rincon-ajustes.js';
import { pintarPapelera } from './rincon-papelera.js';

const CIFRAS_RESPUESTA = 3;
const HUECO_APAISADO = 8; // el de .pantalla.pin en rincon.css
const TEXTOS = { entrar: 'Escribe el PIN', nuevo: `Elige un PIN de ${CIFRAS_PIN} cifras`, repetir: 'Escríbelo otra vez' };

export function rincon(contenedor, { ancho, ir, estado, almacen, perfil, ajustes, miniaturas }) {
  const pantalla = div('pantalla pin');
  contenedor.append(pantalla);

  if (!estado.paso) {
    estado.inicio ??= hayPin(almacen).catch((error) => {
      console.error('No se pudo leer el PIN', error);
      return false;
    }).then((hay) => (hay ? cambiarA('entrar') : cambiarA('pregunta', { motivo: 'crear' })));
    pantalla.append(cabecera({ titulo: '', alVolver: () => ir('casa') })); // VOLVER ya mientras se lee
    estado.inicio.then(() => estado.repintar?.());
    estado.repintar = pintar;
    return limpiar;
  }
  pintar();
  return limpiar;

  function limpiar() {
    estado.cancelarMantener?.(); // BORRAR TODO a medias no debe completarse al girar o salir
  }

  function cambiarA(paso, extra = {}) {
    Object.assign(estado, { paso, digitos: '', aviso: undefined, ajuste: undefined, ...extra });
    if (paso === 'pregunta') estado.pregunta = crearPregunta();
  }

  function atras() {
    const { paso, motivo } = estado;
    if (paso === 'ajustes' && estado.ajuste) { estado.ajuste = undefined; estado.aviso = undefined; return pintar(); } // de un ajuste a la lista
    if (paso === 'pregunta' && motivo === 'recuperar') cambiarA('entrar');
    else if ((paso === 'nuevo' || paso === 'repetir') && motivo === 'cambiar') cambiarA('dentro');
    else if (paso === 'borrar' || paso === 'papelera' || paso === 'ajustes') cambiarA('dentro');
    else return ir('casa');
    pintar();
  }

  // Si se gira el móvil mientras se comprueba algo, quien termina repinta la pantalla viva (la última dibujada).
  function pintar() {
    estado.repintar = pintar;
    if (!pantalla.isConnected) return;
    if (estado.paso === 'papelera') return pintarLaPapelera();
    if (estado.paso === 'ajustes') return pintarLosAjustes();
    if (estado.paso === 'dentro' || estado.paso === 'borrar') return pintarDentro();
    pantalla.className = 'pantalla pin';
    const { paso, aviso } = estado;
    const longitud = paso === 'pregunta' ? CIFRAS_RESPUESTA : CIFRAS_PIN;
    const pantallaVisor = visor({ casillas: longitud, oculto: paso !== 'pregunta' });
    pantallaVisor.poner(estado.digitos);

    const cabeza = cabecera({ titulo: '', alVolver: atras });
    cabeza.querySelector('.cabecera-titulo').replaceWith(pantallaVisor.el);

    const lineas = paso === 'pregunta' ? ['Pregunta de mayores', estado.pregunta.texto] : [TEXTOS[paso]];
    if (aviso) lineas.push(aviso);
    const texto = div('pin-texto');
    texto.innerHTML = lineas.map((l) => `<p>${l}</p>`).join('');

    const apaisado = esApaisado();
    const teclas = teclado({
      ancho,
      apaisado,
      alTeclear: (cifra) => {
        if (estado.ocupado || estado.digitos.length >= longitud) return;
        estado.digitos += cifra;
        pantallaVisor.poner(estado.digitos);
        if (estado.digitos.length === longitud) resolver();
      },
      alBorrar: () => {
        if (estado.ocupado) return;
        estado.digitos = estado.digitos.slice(0, -1);
        pantallaVisor.poner(estado.digitos);
      },
    });

    pantalla.replaceChildren(cabeza, texto, teclas);
    if (paso === 'entrar') {
      // Girado, el botón queda bajo el texto, a la izquierda del teclado, y la etiqueta parte en dos líneas.
      pantalla.append(boton({
        ancho: apaisado ? ancho - anchoTeclado(ancho, true) - HUECO_APAISADO : ancho, alto: LADO_TACTIL, color: 'papel',
        etiqueta: apaisado ? 'HE OLVIDADO\nEL PIN' : 'HE OLVIDADO EL PIN',
        alPulsar: () => { cambiarA('pregunta', { motivo: 'recuperar' }); pintar(); },
      }));
    }
  }

  // Se ha completado el PIN o la respuesta: decide el siguiente paso.
  async function resolver() {
    estado.ocupado = true;
    const { paso, digitos } = estado;
    try {
      if (paso === 'entrar') {
        if (await comprobarPin(almacen, digitos)) cambiarA('dentro');
        else cambiarA('entrar', { aviso: 'Ese no es. Prueba otra vez.' });
      } else if (paso === 'pregunta') {
        if (esRespuesta(estado.pregunta, digitos)) cambiarA('nuevo');
        else cambiarA('pregunta', { aviso: 'No es esa. Te pongo otra.' });
      } else if (paso === 'nuevo') {
        cambiarA('repetir', { elegido: digitos });
      } else if (digitos === estado.elegido) { // repetir
        await guardarPin(almacen, digitos);
        cambiarA('dentro', { aviso: 'PIN guardado.' });
      } else {
        cambiarA('nuevo', { aviso: 'No coinciden. Elige el PIN otra vez.' });
      }
    } catch (error) {
      // Un fallo del guardado nunca abre ni salta pasos: se repite el mismo (o la elección del PIN si fallaba al guardarlo).
      console.error('No se pudo comprobar o guardar el PIN', error);
      if (paso === 'repetir') cambiarA('nuevo', { aviso: 'No se pudo guardar. Prueba otra vez.' });
      else cambiarA(paso, { aviso: 'No se pudo comprobar. Prueba otra vez.' });
    } finally {
      estado.ocupado = false;
    }
    estado.repintar();
  }

  function pintarDentro() {
    pantalla.className = 'pantalla rincon-dentro';
    dentro({
      pantalla, ancho, estado, almacen, perfil, ajustes, ir,
      repintar: () => estado.repintar(),
      volver: atras,
      cambiarPin: () => { cambiarA('nuevo', { motivo: 'cambiar' }); pintar(); },
      abrirBorrar: () => { cambiarA('borrar'); pintar(); },
      abrirPapelera: () => { cambiarA('papelera'); pintar(); },
      abrirAjustes: () => { cambiarA('ajustes'); pintar(); },
    });
  }

  function pintarLosAjustes() {
    pantalla.className = `pantalla rincon-dentro${estado.ajuste ? ' rincon-ajuste' : ''}`; // la misma composición que dentro: texto y botones
    pintarAjustes({ pantalla, ancho, estado, almacen, perfil, ajustes, repintar: () => estado.repintar(), volver: atras });
  }

  function pintarLaPapelera() {
    pantalla.className = 'pantalla nevera'; // como la nevera: la lista se desplaza, la pantalla no
    pintarPapelera({ pantalla, ancho, estado, almacen, perfil, miniaturas, repintar: () => estado.repintar(), volver: atras });
  }
}
