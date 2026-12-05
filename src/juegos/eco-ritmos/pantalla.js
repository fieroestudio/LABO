// LABO — Eco de ritmos (puerta Música): la app toca una secuencia de pads y el niño la repite, al ritmo que quiera.
// Tanda de 5 retos con tira arriba. La secuencia solo suena cuando el niño pulsa ESCUCHA. Un fallo no suena a error:
// el pad suena como cualquier instrumento y las marcas vuelven a vacío (hay que repetir desde la primera nota).
// Tras dos fallos en el reto, ESCUCHA se rodea de caléndula (pista: volver a oír; nunca por tiempo ni toca solo).
// Todo lo que importa vive en `estado` (la tanda): girar el móvil redibuja desde él.
// La mano fantasma sale sola la primera vez que el perfil entra y después con el botón de la mano.

import { boton, LADO_TACTIL } from '../../interfaz/boton.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { consigna } from '../../interfaz/consigna.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { centro, div, rebotar } from '../../interfaz/dom.js';
import { iconoSvg } from '../../interfaz/iconos.js';
import { pad } from '../../interfaz/pad.js';
import { manoFantasma } from '../../interfaz/mano.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { finDeTanda, tira } from '../../interfaz/tanda.js';
import { acorde, finalDeTanda, retoLogrado } from '../../audio/acordes.js';
import { grupo, NOTAS, tocar } from '../../audio/sonidos.js';
import { registrarTanda } from '../../datos/progreso.js';
import { resumenTanda } from '../../interfaz/pista.js';
import { avanzar, CONSIGNA, escuchado, NOTAS_XILOFONO, nuevaTanda, pista, retoCompleto, retosHechos, siguientePad, soloXilofono, tocarPad, totalRetos } from './logica.js';

const JUEGO = 'eco-ritmos';
// De grave a agudo, en orden de lectura; los colores van de oscuro a claro (una pista más para distinguirlos).
const PADS = [
  { nombre: 'TAMBOR', instrumento: 'tambor', color: 'ciruela' },
  { nombre: 'CAJA CHINA', instrumento: 'cajaChina', color: 'hoja' },
  { nombre: 'XILÓFONO', instrumento: 'xilofono', nota: NOTAS.sol, color: 'mandarina' },
  { nombre: 'CAMPANITA', instrumento: 'campanita', nota: NOTAS.do2, color: 'cielo' },
];
// Lo que suena un pad: su instrumento, o en el nivel 'xilofono' el xilófono con la nota del pad.
const sonidoDe = (tanda, i) => (soloXilofono(tanda) ? { instrumento: 'xilofono', nota: NOTAS[NOTAS_XILOFONO[i]] } : PADS[i]);
const ESPERA_INICIO = 0.4;   // s antes de la primera nota de la secuencia
const ENTRE_NOTAS = 0.65;    // s entre notas
const LUZ = 300;             // ms que un pad queda encendido
const DEMO_PULSA = 1500;     // ms que tarda la mano en llegar al pad (el 60 % de su recorrido)
const AVISO_COMPLETO = 350;  // ms entre la última nota del niño y el botón SIGUIENTE
const GRANDE = 160;          // el pad más grande
const ANCHO_ESCUCHA = 160;
const ALTO_ESCUCHA = 96;
const LADO_ALTAVOZ = 72;
const SEPARACION = 8;
const GLOBO = 3000;          // ms que el globo del volumen se queda al tocar el altavoz
const LADO_GLOBO = 96;

