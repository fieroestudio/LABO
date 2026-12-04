// LABO — Tren de decenas (puerta Números y lógica): un tren llega con N pasajeros; el niño sube uno más al vagón abierto y
// coloca la tarjeta con el número que hay ahora (tres a elegir, con errores reales como 210 o 1001). Al llenarse el vagón
// se encoge y se va con los llenos; al llenarse el décimo, los diez forman un tren completo (100).
// Tanda de 5 retos. Una pieza o tarjeta equivocada vuelve deslizándose y rebota, sin rojo ni sonido feo. Pasados unos
// segundos atascado, la jugada que toca se rodea de caléndula (nunca se hace sola).
// Todo lo que importa vive en `estado` (la tanda, la ayuda, el vagón llenándose): girar el móvil redibuja desde él.
// La mano fantasma sale sola la primera vez que el perfil entra y con el botón de la mano.

import { bandeja, medidasBandeja } from '../../interfaz/bandeja.js';
import { boton, LADO_TACTIL } from '../../interfaz/boton.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { cancelarArrastre, fantasmasDeBandeja } from '../../interfaz/arrastre.js';
import { temporizadorAyuda } from '../../interfaz/ayuda.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { centro, div, esApaisado } from '../../interfaz/dom.js';
import { manoFantasma } from '../../interfaz/mano.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { dentroDe, MARGEN_SOLTAR } from '../../interfaz/soltar.js';
import { finDeTanda, tira } from '../../interfaz/tanda.js';
import { finalDeTanda, retoLogrado } from '../../audio/acordes.js';
import { alAparecerVoz, decir, hayVoz } from '../../audio/voz.js';
import { ALTO_TARJETA, ANCHO_TREN, huecoNumero, LADO_PASAJERO, pasajero, tarjeta, trenDe } from './piezas.js';
import { ASIENTOS, avanzar, colocar, llenaElVagon, nombre, nuevaTanda, partes, retoCompleto, RETOS_POR_TANDA, retosHechos, siguienteJugada, subir } from './logica.js';

const CLAVE_VISTO = 'tren';
const ESPERA_LLENO = 700; // ms que se ve el vagón lleno antes de encogerse
const VUELO = 500;        // ms que tarda el vagón en irse con los llenos
const ANCHO_SIGUIENTE = 160;
const ESCALA_MAX = 1.5;   // el tren crece como mucho esto en pantallas grandes
const HUECO_NUMERO = { ancho: 128, alto: 64, altoApaisado: 56 };

const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

