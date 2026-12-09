// LABO — Eco de ritmos (puerta Música): la app toca una secuencia de pads y el niño la repite, al ritmo que quiera.
// Tanda de 5 retos con tira arriba. La secuencia suena cuando el niño pulsa ESCUCHA, y sola a los 600 ms de pulsar SIGUIENTE (no al entrar ni tras un fallo). Un fallo no suena a error:
// el pad suena como cualquier instrumento y las marcas vuelven a vacío (hay que repetir desde la primera nota).
// Tras dos fallos en el reto, ESCUCHA se rodea de caléndula (pista: volver a oír; nunca por tiempo ni toca solo).
// Todo lo que importa vive en `estado` (la tanda): girar el móvil redibuja desde él.
// La mano fantasma sale sola la primera vez que el perfil entra y después con el botón de la mano.

import { cabecera } from '../../interfaz/cabecera.js';
import { consigna } from '../../interfaz/consigna.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { centro, div, rebotar } from '../../interfaz/dom.js';
import { barraInferior, crearMesa, PADS, sonarSola } from '../../interfaz/pads.js';
import { manoFantasma } from '../../interfaz/mano.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { finDeTanda, tira } from '../../interfaz/tanda.js';
import { finalDeTanda, retoLogrado } from '../../audio/acordes.js';
import { grupo, NOTAS, tocar } from '../../audio/sonidos.js';
import { registrarTanda } from '../../datos/progreso.js';
import { resumenTanda } from '../../interfaz/pista.js';
import { avanzar, CONSIGNA, escuchado, NOTAS_XILOFONO, nuevaTanda, pista, retoCompleto, retosHechos, siguientePad, soloXilofono, tocarPad, totalRetos } from './logica.js';

const JUEGO = 'eco-ritmos';
// Lo que suena un pad: su instrumento, o en el nivel 'xilofono' el xilófono con la nota del pad.
const sonidoDe = (tanda, i) => (soloXilofono(tanda) ? { instrumento: 'xilofono', nota: NOTAS[NOTAS_XILOFONO[i]] } : PADS[i]);
const DEMO_PULSA = 1500;     // ms que tarda la mano en llegar al pad (el 60 % de su recorrido)
const AVISO_COMPLETO = 350;  // ms entre la última nota del niño y el botón SIGUIENTE

export function eco(contenedor, { ancho, ir, estado, almacen, perfil, ajustes }) {
  estado.tanda ??= nuevaTanda({ retos: ajustes.retos, nivel: ajustes.progreso.eco.nivel });
  const plazos = crearPlazos(); // todos se cancelan al salir
  const secuencia = grupo(); // lo que suena de la secuencia: cancelarlo no deja sonidos colgados
  let limpiarPantalla = () => {};
  let sonando = false;
  let cerrando = false; // la última nota ya está bien: en el breve aviso de antes de SIGUIENTE, ESCUCHA no hace nada
  const mesa = crearMesa(plazos.esperar);

  const esperar = (ms, hacer) => { plazos.esperar(ms).then(hacer); };
  const sonarPad = (i) => {
    const { instrumento, nota } = sonidoDe(estado.tanda, i);
    tocar(instrumento, nota);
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
        registrarTanda(almacen, perfil.id, ajustes.progreso, 'eco', resumenTanda(tanda, totalRetos(tanda)));
      }
      contenedor.append(finDeTanda({
        ancho, color: 'hoja', propuesta: tanda.propuesta,
        alCasa: () => ir('casa'),
        alOtra: () => ir('eco'),
      }));
      mesa.vaciar();
      return () => {};
    }

    const completo = retoCompleto(tanda);
    const { secuencia: notas } = tanda.reto;
    const conPista = pista(tanda) === 'escucha';
    let quitarMano = () => {};
    let plazoDemo = null;
    const cancelarMano = () => { // la mano y el sonido del pad que enseña van juntos
      quitarMano();
      clearTimeout(plazoDemo);
    };

    const marcas = () => {
      const el = tira({ total: notas.length, hechas: estado.tanda.reto.hechas, color: (i) => PADS[notas[i]].color });
      el.classList.add('marcas');
      return el;
    };
    let elementoMarcas = marcas();

    // Los pads responden al instante (pointerdown), no al soltar; con teclado, al "click" sin posición.
    const pulsar = (i) => {
      if (sonando) return;
      sonarPad(i);
      const antes = estado.tanda;
      if (retoCompleto(antes)) return; // ya completo: el pad sigue sonando, nada más
      const { tanda: nueva, acierto } = tocarPad(antes, i);
      estado.tanda = nueva;
      const fallo = !acierto && antes.reto.escuchado;
      if (retoCompleto(nueva)) {
        cerrando = true;
        esperar(AVISO_COMPLETO, () => { retoLogrado(); dibujar(); });
      } else if (pista(antes) !== pista(nueva)) { // la pista se enciende (2.º fallo): redibujar
        dibujar();
        mesa.encender(i);
        if (fallo) rebotar(mesa.pads[i]);
      } else {
        if (fallo) rebotar(mesa.pads[i]);
        const nuevo = marcas();
        elementoMarcas.replaceWith(nuevo);
        elementoMarcas = nuevo;
      }
    };

    const cajaPads = div('eco-pads');
    // Escuchar. Mientras suena, ESCUCHA se ve inactivo y los pads no responden.
    const escucha = () => {
      if (sonando || cerrando) return;
      estado.aOir = false;
      sonando = true;
      pantalla.classList.add('escuchando');
      mesa.reproducir({
        notas, secuencia, sonidoDe: (numero) => sonidoDe(tanda, numero),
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
      const { tanda: ahora } = estado; // la de ahora: los aciertos no redibujan la pantalla
      if (retoCompleto(ahora) || sonando) return;
      cancelarMano();
      if (!ahora.reto.escuchado) {
        quitarMano = manoFantasma({ hasta: centro(botonEscucha) });
        return;
      }
      const jugada = siguientePad(ahora);
      quitarMano = manoFantasma({ hasta: centro(mesa.pads[jugada]) });
      plazoDemo = setTimeout(() => sonarPad(jugada), DEMO_PULSA);
    };

    const pantalla = div('pantalla eco');
    pantalla.append(
      cabecera({
        titulo: 'ECO DE\nRITMOS',
        alVolver: () => ir('area', { area: 'musica' }),
        accion: accionDemo(completo, demostrar),
      }),
      tira({ total: totalRetos(tanda), hechas: retosHechos(tanda), color: 'hoja' }),
      consigna(CONSIGNA),
      cajaPads,
      elementoMarcas,
      inferior,
    );
    contenedor.append(pantalla);

    // Los pads llenan la caja que sobra, que hasta que la pantalla no está puesta no tiene medida.
    mesa.montar(cajaPads, {
      nombreDe: (i) => (soloXilofono(tanda) ? `XILÓFONO ${i + 1}` : PADS[i].nombre), // con un solo instrumento, la etiqueta no puede decir otro
      alPulsar: pulsar,
    });

    demostrarLaPrimeraVez({ estado, almacen, perfil, juego: JUEGO, pantalla, esperar: plazos.esperar, demostrar });

    const cancelarSonido = sonarSola({ estado, esperar: plazos.esperar, escucha });

    return () => { cancelarMano(); cancelarSonido(); };
  }
}
