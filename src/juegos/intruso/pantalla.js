// LABO — El intruso (puerta Números y lógica). Tanda de 3, 5 u 8 retos (logica.js): varias fichas con números, todas de la misma familia menos una.
// El niño arrastra el intruso al hueco de debajo. Una ficha que no es rebota y vuelve, sin rojo ni sonido feo, y cuenta un fallo.
// Tras dos fallos se marca en todas las fichas aquello en lo que hay que fijarse (cada pareja, la última cifra, la primera cifra), nunca el intruso.
// Al acertar la tarjeta queda en el hueco, se marca lo mismo en todas las fichas (el «por qué», sin palabras) y SIGUIENTE lo pide el niño.
// Todo lo que importa vive en `estado` (la tanda): girar el móvil redibuja desde él. La mano fantasma sale sola la primera vez.

import { boton } from '../../interfaz/boton.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { arrastrable, cancelarArrastre, fantasmaFicha, fantasmasDeBandeja } from '../../interfaz/arrastre.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { consigna } from '../../interfaz/consigna.js';
import { centro, div, esApaisado } from '../../interfaz/dom.js';
import { manoUnica } from '../../interfaz/mano.js';
import { resumenTanda } from '../../interfaz/pista.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { dentroDe, MARGEN_SOLTAR } from '../../interfaz/soltar.js';
import { finDeTanda, tira } from '../../interfaz/tanda.js';
import { huecoNumero, tarjeta } from '../../interfaz/vagon.js';
import { finalDeTanda, retoLogrado } from '../../audio/acordes.js';
import { registrarTanda } from '../../datos/progreso.js';
import { avanzar, consigna as consignaDe, conDibujos, marca as marcaDe, marcados, nuevaTanda, retoCompleto, retosHechos, retosPropios, siguienteJugada, soltar, totalRetos } from './logica.js';
import { fichaDibujo, fichaIntruso, marcarCifras, medidasRejilla } from './ficha.js';

const CLAVE_VISTO = 'intruso';
const HUECO = { ancho: 96, alto: 72 };
const ANCHO_SIGUIENTE = 160;

