// LABO — Mayor o menor (puerta Números y lógica). Tanda de 3, 5 u 8 retos (logica.js): dos números en tarjetas de papel con un hueco entre ellos;
// el niño arrastra al hueco el signo >, < o = de la bandeja. Uno que no es rebota y vuelve, sin rojo ni sonido feo, y cuenta un fallo.
// Tras dos fallos se marca dónde mirar (los pasajeros que sobran, o la primera cifra que cambia), nunca el signo. Al acertar el signo queda en el hueco,
// se marca lo mismo (el «por qué», sin palabras) y SIGUIENTE lo pide el niño. Todo lo que importa vive en `estado` (la tanda): girar redibuja desde él.

import { bandeja } from '../../interfaz/bandeja.js';
import { boton } from '../../interfaz/boton.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { arrastrable, cancelarArrastre, fantasmasDeBandeja } from '../../interfaz/arrastre.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { consigna } from '../../interfaz/consigna.js';
import { centro, div, esApaisado } from '../../interfaz/dom.js';
import { manoUnica } from '../../interfaz/mano.js';
import { marcarCifras } from '../../interfaz/marca-cifras.js';
import { resumenTanda } from '../../interfaz/pista.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { dentroDe, MARGEN_SOLTAR } from '../../interfaz/soltar.js';
import { finDeTanda, tira } from '../../interfaz/tanda.js';
import { ANCHO_VAGON, huecoNumero, tarjeta, vagonEnVia } from '../../interfaz/vagon.js';
import { finalDeTanda, retoLogrado } from '../../audio/acordes.js';
import { registrarTanda } from '../../datos/progreso.js';
import { avanzar, consigna as consignaDe, marca as marcaDe, nuevaTanda, retoCompleto, retosHechos, retosPropios, SIGNOS, siguienteJugada, soltar, totalRetos } from './logica.js';
import { fichaSigno } from './ficha.js';

const CLAVE_VISTO = 'mayor';
const HUECO = { ancho: 80, alto: 72 };
const TARJETA = { ancho: 112, alto: 96 }; // una tarjeta no crece más; a 320 de ancho sale de 92
const SIGNO_MAXIMO = 88; // ancho de la casilla de un signo
const ALTO_SIGNO = { vertical: 72, apaisado: 64 }; // cara de la ficha: girado, tres casillas de 72 (cara de 64 y su canto) caben en un móvil de 320 de alto
const ANCHO_SIGUIENTE = 160;
const ANCHO_COLUMNA_APAISADO = 184; // la cabecera sin título y la columna de los signos (mayor.css)
const GRANDE_PISTA = 4; // px que se ve el trazo caléndula de la pista alrededor de un asiento, ya con el vagón encogido

