// LABO — casa: el monstruo que vive en ella, las cuatro puertas de área y la nevera.
// En la esquina superior derecha, el botón pequeño del rincón de mayores (hay que mantenerlo pulsado).
// Sin monstruo (el niño salió del editor sin guardar) se ve su hueco.

import { boton } from '../interfaz/boton.js';
import { div, espacioDe, esApaisado } from '../interfaz/dom.js';
import { conBarra } from '../interfaz/mantener.js';
import { miniatura, silueta } from '../interfaz/monstruo.js';
import { monstruoDeCasa } from '../datos/monstruos.js';

const PUERTAS = [
  { etiqueta: 'CREAR', color: 'calendula', icono: 'crear', area: 'crear' },
  { etiqueta: 'NÚMEROS\nY LÓGICA', color: 'cobalto', icono: 'numeros', area: 'numeros' },
  { etiqueta: 'LETRAS', color: 'tomate', icono: 'letras', area: 'letras' },
  { etiqueta: 'MÚSICA', color: 'hoja', icono: 'musica', area: 'musica' },
];
const ALTO_PUERTA = { min: 152, max: 192 }; // 152: icono de 64 + 16 + dos líneas de etiqueta + canto
const ALTO_PUERTA_UNA_LINEA = 120; // girado, la fila de LETRAS y MÚSICA (una línea) es más baja
const ANCHO_IZQUIERDA_APAISADO = 248; // monstruo y nevera, a la izquierda de las puertas
const ANCHO_PUERTA_APAISADO = { min: 120, max: 160 };
const ALTO_NEVERA = 96;
const ALTO_MONSTRUO = { min: 96, ideal: 128, max: 136 };
const LADO_RINCON = 72;
const SEPARACION_RINCON = 8; // el mismo margen que .casa-cabeza > .monstruo-casa en pantallas.css
const MANTENER_RINCON = 3000; // ms
const AVISO_RINCON = 2000; // ms que dice MANTÉN tras un toque corto

export function casa(contenedor, { ancho, alto, ir, estado, almacen, perfil }) {
  const calle = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--calle'));
  const apaisado = esApaisado();

  const pantalla = div('pantalla casa');
  contenedor.append(pantalla); // ya en la página, para medir cuánto alto hay
  const { libre, hueco } = espacioDe(pantalla, alto);
  // Vertical: una columna. Las puertas ceden alto antes que el monstruo, hasta su mínimo; el monstruo se queda con lo que sobra.
  // Girado: monstruo y nevera a la izquierda, puertas a la derecha (las separaciones valen 8 en pantallas.css, como `hueco`).
  const sobrante = libre - 2 * hueco - ALTO_NEVERA - calle;
  const altoPuerta = Math.max(ALTO_PUERTA.min, Math.min(ALTO_PUERTA.max, Math.floor((sobrante - ALTO_MONSTRUO.ideal) / 2)));
  const altosPuerta = apaisado ? [ALTO_PUERTA.min, ALTO_PUERTA_UNA_LINEA] : [altoPuerta, altoPuerta];
  const anchoIzquierda = apaisado ? ANCHO_IZQUIERDA_APAISADO : ancho;
  const anchoPuerta = apaisado
    ? Math.max(ANCHO_PUERTA_APAISADO.min, Math.min(ANCHO_PUERTA_APAISADO.max, Math.floor((ancho - anchoIzquierda - 2 * hueco) / 2)))
    : Math.floor((ancho - calle) / 2);
  const altoMonstruo = apaisado
    ? libre - hueco - ALTO_NEVERA
    : Math.max(ALTO_MONSTRUO.min, Math.min(ALTO_MONSTRUO.max, sobrante - 2 * altoPuerta));
  const anchoMonstruo = apaisado ? anchoIzquierda - LADO_RINCON - SEPARACION_RINCON : ancho - 2 * LADO_RINCON; // girado, el botón del rincón queda al lado del monstruo, no encima

  // El monstruo se lee una vez por visita; girar redibuja sin volver a pedirlo.
  const sitio = div('monstruo-casa');
  sitio.style.height = `${altoMonstruo}px`;
  estado.monstruo ??= monstruoDeCasa(almacen, perfil).catch((error) => {
    console.error('No se pudo leer el monstruo de casa', error);
    return undefined;
  });
  estado.monstruo.then((registro) => {
    if (!sitio.isConnected) return; // la lectura llegó cuando ya se había salido o girado
    if (registro) sitio.append(miniatura(registro, anchoMonstruo, altoMonstruo, { suelta: true }));
    else sitio.innerHTML = silueta(altoMonstruo - 8);
  });

  const puertas = div('puertas');
  puertas.append(...PUERTAS.map(({ area, ...p }, i) =>
    boton({ ...p, ancho: anchoPuerta, alto: altosPuerta[i < 2 ? 0 : 1], alPulsar: area && (() => ir('area', { area })) })));

  const nevera = boton({ etiqueta: 'LA NEVERA', color: 'papel', icono: 'nevera', disposicion: 'fila', ancho: anchoIzquierda, alto: ALTO_NEVERA, alPulsar: () => ir('nevera') });

  // Entrada al rincón de mayores: pequeña, arriba a la derecha, y solo cede si se mantiene pulsada.
  const rotulo = div('mantener-rotulo'); // bajo la barra, sin gastar alto (rincon.css)
  rotulo.textContent = 'MAYORES';
  rotulo.setAttribute('aria-hidden', 'true'); // el botón ya se llama RINCÓN DE MAYORES
  let aviso = null;
  const rincon = conBarra(
    boton({ ancho: LADO_RINCON, alto: LADO_RINCON, color: 'papel', etiqueta: 'RINCÓN DE MAYORES', icono: 'candado', disposicion: 'solo' }),
    {
      duracion: MANTENER_RINCON,
      alCompletar: () => ir('rincon'),
      alCancelar: () => { // un toque corto: el rótulo avisa de que hay que mantener
        rotulo.textContent = 'MANTÉN';
        clearTimeout(aviso);
        aviso = setTimeout(() => { rotulo.textContent = 'MAYORES'; }, AVISO_RINCON);
      },
    },
  );
  rincon.caja.append(rotulo);
  const cabeza = div('casa-cabeza'); // el botón va en posición absoluta (rincon.css): no gasta alto en pantallas pequeñas
  cabeza.append(sitio, rincon.caja);

  pantalla.append(cabeza, puertas, nevera);
  return () => { // girar o salir a mitad de pulsación no abre nada ni deja el aviso pendiente
    rincon.cancelar();
    clearTimeout(aviso);
  };
}
