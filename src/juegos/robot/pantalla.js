// LABO — Robot, niveles 1 y 2 (puerta Números y lógica): el monstruo de casa llega a la galleta en un tablero de 4 × 4.
// Nivel 1: se toca una flecha y da un paso. Nivel 2: se arrastran hasta 5 flechas a la tira y se pulsa PLAY.
// Tanda de 5 retos (dos de nivel 1 y tres de nivel 2). Salirse del tablero rebota, sin rojo ni sonido feo; el programa
// no se borra. Pasados unos segundos atascado, la jugada que toca se rodea de caléndula (nunca se hace sola).
// Todo lo que importa vive en `estado` (la tanda, la ayuda, el rastro): girar el móvil redibuja desde él y,
// si estaba ejecutando un programa, lo corta: el monstruo vuelve a la salida y el programa queda como estaba.
// La mano fantasma sale sola la primera vez que el perfil entra (nivel 1) y al llegar al nivel 2, y con el botón de la mano.

import { bandeja, medidasBandeja } from '../../interfaz/bandeja.js';
import { boton, LADO_TACTIL } from '../../interfaz/boton.js';
import { ANCHO_ACCION, cabecera } from '../../interfaz/cabecera.js';
import { temporizadorAyuda } from '../../interfaz/ayuda.js';
import { centro, div, esApaisado, rebotar } from '../../interfaz/dom.js';
import { manoFantasma } from '../../interfaz/mano.js';
import { miniatura } from '../../interfaz/monstruo.js';
import { finDeTanda, tira } from '../../interfaz/tanda.js';
import { cantoDe, cordon, cut, ficha, PALETA } from '../../recortes/recortes.js';
import { finalDeTanda, retoLogrado } from '../../audio/acordes.js';
import { marcarVisto, yaVisto } from '../../datos/vistos.js';
import { monstruoDeCasa } from '../../datos/monstruos.js';
import { bloque, botonBloque, galleta, LADO_BLOQUE } from './piezas.js';
import {
  anadirBloque, avanzar, CAPACIDAD, COLUMNAS, DIRECCIONES, ejecutar, FILAS, marcarComida, mover, nuevaTanda, ORDEN, quitarUltimo,
  retoCompleto, RETOS_POR_TANDA, retosHechos, siguienteJugada,
} from './logica.js';

const JUEGOS = { 1: 'robot', 2: 'robot-2' }; // la mano sale sola una vez más al llegar al primer reto de nivel 2
const PASO = 250;          // ms que tarda el monstruo en cruzar una casilla
const PASO_PLAY = 400;     // ms por bloque al ejecutar un programa (sin prisa)
const VUELTA = 300;        // ms que tarda en volver a la salida
const SALTO = 500;         // ms del salto al comer
const ESPERA_DEMO = 500;   // ms antes de que la mano salga sola
const LADO_CASILLA_MAX = 80;
const HUECO_PROGRAMA = 10; // entre bloques de la tira: cabe el aro de la ayuda
const MARGEN_SOLTAR = 16;  // px que se agranda la tira al soltar, para no exigir puntería
const ANCHO_SIGUIENTE = 160;
const GROSOR_LINEA = 4;
const ANCHO_PLAY = 176;
const ANCHO_PLAY_APAISADO = 140; // la columna de robot.css

const mismaCasilla = (a, b) => a.x === b.x && a.y === b.y;
const dentroDe = ({ left, top, right, bottom }, x, y, margen) => x >= left - margen && x <= right + margen && y >= top - margen && y <= bottom + margen;

