// LABO — Robot, niveles 1 y 2 (puerta Números y lógica): el monstruo de casa llega a la galleta en un tablero de 4 × 4.
// Nivel 1: se toca una flecha y da un paso. Nivel 2: se arrastran hasta 5 flechas a la tira y se pulsa PLAY. Una flecha puesta
// se quita arrastrándola a la papelera QUITAR (o con BORRAR, que quita la última); tocarla no la quita, solo enseña el gesto.
// Tanda de 5 retos (dos de nivel 1 y tres de nivel 2). Salirse del tablero rebota, sin rojo ni sonido feo; el programa
// no se borra. Nivel 2: tras dos PLAY que no llegan, el hueco de la tira donde mirar se rodea de caléndula (nunca por tiempo).
// Todo lo que importa vive en `estado` (la tanda, el rastro): girar el móvil redibuja desde él y,
// si estaba ejecutando un programa, lo corta: el monstruo vuelve a la salida y el programa queda como estaba.
// La mano fantasma sale sola la primera vez que el perfil entra (nivel 1) y al llegar al nivel 2, y con el botón de la mano.

import { bandeja, medidasBandeja } from '../../interfaz/bandeja.js';
import { boton, LADO_TACTIL } from '../../interfaz/boton.js';
import { ANCHO_ACCION, cabecera } from '../../interfaz/cabecera.js';
import { consigna } from '../../interfaz/consigna.js';
import { arrastrable, cancelarArrastre, fantasmaFicha, fantasmasDeBandeja } from '../../interfaz/arrastre.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { centro, div, esApaisado, rebotar } from '../../interfaz/dom.js';
import { manoUnica } from '../../interfaz/mano.js';
import { miniatura } from '../../interfaz/monstruo.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { papeleraArrastre } from '../../interfaz/papelera-arrastre.js';
import { crearSoltar, dentroDe, MARGEN_SOLTAR } from '../../interfaz/soltar.js';
import { finDeTanda, tira } from '../../interfaz/tanda.js';
import { cantoDe, cordon, cut, ficha, PALETA } from '../../recortes/recortes.js';
import { finalDeTanda, retoLogrado } from '../../audio/acordes.js';
import { monstruoDeCasa } from '../../datos/monstruos.js';
import { registrarTanda } from '../../datos/progreso.js';
import { resumenTanda } from '../../interfaz/pista.js';
import { bloque, botonBloque, galleta, LADO_BLOQUE, obstaculo } from './piezas.js';
import {
  anadirBloque, anotarFallo, avanzar, caminoPrevisto, CAPACIDAD, COLUMNAS, consigna as consignaDe, DIRECCIONES, ejecutar, FILAS, marcarComida, mover, nuevaTanda, ORDEN, pista, quitarEn, quitarUltimo,
  retoCompleto, retosHechos, siguienteJugada, totalRetos,
} from './logica.js';

const JUEGOS = { 1: 'robot', 2: 'robot-2' }; // la mano sale sola una vez más al llegar al primer reto de nivel 2
const PASO = 250;          // ms que tarda el monstruo en cruzar una casilla
const PASO_PLAY = 400;     // ms por bloque al ejecutar un programa (sin prisa)
const VUELTA = 300;        // ms que tarda en volver a la salida
const SALTO = 500;         // ms del salto al comer
const LADO_CASILLA_MAX = 96;
const OBSTACULO = 0.78; // de la casilla (56 de 72, como en la hoja aprobada)
const HUECO_PROGRAMA = 10; // entre bloques de la tira: cabe el aro de la pista
const ANCHO_SIGUIENTE = 160;
const GROSOR_LINEA = 4;
const ANCHO_PLAY = 176;
const ANCHO_PLAY_APAISADO = 140; // la columna de robot.css

const mismaCasilla = (a, b) => a.x === b.x && a.y === b.y;

