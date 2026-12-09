// LABO — Collar de sonidos (puerta Música): la app toca una cadena de pads y el niño la repite entera; la cadena crece una nota.
// Tanda de 3, 5 u 8 retos con tira arriba y las notas como cuentas en un cordón. Por defecto cada reto es la cadena del anterior
// con una nota más; en el rincón puede ser "entera": cada reto crece de 1 nota hasta su largo, ronda a ronda.
// La cadena suena cuando el niño pulsa ESCUCHA, y sola a los 600 ms de pulsar SIGUIENTE o de acabar una ronda (no al entrar ni tras un fallo). Un fallo no suena a error: el pad suena como
// cualquier instrumento, las cuentas vuelven a vacío y se empieza por la primera nota de la misma cadena. Sin récord ni prisa.
// Excepción (Adrian, 08/12/2026): con `collarCadena` 'hasta-fallar' no hay tira ni pista, la cadena crece de 1 en 1 y el primer fallo
// cierra el cordón y acaba la partida; la pantalla final dice cuántas cuentas y el collar más largo (récord pequeño, nunca visible jugando).
// Tras dos fallos, ESCUCHA se rodea de caléndula (pista: volver a oír; nunca por tiempo ni toca solo).
// Todo lo que importa vive en `estado` (la tanda): girar el móvil redibuja desde él.

import { cabecera } from '../../interfaz/cabecera.js';
import { consigna } from '../../interfaz/consigna.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { anchoBotonesFinal, centro, div, rebotar } from '../../interfaz/dom.js';
import { manoFantasma } from '../../interfaz/mano.js';
import { barraInferior, crearMesa, PADS, sonarSola } from '../../interfaz/pads.js';
import { resumenTanda } from '../../interfaz/pista.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { finDeTanda, tira } from '../../interfaz/tanda.js';
import { finalDeTanda, retoLogrado } from '../../audio/acordes.js';
import { grupo, tocar } from '../../audio/sonidos.js';
import { registrarTanda } from '../../datos/progreso.js';
import { guardarMasLargo, leerMasLargo } from '../../datos/record-collar.js';
import {
  avanzar, CONSIGNA, escuchado, logroHastaFallar, notasEnJuego, nuevaTanda, partidaAcabada, pista, retoCompleto, retosHechos, rondaHecha,
  siguientePad, subirRonda, terminarHastaFallar, tocarPad, totalRetos,
} from './logica.js';
import { cordonDeCuentas } from './cordon.js';

const JUEGO = 'collar';
const DEMO_PULSA = 1500;     // ms que tarda la mano en llegar al pad (el 60 % de su recorrido)
const AVISO_COMPLETO = 350;  // ms entre la última nota del niño y lo que sigue (SIGUIENTE, o la ronda siguiente)
const ANTES_DE_CERRAR = 600; // HASTA FALLAR: ms entre el fallo y el cierre del cordón
const CIERRE = 400;          // ms que tarda el cordón en cerrarse (lo que dura su transición en musica.css)