export function intruso(contenedor, { ancho, ir, estado, almacen, perfil, ajustes }) {
  estado.tanda ??= nuevaTanda({ retos: ajustes.retos, nivel: ajustes.progreso.intruso.nivel });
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
        registrarTanda(almacen, perfil.id, ajustes.progreso, 'intruso', resumenTanda(tanda, retosPropios(tanda)));
      }
      contenedor.append(finDeTanda({ ancho, color: 'cobalto', propuesta: tanda.propuesta, alCasa: () => ir('casa'), alOtra: () => ir('intruso') }));
      return () => {};
    }

    const { reto } = tanda;
    const completo = retoCompleto(tanda);
    const apaisado = esApaisado();
    const plazos = crearPlazos(); // todos se cancelan al girar o salir
    const arrastres = fantasmasDeBandeja();
    const mano = manoUnica();
    const llevar = (desde, hasta, pieza) => mano.mostrar({ desde: centro(desde), hasta: centro(hasta), pieza });

    // ---------- lo que se ve: la rejilla, el hueco y SIGUIENTE ----------
    const rejilla = div('intruso-rejilla');
    const hueco = div('intruso-hueco');
    const dibujos = conDibujos(reto); // nivel DIBUJOS: las fichas son palabras con dibujo
    const fichaEncajada = () => (dibujos ? fichaDibujo({ palabra: reto.intruso, ...HUECO, estado: 'encajada', origen: 'hueco' }) : tarjeta({ valor: reto.intruso, ...HUECO, estado: 'encajada' }));
    hueco.innerHTML = completo ? fichaEncajada() : huecoNumero(HUECO.ancho, HUECO.alto);
    if (estado.encajado) hueco.classList.add('encaja'); // la tarjeta se acaba de colocar
    estado.encajado = false;
    const abajo = div('intruso-abajo');
    abajo.append(hueco);
    if (completo) {
      abajo.append(boton({
        ancho: ANCHO_SIGUIENTE, alto: 96, color: 'cobalto', icono: 'siguiente', disposicion: 'solo',
        etiqueta: tanda.indice + 1 === totalRetos(tanda) ? 'TERMINAR' : 'SIGUIENTE',
        alPulsar: () => cambiar(avanzar(estado.tanda)),
      }));
    }

    const cambiar = (nueva) => { // la jugada buena: se anota y se redibuja
      estado.tanda = nueva;
      dibujar();
    };

    // ---------- la pantalla ----------
    const pantalla = div('pantalla intruso-pantalla');
    pantalla.append(
      cabecera({ titulo: 'EL INTRUSO', alVolver: () => ir('area', { area: 'numeros' }), accion: accionDemo(completo, () => demostrar()) }),
      tira({ total: totalRetos(tanda), hechas: retosHechos(tanda), color: 'cobalto' }),
      consigna(consignaDe(tanda)), rejilla, abajo,
    );
    contenedor.append(pantalla); // ya en la página, para medir cuánto sitio sobra y dónde caen las cifras

    // Las fichas, a la medida del sitio que queda. Se pintan de nuevo (con su marca) cuando un fallo enciende la pista, sin redibujar la pantalla.
    const sitio = rejilla.getBoundingClientRect();
    const medida = medidasRejilla({ ancho: sitio.width, alto: sitio.height, n: reto.fichas.length, apaisado });
    rejilla.style.maxWidth = `${medida.anchoTotal}px`; // más ancha no cabe otra columna: las fichas saltan de fila
    rejilla.style.gap = `${medida.hueco}px`;
    // Pasajeros de una ficha: en PAREJAS todos los del número; en PARES solo con la pista o el «por qué» (los de su última cifra); si no, ninguno.
    const pasajerosDe = (valor) => (reto.forma === 'parejas' ? valor : reto.forma === 'pares' && marcaDe(estado.tanda) ? valor % 10 : null);
    const maximoPasajeros = () => Math.max(...reto.fichas.map((n) => pasajerosDe(n) ?? 0));
    const dibujoDe = (valor, estadoFicha = 'reposo', conMarca = true) => (dibujos
      ? fichaDibujo({ palabra: valor, ancho: medida.ancho, alto: medida.alto, marca: conMarca && marcados(estado.tanda).includes(valor), estado: estadoFicha, origen: conMarca ? 'rejilla' : 'fantasma' })
      : fichaIntruso({
        valor, ancho: medida.ancho, alto: medida.alto, cuenta: pasajerosDe(valor), maximo: maximoPasajeros(), marca: conMarca ? marcaDe(estado.tanda) : null, estado: estadoFicha,
      }));
    const fichaFantasma = (valor) => ({ html: dibujoDe(valor, 'arrastrada', false), ancho: medida.ancho, alto: medida.alto });
    const casillas = reto.fichas.map((valor) => {
      const casilla = div('intruso-casilla');
      casilla.setAttribute('role', 'img');
      casilla.setAttribute('aria-label', String(valor));
      casilla.style.cssText = `width:${medida.ancho}px;height:${medida.alto + 8}px`;
      if (!completo) {
        arrastrable(casilla, {
          crearFantasma: () => arrastres.crear(casilla, fichaFantasma(valor)),
          alToque: () => llevar(casilla, hueco, fichaFantasma(valor)),
          alSoltar: ({ centroX, centroY }) => {
            if (!dentroDe(hueco.getBoundingClientRect(), centroX, centroY, MARGEN_SOLTAR)) return arrastres.fallar();
            const { tanda: nueva, acierto } = soltar(estado.tanda, valor);
            if (!acierto) {
              estado.tanda = nueva;
              pintarFichas(); // un fallo puede encender la pista
              return arrastres.fallar();
            }
            retoLogrado();
            estado.encajado = true;
            cambiar(nueva);
            return true;
          },
        });
      }
      rejilla.append(casilla);
      return { casilla, valor };
    });
    function pintarFichas() {
      casillas.forEach(({ casilla, valor }) => { casilla.innerHTML = dibujoDe(valor); });
      if (!dibujos) marcarCifras(rejilla, marcaDe(estado.tanda));
    }
    pintarFichas();
    if (!dibujos && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (pantalla.isConnected) pintarFichas(); }); // las marcas de cifras se miden con la letra ya cargada

    // ---------- la mano fantasma: enseña la jugada que toca ahora, sin tocar la partida ----------
    function demostrar() {
      const toca = siguienteJugada(tanda);
      if (!toca) return;
      llevar(casillas.find(({ valor }) => valor === toca.valor).casilla, hueco, fichaFantasma(toca.valor));
    }

    if (!completo) demostrarLaPrimeraVez({ estado, almacen, perfil, juego: CLAVE_VISTO, pantalla, esperar: plazos.esperar, demostrar });
    return () => {
      mano.quitar();
      plazos.cancelar();
    };
  }
}
