// LABO — Sube y baja (puerta Números y lógica). Tanda de 3, 5 u 8 retos de sumar con alguna resta (lógica.js):
//   suma: el tren llega con `a` pasajeros sentados y esperan `b` en el andén; se arrastran al tren de uno en uno ("7 + 4 =").
//   resta: llega con `a` y bajan `b`: se arrastra un pasajero del tren al andén (la papelera QUITAR cubre el andén mientras se arrastra);
//     siempre baja el último sentado, toque el que toque. Tocar un pasajero enseña el gesto, nunca lo baja.
// Al terminar de subir o bajar, tres tarjetas sustituyen a los pasajeros del andén y se arrastra la buena al hueco de la cuenta.
// Una tarjeta equivocada vuelve y rebota, sin rojo ni sonido feo; tras dos fallos se rodean los asientos que se movieron (nunca la tarjeta).
// El segundo vagón solo se ve si en algún momento hay más de 10 sentados; el primero muestra su "10" cuando se llena.
// Todo lo que importa vive en `estado` (la tanda): girar el móvil redibuja desde él. La mano fantasma sale sola la primera vez.

import { bandeja, medidasBandeja } from '../../interfaz/bandeja.js';
import { boton, LADO_TACTIL } from '../../interfaz/boton.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { arrastrable, cancelarArrastre, fantasmaFicha, fantasmasDeBandeja } from '../../interfaz/arrastre.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { consigna } from '../../interfaz/consigna.js';
import { centro, div, esApaisado } from '../../interfaz/dom.js';
import { manoUnica } from '../../interfaz/mano.js';
import { papeleraArrastre } from '../../interfaz/papelera-arrastre.js';
import { resumenTanda } from '../../interfaz/pista.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { crearSoltar, dentroDe, MARGEN_SOLTAR } from '../../interfaz/soltar.js';
import { finDeTanda, tira } from '../../interfaz/tanda.js';
import { ALTO_TARJETA, ASIENTOS, PANTALLA_ANCHA_Y_ALTA, CAJA_LOCO, HUECO_VAGONES, huecoNumero, LADO_PASAJERO, locomotora, pasajero, tarjeta, VIA, vagonEnVia } from '../../interfaz/vagon.js';
import { finalDeTanda, retoLogrado } from '../../audio/acordes.js';
import { registrarTanda } from '../../datos/progreso.js';
import {
  asientosPista, avanzar, colocar, consigna as consignaDe, cuenta, faltan, mover, nuevaTanda, paraTarjeta, resultado, retoCompleto, retosHechos, sentados,
  siguienteJugada, totalRetos, vagonesDe,
} from './logica.js';

const CLAVE_VISTO = 'sumas';
const ANCHO_VAGON_SUBE = 210; // el vagón del tren a su tamaño natural; la pantalla escala el tren entero
const ESCALA_MAX = 1.5;       // el tren crece como mucho esto en pantallas grandes
const ETIQUETA = { valor: 10, color: 'papel', ancho: 56, alto: 32 }; // el "10" sobre el techo del primer vagón cuando se llena
const HUECO_NUMERO = { ancho: 96, alto: 64, altoApaisado: 56 };
const ANCHO_SIGUIENTE = 160;
const PASAJEROS_APAISADO = 4; // la bandeja girada es de 2 columnas (tren.css)

const elPasajero = (opciones) => pasajero({ lado: LADO_PASAJERO, ...opciones });
const fichaPasajero = () => ({ html: elPasajero({ estado: 'arrastrada' }), ancho: LADO_PASAJERO, alto: LADO_PASAJERO });

// El tren a su tamaño natural: la locomotora y uno o dos vagones (uno encima del otro; girado, en fila). Devuelve { elemento, cajas, asientos }:
// `asientos` son los de todos los vagones en orden (el primero del primer vagón, ..., el décimo del primero, el primero del segundo...).
function trenDe(reto, apaisado) {
  const [vagones, total] = [vagonesDe(reto), sentados(reto)];
  const cajas = Array.from({ length: vagones }, (_, i) => vagonEnVia({
    ocupados: Math.max(0, Math.min(total - i * ASIENTOS, ASIENTOS)), ancho: ANCHO_VAGON_SUBE, clase: 'sube-vagon', via: 17,
    etiqueta: vagones === 2 && i === 0 ? // con dos vagones, el "10" del primero ocupa sitio siempre y se dibuja cuando se llena
      { ...ETIQUETA, oculta: total < ASIENTOS } : null,
  }));
  const elemento = div(apaisado ? 'sube-tren en-fila' : 'sube-tren');
  elemento.style.cssText = `--hueco:${HUECO_VAGONES}px;--via:${VIA}px;--caja-loco:${CAJA_LOCO}px`;
  cajas.forEach((caja, i) => {
    const fila = div('sube-fila');
    if (i === 0) fila.append(locomotora());
    fila.append(caja);
    elemento.append(fila);
  });
  return { elemento, cajas, asientos: cajas.flatMap((caja) => [...caja.querySelectorAll('.tren-asiento')]) };
}