export function collar(contenedor, { ancho, ir, estado, almacen, perfil, ajustes }) {
  estado.tanda ??= nuevaTanda({ retos: ajustes.retos, nivel: ajustes.progreso.collar.nivel, cadena: ajustes.collarCadena });
  const hastaFallar = estado.tanda.cadena === 'hasta-fallar';
  if (hastaFallar) { // el collar más largo de antes: la pantalla final lo espera si aún no ha llegado
    estado.leyendoMasLargo ??= leerMasLargo(almacen, perfil.id).then((n) => { estado.masLargo ??= n; }, () => { estado.masLargo = null; }); // null: no se pudo leer
  }
  const plazos = crearPlazos(); // todos se cancelan al salir
  const secuencia = grupo(); // lo que suena de la cadena: cancelarlo no deja sonidos colgados
  let limpiarPantalla = () => {};
  let sonando = false;
  let cerrando = false; // la última nota ya está bien: en el breve aviso de antes de lo que sigue, ni ESCUCHA ni los pads hacen nada
  const mesa = crearMesa(plazos.esperar);

  const esperar = (ms, hacer) => { plazos.esperar(ms).then(hacer); };
  const sonarPad = (i) => {
    tocar(PADS[i].instrumento, PADS[i].nota);
    mesa.encender(i);
  };

  // Cada cambio grande redibuja la pantalla entera desde `estado`, igual que al girar el móvil.
  function dibujar() {
    limpiarPantalla();
    contenedor.replaceChildren();
    limpiarPantalla = construir();
  }
  dibujar();
  return () => {
    limpiarPantalla();
    secuencia.cancelar();
    plazos.cancelar();
  };

  function construir() {
    // Si se redibuja (al girar) con la partida ya acabada pero sin cerrar, se cierra ahora: nunca queda una pantalla sin salida.
    if (hastaFallar && !estado.tanda.terminada && partidaAcabada(estado.tanda)) estado.tanda = terminarHastaFallar(estado.tanda);
    const { tanda } = estado;
    cerrando = false;
    if (tanda.terminada) {
      estado.aOir = false;
      if (hastaFallar && estado.masLargo === undefined) { // la lectura del récord aún no ha vuelto
        let vivo = true;
        estado.leyendoMasLargo.then(() => { if (vivo) dibujar(); });
        return () => { vivo = false; };
      }
      if (!estado.finSonado) {
        estado.finSonado = true;
        finalDeTanda();
        if (hastaFallar) { // no cuenta para la dificultad automática
          estado.logro = logroHastaFallar(tanda.cuentas, estado.masLargo ?? 0);
          if (estado.masLargo !== null && tanda.cuentas > estado.masLargo) { // null: no se pudo leer el de antes; no se pisa
            estado.masLargo = tanda.cuentas;
            guardarMasLargo(almacen, perfil.id, tanda.cuentas).catch((error) => console.error('No se pudo guardar el collar más largo', error));
          }
        } else registrarTanda(almacen, perfil.id, ajustes.progreso, JUEGO, resumenTanda(tanda, totalRetos(tanda)));
      }
      contenedor.append(finDeTanda({
        ancho, color: 'hoja', propuesta: tanda.propuesta,
        alCasa: () => ir('casa'),
        alOtra: () => ir('collar'),
        logro: estado.logro,
        etiquetaOtra: hastaFallar ? 'OTRO COLLAR' : undefined,
      }));
      mesa.vaciar();
      return () => {};
    }

    const completo = retoCompleto(tanda);
    const notas = notasEnJuego(tanda);
    const conPista = pista(tanda) === 'escucha';
    let quitarMano = () => {};
    let plazoDemo = null;
    const cancelarMano = () => { // la mano y el sonido del pad que enseña van juntos
      quitarMano();
      clearTimeout(plazoDemo);
    };

    // El cordón recuerda dónde estaba su ventana (`estado.cordonDesde`) para que el cambio se vea correr.
    const cuentas = (desdeAntes) => {
      const el = cordonDeCuentas({ colores: notas.map((n) => PADS[n].color), hechas: estado.tanda.reto.hechas, escuchado: estado.tanda.reto.escuchado, ancho: anchoBotonesFinal(ancho), desdeAntes });
      estado.cordonDesde = el.desde;
      return el;
    };
    let elementoCuentas = cuentas(estado.cordonDesde);

    const pulsar = (i) => {
      if (sonando || cerrando) return;
      sonarPad(i);
      const antes = estado.tanda;
      if (rondaHecha(antes)) return; // ya hecha: el pad sigue sonando, nada más
      const { tanda: nueva, acierto } = tocarPad(antes, i);
      estado.tanda = nueva;
      const fallo = !acierto && antes.reto.escuchado;
      if (rondaHecha(nueva) || nueva.fallado) cerrando = true;
      if (nueva.fallado) { // HASTA FALLAR: el pad rebota, las cuentas se vacían y el cordón se cierra
        if (fallo) rebotar(mesa.pads[i]);
        const vacio = cuentas(elementoCuentas.desde);
        elementoCuentas.replaceWith(vacio);
        elementoCuentas = vacio;
        esperar(ANTES_DE_CERRAR, () => vacio.classList.add('cierra'));
        esperar(ANTES_DE_CERRAR + CIERRE, () => { estado.tanda = terminarHastaFallar(estado.tanda); dibujar(); });
      } else if (retoCompleto(nueva)) {
        esperar(AVISO_COMPLETO, () => {
          retoLogrado();
          if (partidaAcabada(estado.tanda)) estado.tanda = terminarHastaFallar(estado.tanda); // el tope de cuentas: COLLAR COMPLETO
          dibujar();
        });
      } else if (rondaHecha(nueva)) { // "entera": la ronda sigue con una nota más, que hay que volver a escuchar
        esperar(AVISO_COMPLETO, () => { estado.tanda = subirRonda(estado.tanda); estado.aOir = true; dibujar(); });
      } else if (pista(antes) !== pista(nueva)) { // la pista se enciende (2.º fallo): redibujar
        dibujar();
        mesa.encender(i);
        if (fallo) rebotar(mesa.pads[i]);
      } else {
        if (fallo) rebotar(mesa.pads[i]);
        const nuevo = cuentas(elementoCuentas.desde);
        elementoCuentas.replaceWith(nuevo);
        elementoCuentas = nuevo;
      }
    };

    // Escuchar. Mientras suena, ESCUCHA se ve inactivo y los pads no responden.
    const escucha = () => {
      if (sonando || cerrando) return;
      estado.aOir = false;
      sonando = true;
      pantalla.classList.add('escuchando');
      mesa.reproducir({
        notas, secuencia, sonidoDe: (numero) => PADS[numero],
        alTerminar: () => {
          sonando = false;
          estado.tanda = escuchado(estado.tanda);
          dibujar();
        },
      });
    };
    const { inferior, botonEscucha } = barraInferior({
      completo, ultimo: !hastaFallar && tanda.indice + 1 === totalRetos(tanda), conPista, estado, esperar: plazos.esperar,
      alEscuchar: escucha,
      alSiguiente: () => { estado.tanda = avanzar(estado.tanda); estado.aOir = true; dibujar(); },
    });

    // La demostración enseña la jugada que tocaría ahora; no toca la partida.
    const demostrar = () => {
      const { tanda } = estado; // la de ahora: los aciertos no redibujan la pantalla
      if (rondaHecha(tanda) || sonando) return;
      cancelarMano();
      if (!tanda.reto.escuchado) {
        quitarMano = manoFantasma({ hasta: centro(botonEscucha) });
        return;
      }
      const jugada = siguientePad(tanda);
      quitarMano = manoFantasma({ hasta: centro(mesa.pads[jugada]) });
      plazoDemo = setTimeout(() => sonarPad(jugada), DEMO_PULSA);
    };

    // Las pantallas de Música comparten composición con Eco (`eco` en musica.css); `collar` solo dice qué cordón lleva.
    const cajaPads = div('eco-pads');
    const pantalla = div('pantalla eco collar');
    pantalla.append(
      cabecera({
        titulo: 'COLLAR DE\nSONIDOS',
        alVolver: () => ir('area', { area: 'musica' }),
        accion: accionDemo(completo, demostrar),
      }),
      ...(hastaFallar ? [] : [tira({ total: totalRetos(tanda), hechas: retosHechos(tanda), color: 'hoja' })]),
      consigna(CONSIGNA),
      cajaPads,
      elementoCuentas,
      inferior,
    );
    contenedor.append(pantalla);

    // Los pads llenan la caja que sobra, que hasta que la pantalla no está puesta no tiene medida.
    mesa.montar(cajaPads, { alPulsar: pulsar });

    demostrarLaPrimeraVez({ estado, almacen, perfil, juego: JUEGO, pantalla, esperar: plazos.esperar, demostrar });

    const cancelarSonido = sonarSola({ estado, esperar: plazos.esperar, escucha });

    return () => { cancelarMano(); cancelarSonido(); };
  }
}