export function trenDecenas(contenedor, { ancho, ir, estado, almacen, perfil }) {
  estado.tanda ??= nuevaTanda();
  estado.ayuda ??= false;
  estado.llenando ??= false; // el vagón recién llenado, antes de encogerse
  let limpiarPantalla = () => {};
  dibujar();
  return () => { cancelarArrastre(); limpiarPantalla(); };

  // Cada cambio grande redibuja la pantalla entera desde `estado`, igual que al girar el móvil.
  function dibujar() {
    cancelarArrastre();
    limpiarPantalla();
    contenedor.replaceChildren();
    limpiarPantalla = construir();
  }

  function construir() {
    const { tanda } = estado;
    if (tanda.terminada) {
      if (!estado.finSonado) { estado.finSonado = true; finalDeTanda(); }
      contenedor.append(finDeTanda({ ancho, color: 'cobalto', propuesta: tanda.propuesta, alCasa: () => ir('casa'), alOtra: () => ir('tren') }));
      return () => {};
    }

    const { reto } = tanda;
    const completo = retoCompleto(tanda);
    const apaisado = esApaisado();
    const llenando = estado.llenando; // el vagón recién llenado; solo es cierto tras subir y antes de colocar
    const habiaVoz = hayVoz();
    const jugada = estado.ayuda && !llenando ? siguienteJugada(tanda) : null;
    const plazos = crearPlazos(); // todos se cancelan al girar o salir
    const arrastres = fantasmasDeBandeja();
    let cancelarMano = () => {};
    const temporizador = temporizadorAyuda(() => { estado.ayuda = true; dibujar(); });

    // ---------- lo que se ve: el número (o su hueco), el tren y el andén ----------
    const numeroVisible = !reto.subido || completo;
    const valor = completo ? reto.inicio + 1 : reto.inicio;
    const medidas = apaisado ? undefined : medidasBandeja(ancho, reto.tarjetas.length);
    const anchoTarjeta = apaisado ? ALTO_TARJETA : medidas.lado; // girado: tarjetas de 72 en la bandeja de 2 columnas de tren.css
    const hueco = { ancho: HUECO_NUMERO.ancho, alto: apaisado ? HUECO_NUMERO.altoApaisado : HUECO_NUMERO.alto };
    const numero = div('tren-numero');
    const cifra = div('tren-cifra');
    const palabra = div('tren-palabra');
    if (numeroVisible) {
      if (completo) {
        cifra.innerHTML = tarjeta({ valor, ancho: hueco.ancho, alto: hueco.alto, estado: 'encajada' });
        if (estado.encajado) cifra.classList.add('encaja');
      } else cifra.textContent = valor;
      palabra.textContent = nombre(valor);
    } else cifra.innerHTML = huecoNumero(hueco.ancho, hueco.alto);
    estado.encajado = false;
    numero.append(cifra, palabra);
    if (numeroVisible && habiaVoz) {
      const altavoz = boton({ ancho: LADO_TACTIL, alto: LADO_TACTIL, color: 'papel', etiqueta: 'ESCUCHAR', icono: 'escuchar', disposicion: 'solo', alPulsar: () => decir(nombre(valor)) });
      altavoz.classList.add('tren-altavoz');
      numero.append(altavoz);
    }

    const visto = llenando ? { ...partes(reto.inicio), sueltos: ASIENTOS } : partes(reto.subido ? reto.inicio + 1 : reto.inicio);
    const { elemento: trenEl, abierto } = trenDe(visto);
    const zona = div('tren-zona');
    zona.append(trenEl);

    // Soltar vale sobre el vagón abierto (el pasajero) o sobre el número (la tarjeta), con un margen.
    const enElVagon = (x, y) => dentroDe(abierto.getBoundingClientRect(), x, y, MARGEN_SOLTAR);
    const enElNumero = (x, y) => dentroDe(numero.getBoundingClientRect(), x, y, MARGEN_SOLTAR);
    // Un fallo no se anota: la pieza vuelve deslizándose y, al llegar, rebota un poco.
    const anden = div('tren-anden');
    if (completo) {
      anden.append(boton({
        ancho: ANCHO_SIGUIENTE, alto: 96, color: 'cobalto', icono: 'siguiente', disposicion: 'solo',
        etiqueta: tanda.indice + 1 === RETOS_POR_TANDA ? 'TERMINAR' : 'SIGUIENTE',
        alPulsar: () => { estado.tanda = avanzar(tanda); estado.ayuda = false; dibujar(); },
      }));
    } else if (!reto.subido) {
      anden.append(bandeja({ piezas: [{
        etiqueta: 'PASAJERO',
        html: pasajero({ lado: LADO_PASAJERO, ayuda: jugada?.tipo === 'pasajero' }),
        ancho: LADO_TACTIL,
        crearFantasma: (casilla) => arrastres.crear(casilla, { html: pasajero({ lado: LADO_PASAJERO, estado: 'arrastrada' }), ancho: LADO_PASAJERO, alto: LADO_PASAJERO }),
        alSoltar: ({ centroX, centroY }) => {
          if (!enElVagon(centroX, centroY)) return arrastres.fallar();
          estado.tanda = subir(tanda);
          estado.ayuda = false;
          estado.llenando = llenaElVagon(tanda);
          dibujar();
          return true;
        },
      }] }));
    } else if (!llenando) {
      anden.append(bandeja({ medidas, piezas: reto.tarjetas.map((numeroTarjeta) => ({
        etiqueta: String(numeroTarjeta),
        html: tarjeta({ valor: numeroTarjeta, ancho: anchoTarjeta, ayuda: jugada?.valor === numeroTarjeta }),
        ancho: anchoTarjeta,
        crearFantasma: (casilla) => arrastres.crear(casilla, { html: tarjeta({ valor: numeroTarjeta, ancho: anchoTarjeta, estado: 'arrastrada' }), ancho: anchoTarjeta, alto: ALTO_TARJETA }),
        alSoltar: ({ centroX, centroY }) => {
          if (!enElNumero(centroX, centroY)) return arrastres.fallar();
          const { tanda: nueva, acierto } = colocar(tanda, numeroTarjeta);
          if (!acierto) return arrastres.fallar();
          estado.tanda = nueva;
          estado.ayuda = false;
          estado.encajado = true;
          retoLogrado();
          dibujar();
          return true;
        },
      })) }));
    }

    // ---------- la mano fantasma: enseña la jugada que toca ahora, sin tocar la partida ----------
    const demostrar = () => {
      const toca = siguienteJugada(tanda);
      if (!toca || llenando) return;
      cancelarMano();
      const casillas = anden.querySelectorAll('.bandeja-casilla');
      if (toca.tipo === 'pasajero') {
        cancelarMano = manoFantasma({
          desde: centro(casillas[0]), hasta: centro(abierto),
          pieza: { html: pasajero({ lado: LADO_PASAJERO, estado: 'arrastrada' }), ancho: LADO_PASAJERO, alto: LADO_PASAJERO },
        });
        return;
      }
      cancelarMano = manoFantasma({
        desde: centro(casillas[reto.tarjetas.indexOf(toca.valor)]), hasta: centro(cifra),
        pieza: { html: tarjeta({ valor: toca.valor, ancho: anchoTarjeta, estado: 'arrastrada' }), ancho: anchoTarjeta, alto: ALTO_TARJETA },
      });
    };

    // ---------- la pantalla ----------
    const pantalla = div('pantalla tren-pantalla');
    pantalla.append(
      cabecera({
        titulo: 'TREN',
        alVolver: () => ir('area', { area: 'numeros' }),
        accion: accionDemo(completo || llenando, demostrar),
      }),
      tira({ total: RETOS_POR_TANDA, hechas: retosHechos(tanda), color: 'cobalto' }),
      numero, zona, anden,
    );
    contenedor.append(pantalla); // ya en la página, para medir cuánto sitio sobra

    // El tren se escala entero (canto incluido) para llenar la zona sin salirse.
    const caja = zona.getBoundingClientRect();
    const escala = Math.max(0.1, Math.min(caja.width / ANCHO_TREN, caja.height / trenEl.offsetHeight, ESCALA_MAX));
    trenEl.style.transform = `scale(${escala})`;

    if (llenando) { // el vagón lleno se ve un momento y luego se encoge hacia los llenos
      plazos.esperar(ESPERA_LLENO).then(() => {
        const { left, top, width, height } = abierto.getBoundingClientRect();
        estado.vuelo = { left, top, width, height };
        estado.llenando = false;
        dibujar();
      });
    }
    if (estado.vuelo) { animarVuelo(estado.vuelo); estado.vuelo = null; }

    function animarVuelo(desde) { // el vagón lleno viaja de donde estaba a su sitio entre los llenos; el vacío nuevo entra por un lado
      if (sinMovimiento.matches) return;
      const llegada = trenEl.querySelector('.tren-llenos').lastElementChild;
      if (!llegada) return;
      const r = llegada.getBoundingClientRect();
      const [dx, dy] = [desde.left + desde.width / 2 - (r.left + r.width / 2), desde.top + desde.height / 2 - (r.top + r.height / 2)];
      llegada.animate([{ transform: `translate(${dx / escala}px, ${dy / escala}px) scale(${desde.width / r.width}, ${desde.height / r.height})` }, { transform: 'none' }], { duration: VUELO, easing: 'ease-in-out' });
      abierto.animate([{ transform: `translateX(${desde.width / escala}px)` }, { transform: 'none' }], { duration: VUELO, easing: 'ease-out' });
    }

    // La ayuda cuenta desde el último toque. Una vez encendida se queda hasta que el niño haga algo que cambia la partida.
    if (!estado.ayuda && !completo && !llenando) temporizador.vigilar(pantalla);
    if (!completo && !llenando) demostrarLaPrimeraVez({ estado, almacen, perfil, juego: CLAVE_VISTO, pantalla, esperar: plazos.esperar, demostrar });
    const quitarAvisoVoces = alAparecerVoz(habiaVoz, dibujar);

    return () => {
      quitarAvisoVoces();
      temporizador.parar();
      cancelarMano();
      plazos.cancelar();
    };
  }
}