export function robot(contenedor, { ancho, ir, estado, almacen, perfil }) {
  estado.tanda ??= nuevaTanda();
  estado.ayuda ??= false;
  estado.demos ??= {}; // juego → ¿la mano ya salió sola en esta visita?
  estado.vistos ??= {}; // juego → ¿ya vio la demostración? (se lee una vez por visita; sin guardado no hay demostración sola)
  // El monstruo de casa se lee una vez por visita, como en la casa.
  estado.lectura ??= monstruoDeCasa(almacen, perfil)
    .catch((error) => { console.error('No se pudo leer el monstruo de casa', error); })
    .then((registro) => { estado.registro = registro; estado.leido = true; });
  let limpiarPantalla = () => {};
  let vivo = true;

  // Cada cambio grande redibuja la pantalla entera desde `estado`, igual que al girar el móvil.
  function dibujar() {
    limpiarPantalla();
    contenedor.replaceChildren();
    limpiarPantalla = construir();
  }
  dibujar();
  return () => {
    vivo = false;
    limpiarPantalla();
  };

  function construir() {
    const { tanda } = estado;
    if (tanda.terminada) {
      if (!estado.finSonado) { estado.finSonado = true; finalDeTanda(); }
      contenedor.append(finDeTanda({ ancho, color: 'cobalto', propuesta: tanda.propuesta, alCasa: () => ir('casa'), alOtra: () => ir('robot') }));
      return () => {};
    }

    const { reto } = tanda;
    const nivel = reto.nivel;
    const completo = retoCompleto(tanda);
    const apaisado = esApaisado();
    const plazos = new Set(); // temporizadores vivos: todos se cancelan al girar o salir
    const refs = { botones: {}, casillas: {}, huecos: [], play: null, borrar: null };
    let ejecutando = false; // el programa se está animando
    let ocupado = false;    // el monstruo se mueve: los toques se ignoran, sin cola
    let activo = -1;        // bloque de la tira que se ejecuta ahora
    let lado = 0;           // de cada casilla del tablero
    let ladoPrograma = 0;   // de cada bloque de la tira
    let cancelarMano = () => {};
    let ultimaCasilla = null;
    let galletaEl = null;
    let cuerpo = null;
    let monstruo = null;
    let rastroSvg = null;
    let programaEl = null;

    const esperar = (ms) => new Promise((resolver) => {
      const id = setTimeout(() => { plazos.delete(id); resolver(); }, ms);
      plazos.add(id);
    });
    const temporizador = temporizadorAyuda(() => {
      // Nunca a mitad de un paso ni de una ejecución: se espera otros 8 s.
      if (ocupado || ejecutando) { temporizador.reiniciar(); return; }
      estado.ayuda = true;
      dibujar();
    });

    // El rastro: en el nivel 1 vive en `estado` (girar no lo pierde); en el nivel 2 se rehace desde el programa si ya llegó.
    if (nivel === 1) {
      estado.rastro ??= [reto.salida];
      if (!mismaCasilla(estado.rastro.at(-1), reto.posicion)) estado.rastro.push(reto.posicion); // girar a mitad de un paso
    }
    const rastro = nivel === 1 ? estado.rastro : [reto.salida, ...(completo ? ejecutar(reto).pasos : [])];
    const sitio = ({ x, y }) => `translate(${x * lado}px, ${y * lado}px)`;
    const pintarRastro = () => {
      const d = rastro.map(({ x, y }, i) => `${i ? 'L' : 'M'}${(x + 0.5) * lado} ${(y + 0.5) * lado}`).join('');
      rastroSvg.innerHTML = rastro.length > 1 ? cordon(d, 'calendula') : '';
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
      temporizador.parar();
      if (estado.ayuda) { estado.ayuda = false; pintarMando(); }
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
      temporizador.reiniciar();
    };

    // ---------- nivel 2 ----------
    const jugar = async () => {
      if (ejecutando) return;
      const { programa } = estado.tanda.reto; // `reto` es el de cuando se dibujó: aquí ya hay bloques
      const { pasos, choque, llega } = ejecutar(estado.tanda.reto);
      ejecutando = true;
      estado.ayuda = false;
      temporizador.parar();
      pantalla.classList.add('ejecutando');
      pintarPrograma();
      pintarMando(); // bandeja, BORRAR y PLAY quedan inactivos
      rastro.length = 1; // se borra al volver a ejecutar
      pintarRastro();
      for (const paso of pasos) {
        activo = paso.bloque;
        pintarPrograma();
        irA(paso);
        await esperar(PASO);
        rastro.push(paso);
        pintarRastro();
        await esperar(PASO_PLAY - PASO);
      }
      if (llega) {
        estado.tanda = marcarComida(estado.tanda);
        await comer();
        dibujar();
        return;
      }
      if (choque !== null) { // se sale del tablero: rebota en ese paso
        activo = choque;
        pintarPrograma();
        rebote(programa[choque]);
        await esperar(PASO);
      } else {
        await esperar(PASO_PLAY); // se queda donde ha acabado un momento
      }
      irA(reto.salida, VUELTA); // vuelve a la salida; el programa se queda como estaba
      rastro.length = 1;
      pintarRastro();
      await esperar(VUELTA);
      ejecutando = false;
      activo = -1;
      pantalla.classList.remove('ejecutando');
      pintarPrograma();
      pintarMando();
      temporizador.reiniciar();
    };
    const tocado = () => { // algo que cambia la partida: la ayuda se apaga y la cuenta empieza de nuevo
      estado.ayuda = false;
      temporizador.reiniciar();
      pintarPrograma();
      pintarMando();
    };
    const enLaTira = (x, y) => dentroDe(programaEl.getBoundingClientRect(), x, y, MARGEN_SOLTAR);

    // ---------- la tira del programa ----------
    function pintarPrograma() {
      if (!programaEl) return;
      const { programa } = estado.tanda.reto;
      programaEl.replaceChildren();
      refs.huecos = Array.from({ length: CAPACIDAD }, (_, i) => {
        const el = div('robot-hueco');
        el.innerHTML = programa[i]
          ? bloque({ direccion: programa[i], lado: ladoPrograma, estado: 'encajada', ayuda: activo === i })
          : bloque({ direccion: 'derecha', lado: ladoPrograma, estado: 'hueco' });
        if (activo === i) el.classList.add('robot-activo');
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
          etiqueta: tanda.indice + 1 === RETOS_POR_TANDA ? 'TERMINAR' : 'SIGUIENTE',
          alPulsar: () => { estado.tanda = avanzar(tanda); estado.rastro = null; estado.ayuda = false; dibujar(); },
        }));
        return;
      }
      const jugada = estado.ayuda && !ejecutando ? siguienteJugada(estado.tanda) : null;
      const medidas = apaisado ? undefined : medidasBandeja(ancho, ORDEN.length);

      if (nivel === 1) {
        const fila = div('bandeja robot-bloques');
        if (medidas) { fila.style.paddingInline = `${medidas.relleno}px`; fila.style.columnGap = `${medidas.hueco}px`; }
        for (const direccion of ORDEN) {
          refs.botones[direccion] = botonBloque({ direccion, ayuda: jugada?.direccion === direccion, alPulsar: () => dar(direccion) });
        }
        fila.append(...Object.values(refs.botones));
        mando.append(fila);
        return;
      }

      const piezas = ORDEN.map((direccion) => ({
        etiqueta: direccion.toUpperCase(),
        html: bloque({ direccion, estado: ejecutando ? 'inactiva' : 'reposo', fondo: 'papel', ayuda: jugada?.direccion === direccion }),
        ancho: LADO_TACTIL,
        crearFantasma: (casilla) => {
          ultimaCasilla = casilla;
          const elemento = div('arrastre-ficha');
          elemento.innerHTML = bloque({ direccion, estado: 'arrastrada' });
          const c = centro(casilla);
          return { elemento, ancho: LADO_BLOQUE, alto: LADO_BLOQUE, origenX: c.x, origenY: c.y };
        },
        // Soltar sobre la tira lo pone al final (no se inserta en medio). Fuera, o con la tira llena: vuelve deslizándose y rebota.
        alSoltar: ({ centroX, centroY }) => {
          const nueva = enLaTira(centroX, centroY) ? anadirBloque(estado.tanda, direccion) : estado.tanda;
          if (nueva === estado.tanda) {
            if (ultimaCasilla) rebotar(ultimaCasilla);
            return false;
          }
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
        inactivo: parado, ayuda: jugada?.tipo === 'borrar',
        alPulsar: () => { estado.tanda = quitarUltimo(estado.tanda); tocado(); },
      });
      refs.play = boton({
        ancho: apaisado ? ANCHO_PLAY_APAISADO : ANCHO_PLAY, alto: LADO_TACTIL, color: 'cobalto', etiqueta: 'PLAY', icono: 'play', disposicion: 'solo',
        inactivo: parado, ayuda: jugada?.tipo === 'play', alPulsar: jugar,
      });
      const botones = div('robot-botones');
      botones.append(refs.borrar, refs.play);
      mando.append(bloques, botones);
    }

    // ---------- la mano fantasma: enseña la jugada que toca ahora, sin tocar la partida ----------
    const demostrar = () => {
      const jugada = siguienteJugada(estado.tanda);
      if (!jugada || ejecutando || ocupado) return;
      cancelarMano();
      if (jugada.tipo === 'flecha' && nivel === 2) {
        const hasta = refs.huecos[estado.tanda.reto.programa.length];
        cancelarMano = manoFantasma({
          desde: centro(refs.casillas[jugada.direccion]), hasta: centro(hasta),
          pieza: { html: bloque({ direccion: jugada.direccion, estado: 'arrastrada' }), ancho: LADO_BLOQUE, alto: LADO_BLOQUE },
        });
        return;
      }
      const objetivo = jugada.tipo === 'flecha' ? refs.botones[jugada.direccion] : refs[jugada.tipo];
      cancelarMano = manoFantasma({ hasta: centro(objetivo) });
    };

    // ---------- la pantalla ----------
    const pantalla = div('pantalla robot');
    const cab = cabecera({
      titulo: 'ROBOT',
      alVolver: () => ir('area', { area: 'numeros' }),
      accion: { etiqueta: 'VER CÓMO SE JUEGA', icono: 'mano', disposicion: 'solo', color: 'papel', inactivo: completo, alPulsar: demostrar },
    });
    if (nivel === 2 && !completo) { // mientras se ejecuta, la mano se ve inactiva (VOLVER sigue activo: salir siempre es fácil)
      cab.lastElementChild.classList.add('robot-mano');
      const inactiva = boton({ ancho: ANCHO_ACCION, alto: 72, color: 'papel', etiqueta: 'VER CÓMO SE JUEGA', icono: 'mano', disposicion: 'solo', inactivo: true });
      inactiva.classList.add('robot-mano-inactiva');
      cab.append(inactiva);
    }
    const tablero = div('robot-tablero');
    const mando = div('robot-mando');
    pantalla.append(cab, tira({ total: RETOS_POR_TANDA, hechas: retosHechos(tanda), color: 'cobalto' }), tablero);
    if (nivel === 2) {
      programaEl = div('robot-programa');
      programaEl.style.gap = `${HUECO_PROGRAMA}px`;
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

    // El tablero llena lo que sobra: casillas cuadradas, sin pasar de 80, centrado.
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

    // El monstruo de casa a ~85 % de la casilla; sin él (el niño salió del editor sin guardar), un círculo chicle sin cara.
    monstruo = div('robot-monstruo');
    monstruo.style.cssText = `width:${lado}px;height:${lado}px;transform:${sitio(reto.posicion)}`;
    cuerpo = div('robot-cuerpo');
    const tamano = Math.round(lado * 0.85);
    if (estado.registro) cuerpo.append(miniatura(estado.registro, tamano, tamano, { suelta: true }));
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

    // La ayuda cuenta desde el último toque. Una vez encendida se queda hasta que el niño haga algo que cambia la partida.
    if (!estado.ayuda && !completo) {
      temporizador.reiniciar();
      pantalla.addEventListener('pointerdown', () => { if (!ejecutando && !ocupado) temporizador.reiniciar(); });
    }

    // La primera vez que el perfil entra (nivel 1), y al llegar al nivel 2, la mano hace el gesto una vez.
    const clave = JUEGOS[nivel];
    if (!completo && !estado.demos[clave]) {
      estado.vistos[clave] ??= yaVisto(almacen, perfil.id, clave).catch(() => true);
      estado.vistos[clave].then((visto) => {
        if (visto || estado.demos[clave] || !pantalla.isConnected) return;
        // Se anota al empezar de verdad: si se gira antes, la siguiente pantalla la repite.
        esperar(ESPERA_DEMO).then(() => {
          estado.demos[clave] = true;
          marcarVisto(almacen, perfil.id, clave).catch((error) => console.error('No se pudo anotar la demostración', error));
          demostrar();
        });
      });
    }

    return () => {
      temporizador.parar();
      cancelarMano();
      plazos.forEach(clearTimeout);
    };
  }
}
