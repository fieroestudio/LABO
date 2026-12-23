// LABO — Taller de palabras (puerta Letras): arrastrar letras-bicho a los huecos de la palabra.
// Tanda de 5 retos con tira arriba. Acierto: la letra encaja a ras. Fallo: vuelve sola, sin nada rojo.
// Tras dos fallos en el reto, el hueco que toca se rodea de caléndula (nunca por tiempo ni se resuelve solo).
// Todo lo que importa vive en `estado` (la tanda): girar el móvil redibuja desde él.
// Con `modo: 'completa'` es COMPLETA LA PALABRA: sin dibujo ni ESCUCHAR, la palabra con huecos y las letras que faltan en la bandeja.
// Con `modo: 'primera'` es LA PRIMERA LETRA: el dibujo con ESCUCHAR, un solo hueco y 6 letras (8 en DIFÍCIL); al acertar aparece la palabra entera escrita.
// La mano fantasma sale sola la primera vez que el perfil entra y después con el botón de la mano.

import { bandeja, medidasBandeja } from '../../interfaz/bandeja.js';
import { boton, LADO_TACTIL } from '../../interfaz/boton.js';
import { cabecera } from '../../interfaz/cabecera.js';
import { consigna } from '../../interfaz/consigna.js';
import { cancelarArrastre, fantasmasDeBandeja } from '../../interfaz/arrastre.js';
import { accionDemo, demostrarLaPrimeraVez } from '../../interfaz/demo.js';
import { centro, div } from '../../interfaz/dom.js';
import { manoUnica } from '../../interfaz/mano.js';
import { crearPlazos } from '../../interfaz/plazos.js';
import { MARGEN_SOLTAR, masCercano } from '../../interfaz/soltar.js';
import { finDeTanda, tira } from '../../interfaz/tanda.js';
import { finalDeTanda, retoLogrado } from '../../audio/acordes.js';
import { alAparecerVoz, decir, hayVoz } from '../../audio/voz.js';
import { guardarVistas } from '../../datos/palabras-vistas.js';
import { registrarTanda } from '../../datos/progreso.js';
import { resumenTanda } from '../../interfaz/pista.js';
import { dibujo } from './dibujo.js';
import { fichaLetra, huecoLetra } from './letra.js';
import { CAJA_DIBUJO } from '../../interfaz/dibujos/index.js';
import {
  avanzar, colocar, CONSIGNA, CONSIGNA_COMPLETA, CONSIGNA_PRIMERA, FICHAS_COMPLETA, nuevaTanda, nuevaTandaCompleta, nuevaTandaPrimera, palabraActual, pista, retoCompleto, retosHechos, siguienteJugada, totalRetos,
} from './logica.js';
import { textoDe } from './primera.js';

// Lo que cambia entre los tres juegos: dónde se vive, cómo se llama, qué se anota como visto y de dónde sale la tanda.
const MODOS = {
  dibujo: { ruta: 'taller', conDibujo: true, titulo: 'TALLER DE\nPALABRAS', consigna: CONSIGNA, juego: 'taller-palabras', ajuste: 'taller', tanda: nuevaTanda },
  completa: { ruta: 'completa', conDibujo: false, titulo: 'COMPLETA\nPALABRA', consigna: CONSIGNA_COMPLETA, juego: 'completa-palabra', ajuste: 'completa', tanda: nuevaTandaCompleta },
  primera: { ruta: 'primera', conDibujo: true, titulo: 'PRIMERA\nLETRA', consigna: CONSIGNA_PRIMERA, juego: 'primera-letra', ajuste: 'primera', tanda: nuevaTandaPrimera },
};
const LADO_LETRA = 64;        // cara de la letra en la bandeja y en el aire
const ANCHO_CASILLA = 72;     // zona táctil de cada casilla de la bandeja
const ALTO_SIGUIENTE = 96;
const COLUMNAS = 3;
const HUECO_ENTRE = 8;        // entre huecos
const COLUMNAS_ANCHAS = 4;    // DIFÍCIL de LA PRIMERA LETRA en vertical: 8 letras en 2 filas de 4 (4 × 72 = 288: a 320 de ancho no sobra aire, `medidasBandeja`)
const FICHAS_ANCHAS = 8;
const ESCALA_MAX = 1.6;       // el dibujo no se agranda más que esto
// En apaisado la bandeja va a la derecha: 3 casillas + 2 huecos + el relleno de .bandeja (8 por lado), y el gap de la pantalla.
const ANCHO_BANDEJA_APAISADO = COLUMNAS * ANCHO_CASILLA + (COLUMNAS - 1) * HUECO_ENTRE + 2 * 8;
const APAISADO = '(orientation: landscape) and (max-height: 560px)'; // el mismo de taller.css y mesa.css

