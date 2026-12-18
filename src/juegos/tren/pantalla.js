// LABO — Tren de decenas (puerta Números y lógica). Tanda de 5 retos de tres tipos (lógica.js):
//   leer: el tren llega con N; se coloca la tarjeta que lo dice (tres a elegir, con errores reales como 43 o 304).
//   hacer: se monta el número con vagones llenos (10) y pasajeros y se pulsa LISTO; arrastrar una pieza del tren a la papelera
//     QUITAR la baja (los vagones llenos se agarran como grupo: cada uno es demasiado pequeño); tocarla solo enseña el gesto.
//   uno más: se sube un pasajero y se coloca la tarjeta del número nuevo; se ve "29 + 1 = [hueco]".
//   diez más (nivel 'decenas'): igual, pero se sube un vagón lleno: "34 + 10 = [hueco]".
//   camino (nivel 'decenas'): sin tren; una fila de 4 números con un hueco, y se coloca la tarjeta que falta.
// Al llenarse el vagón abierto se encoge y se va con los llenos; al llenarse el décimo, los diez forman un tren completo (100).
// Una pieza o tarjeta equivocada vuelve deslizándose y rebota, sin rojo ni sonido feo. Tras dos fallos en el reto,
// se rodea de caléndula dónde mirar (los vagones llenos o los pasajeros): nunca por tiempo, nunca la respuesta.
// Todo lo que importa vive en `estado` (la tanda, el vagón llenándose): girar el móvil redibuja desde él.
// La mano fantasma sale sola la primera vez que el perfil entra y con el botón de la mano.

import { bandeja, medidasBandeja } from '../../interfaz/bandeja.js';
import { boton, LADO_TACTIL } from '../../interfaz/boton.js';
import { medidasFila } from '../../interfaz/herramientas.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { arrastrable, cancelarArrastre, fantasmaFicha, fantasmasDeBandeja } from '../../interfaz/arrastre.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { consigna } from '../../interfaz/consigna.js';
import { centro, div, esApaisado, rebotar } from '../../interfaz/dom.js';
import { manoUnica } from '../../interfaz/mano.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { papeleraArrastre } from '../../interfaz/papelera-arrastre.js';
import { crearSoltar, dentroDe, MARGEN_SOLTAR } from '../../interfaz/soltar.js';
import { finDeTanda, tira } from '../../interfaz/tanda.js';
import { finalDeTanda, retoLogrado } from '../../audio/acordes.js';
import { alAparecerVoz, decir, hayVoz } from '../../audio/voz.js';
import { registrarTanda } from '../../datos/progreso.js';
import { resumenTanda } from '../../interfaz/pista.js';
import { ALTO_TARJETA, huecoNumero, PANTALLA_ANCHA_Y_ALTA, LADO_PASAJERO, pasajero, tarjeta } from '../../interfaz/vagon.js';
import { LLENO, piezaVagon, trenDe, vagonesPorFila } from './piezas.js';
import {
  ASIENTOS, avanzar, colocar, consigna as consignaDe, esUnoMas, listo, llenaElVagon, nombre, nuevaTanda, numeroEnTren, partes, pista, poner, quitar, resultado, retoCompleto, retosHechos, seVeElAbierto, sinRotulo100, siguienteJugada, subir, totalRetos,
} from './logica.js';

const CLAVE_VISTO = 'tren';
const ESPERA_LLENO = 1000; // ms que se ve el vagón lleno antes de cerrarse
const ESPERA_CIERRE = 800; // ms que se ve con su pegatina "10" puesta, antes de encogerse
const VUELO = 1000;        // ms que tarda el vagón en irse con los llenos
const ANCHO_SIGUIENTE = 160;
const ESCALA_MAX = 1.5;   // el tren crece como mucho esto en pantallas grandes
const HUECO_NUMERO = { ancho: 96, alto: 64, altoApaisado: 56 }; // la respuesta tiene como mucho 3 cifras
const ANCHO_LISTO = 96;
const MAX_POR_FILA = 5;     // fuera del móvil girado, como mucho 5 vagones llenos por fila (lo que cabe en un móvil de 412), aunque la pantalla sea ancha
const POCOS_VAGONES = 4; // hasta aquí todos van en una sola fila, a todo el ancho
const CANTO_FICHA = 8; // lo que sobresale la ficha de su cara (canto de 8 px)
const ANCHO_COLUMNA_APAISADO = 188; // la bandeja de 2 columnas y su hueco (tren.css): el camino ocupa el resto
const SEPARACION_ANDEN = 16;