export function eco(contenedor, { ancho, ir, estado, almacen, perfil, ajustes }) {
  estado.tanda ??= nuevaTanda({ retos: ajustes.retos, nivel: ajustes.progreso.eco.nivel });
  estado.altavozSalto ??= false; // el altavoz salta una vez, al entrar en el juego (no en cada reto)
  const plazos = crearPlazos(); // todos se cancelan al salir
  const secuencia = grupo(); // lo que suena de la secuencia: cancelarlo no deja sonidos colgados
  let limpiarPantalla = () => {};
  let sonando = false;
  let pads = [];

  const esperar = (ms, hacer) => { plazos.esperar(ms).then(hacer); };
  const encender = (i) => {
    pads[i]?.classList.add('encendido');
    esperar(LUZ, () => pads[i]?.classList.remove('encendido'));
  };
  const sonarPad = (i) => {
    const { instrumento, nota } = sonidoDe(estado.tanda, i);
    tocar(instrumento, nota);
    encender(i);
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
    if (tanda.terminada) {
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
      pads = [];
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
        esperar(AVISO_COMPLETO, () => { retoLogrado(); dibujar(); });
      } else if (pista(antes) !== pista(nueva)) { // la pista se enciende (2.º fallo): redibujar
        dibujar();
        encender(i);
        if (fallo) rebotar(pads[i]);
      } else {
        if (fallo) rebotar(pads[i]);
        const nuevo = marcas();
        elementoMarcas.replaceWith(nuevo);
        elementoMarcas = nuevo;
      }
    };

    const cajaPads = div('eco-pads');
    // Los pads se crean al final, cuando ya se sabe cuánto sitio sobra (ver abajo).
    const crearPads = (lado) => {
      pads = PADS.map(({ nombre, color }, i) => {
        const el = pad({ lado, color, nombre: soloXilofono(tanda) ? `XILÓFONO ${i + 1}` : nombre }); // con un solo instrumento, la etiqueta no puede decir otro
        el.addEventListener('pointerdown', () => pulsar(i));
        el.addEventListener('click', (e) => { if (e.detail === 0) pulsar(i); });
        return el;
      });
      cajaPads.append(...pads);
    };

    // Escuchar: la secuencia no suena sola. Mientras suena, ESCUCHA se ve inactivo y los pads no responden.
    const escucha = () => {
      if (sonando) return;
      sonando = true;
      pantalla.classList.add('escuchando');
      notas.forEach((numero, k) => {
        const { instrumento, nota } = sonidoDe(tanda, numero);
        secuencia.tocar(instrumento, nota, ESPERA_INICIO + k * ENTRE_NOTAS);
        esperar((ESPERA_INICIO + k * ENTRE_NOTAS) * 1000, () => encender(numero));
      });
      esperar((ESPERA_INICIO + notas.length * ENTRE_NOTAS) * 1000, () => {
        sonando = false;
        estado.tanda = escuchado(estado.tanda);
        dibujar();
      });
    };
    // Solo el icono (el triángulo de reproducir, la flecha): con etiqueta no cabe junto al altavoz en 320 px.
    const botonEscucha = completo
      ? boton({
        ancho: ANCHO_ESCUCHA, alto: ALTO_ESCUCHA, color: 'hoja', icono: 'siguiente', disposicion: 'solo',
        etiqueta: tanda.indice + 1 === totalRetos(tanda) ? 'TERMINAR' : 'SIGUIENTE',
        alPulsar: () => { estado.tanda = avanzar(estado.tanda); dibujar(); },
      })
      : boton({ ancho: ANCHO_ESCUCHA, alto: ALTO_ESCUCHA, color: 'hoja', icono: 'play', disposicion: 'solo', etiqueta: 'ESCUCHA', ayuda: conPista, alPulsar: escucha });
    botonEscucha.classList.add('eco-escucha');
    const escuchaInactiva = boton({ ancho: ANCHO_ESCUCHA, alto: ALTO_ESCUCHA, color: 'hoja', icono: 'play', disposicion: 'solo', etiqueta: 'ESCUCHA', inactivo: true });
    escuchaInactiva.classList.add('eco-escucha-inactiva');
    const inferior = div('eco-inferior');
    inferior.append(
      botonEscucha,
      ...(completo ? [] : [escuchaInactiva]),
      altavoz(),
    );

    // El altavoz suena y, además, enseña unos segundos cómo subir el volumen (la web no sabe si se oyó, así que sale siempre).
    let veces = 0; // cada toque reinicia los 3 s del globo
    function altavoz() {
      const caja = div('eco-altavoz');
      const globo = div('eco-globo');
      globo.innerHTML = iconoSvg('subirVolumen', { color: 'carbon', lado: LADO_GLOBO });
      const botonAltavoz = boton({
        ancho: LADO_ALTAVOZ, alto: LADO_ALTAVOZ, color: 'papel', etiqueta: 'PROBAR SONIDO', icono: 'escuchar', disposicion: 'solo',
        alPulsar: () => {
          acorde();
          const mio = ++veces;
          globo.classList.add('visible');
          esperar(GLOBO, () => { if (mio === veces) globo.classList.remove('visible'); });
        },
      });
      if (!estado.altavozSalto) {
        estado.altavozSalto = true;
        caja.classList.add('salta-altavoz'); // el salto va en la caja: el botón usa su propio transform al pulsarse
      }
      caja.append(globo, botonAltavoz);
      return caja;
    }
    // La demostración enseña la jugada que tocaría ahora; no toca la partida.
    const demostrar = () => {
      if (completo || sonando) return;
      cancelarMano();
      if (!tanda.reto.escuchado) {
        quitarMano = manoFantasma({ hasta: centro(botonEscucha) });
        return;
      }
      const jugada = siguientePad(tanda);
      quitarMano = manoFantasma({ hasta: centro(pads[jugada]) });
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

    // Los pads llenan la caja que sobra (en cuadrícula de 2 × 2), sin pasar de GRANDE ni bajar de lo táctil.
    const caja = cajaPads.getBoundingClientRect();
    crearPads(Math.max(LADO_TACTIL, Math.min(GRANDE, Math.floor((Math.min(caja.width, caja.height) - SEPARACION) / 2))));

    demostrarLaPrimeraVez({ estado, almacen, perfil, juego: JUEGO, pantalla, esperar: plazos.esperar, demostrar });

    return cancelarMano;
  }
}
