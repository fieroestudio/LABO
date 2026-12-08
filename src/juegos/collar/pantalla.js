// LABO — Collar de sonidos (puerta Música): la app toca una cadena de pads y el niño la repite entera; la cadena crece una nota.
// Tanda de 3, 5 u 8 retos con tira arriba y las notas como cuentas en un cordón. Por defecto cada reto es la cadena del anterior
// con una nota más; en el rincón puede ser "entera": cada reto crece de 1 nota hasta su largo, ronda a ronda.
// La cadena suena cuando el niño pulsa ESCUCHA, y sola a los 600 ms de pulsar SIGUIENTE o de acabar una ronda (no al entrar ni tras un fallo). Un fallo no suena a error: el pad suena como
// cualquier instrumento, las cuentas vuelven a vacío y se empieza por la primera nota de la misma cadena. Sin récord ni prisa.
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
import { avanzar, CONSIGNA, escuchado, notasEnJuego, nuevaTanda, pista, retoCompleto, retosHechos, rondaHecha, siguientePad, subirRonda, tocarPad, totalRetos } from './logica.js';
import { cordonDeCuentas } from './cordon.js';

const JUEGO = 'collar';
const DEMO_PULSA = 1500;     // ms que tarda la mano en llegar al pad (el 60 % de su recorrido)
const AVISO_COMPLETO = 350;  // ms entre la última nota del niño y lo que sigue (SIGUIENTE, o la ronda siguiente)

export function collar(contenedor, { ancho, ir, estado, almacen, perfil, ajustes }) {
  estado.tanda ??= nuevaTanda({ retos: ajustes.retos, nivel: ajustes.progreso.collar.nivel, cadena: ajustes.collarCadena });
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
    const { tanda } = estado;
    cerrando = false;
    if (tanda.terminada) {
      estado.aOir = false;
      if (!estado.finSonado) {
        estado.finSonado = true;
        finalDeTanda();
        registrarTanda(almacen, perfil.id, ajustes.progreso, JUEGO, resumenTanda(tanda, totalRetos(tanda)));
      }
      contenedor.append(finDeTanda({
        ancho, color: 'hoja', propuesta: tanda.propuesta,
        alCasa: () => ir('casa'),
        alOtra: () => ir('collar'),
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
      if (rondaHecha(nueva)) cerrando = true;
      if (retoCompleto(nueva)) {
        esperar(AVISO_COMPLETO, () => { retoLogrado(); dibujar(); });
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
      completo, ultimo: tanda.indice + 1 === totalRetos(tanda), conPista, estado, esperar: plazos.esperar,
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
      tira({ total: totalRetos(tanda), hechas: retosHechos(tanda), color: 'hoja' }),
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