export function mayor(contenedor, { ancho, ir, estado, almacen, perfil, ajustes }) {
  const { modo, nivel: nivelDelNino, limpias } = ajustes.progreso.mayor;
  // Los retos del nivel siguiente solo salen con el nivel en automático y la tanda anterior sin pistas.
  estado.tanda ??= nuevaTanda({ retos: ajustes.retos, nivel: nivelDelNino, conDificiles: modo === 'auto' && limpias >= 1 });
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
        registrarTanda(almacen, perfil.id, ajustes.progreso, 'mayor', resumenTanda(tanda, retosPropios(tanda)));
      }
      contenedor.append(finDeTanda({ ancho, color: 'cobalto', propuesta: tanda.propuesta, alCasa: () => ir('casa'), alOtra: () => ir('mayor') }));
      return () => {};
    }

    const { reto } = tanda;
    const completo = retoCompleto(tanda);
    const apaisado = esApaisado();
    const conVagones = reto.nivel === 'vagones'; // un reto difícil de CON VAGONES sale sin vagones
    const plazos = crearPlazos(); // todos se cancelan al girar o salir
    const arrastres = fantasmasDeBandeja();
    const mano = manoUnica();
    const llevar = (desde, hasta, pieza) => mano.mostrar({ desde: centro(desde), hasta: centro(hasta), pieza });

    // ---------- medidas: la tarjeta a lo ancho que queda a los lados del hueco, el signo a lo ancho de la bandeja ----------
    const anchoJuego = apaisado ? ancho - ANCHO_COLUMNA_APAISADO - 8 : ancho;
    const medidaTarjeta = { ancho: Math.min(TARJETA.ancho, Math.floor((anchoJuego - HUECO.ancho - 24) / 2)), alto: TARJETA.alto };
    const anchoSigno = apaisado ? SIGNO_MAXIMO : Math.min(SIGNO_MAXIMO, Math.floor((ancho - 40) / 3));
    const altoSigno = apaisado ? ALTO_SIGNO.apaisado : ALTO_SIGNO.vertical;
    const dibujoSigno = (signo, estadoFicha = 'reposo') => fichaSigno({ signo, ancho: anchoSigno, alto: altoSigno, estado: estadoFicha, puntos: conVagones });
    const fichaFantasma = (signo) => ({ html: dibujoSigno(signo, 'arrastrada'), ancho: anchoSigno, alto: altoSigno });

    // ---------- lo que se ve: las dos tarjetas (con su vagón en el nivel con vagones), el hueco y, debajo, los signos o SIGUIENTE ----------
    const tarjetas = [reto.a, reto.b].map((valor) => {
      const columna = div('mayor-columna');
      const caja = conVagones ? vagonEnVia({ ocupados: valor, ancho: medidaTarjeta.ancho, clase: 'mayor-vagon', via: 4 }) : null;
      if (caja) columna.append(caja);
      const cara = div('mayor-tarjeta');
      cara.setAttribute('role', 'img');
      cara.setAttribute('aria-label', String(valor));
      columna.append(cara);
      return { columna, cara, caja, valor };
    });
    const hueco = div('mayor-hueco');
    hueco.innerHTML = completo ? fichaSigno({ signo: reto.signo, ancho: HUECO.ancho, alto: HUECO.alto, estado: 'encajada' }) : huecoNumero(HUECO.ancho, HUECO.alto);
    if (estado.encajado) hueco.classList.add('encaja'); // el signo se acaba de colocar
    estado.encajado = false;
    const comparacion = div('mayor-comparacion');
    comparacion.style.setProperty('--trazo-pista', `${GRANDE_PISTA * ANCHO_VAGON / medidaTarjeta.ancho}px`); // el vagón se encoge: el trazo se agranda para que se vea de 4
    comparacion.append(tarjetas[0].columna, hueco, tarjetas[1].columna);

    const cambiar = (nueva) => { // la jugada buena: se anota y se redibuja
      estado.tanda = nueva;
      dibujar();
    };
    const abajo = div('mayor-abajo');
    if (completo) {
      abajo.append(boton({
        ancho: ANCHO_SIGUIENTE, alto: 96, color: 'cobalto', icono: 'siguiente', disposicion: 'solo',
        etiqueta: tanda.indice + 1 === totalRetos(tanda) ? 'TERMINAR' : 'SIGUIENTE',
        alPulsar: () => cambiar(avanzar(estado.tanda)),
      }));
    } else {
      abajo.append(bandeja({ piezas: SIGNOS.map((signo) => ({
        etiqueta: signo,
        html: dibujoSigno(signo),
        ancho: anchoSigno,
        crearFantasma: (casilla) => arrastres.crear(casilla, fichaFantasma(signo)),
        alToque: (casilla) => llevar(casilla, hueco, fichaFantasma(signo)),
        alSoltar: ({ centroX, centroY }) => {
          if (!dentroDe(hueco.getBoundingClientRect(), centroX, centroY, MARGEN_SOLTAR)) return arrastres.fallar();
          const { tanda: nueva, acierto } = soltar(estado.tanda, signo);
          if (!acierto) {
            estado.tanda = nueva;
            marcar(); // un fallo puede encender la pista
            return arrastres.fallar();
          }
          retoLogrado();
          estado.encajado = true;
          cambiar(nueva);
          return true;
        },
      })) }));
    }

    // ---------- la pantalla ----------
    const pantalla = div('pantalla mayor-pantalla');
    pantalla.append(
      cabecera({ titulo: 'MAYOR O\nMENOR', alVolver: () => ir('area', { area: 'numeros' }), accion: accionDemo(completo, () => demostrar()) }),
      tira({ total: totalRetos(tanda), hechas: retosHechos(tanda), color: 'cobalto' }),
      consigna(consignaDe(tanda)), comparacion, abajo,
    );
    contenedor.append(pantalla); // ya en la página, para medir dónde caen las cifras

    // La marca de la pista o del «por qué»: pasajeros que sobran (nivel con vagones) o la primera cifra que cambia. Se pone sin redibujar la pantalla.
    const pintarTarjetas = () => tarjetas.forEach(({ cara, valor }) => { cara.innerHTML = tarjeta({ valor, ...medidaTarjeta }); });
    function marcar() {
      const marcaActual = marcaDe(estado.tanda);
      if (!marcaActual) return;
      if (marcaActual.tipo === 'asientos') {
        tarjetas.forEach(({ caja }, lado) => {
          const asientos = caja.querySelectorAll('.tren-asiento');
          [marcaActual.a, marcaActual.b][lado].forEach((i) => asientos[i].classList.add('mayor-pista'));
        });
      } else {
        pintarTarjetas(); // de nuevo, sin marcas viejas: se miden con la letra cargada
        marcarCifras(comparacion, { selector: '.mayor-tarjeta text', id: 'mayor/cifra', cifras: (_valor, n) => (n === 0 ? marcaActual.a : marcaActual.b) });
      }
    }
    pintarTarjetas();
    marcar();
    if (document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (pantalla.isConnected) marcar(); }); // las marcas de cifras se miden con la letra ya cargada

    // ---------- la mano fantasma: enseña la jugada que toca ahora, sin tocar la partida ----------
    function demostrar() {
      const toca = siguienteJugada(tanda);
      if (!toca) return;
      llevar(abajo.querySelectorAll('.bandeja-casilla')[SIGNOS.indexOf(toca.valor)], hueco, fichaFantasma(toca.valor));
    }

    if (!completo) demostrarLaPrimeraVez({ estado, almacen, perfil, juego: CLAVE_VISTO, pantalla, esperar: plazos.esperar, demostrar });
    return () => {
      mano.quitar();
      plazos.cancelar();
    };
  }
}