export function subeYBaja(contenedor, { ancho, ir, estado, almacen, perfil, ajustes }) {
  estado.tanda ??= nuevaTanda({ retos: ajustes.retos, nivel: ajustes.progreso.sumas.nivel });
  let limpiarPantalla = () => {};
  dibujar();
  return () => { cancelarArrastre(); limpiarPantalla(); };

  // Cada cambio redibuja la pantalla entera desde `estado`, igual que al girar el móvil.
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
        registrarTanda(almacen, perfil.id, ajustes.progreso, 'sumas', resumenTanda(tanda, totalRetos(tanda)));
      }
      contenedor.append(finDeTanda({ ancho, color: 'cobalto', propuesta: tanda.propuesta, alCasa: () => ir('casa'), alOtra: () => ir('sumas') }));
      return () => {};
    }

    const { reto } = tanda;
    const completo = retoCompleto(tanda);
    const apaisado = esApaisado();
    const plazos = crearPlazos(); // todos se cancelan al girar o salir
    const arrastres = fantasmasDeBandeja();
    const mano = manoUnica();
    const restando = reto.tipo === 'resta';
    const elegir = paraTarjeta(tanda); // ya han subido o bajado todos: toca la tarjeta
    const medidas = apaisado ? undefined : medidasBandeja(ancho, reto.tarjetas.length);
    const lado = apaisado ? ALTO_TARJETA : medidas.lado; // girado: tarjetas de 72 en la bandeja de 2 columnas
    const fichaTarjeta = (valor) => ({ html: tarjeta({ valor, ancho: lado, estado: 'arrastrada' }), ancho: lado, alto: ALTO_TARJETA });
    const llevar = (desde, hasta, pieza) => mano.mostrar({ desde: centro(desde), hasta: centro(hasta), pieza });

    // ---------- lo que se ve: el tren, el andén y la cuenta con su hueco ----------
    const { elemento: trenEl, cajas, asientos } = trenDe(reto, apaisado);
    const zona = div('sube-zona');
    zona.append(trenEl);

    const hueco = { ancho: HUECO_NUMERO.ancho, alto: apaisado ? HUECO_NUMERO.altoApaisado : HUECO_NUMERO.alto };
    const casillaHueco = div('sube-hueco');
    casillaHueco.innerHTML = completo ? tarjeta({ valor: resultado(reto), ...hueco, estado: 'encajada' }) : huecoNumero(hueco.ancho, hueco.alto);
    const textoCuenta = div('sube-cuenta-texto');
    textoCuenta.textContent = cuenta(reto);
    const cuentaEl = div('sube-cuenta');
    cuentaEl.append(textoCuenta, casillaHueco);
    if (estado.encajado) casillaHueco.classList.add('encaja'); // la tarjeta se acaba de colocar
    estado.encajado = false;

    // La pista rodea los asientos que se movieron (y el primer vagón, si está lleno y hay dos). Un fallo la enciende sin redibujar.
    const marcarPista = () => {
      const rango = asientosPista(estado.tanda);
      if (!rango) return;
      asientos.slice(...rango).forEach((asiento) => asiento.classList.add('sube-pista'));
      if (cajas.length === 2 && sentados(reto) >= ASIENTOS) cajas[0].classList.add('sube-pista');
    };
    marcarPista();

    const cambiar = (nueva, extra = {}) => { // la jugada buena: se anota y se redibuja
      estado.tanda = nueva;
      Object.assign(estado, extra);
      dibujar();
      return true;
    };
    const anden = div('sube-anden');
    const porFila = apaisado ? PASAJEROS_APAISADO : Math.floor(ancho / LADO_TACTIL); // los que caben a 72 en una fila
    if (completo) {
      anden.append(boton({
        ancho: ANCHO_SIGUIENTE, alto: 96, color: 'cobalto', icono: 'siguiente', disposicion: 'solo',
        etiqueta: tanda.indice + 1 === totalRetos(tanda) ? 'TERMINAR' : 'SIGUIENTE',
        alPulsar: () => cambiar(avanzar(estado.tanda)),
      }));
    } else if (elegir) { // las tres tarjetas, para arrastrar la buena al hueco
      anden.append(bandeja({ medidas, piezas: reto.tarjetas.map((numeroTarjeta) => ({
        etiqueta: String(numeroTarjeta),
        html: tarjeta({ valor: numeroTarjeta, ancho: lado }),
        ancho: lado,
        crearFantasma: (casilla) => arrastres.crear(casilla, fichaTarjeta(numeroTarjeta)),
        alToque: (casilla) => llevar(casilla, casillaHueco, fichaTarjeta(numeroTarjeta)),
        alSoltar: ({ centroX, centroY }) => {
          if (!dentroDe(cuentaEl.getBoundingClientRect(), centroX, centroY, MARGEN_SOLTAR)) return arrastres.fallar();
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
    } else if (!restando) { // esperan en el andén los que faltan por subir (los que caben en una fila: al subir uno, sale el siguiente)
      const visibles = Math.min(faltan(reto), porFila);
      anden.append(bandeja({ medidas: apaisado ? undefined : medidasBandeja(ancho, visibles), piezas: Array.from({ length: visibles }, () => ({
        etiqueta: 'PASAJERO',
        html: elPasajero(),
        ancho: LADO_TACTIL,
        crearFantasma: (casilla) => arrastres.crear(casilla, fichaPasajero()),
        alToque: (casilla) => llevar(casilla, asientos[sentados(reto)], fichaPasajero()),
        alSoltar: ({ centroX, centroY }) => (dentroDe(zona.getBoundingClientRect(), centroX, centroY, MARGEN_SOLTAR) ? cambiar(mover(estado.tanda)) : arrastres.fallar()),
      })) }));
    } else { // los que ya bajaron esperan en el andén; arrastrar un sentado hasta aquí (la papelera QUITAR lo cubre) lo baja
      const bajados = div('sube-bajados');
      bajados.innerHTML = Array.from({ length: Math.min(reto.hechos, porFila) }, () => elPasajero()).join('');
      anden.append(bajados);
      const papelera = papeleraArrastre(zona, anden, false); // el pasajero no se recoloca en el tren: manda el puntero
      const ultimo = () => asientos[sentados(reto) - 1]; // siempre baja el último sentado
      trenEl.classList.add('quitable');
      arrastrable(trenEl, {
        ...papelera,
        crearFantasma: () => fantasmaFicha({ ...fichaPasajero(), desde: centro(ultimo()) }),
        alToque: () => llevar(ultimo(), anden, fichaPasajero()),
        alSoltar: crearSoltar(zona, anden)({ alQuitar: () => cambiar(mover(estado.tanda)) }),
      });
    }

    // ---------- la mano fantasma: enseña la jugada que toca ahora, sin tocar la partida ----------
    const demostrar = () => {
      const toca = siguienteJugada(tanda);
      if (!toca) return;
      if (toca.tipo === 'subir') llevar(anden.querySelector('.bandeja-casilla'), asientos[sentados(reto)], fichaPasajero());
      else if (toca.tipo === 'bajar') llevar(asientos[sentados(reto) - 1], anden, fichaPasajero());
      else llevar(anden.querySelectorAll('.bandeja-casilla')[reto.tarjetas.indexOf(toca.valor)], casillaHueco, fichaTarjeta(toca.valor));
    };

    // ---------- la pantalla ----------
    const pantalla = div('pantalla sube-pantalla');
    pantalla.append(
      cabecera({ titulo: 'SUBE Y BAJA', alVolver: () => ir('area', { area: 'numeros' }), accion: accionDemo(completo, demostrar) }),
      tira({ total: totalRetos(tanda), hechas: retosHechos(tanda), color: 'cobalto' }),
      consigna(consignaDe(tanda)), zona, anden, cuentaEl,
    );
    contenedor.append(pantalla); // ya en la página, para medir cuánto sitio sobra

    // El tren se escala entero (canto incluido) para llenar la zona sin salirse.
    const caja = zona.getBoundingClientRect();
    const escala = Math.max(0.1, Math.min(caja.width / trenEl.offsetWidth, caja.height / trenEl.offsetHeight, ESCALA_MAX));
    trenEl.style.transform = `scale(${escala})`;
    if (matchMedia(PANTALLA_ANCHA_Y_ALTA).matches) {
      const [w, h] = [trenEl.offsetWidth * escala, trenEl.offsetHeight * escala];
      Object.assign(zona.style, { flex: 'none', height: `${h}px`, marginTop: 'auto' });
      cuentaEl.style.marginBottom = 'auto';
      Object.assign(anden.style, { alignSelf: 'center', minWidth: `${Math.min(w + 48, caja.width)}px` }); // sin relleno propio: la bandeja ya lleva el suyo y 9 pasajeros llenan el ancho
      const loco = Math.min(CAJA_LOCO * escala / 2, (caja.width - w) / 2);
      trenEl.style.transform = `translateX(${-loco}px) scale(${escala})`;
    }

    if (!completo) demostrarLaPrimeraVez({ estado, almacen, perfil, juego: CLAVE_VISTO, pantalla, esperar: plazos.esperar, demostrar });
    return () => {
      mano.quitar();
      plazos.cancelar();
    };
  }
}