export function robot(contenedor, { ancho, ir, estado, almacen, perfil, ajustes }) {
  estado.tanda ??= nuevaTanda({ retos: ajustes.retos, dificultad: ajustes.progreso.robot.nivel });
  // El monstruo de casa se lee una vez por visita, como en la casa.
  estado.lectura ??= monstruoDeCasa(almacen, perfil)
    .catch((error) => { console.error('No se pudo leer el monstruo de casa', error); })
    .then((registro) => { estado.registro = registro; estado.leido = true; });
  let limpiarPantalla = () => {};
  let vivo = true;

  // Cada cambio grande redibuja la pantalla entera desde `estado`, igual que al girar el móvil.
  function dibujar() {
    cancelarArrastre();
    limpiarPantalla();
    contenedor.replaceChildren();
    limpiarPantalla = construir();
  }
  dibujar();
  return () => {
    vivo = false;
    cancelarArrastre();
    limpiarPantalla();
  };

  function construir() {
    const { tanda } = estado;
    if (tanda.terminada) {
      if (!estado.finSonado) {
        estado.finSonado = true;
        finalDeTanda();
        registrarTanda(almacen, perfil.id, ajustes.progreso, 'robot', resumenTanda(tanda, totalRetos(tanda)));
      }
      contenedor.append(finDeTanda({ ancho, color: 'cobalto', propuesta: tanda.propuesta, alCasa: () => ir('casa'), alOtra: () => ir('robot') }));
      return () => {};
    }

    const { reto } = tanda;
    const nivel = reto.nivel;
    const completo = retoCompleto(tanda);
    const apaisado = esApaisado();
    const plazos = crearPlazos(); // todos se cancelan al girar o salir
    const arrastres = fantasmasDeBandeja();
    const refs = { botones: {}, casillas: {}, huecos: [], play: null, borrar: null };
    let ejecutando = false; // el programa se está animando
    let ocupado = false;    // el monstruo se mueve: los toques se ignoran, sin cola
    let activo = -1;        // bloque de la tira que se ejecuta ahora
    let lado = 0;           // de cada casilla del tablero
    let ladoPrograma = 0;   // de cada bloque de la tira
    const mano = manoUnica();
    let galletaEl = null;
    let cuerpo = null;
    let monstruo = null;
    let rastroSvg = null;
    let programaEl = null;
    let papelera = null; // el panel QUITAR de la tira (nivel 2)

    const { esperar } = plazos;

    // El rastro: en el nivel 1 vive en `estado` (girar no lo pierde); en el nivel 2 se rehace desde el programa si ya llegó.
    if (nivel === 1) {
      estado.rastro ??= [reto.salida];
      if (!mismaCasilla(estado.rastro.at(-1), reto.posicion)) estado.rastro.push(reto.posicion); // girar a mitad de un paso
    }
    // Con "ver el camino" (ajuste del rincón, solo nivel 2) el cordón sigue al programa y el monstruo recorre el ya dibujado.
    const verCamino = nivel === 2 && ajustes.robotCamino === 'si';
    const rastro = nivel === 1 ? estado.rastro : (verCamino || completo ? caminoPrevisto(reto) : [reto.salida]);
    const sitio = ({ x, y }) => `translate(${x * lado}px, ${y * lado}px)`;
    const pintarRastro = () => {
      const d = rastro.map(({ x, y }, i) => `${i ? 'L' : 'M'}${(x + 0.5) * lado} ${(y + 0.5) * lado}`).join('');
      rastroSvg.innerHTML = rastro.length > 1 ? cordon(d, 'calendula') : '';
    };

    const borrarRastro = () => { // con "ver el camino" el cordón es el programa y se queda
      if (verCamino) return;
      rastro.length = 1;
      pintarRastro();
    };

    // ---------- el monstruo ----------
    const irA = (casilla, ms = PASO) => {
      monstruo.style.transitionDuration = `${ms}ms`;
      monstruo.style.transform = sitio(casilla);
    };
    const rebote = (direccion) => { // un cuarto de casilla hacia donde iba, y vuelve
      const [dx, dy] = DIRECCIONES[direccion];
      cuerpo.style.setProperty('--bx', `${(dx * lado) / 4}px`);
      cuerpo.style.setProperty('--by', `${(dy * lado) / 4}px`);
      rebotar(cuerpo, 'rebote-borde');
    };
    const comer = async () => {
      galletaEl?.remove();
      retoLogrado();
      cuerpo.style.setProperty('--salto', `${-lado * 0.4}px`);
      rebotar(cuerpo, 'salta');
      await esperar(SALTO);
    };

    // ---------- nivel 1 ----------
    const dar = async (direccion) => {
      if (ocupado) return;
      const { tanda: nueva, paso } = mover(estado.tanda, direccion);
      if (!paso) return;
      ocupado = true;
      if (paso.choca) {
        rebote(direccion);
        await esperar(PASO);
        ocupado = false;
        return;
      }
      estado.tanda = nueva;
      irA(paso.hasta);
      await esperar(PASO);
      rastro.push(paso.hasta);
      pintarRastro();
      if (paso.come) {
        await comer();
        dibujar();
        return;
      }
      ocupado = false;
    };

    // ---------- nivel 2 ----------
    const jugar = async () => {
      if (ejecutando) return;
      const { programa } = estado.tanda.reto; // `reto` es el de cuando se dibujó: aquí ya hay bloques
      const { pasos, choque, llega } = ejecutar(estado.tanda.reto);
      ejecutando = true;
      if (!llega) estado.tanda = anotarFallo(estado.tanda); // se cuenta ya: girar a mitad no lo pierde
      pantalla.classList.add('ejecutando');
      pintarPrograma();
      pintarMando(); // bandeja, BORRAR y PLAY quedan inactivos
      borrarRastro(); // se borra al volver a ejecutar
      for (const paso of pasos) {
        activo = paso.bloque;
        pintarPrograma();
        irA(paso);
        await esperar(PASO);
        if (!verCamino) {
          rastro.push(paso);
          pintarRastro();
        }
        await esperar(PASO_PLAY - PASO);
      }
      if (llega) {
        estado.tanda = marcarComida(estado.tanda);
        await comer();
        dibujar();
        return;
      }
      if (choque !== null) { // se sale del tablero o choca con un obstáculo: rebota en ese paso
        activo = choque;
        pintarPrograma();
        rebote(programa[choque]);
        await esperar(PASO);
      } else {
        await esperar(PASO_PLAY); // se queda donde ha acabado un momento
      }
      irA(reto.salida, VUELTA); // vuelve a la salida; el programa se queda como estaba
      borrarRastro();
      await esperar(VUELTA);
      ejecutando = false;
      activo = -1;
      pantalla.classList.remove('ejecutando');
      pintarPrograma();
      pintarMando();
    };
    const tocado = () => { // el programa cambia: se repinta (la pista y el camino siguen al programa)
      if (verCamino) {
        rastro.splice(0, rastro.length, ...caminoPrevisto(estado.tanda.reto));
        pintarRastro();
      }
      pintarPrograma();
      pintarMando();
    };
    const enLaTira = (x, y) => dentroDe(programaEl.getBoundingClientRect(), x, y, MARGEN_SOLTAR);

    // Una flecha puesta: arrastrarla a la papelera la quita (las de detrás se corren); soltada en otro sitio vuelve; tocarla enseña el gesto.
    const quitable = (el, i, direccion) => {
      const pieza = () => ({ html: bloque({ direccion, estado: 'arrastrada' }), ancho: LADO_BLOQUE, alto: LADO_BLOQUE });
      el.classList.add('quitable');
      arrastrable(el, {
        ...papelera,
        crearFantasma: () => fantasmaFicha({ ...pieza(), desde: centro(el) }),
        alToque: () => { if (!ejecutando && !ocupado) mano.mostrar({ desde: centro(el), hasta: centro(mando.querySelector('.bandeja') ?? mando), pieza: pieza() }); },
        alSoltar: crearSoltar(programaEl, mando)({ alQuitar: () => { estado.tanda = quitarEn(estado.tanda, i); tocado(); } }),
      });
    };

    // ---------- la tira del programa ----------
    function pintarPrograma() {
      if (!programaEl) return;
      const { programa } = estado.tanda.reto;
      const pistaEn = ejecutando ? null : pista(estado.tanda);
      programaEl.replaceChildren();
      refs.huecos = Array.from({ length: CAPACIDAD }, (_, i) => {
        const el = div('robot-hueco');
        el.innerHTML = programa[i]
          ? bloque({ direccion: programa[i], lado: ladoPrograma, estado: 'encajada', ayuda: activo === i || pistaEn === i })
          : bloque({ direccion: 'derecha', lado: ladoPrograma, estado: 'hueco', ayuda: pistaEn === i });
        if (activo === i) el.classList.add('robot-activo');
        if (programa[i] && !ejecutando && !completo) quitable(el, i, programa[i]);
        return el;
      });
      programaEl.append(...refs.huecos);
    }

    // ---------- lo de abajo: botones o bandeja, y PLAY y BORRAR (o SIGUIENTE con el reto completo) ----------
    function pintarMando() {
      mando.replaceChildren();
      refs.botones = {};
      refs.casillas = {};
      if (completo) {
        mando.append(boton({
          ancho: ANCHO_SIGUIENTE, alto: 96, color: 'cobalto', icono: 'siguiente', disposicion: 'solo',
          etiqueta: tanda.indice + 1 === totalRetos(tanda) ? 'TERMINAR' : 'SIGUIENTE',
          alPulsar: () => { estado.tanda = avanzar(tanda); estado.rastro = null; dibujar(); },
        }));
        return;
      }
      const medidas = apaisado ? undefined : medidasBandeja(ancho, ORDEN.length);

      if (nivel === 1) {
        const fila = div('bandeja robot-bloques');
        if (medidas) { fila.style.paddingInline = `${medidas.relleno}px`; fila.style.columnGap = `${medidas.hueco}px`; }
        for (const direccion of ORDEN) {
          refs.botones[direccion] = botonBloque({ direccion, alPulsar: () => dar(direccion) });
        }
        fila.append(...Object.values(refs.botones));
        mando.append(fila);
        return;
      }

      const piezas = ORDEN.map((direccion) => ({
        etiqueta: direccion.toUpperCase(),
        html: bloque({ direccion, estado: ejecutando ? 'inactiva' : 'reposo', fondo: 'papel' }),
        ancho: LADO_TACTIL,
        crearFantasma: (casilla) => arrastres.crear(casilla, { html: bloque({ direccion, estado: 'arrastrada' }), ancho: LADO_BLOQUE, alto: LADO_BLOQUE }),
        // Tocar el bloque enseña a arrastrarlo: la mano lo lleva al siguiente hueco de la tira, sin ponerlo.
        alToque: (casilla) => { if (!ejecutando && !ocupado) llevarBloque(casilla, direccion); },
        // Soltar sobre la tira lo pone al final (no se inserta en medio). Fuera, o con la tira llena: vuelve deslizándose y rebota.
        alSoltar: ({ centroX, centroY }) => {
          const nueva = enLaTira(centroX, centroY) ? anadirBloque(estado.tanda, direccion) : estado.tanda;
          if (nueva === estado.tanda) return arrastres.fallar();
          estado.tanda = nueva;
          tocado();
          return true;
        },
      }));
      const bloques = bandeja({ piezas, medidas });
      bloques.classList.toggle('robot-bloqueada', ejecutando);
      refs.casillas = Object.fromEntries(ORDEN.map((direccion, i) => [direccion, bloques.children[i]]));

      const vacia = !estado.tanda.reto.programa.length;
      const parado = ejecutando || vacia;
      refs.borrar = boton({
        ancho: LADO_TACTIL, alto: LADO_TACTIL, color: 'papel', etiqueta: 'BORRAR', icono: 'borrar', disposicion: 'solo',
        inactivo: parado,
        alPulsar: () => { estado.tanda = quitarUltimo(estado.tanda); tocado(); },
      });
      refs.play = boton({
        ancho: apaisado ? ANCHO_PLAY_APAISADO : ANCHO_PLAY, alto: LADO_TACTIL, color: 'cobalto', etiqueta: 'PLAY', icono: 'play', disposicion: 'solo',
        inactivo: parado, alPulsar: jugar,
      });
      const botones = div('robot-botones');
      botones.append(refs.borrar, refs.play);
      mando.append(bloques, botones);
    }

    // ---------- la mano fantasma: enseña la jugada que toca ahora, sin tocar la partida ----------
    function llevarBloque(casilla, direccion) {
      const hasta = refs.huecos[estado.tanda.reto.programa.length];
      if (!hasta) return; // la tira está llena
      mano.mostrar({
        desde: centro(casilla), hasta: centro(hasta),
        pieza: { html: bloque({ direccion, estado: 'arrastrada' }), ancho: LADO_BLOQUE, alto: LADO_BLOQUE },
      });
    }
    const demostrar = () => {
      const jugada = siguienteJugada(estado.tanda);
      if (!jugada || ejecutando || ocupado) return;
      mano.quitar();
      if (jugada.tipo === 'flecha' && nivel === 2) {
        llevarBloque(refs.casillas[jugada.direccion], jugada.direccion);
        return;
      }
      const objetivo = jugada.tipo === 'flecha' ? refs.botones[jugada.direccion] : refs[jugada.tipo];
      mano.mostrar({ hasta: centro(objetivo) });
    };

    // ---------- la pantalla ----------
    const pantalla = div('pantalla robot');
    const cab = cabecera({
      titulo: 'ROBOT',
      alVolver: () => ir('area', { area: 'numeros' }),
      accion: accionDemo(completo, demostrar),
    });
    if (nivel === 2 && !completo) { // mientras se ejecuta, la mano se ve inactiva (VOLVER sigue activo: salir siempre es fácil)
      cab.lastElementChild.classList.add('robot-mano');
      const inactiva = boton({ ancho: ANCHO_ACCION, alto: 72, ...accionDemo(true) });
      inactiva.classList.add('robot-mano-inactiva');
      cab.append(inactiva);
    }
    const tablero = div('robot-tablero');
    const mando = div('robot-mando');
    pantalla.append(cab, tira({ total: totalRetos(tanda), hechas: retosHechos(tanda), color: 'cobalto' }), consigna(consignaDe(reto)), tablero);
    if (nivel === 2) {
      programaEl = div('robot-programa');
      programaEl.style.gap = `${HUECO_PROGRAMA}px`;
      papelera = papeleraArrastre(programaEl, mando);
      pantalla.append(programaEl);
    }
    pantalla.append(mando);
    contenedor.append(pantalla); // ya en la página, para medir cuánto sitio sobra

    if (programaEl) {
      ladoPrograma = Math.min(LADO_BLOQUE, Math.floor((programaEl.getBoundingClientRect().width - (CAPACIDAD - 1) * HUECO_PROGRAMA) / CAPACIDAD));
      programaEl.style.minHeight = `${ladoPrograma + cantoDe(ladoPrograma, ladoPrograma)}px`;
      pintarPrograma();
    }
    pintarMando();

    // El tablero llena lo que sobra: casillas cuadradas, sin pasar de 96, centrado.
    const caja = tablero.getBoundingClientRect();
    lado = Math.max(1, Math.min(Math.floor(caja.width / COLUMNAS), Math.floor(caja.height / FILAS), LADO_CASILLA_MAX));
    const px = (n) => `${Math.round(n)}px`;
    const hoja = div('robot-hoja');
    hoja.style.cssText = `width:${COLUMNAS * lado}px;height:${FILAS * lado}px`;
    const lineas = [
      ...Array.from({ length: COLUMNAS - 1 }, (_, i) => `M${(i + 1) * lado} 0V${FILAS * lado}`),
      ...Array.from({ length: FILAS - 1 }, (_, i) => `M0 ${(i + 1) * lado}H${COLUMNAS * lado}`),
    ].join('');
    hoja.innerHTML = `<svg class="robot-lineas" width="${COLUMNAS * lado}" height="${FILAS * lado}" aria-hidden="true">`
      + `<path d="${lineas}" fill="none" stroke="${PALETA.papel[1]}" stroke-width="${GROSOR_LINEA}" stroke-dasharray="${GROSOR_LINEA * 2} ${GROSOR_LINEA * 2}"/></svg>`;
    const salida = div('robot-salida');
    salida.style.cssText = `left:${px(reto.salida.x * lado + GROSOR_LINEA)};top:${px(reto.salida.y * lado + GROSOR_LINEA)};width:${px(lado - 2 * GROSOR_LINEA)};height:${px(lado - 2 * GROSOR_LINEA)}`;
    rastroSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    rastroSvg.setAttribute('class', 'robot-rastro');
    rastroSvg.setAttribute('width', COLUMNAS * lado);
    rastroSvg.setAttribute('height', FILAS * lado);
    rastroSvg.setAttribute('aria-hidden', 'true');
    hoja.append(salida, rastroSvg);
    pintarRastro();

    if (!completo) { // la galleta desaparece al comérsela
      galletaEl = div('robot-galleta');
      galletaEl.style.cssText = `left:${px(reto.galleta.x * lado)};top:${px(reto.galleta.y * lado)};width:${lado}px;height:${lado}px`;
      galletaEl.innerHTML = galleta(Math.round(lado * 0.62));
      hoja.append(galletaEl);
    }

    for (const { x, y, tipo } of reto.obstaculos) {
      const el = div('robot-obstaculo');
      el.style.cssText = `left:${px(x * lado)};top:${px(y * lado)};width:${lado}px;height:${lado}px`;
      el.innerHTML = obstaculo(tipo, Math.round(lado * OBSTACULO));
      hoja.append(el);
    }

    // El monstruo de casa a ~85 % de la casilla; sin él (el niño salió del editor sin guardar), un círculo chicle sin cara.
    monstruo = div('robot-monstruo');
    monstruo.style.cssText = `width:${lado}px;height:${lado}px;transform:${sitio(reto.posicion)}`;
    cuerpo = div('robot-cuerpo');
    const tamano = Math.round(lado * 0.85);
    if (estado.registro) cuerpo.append(miniatura(estado.registro, tamano, tamano, { suelta: true, sinFondo: true }));
    else if (estado.leido) {
      const canto = cantoDe(tamano, tamano);
      cuerpo.innerHTML = ficha({ recorte: cut('circulo', tamano - canto, tamano - canto, { id: 'robot/sin-monstruo' }), color: 'chicle', fondo: 'papel' });
    }
    monstruo.append(cuerpo);
    hoja.append(monstruo);
    tablero.append(hoja);
    if (!estado.leido && !estado.esperaLectura) { // el monstruo llega en milisegundos; se redibuja una sola vez
      estado.esperaLectura = true;
      estado.lectura.then(() => { if (vivo) dibujar(); });
    }

    // La primera vez que el perfil entra (nivel 1), y al llegar al nivel 2, la mano hace el gesto una vez.
    if (!completo) demostrarLaPrimeraVez({ estado, almacen, perfil, juego: JUEGOS[nivel], pantalla, esperar, demostrar });

    return () => {
      mano.quitar();
      plazos.cancelar();
    };
  }
}