// Las dos piezas del andén, dibujadas a su tamaño de andén (la ficha sin su caja).
const elPasajero = (opciones) => pasajero({ lado: LADO_PASAJERO, ...opciones });
const elVagon = (opciones) => piezaVagon(opciones).outerHTML;
// Lo que se arrastra (y lleva la mano fantasma): la pieza «arrastrada» con su tamaño.
const fichaPasajero = () => ({ html: elPasajero({ estado: 'arrastrada' }), ancho: LADO_PASAJERO, alto: LADO_PASAJERO });
const fichaVagon = () => ({ html: elVagon({ estado: 'arrastrada' }), ancho: LLENO.ancho, alto: LLENO.alto });

// Lo que lleva el tren en pantalla. `llenando`: el vagón recién llenado, justo antes de encogerse (10 pasajeros, aún sin ir con los llenos).
function trenVisto(reto, llenando) {
  if (reto.tipo === 'hacer') return llenando ? { trenes: 0, vagonesLlenos: reto.vagones - 1, sueltos: ASIENTOS } : { trenes: 0, vagonesLlenos: reto.vagones, sueltos: reto.sueltos };
  if (llenando) return { ...partes(reto.inicio), sueltos: ASIENTOS };
  return partes(numeroEnTren(reto));
}

const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

