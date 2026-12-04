// LABO — Taller de palabras (puerta Letras): arrastrar letras-bicho a los huecos de la palabra.
// Tanda de 5 retos con tira arriba. Acierto: la letra encaja a ras. Fallo: vuelve sola, sin nada rojo.
// Pasados unos segundos atascado, el hueco que toca se rodea de caléndula (nunca se resuelve solo).
// Todo lo que importa vive en `estado` (la tanda, la ayuda): girar el móvil redibuja desde él.
// La mano fantasma sale sola la primera vez que el perfil entra y después con el botón de la mano.

import { bandeja } from '../../interfaz/bandeja.js';
import { boton } from '../../interfaz/boton.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { temporizadorAyuda } from '../../interfaz/ayuda.js';
import { manoFantasma } from '../../interfaz/mano.js';
import { finDeTanda, tira } from '../../interfaz/tanda.js';
import { decir, hayVoz, alCambiarVoces } from '../../audio/voz.js';
import { marcarVisto, yaVisto } from '../../datos/vistos.js';
import { dibujo } from './dibujo.js';
import { fichaLetra, huecoLetra } from './letra.js';
import { CAJA_DIBUJO, PALABRAS } from './palabras.js';
import { avanzar, colocar, nuevaTanda, palabraActual, retoCompleto, retosHechos, siguienteJugada, RETOS_POR_TANDA } from './logica.js';

const JUEGO = 'taller-palabras';
const LADO_LETRA = 64;        // cara de la letra en la bandeja y en el aire
const ANCHO_CASILLA = 72;     // zona táctil de cada casilla de la bandeja
const COLUMNAS = 3;
const HUECO_ENTRE = 8;        // entre huecos
const MARGEN_SOLTAR = 16;     // px que se agranda cada hueco al soltar, para no exigir puntería
const ESCALA_MAX = 1.6;       // el dibujo no se agranda más que esto
// En apaisado la bandeja va a la derecha: 3 casillas + 2 huecos + el relleno de .bandeja (8 por lado), y el gap de la pantalla.
const ANCHO_BANDEJA_APAISADO = COLUMNAS * ANCHO_CASILLA + (COLUMNAS - 1) * HUECO_ENTRE + 2 * 8;
const APAISADO = '(orientation: landscape) and (max-height: 560px)'; // el mismo de taller.css y mesa.css

const textoDe = Object.fromEntries(PALABRAS.map((p) => [p.texto, p]));
const div = (clase) => {
  const el = document.createElement('div');
  el.className = clase;
  return el;
};
const letraEn = (letra, estado, lado = LADO_LETRA) => fichaLetra({ letra, lado, estado, fondo: estado === 'reposo' ? 'papel' : 'kraft' });
const centro = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