const letraEn = (letra, estado, lado = LADO_LETRA, ayuda = false) => fichaLetra({ letra, lado, estado, ayuda, fondo: estado === 'reposo' ? 'papel' : 'kraft' });

const FS_RESTO_MAX = 40;      // el resto de la palabra, en texto: lo más grande que cabe a la altura de la ficha
const ANCHO_LETRA_TEXTO = 0.75; // lo que ocupa una letra mayúscula de Bricolage, en veces su tamaño (con margen)

// El resto de la palabra tras la primera letra, escrito en carbón; se encoge para caber en `disponible`.
function restoDeLaPalabra(palabra, disponible) {
  const resto = palabra.slice(1);
  const el = div('palabra-resto');
  el.textContent = resto;
  el.style.fontSize = `${Math.max(16, Math.min(FS_RESTO_MAX, Math.floor(disponible / (resto.length * ANCHO_LETRA_TEXTO))))}px`;
  return el;
}

export const taller = (contenedor, contexto) => jugar(contenedor, contexto, MODOS.dibujo);
export const completa = (contenedor, contexto) => jugar(contenedor, contexto, MODOS.completa);
export const primera = (contenedor, contexto) => jugar(contenedor, contexto, MODOS.primera);

function jugar(contenedor, { ancho, ir, estado, almacen, perfil, ajustes }, { ruta, conDibujo, titulo, consigna: textoConsigna, juego, ajuste, tanda: crearTanda }) {
  // Las palabras de la tanda se apuntan como vistas al empezarla: aunque salga a medias, la próxima no empieza por las mismas.
  if (!estado.tanda) {
    const { modo, nivel, limpias } = ajustes.progreso[ajuste];
    // LA PRIMERA LETRA mete retos del nivel siguiente solo si el nivel va solo y la tanda anterior fue sin pistas.
    estado.tanda = crearTanda({ retos: ajustes.retos, nivel, vistas: ajustes.vistas[ajuste], conDificiles: modo === 'auto' && limpias >= 1 });
    ajustes.vistas[ajuste] = estado.tanda.vistas;
    guardarVistas(almacen, perfil.id, ajustes.vistas).catch((error) => console.error('No se pudieron guardar las palabras vistas', error));
  }
  let limpiarPantalla = () => {};

  // Cada cambio redibuja la pantalla entera desde `estado`, igual que al girar el móvil.
  function dibujar() {
    cancelarArrastre(); // un arrastre a medias (girar el móvil, aparecer la voz) no puede dejar el fantasma ni bloquear los siguientes
    limpiarPantalla();
    contenedor.replaceChildren();
    limpiarPantalla = construir();
  }
  dibujar();
  return () => { cancelarArrastre(); limpiarPantalla(); };

  function construir() {
    const { tanda } = estado;
    if (tanda.terminada) {
      if (!estado.finSonado) {
        estado.finSonado = true;
        finalDeTanda();
        registrarTanda(almacen, perfil.id, ajustes.progreso, ajuste, resumenTanda(tanda, totalRetos(tanda)));
      }
      contenedor.append(finDeTanda({
        ancho, color: 'tomate', propuesta: tanda.propuesta,
        alCasa: () => ir('casa'),
        alOtra: () => ir(ruta),
      }));
      return () => {};
    }

    const apaisado = matchMedia(APAISADO).matches;
    const anchoIzquierda = apaisado ? ancho - ANCHO_BANDEJA_APAISADO - HUECO_ENTRE : ancho;
    const esPrimera = tanda.modo === 'primera';
    const texto = palabraActual(tanda);
    const dicha = esPrimera ? textoDe(texto) : texto; // en LA PRIMERA LETRA `texto` es la clave sin tildes: la que se lee y se dice lleva tilde
    const habiaVoz = conDibujo && hayVoz(); // sin dibujo no hay ESCUCHAR
    const encajado = estado.encajado; // solo anima en el dibujo que sigue al acierto
    estado.encajado = null;
    const completo = retoCompleto(tanda);
    const pistaEn = pista(tanda);
    // En un reto de ortografía escuchar no ayuda: la pista rodea las dos letras que suenan igual (la buena y su gemela).
    const gemelas = tanda.reto.gemelas ?? [];
    // La pista de LA PRIMERA LETRA rodea ESCUCHAR (dónde mirar: cómo suena); sin voz, el hueco, como en el Taller. Nunca la letra.
    const botonEscuchar = (ayuda) => boton({ ancho: ANCHO_CASILLA, alto: ANCHO_CASILLA, color: 'kraft', fondo: 'papel', etiqueta: 'ESCUCHAR', icono: 'escuchar', disposicion: 'solo', ayuda, alPulsar: () => decir(dicha) });
    let escuchar = null;
    const jugada = siguienteJugada(tanda);
    // Las 8 letras de DIFÍCIL (La primera letra) van en 2 filas de 4 si el móvil está en vertical; las demás bandejas, en columnas de 3.
    const letrasAlEmpezar = !conDibujo ? FICHAS_COMPLETA : tanda.reto.bandeja.length + tanda.reto.huecos.filter((l) => l !== null).length;
    const enFila = esPrimera && !apaisado && letrasAlEmpezar === FICHAS_ANCHAS;
    const mano = manoUnica();
    const fichaLetra = (letra) => ({ html: letraEn(letra, 'arrastrada'), ancho: LADO_LETRA, alto: LADO_LETRA });
    const plazos = crearPlazos();
    const arrastres = fantasmasDeBandeja();

    // Huecos: uno por letra, todos caben en una fila (la palabra más larga tiene 6).
    const lado = Math.min(LADO_LETRA, Math.floor((anchoIzquierda - (tanda.reto.huecos.length - 1) * HUECO_ENTRE) / tanda.reto.huecos.length));
    const huecos = div('huecos');
    huecos.style.gap = `${HUECO_ENTRE}px`;
    const elementosHueco = tanda.reto.huecos.map((letra, i) => {
      const el = div('hueco');
      el.innerHTML = letra
        ? letraEn(esPrimera ? dicha[0] : letra, 'encajada', lado)
        : huecoLetra({ lado, ayuda: pistaEn === i && !(esPrimera && (habiaVoz || gemelas.length)) });
      if (letra && encajado === i) el.classList.add('encaja');
      return el;
    });
    huecos.append(...elementosHueco);
    if (esPrimera && completo) huecos.append(restoDeLaPalabra(dicha, anchoIzquierda - LADO_LETRA - HUECO_ENTRE));

    // Un fallo no se anota: la ficha vuelve deslizándose y, al llegar, rebota un poco.
    const fichas = tanda.reto.bandeja.map(({ id, letra }) => ({
      etiqueta: letra,
      html: letraEn(letra, 'reposo', LADO_LETRA, pistaEn !== null && gemelas.includes(letra)),
      ancho: ANCHO_CASILLA,
      crearFantasma: (casilla) => arrastres.crear(casilla, fichaLetra(letra)),
      // Tocar la ficha enseña a arrastrarla: la mano la lleva al primer hueco libre, sin colocarla ni contar como fallo.
      alToque: (casilla) => {
        const libre = tanda.reto.huecos.indexOf(null);
        if (libre < 0) return;
        mano.mostrar({ desde: centro(casilla), hasta: centro(elementosHueco[libre]), pieza: fichaLetra(letra) });
      },
      alSoltar: ({ centroX, centroY }) => {
        // Solo cuentan los huecos vacíos: uno ya lleno, a 8 px, no debe quitarle el acierto al que toca.
        const vacios = elementosHueco.flatMap((el, i) => (tanda.reto.huecos[i] === null ? [i] : []));
        const cerca = masCercano(vacios.map((i) => elementosHueco[i]), centroX, centroY, MARGEN_SOLTAR);
        const hueco = cerca < 0 ? -1 : vacios[cerca];
        const { tanda: nueva, acierto } = hueco < 0 ? { acierto: false } : colocar(estado.tanda, id, hueco);
        if (!acierto) {
          if (hueco >= 0) { // un fallo real: puede encender la pista, sin redibujar (la ficha está volviendo)
            const ahora = pista(nueva);
            if (ahora !== null && ahora !== pista(estado.tanda)) { // solo al encenderse
              if (gemelas.length) {
                inferior.querySelectorAll('.bandeja-casilla').forEach((casilla, i) => {
                  const { letra } = tanda.reto.bandeja[i];
                  if (gemelas.includes(letra)) casilla.innerHTML = letraEn(letra, 'reposo', LADO_LETRA, true);
                });
              } else if (esPrimera && habiaVoz) { const nuevo = botonEscuchar(true); escuchar.replaceWith(nuevo); escuchar = nuevo; }
              else elementosHueco[ahora].innerHTML = huecoLetra({ lado, ayuda: true });
            }
            estado.tanda = nueva;
          }
          return arrastres.fallar();
        }
        estado.tanda = nueva;
        estado.encajado = hueco;
        if (retoCompleto(nueva)) retoLogrado();
        dibujar();
        return true;
      },
    }));

    const pantalla = div('pantalla taller');
    const alVolver = () => ir('area', { area: 'letras' });
    // El dibujo y, si hay voz, ESCUCHAR; sin dibujo la palabra ocupa su sitio (clase `huecos-solos`).
    let tarjeta = null; let zona; let figura;
    if (conDibujo) {
      tarjeta = div('tarjeta');
      zona = div('tarjeta-zona');
      figura = dibujo(texto);
      zona.append(figura);
      tarjeta.append(zona);
      if (habiaVoz) { escuchar = botonEscuchar(esPrimera && pistaEn !== null); tarjeta.append(escuchar); }
    } else huecos.classList.add('huecos-solos');

    const medidas = enFila && medidasBandeja(anchoIzquierda, COLUMNAS_ANCHAS);
    const contenido = completo
      ? boton({
        ancho: apaisado ? ANCHO_BANDEJA_APAISADO : ancho, alto: ALTO_SIGUIENTE, color: 'tomate', icono: 'siguiente', disposicion: 'fila',
        etiqueta: tanda.indice + 1 === tanda.palabras.length ? 'TERMINAR' : 'SIGUIENTE',
        alPulsar: () => {
          estado.tanda = avanzar(tanda);
          dibujar();
        },
      })
      : bandeja({ piezas: fichas, ...(enFila && { medidas }) });
    if (enFila && !completo) contenido.style.width = `${COLUMNAS_ANCHAS * ANCHO_CASILLA + (COLUMNAS_ANCHAS - 1) * medidas.hueco + 2 * medidas.relleno}px`;
    const inferior = div('taller-inferior');
    inferior.append(contenido);
    // La zona de abajo mide siempre lo que midió la bandeja entera al empezar el reto: al gastar letras (o al salir SIGUIENTE)
    // no se encoge, así que el dibujo no crece y los huecos y las letras no se mueven.
    const filas = Math.ceil(letrasAlEmpezar / (enFila ? COLUMNAS_ANCHAS : COLUMNAS));
    inferior.style.minHeight = `${Math.max(filas * LADO_TACTIL + (filas - 1) * HUECO_ENTRE + 2 * HUECO_ENTRE, ALTO_SIGUIENTE)}px`;

    // La demostración enseña la jugada que tocaría ahora; no toca la partida.
    const demostrar = () => {
      if (!jugada) return;
      mano.quitar();
      const indice = tanda.reto.bandeja.findIndex((f) => f.id === jugada.ficha);
      const casilla = inferior.querySelectorAll('.bandeja-casilla')[indice];
      if (!casilla) return;
      mano.mostrar({ desde: centro(casilla), hasta: centro(elementosHueco[jugada.hueco]), pieza: fichaLetra(tanda.reto.bandeja[indice].letra) });
    };

    pantalla.append(
      cabecera({
        titulo,
        alVolver,
        accion: accionDemo(completo, demostrar),
      }),
      tira({ total: totalRetos(tanda), hechas: retosHechos(tanda), color: 'tomate' }),
      consigna(textoConsigna),
      ...(tarjeta ? [tarjeta] : []),
      huecos,
      inferior,
    );
    contenedor.append(pantalla);

    // El dibujo se escala entero (canto incluido) para llenar la tarjeta sin salirse.
    if (conDibujo) {
      const zonaCaja = zona.getBoundingClientRect();
      const escala = Math.min(zonaCaja.width / CAJA_DIBUJO.ancho, zonaCaja.height / CAJA_DIBUJO.alto, ESCALA_MAX);
      if (escala > 0) figura.style.transform = `translate(-50%, -50%) scale(${escala})`;
    }

    const quitarAvisoVoces = conDibujo ? alAparecerVoz(habiaVoz, dibujar) : () => {};
    if (!completo) demostrarLaPrimeraVez({ estado, almacen, perfil, juego, pantalla, esperar: plazos.esperar, demostrar });

    return () => {
      plazos.cancelar();
      mano.quitar();
      quitarAvisoVoces();
    };
  }
}