export function trenDecenas(contenedor, { ancho, ir, estado, almacen, perfil, ajustes }) {
  estado.tanda ??= nuevaTanda({ retos: ajustes.retos, hasta: ajustes.progreso.tren.nivel });
  estado.fase ??= null; // el vagón recién llenado: 'lleno' (se ve lleno), 'cerrado' (con su pegatina encima) y luego se encoge hacia los llenos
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
      if (!estado.finSonado) {
        estado.finSonado = true;
        finalDeTanda();
        registrarTanda(almacen, perfil.id, ajustes.progreso, 'tren', resumenTanda(tanda, totalRetos(tanda)));
      }
      contenedor.append(finDeTanda({ ancho, color: 'cobalto', propuesta: tanda.propuesta, alCasa: () => ir('casa'), alOtra: () => ir('tren') }));
      return () => {};
    }

    const { reto } = tanda;
    const completo = retoCompleto(tanda);
    const apaisado = esApaisado();
    const llenando = estado.fase !== null; // el vagón recién llenado; solo es cierto antes de que se encoja
    const habiaVoz = hayVoz();
    const plazos = crearPlazos(); // todos se cancelan al girar o salir
    const arrastres = fantasmasDeBandeja();
    const mano = manoUnica();
    const fichaTarjeta = (valor) => ({ html: tarjeta({ valor, ancho: lado, estado: 'arrastrada' }), ancho: lado, alto: ALTO_TARJETA });
    // La mano lleva una pieza de una casilla a su sitio. También al tocar la pieza en la bandeja: enseña el gesto sin colocarla.
    const llevar = (desde, hasta, pieza) => mano.mostrar({ desde: centro(desde), hasta: centro(hasta), pieza });
    const armando = reto.tipo === 'hacer';
    const camino = reto.tipo === 'camino'; // sin tren: una fila de números con un hueco
    const conSuma = esUnoMas(reto); // "29 + 1 = [hueco]" desde que sube lo que sube
    const sumando = conSuma && reto.subido;
    const hayHueco = sumando || reto.tipo === 'leer' || camino; // dónde va la tarjeta: lo que se lee, lo que sale de sumar o lo que falta

    // ---------- lo que se ve: el número (o su hueco), el tren y el andén ----------
    // La palabra que se ve debajo: la del número que enseña el reto ahora (ninguna mientras se espera la respuesta).
    const visible = armando ? reto.objetivo : completo ? resultado(reto) : hayHueco ? null : reto.inicio;
    const medidas = apaisado || armando ? undefined : medidasBandeja(ancho, reto.tarjetas.length);
    const lado = apaisado ? ALTO_TARJETA : medidas?.lado; // girado: tarjetas de 72 en la bandeja de 2 columnas de tren.css
    const hueco = { ancho: HUECO_NUMERO.ancho, alto: apaisado ? HUECO_NUMERO.altoApaisado : HUECO_NUMERO.alto };
    const numero = div('tren-numero');
    const cifra = div('tren-cifra');
    const palabra = div('tren-palabra');
    let casillaHueco = cifra; // adonde llevan las tarjetas (y la mano)
    let fila = null; // el camino: 4 casillas de lado a lado
    if (camino) {
      const { lado: ladoFila, hueco: huecoFila } = medidasFila(apaisado ? ancho - ANCHO_COLUMNA_APAISADO : ancho, reto.fila.length);
      const altoFila = apaisado ? HUECO_NUMERO.altoApaisado : ALTO_TARJETA;
      fila = div('tren-fila');
      fila.style.gap = `${huecoFila}px`;
      const ancho1 = ladoFila - CANTO_FICHA; // la ficha ocupa su cara más el canto y el reborde: 4 casillas juntas no pasan del ancho
      for (const n of reto.fila) {
        const casilla = div(n === null ? 'tren-hueco' : 'tren-fijo');
        casilla.innerHTML = n !== null ? tarjeta({ valor: n, ancho: ancho1, alto: altoFila, estado: 'encajada' })
          : completo ? tarjeta({ valor: resultado(reto), ancho: ancho1, alto: altoFila, estado: 'encajada' }) : huecoNumero(ancho1, altoFila);
        if (n === null) casillaHueco = casilla;
        fila.append(casilla);
      }
    } else if (hayHueco) {
      if (sumando) {
        const suma = div('tren-suma');
        suma.textContent = `${reto.inicio} + ${resultado(reto) - reto.inicio} =`;
        cifra.append(suma);
      }
      casillaHueco = div('tren-hueco');
      casillaHueco.innerHTML = completo ? tarjeta({ valor: resultado(reto), ancho: hueco.ancho, alto: hueco.alto, estado: 'encajada' }) : huecoNumero(hueco.ancho, hueco.alto);
      cifra.append(casillaHueco);
    } else if (!armando) cifra.textContent = visible; // en "hacer" el número va en el cartel y en la palabra, no en cifra grande
    if (visible !== null) palabra.textContent = nombre(visible);
    numero.append(cifra, palabra);
    const encaja = estado.encajado; // el reto se acaba de completar: la tarjeta (o el tren) encaja
    estado.encajado = false;
    if (visible !== null && habiaVoz) {
      const altavoz = boton({ ancho: LADO_TACTIL, alto: LADO_TACTIL, color: 'papel', etiqueta: 'ESCUCHAR', icono: 'escuchar', disposicion: 'solo', alPulsar: () => decir(nombre(visible)) });
      altavoz.classList.add('tren-altavoz');
      numero.append(altavoz);
    }

    const cerrando = estado.fase === 'cerrado';
    const visto = camino ? null : trenVisto(reto, llenando);
    const sitios = visto ? visto.trenes * 2 + visto.vagonesLlenos : 0; // el 100 ocupa dos
    const porFila = sitios <= POCOS_VAGONES ? Math.max(2, sitios) : (apaisado ? vagonesPorFila(ancho - ANCHO_COLUMNA_APAISADO) : vagonesPorFila(ancho, MAX_POR_FILA)); // pocos: toda la fila, más grandes (mínimo 2 columnas: el vagón abierto no cabe en menos); muchos: los que caben
    const { elemento: trenEl, abierto, llenos, ancho: anchoTren } = camino ? {} : trenDe(visto, { cuentas: armando, cerrando, abiertoVisible: seVeElAbierto(reto, llenando), porFila, sin100: sinRotulo100(reto) });
    const zona = div('tren-zona');
    zona.append(camino ? fila : trenEl);
    if (encaja) (hayHueco ? casillaHueco : zona).classList.add('encaja');
    // La pista rodea los vagones llenos (o todo el tren si aún no hay ninguno) o el vagón abierto. Un fallo la enciende sin redibujar.
    const ultimoLleno = () => [...llenos.querySelectorAll('.tren-lleno')].at(-1); // el último vagón lleno (los llenos van en filas)
    const marcarPista = () => {
      const queMirar = llenando ? null : pista(estado.tanda);
      if (queMirar === 'fila') fila.classList.add('tren-pista');
      else if (queMirar === 'sueltos') abierto.classList.add('tren-pista');
      else if (queMirar === 'vagones') (llenos.childElementCount ? llenos : zona).classList.add('tren-pista');
    };
    marcarPista();

    // Soltar vale sobre el vagón abierto (el pasajero), sobre el tren (un vagón lleno) o sobre el número (la tarjeta), con un margen.
    const sobre = (el) => (x, y) => dentroDe(el.getBoundingClientRect(), x, y, MARGEN_SOLTAR);
    const enElVagon = sobre(abierto);
    const enElTren = sobre(zona);
    const enElNumero = sobre(camino ? fila : numero);
    // Un fallo vuelve la pieza deslizándose y, al llegar, rebota un poco; solo suma al conteo de la pista.
    // Los manejadores leen `estado.tanda` para cambiar la partida: un fallo no redibuja, y `tanda` (la del dibujo) se quedaría con el conteo viejo.
    const cambiar = (nueva, extra = {}) => { // la jugada buena: se anota y se redibuja
      estado.tanda = nueva;
      Object.assign(estado, extra);
      dibujar();
      return true;
    };
    const anden = div('tren-anden');
    let botonListo = null;
    if (completo) {
      anden.append(boton({
        ancho: ANCHO_SIGUIENTE, alto: 96, color: 'cobalto', icono: 'siguiente', disposicion: 'solo',
        etiqueta: tanda.indice + 1 === totalRetos(tanda) ? 'TERMINAR' : 'SIGUIENTE',
        alPulsar: () => cambiar(avanzar(estado.tanda)),
      }));
    } else if (!llenando && armando) { // (mientras el vagón se va con los llenos no hay nada que tocar)
      const medidasArmar = medidasBandeja(ancho - ANCHO_LISTO - SEPARACION_ANDEN, 2);
      anden.append(bandeja({ medidas: apaisado ? undefined : medidasArmar, piezas: [
        {
          etiqueta: 'VAGÓN DE 10', html: elVagon(), ancho: LADO_TACTIL,
          crearFantasma: (casilla) => arrastres.crear(casilla, fichaVagon()),
          alToque: (casilla) => llevar(casilla, zona, fichaVagon()),
          alSoltar: ({ centroX, centroY }) => {
            const nueva = poner(estado.tanda, 'vagon');
            return enElTren(centroX, centroY) && nueva !== estado.tanda ? cambiar(nueva) : arrastres.fallar();
          },
        },
        {
          etiqueta: 'PASAJERO', html: elPasajero(), ancho: LADO_TACTIL,
          crearFantasma: (casilla) => arrastres.crear(casilla, fichaPasajero()),
          alToque: (casilla) => llevar(casilla, abierto, fichaPasajero()),
          alSoltar: ({ centroX, centroY }) => {
            const nueva = poner(estado.tanda, 'pasajero');
            if (!enElVagon(centroX, centroY) || nueva === estado.tanda) return arrastres.fallar();
            return cambiar(nueva, { fase: nueva.reto.vagones > reto.vagones ? 'lleno' : null });
          },
        },
      ] }));
      botonListo = boton({
        ancho: ANCHO_LISTO, alto: apaisado ? 80 : 96, color: 'cobalto', icono: 'listo', disposicion: 'solo', etiqueta: 'LISTO',
        inactivo: reto.vagones + reto.sueltos === 0,
        alPulsar: () => {
          const { tanda: nueva, acierto } = listo(estado.tanda);
          if (!acierto) { // el tren se sacude un poco y se queda como estaba
            estado.tanda = nueva;
            marcarPista();
            return rebotar(zona);
          }
          retoLogrado();
          cambiar(nueva, { encajado: true });
        },
      });
      anden.append(botonListo);
      // Quitar: arrastrar una pieza del tren a la papelera. Tocarla enseña el gesto sin quitarla.
      const papelera = papeleraArrastre(zona, anden);
      const quitable = (el, pieza, ficha, desde, casilla) => {
        el.classList.add('quitable');
        arrastrable(el, {
          ...papelera,
          crearFantasma: () => fantasmaFicha({ ...ficha(), desde: centro(desde()) }),
          alToque: () => llevar(desde(), casilla(), ficha()),
          alSoltar: crearSoltar(zona, anden)({ alQuitar: () => cambiar(quitar(estado.tanda, pieza)) }),
        });
      };
      const casillaAnden = (i) => () => anden.querySelectorAll('.bandeja-casilla')[i];
      if (reto.vagones > 0) quitable(llenos, 'vagon', fichaVagon, ultimoLleno, casillaAnden(0));
      if (reto.sueltos > 0) quitable(abierto, 'pasajero', fichaPasajero, () => abierto, casillaAnden(1));
    } else if (reto.tipo === 'diez' && !reto.subido) { // se sube un vagón lleno al tren
      anden.append(bandeja({ piezas: [{
        etiqueta: 'VAGÓN DE 10',
        html: elVagon(),
        ancho: LADO_TACTIL,
        crearFantasma: (casilla) => arrastres.crear(casilla, fichaVagon()),
        alToque: (casilla) => llevar(casilla, zona, fichaVagon()),
        alSoltar: ({ centroX, centroY }) => (enElTren(centroX, centroY) ? cambiar(subir(estado.tanda)) : arrastres.fallar()),
      }] }));
    } else if (conSuma && !reto.subido) {
      anden.append(bandeja({ piezas: [{
        etiqueta: 'PASAJERO',
        html: elPasajero(),
        ancho: LADO_TACTIL,
        crearFantasma: (casilla) => arrastres.crear(casilla, fichaPasajero()),
        alToque: (casilla) => llevar(casilla, abierto, fichaPasajero()),
        alSoltar: ({ centroX, centroY }) => (enElVagon(centroX, centroY) ? cambiar(subir(estado.tanda), { fase: llenaElVagon(tanda) ? 'lleno' : null }) : arrastres.fallar()),
      }] }));
    } else if (!llenando) {
      anden.append(bandeja({ medidas, piezas: reto.tarjetas.map((numeroTarjeta) => ({
        etiqueta: String(numeroTarjeta),
        html: tarjeta({ valor: numeroTarjeta, ancho: lado }),
        ancho: lado,
        crearFantasma: (casilla) => arrastres.crear(casilla, fichaTarjeta(numeroTarjeta)),
        alToque: (casilla) => llevar(casilla, casillaHueco, fichaTarjeta(numeroTarjeta)),
        alSoltar: ({ centroX, centroY }) => {
          if (!enElNumero(centroX, centroY)) return arrastres.fallar();
          const { tanda: nueva, acierto } = colocar(estado.tanda, numeroTarjeta);
          if (!acierto) {
            estado.tanda = nueva;
            marcarPista();
            return arrastres.fallar();
          }
          retoLogrado();
          return cambiar(nueva, { encajado: true });
        },
      })) }));
    }

    // ---------- la mano fantasma: enseña la jugada que toca ahora, sin tocar la partida ----------
    const demostrar = () => {
      const toca = siguienteJugada(tanda);
      if (!toca || llenando) return;
      const casillas = anden.querySelectorAll('.bandeja-casilla');
      const [casillaVagon, casillaPasajero] = armando ? casillas : reto.tipo === 'diez' ? [casillas[0]] : [undefined, casillas[0]];
      if (toca.tipo === 'pasajero') llevar(casillaPasajero, abierto, fichaPasajero());
      else if (toca.tipo === 'vagon') llevar(casillaVagon, zona, fichaVagon());
      else if (toca.tipo === 'quitar') toca.pieza === 'vagon' ? llevar(ultimoLleno(), casillaVagon, fichaVagon()) : llevar(abierto, casillaPasajero, fichaPasajero());
      else if (toca.tipo === 'listo') mano.mostrar({ hasta: centro(botonListo) });
      else llevar(casillas[reto.tarjetas.indexOf(toca.valor)], casillaHueco, fichaTarjeta(toca.valor));
    };

    // ---------- la pantalla ----------
    const pantalla = div('pantalla tren-pantalla');
    pantalla.append(
      cabecera({
        titulo: 'TREN',
        alVolver: () => ir('area', { area: 'numeros' }),
        accion: accionDemo(completo || llenando, demostrar),
      }),
      tira({ total: totalRetos(tanda), hechas: retosHechos(tanda), color: 'cobalto' }),
      consigna(consignaDe(tanda)), ...(camino ? [] : [numero]), zona, anden,
    );
    contenedor.append(pantalla); // ya en la página, para medir cuánto sitio sobra

    // El tren se escala entero (canto incluido) para llenar la zona sin salirse.
    const caja = zona.getBoundingClientRect();
    const escala = camino ? 1 : Math.max(0.1, Math.min(caja.width / anchoTren, caja.height / trenEl.offsetHeight, ESCALA_MAX));
    if (!camino) trenEl.style.transform = `scale(${escala})`;
    if (!camino && matchMedia(PANTALLA_ANCHA_Y_ALTA).matches) { // pantalla ancha y alta: tren y andén juntos, el sitio que sobra se reparte arriba y abajo
      Object.assign(zona.style, { flex: 'none', height: `${trenEl.offsetHeight * escala}px`, marginTop: 'auto' });
      anden.style.marginBottom = 'auto';
    }

    if (llenando) { // el vagón lleno se ve un momento, se cierra con su pegatina y luego se encoge hacia los llenos
      plazos.esperar(cerrando ? ESPERA_CIERRE : ESPERA_LLENO).then(() => {
        if (!cerrando) estado.fase = 'cerrado';
        else {
          const { left, top, width, height } = abierto.getBoundingClientRect();
          estado.vuelo = { left, top, width, height };
          estado.fase = null;
        }
        dibujar();
      });
    }
    if (estado.vuelo) { animarVuelo(estado.vuelo); estado.vuelo = null; }

    function animarVuelo(desde) { // el vagón lleno viaja de donde estaba a su sitio entre los llenos; el vacío nuevo entra por un lado
      if (sinMovimiento.matches) return;
      const llegada = ultimoLleno();
      if (!llegada) return;
      const r = llegada.getBoundingClientRect();
      const [dx, dy] = [desde.left + desde.width / 2 - (r.left + r.width / 2), desde.top + desde.height / 2 - (r.top + r.height / 2)];
      llegada.animate([{ transform: `translate(${dx / escala}px, ${dy / escala}px) scale(${desde.width / r.width})` }, { transform: 'none' }], { duration: VUELO, easing: 'ease-in-out' });
      abierto.animate([{ transform: `translateX(${desde.width / escala}px)` }, { transform: 'none' }], { duration: VUELO, easing: 'ease-out' });
    }

    if (!completo && !llenando) demostrarLaPrimeraVez({ estado, almacen, perfil, juego: CLAVE_VISTO, pantalla, esperar: plazos.esperar, demostrar });
    const quitarAvisoVoces = alAparecerVoz(habiaVoz, dibujar);

    return () => {
      quitarAvisoVoces();
      mano.quitar();
      plazos.cancelar();
    };
  }
}