export function taller(contenedor, { ancho, ir, estado, almacen, perfil }) {
  estado.tanda ??= nuevaTanda({ nivel: estado.nivel, excluir: estado.excluir });
  estado.ayuda ??= false;
  estado.vistoPrevio ??= yaVisto(almacen, perfil.id, JUEGO).catch(() => true); // sin guardado no hay demostración sola
  let limpiarPantalla = () => {};

  // Cada cambio redibuja la pantalla entera desde `estado`, igual que al girar el móvil.
  function dibujar() {
    limpiarPantalla();
    contenedor.replaceChildren();
    limpiarPantalla = construir();
  }
  dibujar();
  return () => limpiarPantalla();

  function construir() {
    const { tanda } = estado;
    if (tanda.terminada) {
      contenedor.append(finDeTanda({
        ancho, color: 'tomate', propuesta: tanda.propuesta,
        alCasa: () => ir('casa'),
        alOtra: () => ir('taller', { nivel: tanda.nivel, excluir: tanda.palabras }),
      }));
      return () => {};
    }

    const apaisado = matchMedia(APAISADO).matches;
    const anchoIzquierda = apaisado ? ancho - ANCHO_BANDEJA_APAISADO - HUECO_ENTRE : ancho;
    const texto = palabraActual(tanda);
    const habiaVoz = hayVoz();
    const encajado = estado.encajado; // solo anima en el dibujo que sigue al acierto
    estado.encajado = null;
    const completo = retoCompleto(tanda);
    const jugada = siguienteJugada(tanda);
    let cancelarMano = () => {};
    let ultimaCasilla = null;

    const temporizador = temporizadorAyuda(() => {
      estado.ayuda = true;
      dibujar();
    });

    // Huecos: uno por letra, todos caben en una fila (la palabra más larga tiene 5).
    const lado = Math.min(LADO_LETRA, Math.floor((anchoIzquierda - (texto.length - 1) * HUECO_ENTRE) / texto.length));
    const huecos = div('huecos');
    huecos.style.gap = `${HUECO_ENTRE}px`;
    const elementosHueco = [...texto].map((_, i) => {
      const el = div('hueco');
      const letra = tanda.reto.huecos[i];
      el.innerHTML = letra
        ? letraEn(letra, 'encajada', lado)
        : huecoLetra({ lado, ayuda: estado.ayuda && jugada?.hueco === i });
      if (letra && encajado === i) el.classList.add('encaja');
      return el;
    });
    huecos.append(...elementosHueco);

    // Hueco bajo el centro de la ficha soltada (el más cercano si hay varios), o -1.
    const huecoEn = (x, y) => {
      let mejor = -1;
      let distancia = Infinity;
      elementosHueco.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        if (x < r.left - MARGEN_SOLTAR || x > r.right + MARGEN_SOLTAR || y < r.top - MARGEN_SOLTAR || y > r.bottom + MARGEN_SOLTAR) return;
        const c = centro(el);
        const d = Math.hypot(x - c.x, y - c.y);
        if (d < distancia) { distancia = d; mejor = i; }
      });
      return mejor;
    };

    // Un fallo no se anota: la ficha vuelve deslizándose y, al llegar, rebota un poco.
    const rebotar = () => {
      if (!ultimaCasilla) return;
      ultimaCasilla.classList.remove('rebota');
      void ultimaCasilla.offsetWidth; // reinicia la animación si ya estaba puesta
      ultimaCasilla.classList.add('rebota');
    };
    const fichas = tanda.reto.bandeja.map(({ id, letra }) => ({
      etiqueta: letra,
      html: letraEn(letra, 'reposo'),
      ancho: ANCHO_CASILLA,
      crearFantasma: (casilla) => {
        ultimaCasilla = casilla;
        const elemento = div('arrastre-ficha');
        elemento.innerHTML = letraEn(letra, 'arrastrada');
        const c = centro(casilla);
        return { elemento, ancho: LADO_LETRA, alto: LADO_LETRA, origenX: c.x, origenY: c.y };
      },
      alSoltar: ({ centroX, centroY }) => {
        const hueco = huecoEn(centroX, centroY);
        const { tanda: nueva, acierto } = hueco < 0 ? { acierto: false } : colocar(tanda, id, hueco);
        if (!acierto) {
          rebotar();
          return false;
        }
        estado.tanda = nueva;
        estado.ayuda = false;
        estado.encajado = hueco;
        dibujar();
        return true;
      },
    }));

    const pantalla = div('pantalla taller');
    const alVolver = () => ir('area', { area: 'letras' });
    const tarjeta = div('tarjeta');
    const zona = div('tarjeta-zona');
    const figura = dibujo(textoDe[texto].dibujo);
    zona.append(figura);
    tarjeta.append(zona);
    if (habiaVoz) {
      tarjeta.append(boton({ ancho: ANCHO_CASILLA, alto: ANCHO_CASILLA, color: 'kraft', fondo: 'papel', etiqueta: 'ESCUCHAR', icono: 'escuchar', disposicion: 'solo', alPulsar: () => decir(texto) }));
    }

    const inferior = completo
      ? boton({
        ancho: apaisado ? ANCHO_BANDEJA_APAISADO : ancho, alto: 96, color: 'tomate', icono: 'siguiente', disposicion: 'fila',
        etiqueta: tanda.indice + 1 === tanda.palabras.length ? 'TERMINAR' : 'SIGUIENTE',
        alPulsar: () => {
          estado.tanda = avanzar(tanda);
          dibujar();
        },
      })
      : bandeja({ piezas: fichas });
    inferior.classList.add('taller-inferior');

    // La demostración enseña la jugada que tocaría ahora; no toca la partida.
    const demostrar = () => {
      if (!jugada) return;
      cancelarMano();
      const indice = tanda.reto.bandeja.findIndex((f) => f.id === jugada.ficha);
      const casilla = inferior.querySelectorAll('.bandeja-casilla')[indice];
      if (!casilla) return;
      cancelarMano = manoFantasma({
        desde: centro(casilla),
        hasta: centro(elementosHueco[jugada.hueco]),
        pieza: { html: letraEn(tanda.reto.bandeja[indice].letra, 'arrastrada'), ancho: LADO_LETRA, alto: LADO_LETRA },
      });
    };

    pantalla.append(
      cabecera({
        titulo: 'TALLER DE\nPALABRAS',
        alVolver,
        accion: { etiqueta: 'VER CÓMO SE JUEGA', icono: 'mano', disposicion: 'solo', color: 'papel', inactivo: completo, alPulsar: demostrar },
      }),
      tira({ total: RETOS_POR_TANDA, hechas: retosHechos(tanda), color: 'tomate' }),
      tarjeta,
      huecos,
      inferior,
    );
    contenedor.append(pantalla);

    // El dibujo se escala entero (canto incluido) para llenar la tarjeta sin salirse.
    const zonaCaja = zona.getBoundingClientRect();
    const escala = Math.min(zonaCaja.width / CAJA_DIBUJO.ancho, zonaCaja.height / CAJA_DIBUJO.alto, ESCALA_MAX);
    if (escala > 0) figura.style.transform = `translate(-50%, -50%) scale(${escala})`;

    // La ayuda cuenta desde el último toque. Una vez encendida se queda hasta que se acierte.
    if (!estado.ayuda && !completo) {
      temporizador.reiniciar();
      pantalla.addEventListener('pointerdown', temporizador.reiniciar);
    }
    // Las voces pueden llegar tarde: solo se redibuja si cambia que haya voz (si no, se perdería la mano o la cuenta de la ayuda).
    const quitarAvisoVoces = alCambiarVoces(() => { if (hayVoz() !== habiaVoz) dibujar(); });

    // La primera vez que el perfil entra en el juego, la mano hace el gesto una vez.
    let esperaDemo = null;
    if (!estado.demoHecha) {
      estado.vistoPrevio.then((visto) => {
        if (visto || estado.demoHecha || !pantalla.isConnected) return;
        // Se anota al empezar de verdad: si se gira antes, la siguiente pantalla la repite.
        esperaDemo = setTimeout(() => {
          estado.demoHecha = true;
          marcarVisto(almacen, perfil.id, JUEGO).catch((error) => console.error('No se pudo anotar la demostración', error));
          demostrar();
        }, 500);
      });
    }

    return () => {
      temporizador.parar();
      clearTimeout(esperaDemo);
      cancelarMano();
      quitarAvisoVoces();
    };
  }
}
